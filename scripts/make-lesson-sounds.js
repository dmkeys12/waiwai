/**
 * Makes the Learn lesson sound effects with ElevenLabs sound effects: right answer, wrong answer,
 * a brighter one for a streak, and a short fanfare for finishing a lesson. Two takes of each.
 *   node scripts/make-lesson-sounds.js
 * Writes art-test/sounds/<sound>-<n>.mp3 (existing files are skipped). Copy the ones you like to
 * assets/sounds/<sound>.mp3. Uses ELEVENLABS_API_KEY from .env.local.
 */
/* global __dirname, Buffer */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'art-test', 'sounds');
const key = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/^ELEVENLABS_API_KEY=(.*)$/m)[1].trim();

const SOUNDS = {
  correct: [0.7, 'A short, bright, cheerful two-note chime for a correct answer in a children’s learning app. Soft marimba or bell, rising. Clean, no background noise, no music bed.'],
  wrong: [0.6, 'A soft, gentle, low "bonk" for a wrong answer in a friendly learning app. Muted wooden thud, kind not harsh, no buzzer. Very short, clean, no background noise.'],
  streak: [0.9, 'A sparkly, bright three-note rising chime for getting several answers right in a row in a learning app. Bells and a little shimmer. Short, clean, no background noise.'],
  complete: [2.2, 'A short happy celebration fanfare for finishing a lesson in a friendly learning app: bright marimba and bells rising to a cheerful finish with a little sparkle. Clean, no voices, no background noise.'],
};

async function make(name, n, seconds, text) {
  const out = path.join(OUT, `${name}-${n}.mp3`);
  if (fs.existsSync(out)) return `${path.basename(out)}: already made`;
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_64', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, duration_seconds: seconds, prompt_influence: 0.7 }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  return `${path.basename(out)}: made`;
}

fs.mkdirSync(OUT, { recursive: true });
// one at a time: the plan allows only a few requests at once
(async () => {
  for (const [name, [seconds, text]] of Object.entries(SOUNDS)) {
    for (const n of [1, 2]) console.log(await make(name, n, seconds, text).catch((e) => `${name}-${n}: FAILED ${e.message}`));
  }
})();
