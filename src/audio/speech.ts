import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { clipKey, voiceFor } from './cast';
import { CLIPS } from './clips';
import { MOUTHS } from './mouths';

/**
 * Cantonese audio. Lines are played from recordings made with ElevenLabs (assets/audio,
 * listed in clips.ts, voices chosen in cast.ts). Anything without a recording, such as
 * a line with the learner's own name, falls back to the device's text-to-speech.
 */

export type Voice = Speech.Voice;

/** Whose voice a line should sound like */
export type VoiceGender = 'female' | 'male';

/**
 * Known male Cantonese voices: Microsoft WanLung (Edge, natural) and Danny (Windows),
 * plus any voice whose name says it's male. Most devices only have female Cantonese voices.
 */
const MALE_NAME = /wanlung|danny|male|男/i;

export function isMaleVoice(v: Voice): boolean {
  return MALE_NAME.test(v.name) || MALE_NAME.test(v.identifier);
}

/**
 * When men would otherwise share the main (usually female) voice, they speak it at this
 * lower pitch. Android's Cantonese voices have code names (e.g. yue-hk-x-yud), so the app
 * can't tell which are male; the user can pick one under Settings › Voice for men.
 */
export const MALE_FALLBACK_PITCH = 0.55;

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
  /** 'male' uses `maleVoiceId`, else a male voice if the device has one, else a lower pitch */
  gender?: VoiceGender;
  maleVoiceId?: string | null;
  /** Who's speaking: a World character id. Leave out for lessons and the learner's own lines. */
  who?: string;
  /** Use the device's own voice even when there's a recording (Settings uses this to test it) */
  deviceVoice?: boolean;
  onDone?: () => void;
}

/** Which voice (and pitch) a line will use. Exported so Settings can describe it. */
export function pickVoice(voices: Voice[], opts: SpeakOptions): { voice?: Voice; pitch: number } {
  const main = voices.find((v) => v.identifier === opts.voiceId) ?? voices[0];
  if (opts.gender !== 'male') return { voice: main, pitch: 1 };
  const male = voices.find((v) => v.identifier === opts.maleVoiceId) ?? voices.find(isMaleVoice);
  // a chosen voice that's also the main voice still needs to sound different, so deepen it
  if (!male || male.identifier === main?.identifier) return { voice: main, pitch: MALE_FALLBACK_PITCH };
  return { voice: male, pitch: 1 };
}

// ---------- recorded clips ----------

/**
 * Recordings for this text in this voice: the whole line, or (for several lines joined together)
 * a run of recorded pieces, each the longest run of whole sentences that has a recording.
 * Null if any part has no recording, so the line is never half recorded and half device voice.
 */
function clipsFor(who: string | undefined, text: string): number[] | null {
  const voice = voiceFor(who);
  const whole = CLIPS[clipKey(voice, text)];
  if (whole) return [whole];
  const parts = (text.match(/[^。！？!?]+[。！？!?]*/g) ?? []).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  const clips: number[] = [];
  for (let i = 0; i < parts.length; ) {
    let found = 0;
    for (let j = parts.length; j > i && !found; j--) {
      const clip = CLIPS[clipKey(voice, parts.slice(i, j).join(''))];
      if (clip) {
        clips.push(clip);
        found = j - i;
      }
    }
    if (!found) return null;
    i += found;
  }
  return clips;
}

/** Recordings are made at natural speed: Slow plays them at 75% (pitch kept), Fast a little quicker */
export function playbackRateFor(speechRate: number): number {
  if (speechRate <= 0.5) return 0.6;
  if (speechRate <= 0.7) return 0.75;
  if (speechRate >= 1) return 1.15;
  return 1;
}

/** What's being said, for a character's mouth: `levels` is how loud it is, twenty times a second, if it's been measured */
export interface Saying {
  who?: string;
  rate: number;
  levels?: string;
  /** How long the recording is, in seconds at its natural speed (a single recording only) */
  duration?: number;
  /** It's the device's voice, not a recording */
  device?: boolean;
}

const hearers = new Set<(s: Saying | null) => void>();

/** Tells you when something starts being said, and (null) when it stops */
export function onSpeech(hear: (s: Saying | null) => void): () => void {
  hearers.add(hear);
  return () => {
    hearers.delete(hear);
  };
}
const tell = (s: Saying | null) => hearers.forEach((h) => h(s));

let whoNow: string | undefined;
/** A clip that's been started, but can't be heard yet */
let starting: number | null = null;
let measured: Map<number, string> | null = null;
function levelsOf(source: number) {
  measured ??= new Map(Object.entries(MOUTHS).map(([k, levels]) => [CLIPS[k], levels]));
  return measured.get(source);
}

let player: AudioPlayer | null = null;
let queue: number[] = [];
let rateNow = 1;
/** The line is one recording (so its length is the whole line's) */
let single = false;
let finished: (() => void) | undefined;

/** Runs (once) whatever was waiting for the current line to end */
function settle() {
  const cb = finished;
  finished = undefined;
  cb?.();
}

function getPlayer(): AudioPlayer {
  if (player) return player;
  // play even when an iPhone's silent switch is on
  setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  player = createAudioPlayer(null);
  player.addListener('playbackStatusUpdate', (status) => {
    if (starting !== null && status.playing) {
      tell({ who: whoNow, rate: rateNow, levels: levelsOf(starting), duration: !single || !status.duration ? undefined : status.duration });
      starting = null;
    }
    if (!status.didJustFinish) return;
    const next = queue.shift();
    if (next !== undefined) startClip(next);
    else {
      tell(null);
      settle();
    }
  });
  return player;
}

function startClip(source: number) {
  starting = source;
  const p = getPlayer();
  p.replace(source);
  p.setPlaybackRate(rateNow, 'high');
  p.play();
}

function playClips(clips: number[], rate: number, onDone?: () => void, who?: string) {
  stopSpeaking();
  whoNow = who;
  rateNow = rate;
  finished = onDone;
  queue = clips.slice(1);
  single = clips.length === 1;
  try {
    startClip(clips[0]);
  } catch {
    settle();
  }
}

/** Speak Cantonese text (pass the characters, e.g. "你好"). */
export async function speakCantonese(text: string, opts: SpeakOptions = {}): Promise<void> {
  const clips = opts.deviceVoice ? null : clipsFor(opts.who, text);
  if (clips) {
    playClips(clips, playbackRateFor(opts.rate ?? 0.85), opts.onDone, opts.who);
    return;
  }
  stopRecording();
  const voices = await getCantoneseVoices();
  const { voice: chosen, pitch } = pickVoice(voices, opts);
  await Speech.stop();
  const ended = () => {
    tell(null);
    opts.onDone?.();
  };
  Speech.speak(text, {
    language: chosen?.language ?? 'zh-HK',
    voice: chosen?.identifier,
    rate: opts.rate ?? 0.85,
    pitch,
    onStart: () => tell({ who: opts.who, rate: 1, device: true }),
    onDone: ended,
    onStopped: ended,
    onError: ended,
  });
}

function stopRecording() {
  queue = [];
  starting = null;
  tell(null);
  if (player) {
    try {
      player.pause();
    } catch {}
  }
  settle();
}

/** Play a bundled sound effect (e.g. WaiWai's meow) on the same player, so it never talks over speech */
export function playSound(source: number) {
  playClips([source], 1);
}

let effects: AudioPlayer | null = null;
let effectsOn = true;

/** Settings › Sound effects: when off, interface sounds stay quiet (the app keeps this in step with the setting) */
export function setEffectsEnabled(on: boolean) {
  effectsOn = on;
}

/**
 * Play a short interface sound (e.g. Chat's message ping) on its own player, so it never cuts off speech.
 * Follows Settings › Sound effects, except sounds that are part of the activity itself (`always`, e.g. a ringing phone).
 */
export function playEffect(source: number, volume = 0.6, opts: { always?: boolean } = {}) {
  if (!effectsOn && !opts.always) return;
  try {
    if (!effects) effects = createAudioPlayer(null);
    effects.replace(source);
    effects.volume = volume;
    void effects.seekTo(0);
    effects.play();
  } catch {}
}

/** Stop an interface sound early (e.g. the ringtone when a call is answered) */
export function stopEffect() {
  try {
    effects?.pause();
  } catch {}
}

export function stopSpeaking() {
  stopRecording();
  void Speech.stop();
}
