import * as Speech from 'expo-speech';

/**
 * Cantonese audio. Phase 0 uses the device's / browser's built-in AI voices
 * (free, no setup). Later, pre-generated or recorded clips can be checked
 * here first, with text-to-speech as the fallback. Callers don't need to change.
 */

export type Voice = Speech.Voice;

const CANTONESE_LANG = /^(yue|zh[-_]hk|zh[-_]yue)/i;
const CANTONESE_NAME = /cantonese|粵|粤|hong kong|香港/i;

export function isCantoneseVoice(v: Voice): boolean {
  return CANTONESE_LANG.test(v.language) || CANTONESE_NAME.test(v.name);
}

/** Higher = better. Prefers natural/neural/enhanced voices. */
function score(v: Voice): number {
  let s = 0;
  if (/natural|neural|online|enhanced|premium/i.test(v.name)) s += 3;
  if (v.quality === 'Enhanced') s += 2;
  if (/zh[-_]hk/i.test(v.language)) s += 1;
  return s;
}

let cache: Voice[] | null = null;

/** Cantonese voices available on this device, best first. Browsers load voices lazily, so we retry briefly. */
export async function getCantoneseVoices(): Promise<Voice[]> {
  if (cache && cache.length) return cache;
  let all: Voice[] = [];
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      all = await Speech.getAvailableVoicesAsync();
    } catch {
      all = [];
    }
    if (all.length) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  cache = all.filter(isCantoneseVoice).sort((a, b) => score(b) - score(a));
  return cache;
}

export interface SpeakOptions {
  rate?: number;
  voiceId?: string | null;
  onDone?: () => void;
}

/** Speak Cantonese text (pass the characters, e.g. "你好"). */
export async function speakCantonese(text: string, opts: SpeakOptions = {}): Promise<void> {
  const voices = await getCantoneseVoices();
  const chosen = voices.find((v) => v.identifier === opts.voiceId) ?? voices[0];
  await Speech.stop();
  Speech.speak(text, {
    language: chosen?.language ?? 'zh-HK',
    voice: chosen?.identifier,
    rate: opts.rate ?? 0.85,
    onDone: opts.onDone,
    onStopped: opts.onDone,
    onError: opts.onDone,
  });
}

export function stopSpeaking() {
  void Speech.stop();
}
