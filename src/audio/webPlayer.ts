import { Platform } from 'react-native';
import { Asset } from 'expo-asset';

/**
 * A player for the web, with just the parts of expo-audio's AudioPlayer that speech.ts uses.
 *
 * It plays through Web Audio rather than an <audio> element. On an iPhone, once an <audio> element has played a
 * line, Safari's speech recogniser can sit deaf for 20 to 60 seconds the next time it listens (WebKit bug 321436;
 * testers' logs showed the same). Web Audio, paused before listening (release), doesn't upset it.
 *
 * Phone browsers only let sound play once you've tapped: the one Web Audio context all players share is started
 * on your first tap, and after that can play line after line, and start again after being paused for the mic.
 *
 * Slowed-down lines (a rate other than 1) still use an <audio> element: Web Audio can only slow a sound by
 * lowering its pitch, where the element keeps the voice as it is.
 */
export interface WebStatus {
  playing: boolean;
  didJustFinish: boolean;
  duration: number;
}

type Ctx = AudioContext;
let ctx: Ctx | null = null;
function context(): Ctx | null {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const C = (window as any).AudioContext ?? (window as any).webkitAudioContext;
  if (!C) return null;
  ctx = new C() as Ctx;
  return ctx;
}

// started on the first tap (with a moment of silence, which is what an iPhone wants to see)
const UNLOCK_EVENTS = ['pointerdown', 'touchend', 'keydown'];
function unlock() {
  const c = context();
  if (!c) return;
  UNLOCK_EVENTS.forEach((e) => window.removeEventListener(e, unlock, true));
  void c.resume().catch(() => {});
  try {
    const s = c.createBufferSource();
    s.buffer = c.createBuffer(1, 1, 22050);
    s.connect(c.destination);
    s.start();
  } catch {}
}
// on the web only: in the phone apps there's a window, but nothing to listen to on it (this ran as the Android app
// opened, and closed it straight away)
const PAGE = Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.addEventListener === 'function';
if (PAGE) UNLOCK_EVENTS.forEach((e) => window.addEventListener(e, unlock, true));

/**
 * Nothing plays while the app is out of sight (you've switched to another app, or locked the phone): Web Audio is
 * paused, and so is any slowed-down line, and both carry on where they were when you come back.
 */
const elements = new Set<HTMLAudioElement>();
let away: { ctx: boolean; els: HTMLAudioElement[] } | null = null;
function hide() {
  if (away) return;
  away = { ctx: ctx?.state === 'running', els: [...elements].filter((el) => !el.paused) };
  void ctx?.suspend().catch(() => {});
  away.els.forEach((el) => el.pause());
}
function show() {
  if (!away) return;
  const was = away;
  away = null;
  if (was.ctx) void ctx?.resume().catch(() => {});
  was.els.forEach((el) => void el.play().catch(() => {}));
}
if (PAGE && typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? hide() : show()));
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', () => document.visibilityState !== 'hidden' && show());
  window.addEventListener('blur', () => document.visibilityState === 'hidden' && hide());
}

/** Each sound fetched and decoded once */
const buffers = new Map<string, Promise<AudioBuffer>>();
function load(c: Ctx, uri: string): Promise<AudioBuffer> {
  let b = buffers.get(uri);
  if (!b) {
    b = fetch(uri)
      .then((r) => r.arrayBuffer())
      .then((data) => new Promise<AudioBuffer>((ok, fail) => c.decodeAudioData(data, ok, fail)));
    // a failure isn't kept: try again next time
    b.catch(() => buffers.delete(uri));
    buffers.set(uri, b);
  }
  return b;
}

export class WebPlayer {
  private listeners = new Set<(s: WebStatus) => void>();
  private uri: string | null = null;
  private rate = 1;
  private vol = 1;
  /** Play over and over until paused (Web Audio loops it without a gap) */
  loop = false;
  private gain: GainNode | null = null;
  private source: AudioBufferSourceNode | null = null;
  /** Which go this is: anything from an earlier one (a sound still loading, an end) is ignored */
  private go = 0;
  /** For slowed-down lines */
  private el: HTMLAudioElement | null = null;

  private status(playing: boolean, didJustFinish = false, duration = 0) {
    const s = { playing, didJustFinish, duration };
    this.listeners.forEach((l) => l(s));
  }

  addListener(_event: 'playbackStatusUpdate', fn: (s: WebStatus) => void) {
    this.listeners.add(fn);
    return { remove: () => this.listeners.delete(fn) };
  }

  private stopSound() {
    this.go += 1;
    if (this.source) {
      try {
        this.source.onended = null;
        this.source.stop();
      } catch {}
      this.source = null;
    }
    this.el?.pause();
  }

  replace(source: number) {
    this.stopSound();
    this.uri = Asset.fromModule(source).uri;
    const c = context();
    // start loading it now
    if (c && this.uri) load(c, this.uri).catch(() => {});
  }

  set volume(v: number) {
    this.vol = v;
    if (this.gain) this.gain.gain.value = v;
    if (this.el) this.el.volume = v;
  }

  setPlaybackRate(rate: number, _quality?: string) {
    this.rate = rate;
  }

  // every sound plays from the start
  async seekTo(_seconds: number) {}

  play() {
    const uri = this.uri;
    if (!uri) return;
    const c = context();
    if (this.rate !== 1 || !c) {
      this.playElement(uri);
      return;
    }
    const go = this.go;
    if (away) away.ctx = true;
    else void c.resume().catch(() => {});
    load(c, uri)
      .then((buffer) => {
        if (go !== this.go) return;
        if (!this.gain) {
          this.gain = c.createGain();
          this.gain.connect(c.destination);
        }
        this.gain.gain.value = this.vol;
        const s = c.createBufferSource();
        s.buffer = buffer;
        s.loop = this.loop;
        s.connect(this.gain);
        s.onended = () => {
          if (go !== this.go) return;
          this.source = null;
          this.status(false, true, buffer.duration);
        };
        this.source = s;
        s.start();
        this.status(true, false, buffer.duration);
      })
      .catch(() => {
        // couldn't load or decode it: say it's finished, so whatever was waiting for it carries on
        if (go === this.go) this.status(false, true);
      });
  }

  private playElement(uri: string) {
    if (!this.el) {
      const el = new Audio();
      el.preload = 'auto';
      elements.add(el);
      el.addEventListener('playing', () => this.status(true, false, Number.isFinite(el.duration) ? el.duration : 0));
      el.addEventListener('ended', () => this.status(false, true, Number.isFinite(el.duration) ? el.duration : 0));
      this.el = el;
    }
    const el = this.el;
    el.src = uri;
    el.volume = this.vol;
    el.playbackRate = this.rate;
    el.defaultPlaybackRate = this.rate;
    el.preservesPitch = true;
    if (away) {
      away.els.push(el);
      return;
    }
    el.play().catch(() => this.status(false, true));
  }

  pause() {
    const was = !!this.source || (this.el && !this.el.paused);
    this.stopSound();
    if (was) this.status(false);
  }

  /**
   * Before the mic: stops any sound and pauses Web Audio (and lets go of a slowed-down line), so the iPhone's
   * speech recogniser can hear. play() starts Web Audio again.
   */
  release() {
    this.stopSound();
    if (this.el) {
      this.el.removeAttribute('src');
      try {
        this.el.load();
      } catch {}
    }
    void ctx?.suspend().catch(() => {});
  }
}
