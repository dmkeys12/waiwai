import { useEffect, useRef } from 'react';

/**
 * The speech recogniser in a browser: the Web Speech API, with the parts of expo-speech-recognition's module
 * that useListen and SpeakPanel use.
 *
 * expo-speech-recognition's web version makes a new recogniser for each go, but leaves its listeners on the old
 * ones, and adds listeners to whichever one was last made. Safari on an iPhone can tell the old one has ended
 * well after it was stopped, once you're speaking to the new one, and that ended the new go: from the second
 * go on, it stopped listening for your voice. Here only the recogniser listening now is heard from; stopping one
 * early (abort) means hearing no more from it.
 */

interface Payloads {
  result: { results: { transcript: string }[]; isFinal: boolean };
  error: { error: string; message: string };
  nomatch: null;
  end: null;
}
type Name = keyof Payloads;

const listeners: { [K in Name]: Set<(e: Payloads[K]) => void> } = { result: new Set(), error: new Set(), nomatch: new Set(), end: new Set() };
function emit<K extends Name>(name: K, payload: Payloads[K]) {
  listeners[name].forEach((l) => l(payload));
}

type Rec = any;
const Class = (): Rec => (typeof window === 'undefined' ? undefined : (window as Rec).SpeechRecognition ?? (window as Rec).webkitSpeechRecognition);

/** The recogniser listening now */
let current: Rec = null;

/** Stops the one listening now, and hears no more from it */
function drop() {
  const rec = current;
  current = null;
  try {
    rec?.abort();
  } catch {}
}

export const Recognition = {
  isRecognitionAvailable: () => !!Class(),
  requestPermissionsAsync: async () => ({ granted: true }),
  start(options: { lang?: string; interimResults?: boolean; maxAlternatives?: number; continuous?: boolean; contextualStrings?: string[] }) {
    drop();
    const C = Class();
    const rec: Rec = new C();
    rec.lang = options.lang ?? 'en-US';
    rec.interimResults = options.interimResults ?? false;
    rec.maxAlternatives = options.maxAlternatives ?? 1;
    rec.continuous = options.continuous ?? false;
    // only the one listening now
    const mine = (fn: (ev: Rec) => void) => (ev: Rec) => {
      if (rec === current) fn(ev);
    };
    rec.onresult = mine((ev) => {
      const list = ev.results[ev.resultIndex];
      const results = list ? Array.from(list as ArrayLike<{ transcript: string }>).map((a) => ({ transcript: a.transcript })) : [];
      emit('result', { results, isFinal: !!list?.isFinal });
    });
    rec.onerror = mine((ev) => emit('error', { error: ev.error, message: ev.message ?? '' }));
    rec.onnomatch = mine(() => emit('nomatch', null));
    rec.onend = mine(() => {
      current = null;
      emit('end', null);
    });
    current = rec;
    rec.start();
  },
  stop: () => current?.stop(),
  abort: drop,
};

export function useRecognitionEvent<K extends Name>(name: K, listener: (e: Payloads[K]) => void) {
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  useEffect(() => {
    const l = (e: Payloads[K]) => latest.current(e);
    listeners[name].add(l);
    return () => {
      listeners[name].delete(l);
    };
  }, [name]);
}
