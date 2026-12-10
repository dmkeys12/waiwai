import { Asset } from 'expo-asset';
import { Platform } from 'react-native';
import { releaseAudioForMic } from './speech';

/**
 * Recording yourself saying a line, to play back next to the native recording ("hear yourself"). Web only for
 * now: a MediaRecorder, played back through Web Audio (an <audio> element can leave an iPhone's speech recogniser
 * deaf afterwards). It's a go of its own, never while the recogniser is listening: on an Android phone only one
 * thing can use the microphone at a time.
 */
type Any = any;

export const canRecordSelf = () =>
  Platform.OS === 'web' && typeof window !== 'undefined' && !!(window as Any).MediaRecorder && !!navigator.mediaDevices?.getUserMedia;

let ctx: AudioContext | null = null;
const context = () => (ctx ??= new ((window as Any).AudioContext ?? (window as Any).webkitAudioContext)() as AudioContext);

export interface SelfRecorder {
  /** Stops and gives back the recording, ready to play */
  stop: () => Promise<AudioBuffer | null>;
  cancel: () => void;
}

/**
 * Starts recording. With `onSlice`, it's also handed the latest sound from the microphone about every 20 ms while
 * recording (for drawing as you speak), with the seconds since the start.
 */
export async function startSelfRecording(onSlice?: (samples: Float32Array, sampleRate: number, seconds: number) => void): Promise<SelfRecorder> {
  releaseAudioForMic();
  // its own audio context, made now while the tap still counts: one made earlier without a tap (e.g. to measure
  // sounds) stays paused, and the analyser would only hear silence until the recording stopped
  const c = onSlice ? (new ((window as Any).AudioContext ?? (window as Any).webkitAudioContext)() as AudioContext) : null;
  void c?.resume().catch(() => {});
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    void c?.close().catch(() => {});
    throw e;
  }
  let tap: (() => void) | null = null;
  if (onSlice && c) {
    void c.resume().catch(() => {});
    const source = c.createMediaStreamSource(stream);
    const analyser = c.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    const t0 = c.currentTime;
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(buf);
      onSlice(buf, c.sampleRate, c.currentTime - t0);
    }, 20);
    tap = () => {
      clearInterval(timer);
      source.disconnect();
      void c.close().catch(() => {});
    };
  }
  const R = (window as Any).MediaRecorder;
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => R.isTypeSupported?.(t));
  const rec = new R(stream, type ? { mimeType: type } : undefined);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e: Any) => e.data?.size && chunks.push(e.data);
  rec.start();
  const release = () => {
    tap?.();
    tap = null;
    stream.getTracks().forEach((t) => t.stop());
  };
  return {
    stop: () =>
      new Promise((done) => {
        rec.onstop = async () => {
          release();
          try {
            const c = context();
            const data = await new Blob(chunks, { type: rec.mimeType || 'audio/webm' }).arrayBuffer();
            done(await new Promise<AudioBuffer>((ok, fail) => c.decodeAudioData(data, ok, fail)));
          } catch {
            done(null);
          }
        };
        rec.stop();
      }),
    cancel: () => {
      try {
        rec.stop();
      } catch {}
      release();
    },
  };
}

let playing: AudioBufferSourceNode | null = null;

/** Plays a recording of yourself; onDone when it ends (or is cut off by another) */
export function playSelf(buffer: AudioBuffer, onDone?: () => void) {
  stopSelf();
  const c = context();
  void c.resume().catch(() => {});
  const s = c.createBufferSource();
  s.buffer = buffer;
  s.connect(c.destination);
  s.onended = () => {
    if (playing === s) playing = null;
    onDone?.();
  };
  playing = s;
  s.start();
}

export function stopSelf() {
  const s = playing;
  playing = null;
  if (!s) return;
  s.onended = null;
  try {
    s.stop();
  } catch {}
}

/** A bundled sound (e.g. a recorded line), decoded to samples for measuring */
export async function decodeSound(source: number): Promise<AudioBuffer> {
  const uri = Asset.fromModule(source).uri;
  const data = await (await fetch(uri)).arrayBuffer();
  const c = context();
  return new Promise<AudioBuffer>((ok, fail) => c.decodeAudioData(data, ok, fail));
}
