/**
 * Makes WaiWai's tap reaction: a short cute meow (ElevenLabs sound effects) and a "meowing" pose of the
 * home-screen cat (OpenAI image edit, with the current cat as the reference).
 *   node scripts/make-cat-meow.js [count]
 * Writes art-test/cat/meow-<style>.mp3 and art-test/cat/cat-<pose>-<n>.png. Keys come from .env.local.
 */
/* global __dirname, Buffer */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'art-test', 'cat');
const COUNT = Number(process.argv[2] || 2);
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const keyOf = (name) => env.match(new RegExp(`^${name}=(.*)$`, 'm'))[1].trim();

/** Meow styles to try: art-test/cat/meow-<name>.mp3 (the first two runs made meow-1 and meow-2 from the first one) */
const SOUNDS = {
  plain: 'A single short, cute, friendly meow from a young house cat. Clean recording, no background noise, no music.',
  kitten: 'A tiny, soft, high-pitched kitten mew, very short and sweet. Clean close-up recording, no background noise, no music.',
  chirpy: 'A happy little chirping trill-meow from a friendly cat greeting its owner, short and bright. Clean recording, no background noise.',
  questioning: 'A short, curious, rising meow from a cute cat, like asking a question: mrrow? Clean recording, no background noise, no music.',
  cartoon: 'A cute cartoon cat meow for a children’s app, clear and charming, short. Clean studio recording, no background noise, no music.',
};

/** Cat poses to make, each with the current awake cat as the reference: art-test/cat/cat-<name>-<n>.png */
const POSES = {
  meow: `The same calico cat as the reference picture, in exactly the same art style, colours, collar and proportions,
sitting in the same pose and facing the viewer, but now meowing happily: mouth wide open, eyes squeezed shut in a big smile,
ears perked up, and her RIGHT front paw raised as if waving hello. Correct cat anatomy: she has exactly four legs.
The raised paw is one of her two front legs, so only ONE front paw stays on the ground, plus her back feet. Keep the whole cat in the picture, the same size in the frame.
Plain transparent background, no shadow, no text.`,
  tickled: `The same calico cat as the reference picture, in exactly the same art style, colours, collar and proportions,
sitting in the same spot and facing the viewer, but now it has been tickled too much: it sits up on its haunches and
BOTH front legs are lifted up to its face, the front paws pressed over its eyes. Correct cat anatomy: the cat has exactly four
legs, so NO front paws are on the ground; only the back legs and back feet touch the ground. It is giggling bashfully, cheeks blushing pink, ears folded back a little, tail curled around its feet.
It looks embarrassed and happy, like "stop, that tickles!". Keep the whole cat in the picture, the same size in the frame.
Plain transparent background, no shadow, no text.`,
};

async function meow(name, text) {
  const out = path.join(OUT, `meow-${name}.mp3`);
  if (fs.existsSync(out)) return `${path.basename(out)}: already made`;
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_64', {
    method: 'POST',
    headers: { 'xi-api-key': keyOf('ELEVENLABS_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, duration_seconds: 1, prompt_influence: 0.6 }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  return `${path.basename(out)}: made`;
}

async function pose(name, n) {
  const out = path.join(OUT, `cat-${name}-${n}.png`);
  if (fs.existsSync(out)) return `${path.basename(out)}: already made`;
  const form = new FormData();
  form.append('model', 'chatgpt-image-latest');
  form.append('prompt', POSES[name]);
  form.append('size', '1024x1536');
  form.append('quality', 'medium');
  form.append('background', 'transparent');
  const ref = path.join(ROOT, 'assets', 'mascot', 'cat-awake.png');
  form.append('image[]', new Blob([fs.readFileSync(ref)], { type: 'image/png' }), 'cat-awake.png');
  const res = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: { Authorization: `Bearer ${keyOf('OPENAI_API_KEY')}` },
    body: form,
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${body.error?.message ?? ''}`);
  fs.writeFileSync(out, Buffer.from(body.data[0].b64_json, 'base64'));
  return `${path.basename(out)}: made`;
}

fs.mkdirSync(OUT, { recursive: true });
const jobs = [];
for (let i = 1; i <= COUNT; i++) {
  for (const name of Object.keys(POSES)) jobs.push(pose(name, i).catch((e) => `${name} ${i}: FAILED ${e.message}`));
}
for (const [name, text] of Object.entries(SOUNDS)) {
  if (name === 'plain') continue; // made as meow-1 and meow-2
  jobs.push(meow(name, text).catch((e) => `meow ${name}: FAILED ${e.message}`));
}
Promise.all(jobs).then((r) => console.log(r.join('\n')));
