import { Platform } from 'react-native';
import { lang } from '@/languages';
import { listenLangs } from './listenLangs';
import { Recognition } from './recognition';

/**
 * Speaking practice without the internet.
 * Normally the phone's recogniser sends the audio to Google or Apple. With no connection it fails with 'network';
 * then we try the phone's own on-device recogniser, which works offline once the language has been downloaded.
 * Having gone offline we stay on-device for a few minutes (no slow failed try each time), then try online again.
 * Not on the web: Chrome's recogniser has no offline mode.
 */

const STAY_ON_DEVICE_MS = 3 * 60 * 1000;
let onDeviceUntil = 0;

function onDeviceAvailable(): boolean {
  if (Platform.OS === 'web') return false;
  try {
    return Recognition.supportsOnDeviceRecognition();
  } catch {
    return false;
  }
}

/** Using the on-device recogniser now */
export const listeningOnDevice = () => Date.now() < onDeviceUntil;

/** Extra start options: on-device while we're offline */
export const onDeviceOptions = () => (listeningOnDevice() ? { requiresOnDeviceRecognition: true } : {});

/** After a 'network' error: true if it's worth trying again on-device (it switches to on-device) */
export function switchToOnDevice(): boolean {
  if (listeningOnDevice() || !onDeviceAvailable()) return false;
  onDeviceUntil = Date.now() + STAY_ON_DEVICE_MS;
  return true;
}

/** On-device didn't work (the language isn't downloaded): go back to online for the next try */
export function leaveOnDevice() {
  onDeviceUntil = 0;
}

/** Android can download a language for offline speech recognition (13 and later) */
export const canDownloadOffline = () => Platform.OS === 'android' && Number(Platform.Version) >= 33;

const languageName = () => lang().name;

/** What to say when there's no internet and offline listening didn't work */
export function offlineMessage(): string {
  const name = languageName();
  if (canDownloadOffline())
    return `No internet connection, and this phone can’t hear ${name} offline yet. Connect to the internet, or download ${name} for offline speech (once, on Wi-Fi) and you can practise speaking anywhere.`;
  if (Platform.OS === 'ios')
    return `No internet connection, and this iPhone can’t hear ${name} without one. Connect to the internet, or tap your answer instead.`;
  return `Speech recognition needs an internet connection. Check your connection and try again.`;
}

/** Asks the phone to download the offline speech model for the language being learned. Returns what to tell the learner. */
export async function downloadOfflineSpeech(): Promise<string> {
  const name = languageName();
  let lastError = '';
  for (const locale of listenLangs()) {
    try {
      const r = await Recognition.androidTriggerOfflineModelDownload({ locale });
      if (r.status === 'download_success') return `${name} is ready for offline speech. Try speaking again.`;
      if (r.status === 'download_scheduled') return `The phone will download ${name} for offline speech (it may wait for Wi-Fi). Once it’s done, you can practise speaking without the internet.`;
      return `Follow the phone’s screen to download ${name}. Then you can practise speaking without the internet.`;
    } catch (e) {
      lastError = String(e);
    }
  }
  return `This phone couldn’t download ${name} for offline speech${lastError ? ` (${lastError})` : ''}. You can still practise speaking when you’re online.`;
}

/** Errors that have nothing to do with being offline */
const NOT_OFFLINE = ['no-speech', 'speech-timeout', 'aborted', 'not-allowed', 'audio-capture', 'busy'];

/**
 * What to do about a recognition error:
 * 'retry': start again (now on-device); 'offline': show offlineMessage(); null: handle it as usual.
 * moreLangs: there's another language code still to try (that comes first).
 */
export function offlineAfterError(error: string, moreLangs: boolean): 'retry' | 'offline' | null {
  if (error === 'network') {
    if (switchToOnDevice()) return 'retry';
    leaveOnDevice();
    return 'offline';
  }
  if (!listeningOnDevice() || NOT_OFFLINE.includes(error)) return null;
  if (error === 'language-not-supported' && moreLangs) return null;
  // on-device but it can't do it (not downloaded): back to online next time
  leaveOnDevice();
  return 'offline';
}
