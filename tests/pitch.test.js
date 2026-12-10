/**
 * Finding the pitch of a voice (src/audio/pitch.ts). Run with: npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../scripts/lib/load-ts.js');
const { pitchTrack, slicePitch, toneLine } = require('../src/audio/pitch.ts');

// a voice-like sound: a note with a few overtones, its pitch moving from `from` to `to` Hz
function glide(from, to, seconds = 0.6, rate = 48000) {
  const n = Math.round(seconds * rate);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const f = from + ((to - from) * i) / n;
    phase += (2 * Math.PI * f) / rate;
    out[i] = 0.5 * Math.sin(phase) + 0.25 * Math.sin(2 * phase) + 0.12 * Math.sin(3 * phase);
  }
  return out;
}

test('finds a steady pitch', () => {
  const { hz } = pitchTrack(glide(150, 150), 48000);
  const voiced = hz.filter((h) => h !== null);
  assert.ok(voiced.length > 40);
  for (const h of voiced) assert.ok(Math.abs(h - 150) < 4, `got ${h}`);
});

test('follows a rising pitch (like tone 2)', () => {
  const line = toneLine(pitchTrack(glide(120, 200), 48000)).filter((p) => p.st !== null);
  assert.ok(line[line.length - 1].st - line[0].st > 6, 'rises by more than 6 semitones');
});

test('silence has no pitch', () => {
  const { hz } = pitchTrack(new Float32Array(48000), 48000);
  assert.ok(hz.every((h) => h === null));
});

test('a slice from the microphone: its pitch, and silence has none', () => {
  // what the analyser hands over: the last ~43 ms at 48 kHz
  const slice = glide(220, 220, 2048 / 48000);
  const { hz, rms } = slicePitch(slice, 48000);
  assert.ok(Math.abs(hz - 220) < 3, `heard ${hz}`);
  assert.ok(rms > 0.1);
  assert.ok(slicePitch(new Float32Array(2048), 48000).rms === 0);
});
