import type { ExpoSpeechRecognitionErrorCode } from 'expo-speech-recognition';
import { Recognition, releaseRecognition, useRecognitionEvent } from './recognition';
import { useEffect, useRef, useState } from 'react';
import { lang } from '@/languages';
import { listenLangs } from './listenLangs';
import { offlineAfterError, offlineMessage, onDeviceOptions } from './offlineListen';
import { releaseAudioForMic } from './speech';
import { targetChars, learnReadings, matchSpoken, matchSpokenSoFar, soundsLikeStartOf, SpeakingLevel } from './speechMatch';


/** After a pause part-way through a line: how long to wait for the rest */
const CARRY_WAIT_MS = 2000;
/**
 * Listens for one of a few expected Cantonese lines and says which one was heard.
 * The recogniser runs on the phone (Google on Android, Apple on iPhone, Chrome on the web).
 * Used by the lesson speaking exercises; World's Speak mode has the same logic in SpeakPanel.
 */

export type ListenStatus = 'idle' | 'listening' | 'unclear' | 'error';

const ERROR_TEXT: Partial<Record<ExpoSpeechRecognitionErrorCode, string>> = {
  'not-allowed': 'WaiWai needs the microphone to hear you. Allow microphone access, or tap “Can’t speak now”.',
  get 'language-not-supported'() {
    return lang().listen.notSupported;
  },
  'service-not-allowed': 'Speech recognition isn’t available on this device.',
  network: 'Speech recognition needs an internet connection. Check your connection and try again.',
  'audio-capture': 'Couldn’t use the microphone. Is another app using it?',
  busy: 'The speech recogniser is busy. Try again in a moment.',
};

export interface Listenable {
  id: string;
  target: string;
  roman: string;
}

export function useListen<T extends Listenable>(targets: T[], level: SpeakingLevel, onHeard: (target: T, heard: string) => void) {
  const [status, setStatus] = useState<ListenStatus>('idle');
  /** What the recogniser thinks it's hearing (updates while you speak) */
  const [heard, setHeard] = useState('');
  const [message, setMessage] = useState('');
  /** No internet and offline listening didn't work: offer to download the language */
  const [offline, setOffline] = useState(false);
  const langIndex = useRef(0);
  const active = useRef(false);
  const gotFinal = useRef(false);
  /** What was heard before a pause the recogniser took for the end (see soundsLikeStartOf), and how many times */
  const carry = useRef('');
  const carries = useRef(0);
  /** Listen on once this go has ended */
  const resume = useRef(false);
  /** Listening on: if they don't carry on within a moment, that's all they said */
  const carryWait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    for (const t of targets) learnReadings(t.target, t.roman);
  }, [targets]);

  // leaving (the conversation's over, or you've gone): let go of the mic altogether
  useEffect(
    () => () => {
      if (active.current) Recognition.abort();
      releaseRecognition();
    },
    [],
  );

  const listenOptions = () => ({
    lang: listenLangs()[langIndex.current],
    interimResults: true,
    maxAlternatives: 5,
    continuous: false,
    contextualStrings: targets.map((t) => targetChars(t.target).join('')),
    ...onDeviceOptions(),
  });

  const start = async () => {
    setHeard('');
    setMessage('');
    setOffline(false);
    gotFinal.current = false;
    carry.current = '';
    carries.current = 0;
    resume.current = false;
    clearTimeout(carryWait.current);
    try {
      if (!Recognition.isRecognitionAvailable()) {
        setStatus('error');
        setMessage('Speech recognition isn’t available here. On a phone it uses the built-in recogniser; in a browser, use Chrome.');
        return;
      }
      const perm = await Recognition.requestPermissionsAsync();
      if (!perm.granted) {
        setStatus('error');
        setMessage(ERROR_TEXT['not-allowed']!);
        return;
      }
      releaseAudioForMic();
      // the last one still running (Safari on an iPhone doesn't always stop by itself): close it first, or the new one hears nothing
      if (active.current) {
        active.current = false;
        Recognition.abort();
        await new Promise((done) => setTimeout(done, 350));
      }
      active.current = true;
      setStatus('listening');
      Recognition.start(listenOptions());
    } catch (e) {
      active.current = false;
      setStatus('error');
      setMessage(`Couldn’t start listening (${String(e)}).`);
    }
  };

  const stop = () => Recognition.stop();

  useRecognitionEvent('result', (e) => {
    if (!active.current) return;
    clearTimeout(carryWait.current);
    const alternatives = e.results.map((r) => r.transcript).filter(Boolean).map((t) => carry.current + t);
    setHeard(alternatives[0] ?? '');
    // they've already said all of one: count it now, without waiting for the recogniser to notice they've stopped
    const soFar = e.isFinal ? null : matchSpokenSoFar(alternatives, targets, () => true, level);
    if (!e.isFinal && !soFar) return;
    // only the start of one, then a pause it took for the end (a comma): keep what's been heard and listen on
    if (
      !soFar &&
      carries.current < 2 &&
      !matchSpoken(alternatives, targets, () => true, level).option &&
      soundsLikeStartOf(alternatives[0] ?? '', targets, level)
    ) {
      carry.current = alternatives[0] ?? '';
      carries.current += 1;
      resume.current = true;
      return;
    }
    gotFinal.current = true;
    // done with it: close it now (Safari on an iPhone can keep listening after the last word, holding the microphone)
    active.current = false;
    Recognition.abort();
    const { option, heard: matched } = soFar ?? matchSpoken(alternatives, targets, () => true, level);
    if (option) {
      setHeard(matched);
      setStatus('idle');
      onHeard(option, matched);
    } else {
      setStatus('unclear');
    }
  });

  useRecognitionEvent('nomatch', () => {
    if (!active.current) return;
    gotFinal.current = true;
    setStatus('unclear');
  });

  useRecognitionEvent('error', (e) => {
    if (!active.current) return;
    if (e.error === 'aborted') {
      // Safari stopped the microphone itself, and trying again didn't help
      gotFinal.current = true;
      setStatus('unclear');
      setMessage('The microphone cut out before it heard you. Tap it and try again.');
      return;
    }
    const moreLangs = langIndex.current < listenLangs().length - 1;
    const offlineStep = offlineAfterError(e.error, moreLangs);
    if (offlineStep === 'retry') {
      // no internet: try again with the phone's own recogniser
      langIndex.current = 0;
      active.current = false;
      // after the failed one has ended
      setTimeout(() => void start(), 300);
      return;
    }
    if (offlineStep === 'offline') {
      gotFinal.current = true;
      langIndex.current = 0;
      setStatus('error');
      setOffline(true);
      setMessage(offlineMessage());
      return;
    }
    if (e.error === 'language-not-supported' && moreLangs) {
      langIndex.current += 1;
      active.current = false;
      void start();
      return;
    }
    gotFinal.current = true;
    if (e.error === 'no-speech' || e.error === 'speech-timeout') {
      setStatus('unclear');
      // listened on after a pause and they'd stopped: what they said before it was all there was
      if (carry.current) return;
      setMessage('I didn’t hear anything. Tap the microphone and speak after the beep.');
      return;
    }
    setStatus('error');
    setMessage(ERROR_TEXT[e.error] ?? `Something went wrong with speech recognition (${e.error}).`);
  });

  useRecognitionEvent('end', () => {
    if (!active.current) return;
    if (resume.current) {
      resume.current = false;
      Recognition.start(listenOptions());
      // not the recogniser's own wait for quiet (5 to 8 seconds): if nothing more comes soon, judge what was said
      carryWait.current = setTimeout(() => {
        if (!active.current) return;
        gotFinal.current = true;
        active.current = false;
        Recognition.abort();
        setStatus('unclear');
      }, CARRY_WAIT_MS);
      return;
    }
    active.current = false;
    setStatus((s) => (s === 'listening' ? (gotFinal.current ? 'idle' : 'unclear') : s));
  });

  return { status, heard, message, offline, listening: status === 'listening', start, stop };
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
