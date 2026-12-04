import { Asset } from 'expo-asset';

/**
 * A player for the web that keeps one <audio> element and changes its source, where expo-audio makes a new
 * element for each sound. Phone browsers (iOS Safari especially) only let an element play once you've tapped,
 * so a fresh element for each line in a run (a character's second and third messages) stays silent. One element,
 * unlocked by your first tap, can play line after line.
 *
 * It has just the parts of expo-audio's AudioPlayer that speech.ts uses.
 */
export interface WebStatus {
  playing: boolean;
  didJustFinish: boolean;
  duration: number;
}

// a moment of silence, played on the first tap so the element may play later without one
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

export class WebPlayer {
  private el: HTMLAudioElement;
  private listeners = new Set<(s: WebStatus) => void>();
  private unlocked = false;
  /** Playing the moment of silence: nothing to tell anyone about */
  private priming = false;

  constructor() {
    this.el = new Audio();
    this.el.preload = 'auto';
    const status = (playing: boolean, didJustFinish = false) => {
      const s = { playing, didJustFinish, duration: Number.isFinite(this.el.duration) ? this.el.duration : 0 };
      this.listeners.forEach((l) => l(s));
    };
    this.el.addEventListener('playing', () => !this.priming && status(true));
    this.el.addEventListener('pause', () => !this.priming && !this.el.ended && status(false));
    this.el.addEventListener('ended', () => {
      if (this.priming) this.priming = false;
      else status(false, true);
    });
    const unlock = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      ['pointerdown', 'touchend', 'keydown'].forEach((e) => window.removeEventListener(e, unlock, true));
      // already playing a line? Then it's unlocked
      if (!this.el.paused) return;
      this.priming = true;
      this.el.src = SILENCE;
      this.el.play().catch(() => (this.priming = false));
    };
    ['pointerdown', 'touchend', 'keydown'].forEach((e) => window.addEventListener(e, unlock, true));
  }

  addListener(_event: 'playbackStatusUpdate', fn: (s: WebStatus) => void) {
    this.listeners.add(fn);
    return { remove: () => this.listeners.delete(fn) };
  }

  replace(source: number) {
    this.priming = false;
    this.el.pause();
    this.el.src = Asset.fromModule(source).uri;
  }

  set volume(v: number) {
    this.el.volume = v;
  }

  setPlaybackRate(rate: number, _quality?: string) {
    this.el.playbackRate = rate;
    this.el.defaultPlaybackRate = rate;
    this.el.preservesPitch = true;
  }

  async seekTo(seconds: number) {
    try {
      this.el.currentTime = seconds;
    } catch {}
  }

  play() {
    this.el.play().catch(() => {});
  }

  pause() {
    this.el.pause();
  }

  /**
   * Lets go of the sound it has loaded. On an iPhone, a player still holding a sound stops the microphone
   * (speech recognition) just after it starts; one with nothing loaded doesn't.
   */
  release() {
    this.priming = false;
    this.el.pause();
    this.el.removeAttribute('src');
    try {
      this.el.load();
    } catch {}
  }
}
