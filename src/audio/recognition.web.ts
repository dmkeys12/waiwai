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
 * Safari also stops a go itself ('aborted') before it's heard anything, when something's upset the iPhone's
 * audio (often just after a voice message has played): then it quietly tries again, up to twice, each time with
 * a new recogniser, as the old one can stay stuck.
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
/** This go: its options, when it started, whether it's heard anything, and how many times it's been tried again */
let options: Options = {};
let startedAt = 0;
let heardAny = false;
let retries = 0;
let retrying = false;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
const MAX_RETRIES = 2;
/** Whether the mic has opened for this go, and the check that it has */
let gotAudio = false;
let captureTimer: ReturnType<typeof setTimeout> | undefined;
/** How long to wait for the mic to open before trying a fresh recogniser */
const CAPTURE_MS = 2000;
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
  r.onaudiostart = mine(() => {
    gotAudio = true;
    clearTimeout(captureTimer);
    note('mic');
  });
  r.onspeechstart = mine(() => {
    heardAny = true;
    note('speech');
  });
  r.onresult = mine((ev) => {
    const list = ev.results[ev.resultIndex];
    const results = list ? Array.from(list as ArrayLike<{ transcript: string }>).map((a) => ({ transcript: a.transcript })) : [];
    heardAny = true;
    note(list?.isFinal ? 'final' : 'heard');
    if (stale) return;
    emit('result', { results, isFinal: !!list?.isFinal });
  });
  r.onerror = mine((ev) => {
    note(`error:${ev.error}@${Date.now() - startedAt}ms`);
    if (stale) return;
    // stopped by Safari, not by us (ours are stale), before you'd said anything: try again
    if (ev.error === 'aborted' && !heardAny && retries < MAX_RETRIES) {
      retrying = true;
      note('retry');
      return;
    }
    emit('error', { error: ev.error, message: ev.message ?? '' });
  });
  r.onnomatch = mine(() => {
    note('nomatch');
    if (!stale) emit('nomatch', null);
  });
  r.onend = mine(() => {
    clearTimeout(captureTimer);
    note('end');
    running = false;
    if (stale) {
      stale = false;
      retrying = false;
      if (pending) begin(pending);
      return;
    }
    if (retrying) {
      retrying = false;
      running = true;
      retryTimer = setTimeout(() => {
        retryTimer = undefined;
        running = false;
        // a new recogniser: the one Safari stopped can stay stuck
        rec = null;
        begin(options, true);
      }, 300);
      return;
    }
    emit('end', null);
  });
  return r;
}

function begin(next: Options, again = false) {
  clearTimeout(giveUp);
  clearTimeout(retryTimer);
  pending = null;
  options = next;
  startedAt = Date.now();
  heardAny = false;
  retrying = false;
  retries = again ? retries + 1 : 0;
  if (!rec) rec = make();
  rec.lang = options.lang ?? 'en-US';
  rec.interimResults = options.interimResults ?? false;
  rec.maxAlternatives = options.maxAlternatives ?? 1;
  rec.continuous = options.continuous ?? false;
  stale = false;
  running = true;
  if (!again) {
    log = [];
    note(`go ${BUILD}`);
  }
  armCapture();
  try {
    rec.start();
  } catch (e) {
    // still busy with the last go after all: a fresh one
    note(`busy:${String((e as Error)?.name ?? e)}`);
    fresh(next);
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
  armCapture();
  try {
    rec.start();
  } catch (e) {
    clearTimeout(captureTimer);
    running = false;
    note(`failed:${String((e as Error)?.name ?? e)}`);
    emit('error', { error: 'busy', message: '' });
  }
}

/**
 * Safari on an iPhone sometimes starts a go but never opens the mic (often the first go after a sound has played):
 * it hears nothing until, 40 seconds later, it reports 'audio-capture' and then starts hearing again. Waiting that
 * long looks broken, so if the mic hasn't opened soon, give up on this recogniser and start a fresh one.
 */
function armCapture() {
  clearTimeout(captureTimer);
  gotAudio = false;
  const mine = rec;
  captureTimer = setTimeout(() => {
    captureTimer = undefined;
    if (rec !== mine || !running || stale || gotAudio || heardAny) return;
    if (retries >= MAX_RETRIES) {
      note('no mic');
      return;
    }
    retries += 1;
    note(`no mic@${Date.now() - startedAt}ms`);
    fresh(options);
  }, CAPTURE_MS);
}

/** Calls off a try that's waiting to start; says if there was one */
function cancelRetry(): boolean {
  if (retryTimer === undefined) return false;
  clearTimeout(retryTimer);
  retryTimer = undefined;
  retrying = false;
  running = false;
  return true;
}

/** Which version of the app this is (set when it's built), shown with the log */
const BUILD = process.env.EXPO_PUBLIC_BUILD ?? 'dev';

export const Recognition = {
  isRecognitionAvailable: () => !!Class(),
  requestPermissionsAsync: async () => ({ granted: true }),
  start(options: Options) {
    cancelRetry();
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
    // between tries: that's the end of this go
    if (cancelRetry()) emit('end', null);
    else if (running && !stale) rec?.stop();
  },
  abort: () => {
    pending = null;
    clearTimeout(giveUp);
    clearTimeout(captureTimer);
    // between tries: nothing to stop
    if (cancelRetry()) return;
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
