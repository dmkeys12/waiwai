/**
 * The pitch of a voice over time, for drawing tone lines: how high the voice is, frame by frame, from a
 * recording's samples. YIN (de Cheveigné & Kawahara, 2002) on 40 ms frames every 10 ms, after bringing the sound
 * down to about 16 kHz; quiet frames count as no voice. Then small fixes: odd single frames smoothed away, and
 * octave slips (a frame read at double or half the pitch) put back. Pure functions, so they can be tested anywhere.
 */

export interface PitchTrack {
  /** Seconds from the start, one every 10 ms */
  times: number[];
  /** The voice's pitch in Hz at each time, or null where there's no voice */
  hz: (number | null)[];
}

const TARGET_RATE = 16000;
const FRAME_S = 0.04;
const HOP_S = 0.01;
const MIN_HZ = 70;
const MAX_HZ = 450;
const YIN_THRESHOLD = 0.3;
/** With no dip under the threshold, the deepest dip still counts if it's under this */
const YIN_FALLBACK = 0.5;

export function pitchTrack(samples: Float32Array, sampleRate: number): PitchTrack {
  const { x, rate } = downsample(samples, sampleRate);
  const frame = Math.round(FRAME_S * rate);
  const hop = Math.round(HOP_S * rate);
  const maxLag = Math.min(Math.ceil(rate / MIN_HZ), frame - 1);

  const rms: number[] = [];
  for (let start = 0; start + frame <= x.length; start += hop) {
    let e = 0;
    for (let i = 0; i < frame; i++) e += x[start + i] * x[start + i];
    rms.push(Math.sqrt(e / frame));
  }
  const loud = Math.max(0, ...rms);
  const times: number[] = [];
  const hz: (number | null)[] = [];
  const d = new Float32Array(maxLag + 1);
  rms.forEach((r, f) => {
    const start = f * hop;
    times.push(start / rate);
    if (r < loud * 0.05) {
      hz.push(null);
      return;
    }
    hz.push(yin(x, start, rate, frame, d));
  });
  return { times, hz: tidy(hz) };
}

/** YIN on one frame of (downsampled) samples starting at `start`: the pitch in Hz, or null if it finds none */
function yin(x: Float32Array, start: number, rate: number, frame: number, d: Float32Array): number | null {
  const minLag = Math.floor(rate / MAX_HZ);
  const maxLag = Math.min(Math.ceil(rate / MIN_HZ), frame - 1);
  const window = frame - maxLag;
  // the difference at each lag, then normalised by the running mean (YIN steps 2 and 3)
  let sum = 0;
  d[0] = 1;
  for (let lag = 1; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = 0; i < window; i++) {
      const v = x[start + i] - x[start + i + lag];
      s += v * v;
    }
    sum += s;
    d[lag] = sum ? (s * lag) / sum : 1;
  }
  // the first dip under the threshold, at the bottom of that dip
  let best = -1;
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (d[lag] < YIN_THRESHOLD) {
      while (lag + 1 <= maxLag && d[lag + 1] < d[lag]) lag++;
      best = lag;
      break;
    }
  }
  if (best < 0) {
    for (let lag = minLag; lag <= maxLag; lag++) if (d[lag] < YIN_FALLBACK && (best < 0 || d[lag] < d[best])) best = lag;
  }
  if (best < 0) return null;
  // between samples: fit a curve through the dip and its neighbours
  const a = d[best - 1] ?? d[best];
  const b = d[best];
  const c = d[best + 1] ?? d[best];
  const shift = a + c - 2 * b ? (a - c) / (2 * (a + c - 2 * b)) : 0;
  return rate / (best + shift);
}

const downsample = (samples: Float32Array, sampleRate: number) => {
  const step = Math.max(1, Math.round(sampleRate / TARGET_RATE));
  const x = new Float32Array(Math.floor(samples.length / step));
  for (let i = 0; i < x.length; i++) {
    let s = 0;
    for (let j = 0; j < step; j++) s += samples[i * step + j];
    x[i] = s / step;
  }
  return { x, rate: sampleRate / step };
};

/**
 * For drawing as someone speaks: the pitch of the latest slice of sound from the microphone (the last 40 ms of
 * `samples`) and how loud it is, so the caller can tell voice from quiet.
 */
export function slicePitch(samples: Float32Array, sampleRate: number): { hz: number | null; rms: number } {
  const { x, rate } = downsample(samples, sampleRate);
  const frame = Math.min(x.length, Math.round(FRAME_S * rate));
  const start = x.length - frame;
  let e = 0;
  for (let i = start; i < x.length; i++) e += x[i] * x[i];
  const rms = Math.sqrt(e / (frame || 1));
  if (frame < rate / MIN_HZ + 2) return { hz: null, rms };
  return { hz: yin(x, start, rate, frame, new Float32Array(frame)), rms };
}

const median = (v: number[]) => {
  const s = [...v].sort((p, q) => p - q);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};

/** Octave slips put back against the whole track's middle pitch, then each frame smoothed with its neighbours */
function tidy(hz: (number | null)[]): (number | null)[] {
  const voiced = hz.filter((h): h is number => h !== null);
  const mid = median(voiced);
  const fixed = hz.map((h) => {
    if (h === null || !mid) return h;
    if (h > mid * 1.75) return h / 2;
    if (h < mid * 0.57) return h * 2;
    return h;
  });
  return fixed.map((h, i) => {
    if (h === null) return null;
    const near = fixed.slice(Math.max(0, i - 2), i + 3).filter((v): v is number => v !== null);
    // a voiced frame on its own is more likely noise than voice
    if (near.length < 3) return null;
    return median(near);
  });
}

/**
 * Ready to draw: just the voiced part (trimmed of quiet at each end), time from 0 to 1, and pitch in semitones
 * from the speaker's middle pitch, so a high voice and a low one can be compared. Pass `refHz` (the middle of
 * everything that speaker has said) so a single word shows how high it is; without it, the word's own middle.
 */
export function middlePitch(tracks: PitchTrack[]): number {
  return median(tracks.flatMap((t) => t.hz.filter((h): h is number => h !== null)));
}

export function toneLine(track: PitchTrack, refHz?: number): { t: number; st: number | null }[] {
  const first = track.hz.findIndex((h) => h !== null);
  let last = -1;
  track.hz.forEach((h, i) => h !== null && (last = i));
  if (first < 0 || last <= first) return [];
  const mid = refHz || median(track.hz.filter((h): h is number => h !== null));
  const t0 = track.times[first];
  const span = track.times[last] - t0 || 1;
  return track.hz.slice(first, last + 1).map((h, i) => ({
    t: (track.times[first + i] - t0) / span,
    st: h === null ? null : 12 * Math.log2(h / mid),
  }));
}

/**
 * The shape each Cantonese tone takes, on the usual 1 (low) to 5 (high) scale: where it starts and ends
 * (1: high level 55, 2: high rising 25, 3: mid level 33, 4: low falling 21, 5: low rising 23, 6: low level 22).
 */
export const TONE_SHAPES: Record<string, [number, number]> = {
  '1': [5, 5],
  '2': [2.5, 5],
  '3': [3, 3],
  '4': [2, 1],
  '5': [2, 3],
  '6': [2, 2],
};
