import { ExpoSpeechRecognitionErrorCode, ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { stopEffect, stopSpeaking } from './speech';
import { hanziChars, learnReadings, matchSpoken, SpeakingLevel } from './speechMatch';

/**
 * Listens for one of a few expected Cantonese lines and says which one was heard.
 * The recogniser runs on the phone (Google on Android, Apple on iPhone, Chrome on the web).
 * Used by the lesson speaking exercises; World's Speak mode has the same logic in SpeakPanel.
 */

/** Cantonese (Hong Kong). Apple calls it zh-HK; Google prefers yue-Hant-HK but zh-HK works as a fallback. */
const LANGS = Platform.OS === 'ios' ? ['zh-HK'] : ['yue-Hant-HK', 'zh-HK'];

export type ListenStatus = 'idle' | 'listening' | 'unclear' | 'error';

const ERROR_TEXT: Partial<Record<ExpoSpeechRecognitionErrorCode, string>> = {
  'not-allowed': 'WaiWai needs the microphone to hear you. Allow microphone access, or tap “Can’t speak now”.',
  'language-not-supported': 'This phone can’t recognise Cantonese yet. On Android, add “Cantonese (Hong Kong)” in Google’s speech settings.',
  'service-not-allowed': 'Speech recognition isn’t available on this device.',
  network: 'Speech recognition needs an internet connection. Check your connection and try again.',
  'audio-capture': 'Couldn’t use the microphone. Is another app using it?',
  busy: 'The speech recogniser is busy. Try again in a moment.',
};

export interface Listenable {
  id: string;
  cantonese: string;
  jyutping: string;
}

export function useListen<T extends Listenable>(targets: T[], level: SpeakingLevel, onHeard: (target: T, heard: string) => void) {
  const [status, setStatus] = useState<ListenStatus>('idle');
  /** What the recogniser thinks it's hearing (updates while you speak) */
  const [heard, setHeard] = useState('');
  const [message, setMessage] = useState('');
  const langIndex = useRef(0);
  const active = useRef(false);
  const gotFinal = useRef(false);

  useEffect(() => {
    for (const t of targets) learnReadings(t.cantonese, t.jyutping);
  }, [targets]);

  useEffect(
    () => () => {
      if (active.current) ExpoSpeechRecognitionModule.abort();
    },
    [],
  );

  const start = async () => {
    setHeard('');
    setMessage('');
    gotFinal.current = false;
    try {
      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        setStatus('error');
        setMessage('Speech recognition isn’t available here. On a phone it uses the built-in recogniser; in a browser, use Chrome.');
        return;
      }
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) {
        setStatus('error');
        setMessage(ERROR_TEXT['not-allowed']!);
        return;
      }
      stopSpeaking();
      stopEffect();
      active.current = true;
      setStatus('listening');
      ExpoSpeechRecognitionModule.start({
        lang: LANGS[langIndex.current],
        interimResults: true,
        maxAlternatives: 5,
        continuous: false,
        contextualStrings: targets.map((t) => hanziChars(t.cantonese).join('')),
      });
    } catch (e) {
      active.current = false;
      setStatus('error');
      setMessage(`Couldn’t start listening (${String(e)}).`);
    }
  };

  const stop = () => ExpoSpeechRecognitionModule.stop();

  useSpeechRecognitionEvent('result', (e) => {
    if (!active.current) return;
    const alternatives = e.results.map((r) => r.transcript).filter(Boolean);
    setHeard(alternatives[0] ?? '');
    if (!e.isFinal) return;
    gotFinal.current = true;
    const { option, heard: matched } = matchSpoken(alternatives, targets, () => true, level);
    if (option) {
      setHeard(matched);
      setStatus('idle');
      onHeard(option, matched);
    } else {
      setStatus('unclear');
    }
  });

  useSpeechRecognitionEvent('nomatch', () => {
    if (!active.current) return;
    gotFinal.current = true;
    setStatus('unclear');
  });

  useSpeechRecognitionEvent('error', (e) => {
    if (!active.current) return;
    if (e.error === 'aborted') return;
    if (e.error === 'language-not-supported' && langIndex.current < LANGS.length - 1) {
      langIndex.current += 1;
      active.current = false;
      void start();
      return;
    }
    gotFinal.current = true;
    if (e.error === 'no-speech' || e.error === 'speech-timeout') {
      setStatus('unclear');
      setMessage('I didn’t hear anything. Tap the microphone and speak after the beep.');
      return;
    }
    setStatus('error');
    setMessage(ERROR_TEXT[e.error] ?? `Something went wrong with speech recognition (${e.error}).`);
  });

  useSpeechRecognitionEvent('end', () => {
    if (!active.current) return;
    active.current = false;
    setStatus((s) => (s === 'listening' ? (gotFinal.current ? 'idle' : 'unclear') : s));
  });

  return { status, heard, message, listening: status === 'listening', start, stop };
}

/** "Can't speak now": skips speaking exercises for a while (kept for this app session) */
let pausedUntil = 0;
export const SPEAKING_PAUSE_MS = 15 * 60 * 1000;
export function pauseSpeaking() {
  pausedUntil = Date.now() + SPEAKING_PAUSE_MS;
}
export function speakingPaused(): boolean {
  return Date.now() < pausedUntil;
}
