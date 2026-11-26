/**
 * Makes the incoming-call ringtone for Chat calls with ElevenLabs sound effects.
 *   node scripts/make-ringtone.js
 * Writes art-test/sounds/ringtone-<style>.mp3 (existing files are skipped). Copy the one you like to assets/sounds/ringtone.mp3.
 * Uses ELEVENLABS_API_KEY from .env.local.
 */
/* global __dirname, Buffer */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'art-test', 'sounds');
const key = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/^ELEVENLABS_API_KEY=(.*)$/m)[1].trim();

const STYLES = {
  modern: 'A friendly modern mobile phone ringtone: a soft, bright marimba melody ringing twice, clean and cheerful. No voices, no background noise.',
  classic: 'A classic phone ringing: two bright electronic ring-ring bursts with a short pause between, clean recording. No voices, no background noise.',
};

async function make(name, text) {
  const out = path.join(OUT, `ringtone-${name}.mp3`);
  if (fs.existsSync(out)) return `${path.basename(out)}: already made`;
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_64', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, duration_seconds: 4, prompt_influence: 0.6 }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  return `${path.basename(out)}: made`;
}

fs.mkdirSync(OUT, { recursive: true });
Promise.all(Object.entries(STYLES).map(([n, t]) => make(n, t).catch((e) => `${n}: FAILED ${e.message}`))).then((r) => console.log(r.join('\n')));
