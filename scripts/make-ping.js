/**
 * Makes the soft "new message" ping for Chat with ElevenLabs sound effects.
 *   node scripts/make-ping.js
 * Writes art-test/sounds/ping-<style>.mp3 (existing files are skipped). Copy the one you like to assets/sounds/ping.mp3.
 * Uses ELEVENLABS_API_KEY from .env.local.
 */
/* global __dirname, Buffer */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'art-test', 'sounds');
const key = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/^ELEVENLABS_API_KEY=(.*)$/m)[1].trim();

const STYLES = {
  soft: 'A soft, gentle single-note message notification ping, like a phone receiving a text. Short, warm, quiet. No music, no background noise.',
  bubble: 'A cute, soft bubble pop notification sound for a chat app. Very short, light and friendly. No music, no background noise.',
  chime: 'A tiny two-note rising chime for a new chat message, soft and pleasant, very short. No music, no background noise.',
};

async function make(name, text) {
  const out = path.join(OUT, `ping-${name}.mp3`);
  if (fs.existsSync(out)) return `${path.basename(out)}: already made`;
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_64', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, duration_seconds: 0.6, prompt_influence: 0.7 }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  return `${path.basename(out)}: made`;
}

fs.mkdirSync(OUT, { recursive: true });
Promise.all(Object.entries(STYLES).map(([n, t]) => make(n, t).catch((e) => `${n}: FAILED ${e.message}`))).then((r) => console.log(r.join('\n')));
