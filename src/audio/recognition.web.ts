import { useEffect, useRef } from 'react';

/**
 * The speech recogniser in a browser: the Web Speech API, with the parts of expo-speech-recognition's module
 * that useListen and SpeakPanel use.
 *
 * Safari on an iPhone heard the first answer and then nothing: expo-speech-recognition's web version makes a new
 * recogniser for every go and leaves the old ones listening for events, and Safari copes badly with more than one.
 * Here there's one recogniser, started again for each go. Stopping a go early (abort) means hearing no more from
 * it; a new go waits for it to finish first, or after a moment gives up on it and makes a fresh recogniser.
 *
 * What it reported on the last go is kept (recognitionLog), to show testers when it doesn't hear them.
 */

interface Payloads {
  result: { results: { transcript: string }[]; isFinal: boolean };
  error: { error: string; message: string };
  nomatch: null;
  end: null;
}
type Name = keyof Payloads;
type Options = { lang?: string; interimResults?: boolean; maxAlternatives?: number; continuous?: boolean; contextualStrings?: string[] };
type Rec = any;

const listeners: { [K in Name]: Set<(e: Payloads[K]) => void> } = { result: new Set(), error: new Set(), nomatch: new Set(), end: new Set() };
function emit<K extends Name>(name: K, payload: Payloads[K]) {
  listeners[name].forEach((l) => l(payload));
}
const Class = (): Rec => (typeof window === 'undefined' ? undefined : (window as Rec).SpeechRecognition ?? (window as Rec).webkitSpeechRecognition);

let rec: Rec = null;
/** Between start() and its end */
let running = false;
/** Stopped early: what it says until it ends isn't wanted */
let stale = false;
/** A go waiting for the last one to end */
let pending: Options | null = null;
let giveUp: ReturnType<typeof setTimeout> | undefined;
let log: string[] = [];
const note = (s: string) => {
  log.push(s);
  if (log.length > 14) log = log.slice(-14);
};

function make(): Rec {
  const C = Class();
  const r: Rec = new C();
  const mine = (fn: (ev: Rec) => void) => (ev: Rec) => {
    if (r === rec) fn(ev);
  };
  r.onstart = mine(() => note('start'));
  r.onaudiostart = mine(() => note('mic'));
  r.onspeechstart = mine(() => note('speech'));
  r.onresult = mine((ev) => {
    const list = ev.results[ev.resultIndex];
    const results = list ? Array.from(list as ArrayLike<{ transcript: string }>).map((a) => ({ transcript: a.transcript })) : [];
    note(list?.isFinal ? 'final' : 'heard');
    if (stale) return;
    emit('result', { results, isFinal: !!list?.isFinal });
  });
  r.onerror = mine((ev) => {
    note(`error:${ev.error}`);
    if (stale) return;
    emit('error', { error: ev.error, message: ev.message ?? '' });
  });
  r.onnomatch = mine(() => {
    note('nomatch');
    if (!stale) emit('nomatch', null);
  });
  r.onend = mine(() => {
    note('end');
    running = false;
    if (stale) {
      stale = false;
      if (pending) begin(pending);
      return;
    }
    emit('end', null);
  });
  return r;
}

function begin(options: Options) {
  clearTimeout(giveUp);
  pending = null;
  if (!rec) rec = make();
  rec.lang = options.lang ?? 'en-US';
  rec.interimResults = options.interimResults ?? false;
  rec.maxAlternatives = options.maxAlternatives ?? 1;
  rec.continuous = options.continuous ?? false;
  stale = false;
  running = true;
  log = [];
  note(`go ${BUILD}`);
  try {
    rec.start();
  } catch (e) {
    // still busy with the last go after all: a fresh one
    note(`busy:${String((e as Error)?.name ?? e)}`);
    fresh(options);
  }
}

/** Gives up on the recogniser there is (it hears no more) and starts a new one */
function fresh(options: Options) {
  const old = rec;
  rec = null;
  running = false;
  stale = false;
  try {
    old?.abort();
  } catch {}
  rec = make();
  running = true;
  note('fresh');
  rec.lang = options.lang ?? 'en-US';
  rec.interimResults = options.interimResults ?? false;
  rec.maxAlternatives = options.maxAlternatives ?? 1;
  rec.continuous = options.continuous ?? false;
  try {
    rec.start();
  } catch (e) {
    running = false;
    note(`failed:${String((e as Error)?.name ?? e)}`);
    emit('error', { error: 'busy', message: '' });
  }
}

/** Which version of the app this is (set when it's built), shown with the log */
const BUILD = process.env.EXPO_PUBLIC_BUILD ?? 'dev';

export const Recognition = {
  isRecognitionAvailable: () => !!Class(),
  requestPermissionsAsync: async () => ({ granted: true }),
  start(options: Options) {
    if (!running) {
      begin(options);
      return;
    }
    // the last go hasn't finished: stop it, and start once it has (or soon, whatever it does)
    note('wait');
    pending = options;
    if (!stale) {
      stale = true;
      try {
        rec?.abort();
      } catch {}
    }
    clearTimeout(giveUp);
    giveUp = setTimeout(() => {
      if (pending) {
        const o = pending;
        pending = null;
        fresh(o);
      }
    }, 700);
  },
  stop: () => {
    if (running && !stale) rec?.stop();
  },
  abort: () => {
    pending = null;
    clearTimeout(giveUp);
    if (running && !stale) {
      stale = true;
      try {
        rec?.abort();
      } catch {}
    }
  },
};

/** What the recogniser reported on the last go, for testers */
export const recognitionLog = () => log.join(' · ');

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
