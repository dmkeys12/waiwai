/**
 * Repaints the Mong Kok map in the style of the other three maps (all used as references):
 * golden hour rather than night, fewer people, same five places with blank signboards.
 *   node scripts/remake-mongkok-map.js [count]
 * Writes art-test/maps/map-mongkok-v2-<n>.png. Uses OPENAI_API_KEY from .env.local.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const WORLD = path.join(ROOT, 'assets', 'world');
const OUT = path.join(ROOT, 'art-test', 'maps');
const COUNT = Number(process.argv[2] || 2);
const key = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();

const PROMPT = `Paint a new illustrated map in exactly the same art style as the three reference maps: ONE single continuous
bright, clean, cheerful isometric bird's-eye illustration with soft lighting, clear shapes and plenty of open space (never split into panels).
Match their level of detail: tidy and easy to read, not cluttered.
The scene: a street corner in Mong Kok, Kowloon, Hong Kong, at golden hour in the late afternoon: warm sunlight, a pink and orange sky,
and colourful neon signs just starting to glow (signs blank, no letters). Only a few people walking, a red taxi or two and a green minibus,
wide pavements and a pedestrian crossing.
Five places, spread around the picture with streets between them, each clearly separate:
(1) top left: a red taxi rank with a small covered shelter and two red taxis waiting;
(2) top right: an old-style cinema with a big marquee;
(3) middle left: a street snack stall under a striped awning, with steaming pots;
(4) middle right: a small electronics shop with phones in the window;
(5) bottom centre: a bright hair salon with big mirrors and a barber pole.
Important: each of the five places has one large, blank, cream-coloured signboard with a gold border on its front, like the blank
signboards in the references, clearly visible, level and facing the viewer, not covered by anything. Leave the signboards completely empty.
No text, no letters, no numbers and no logos anywhere in the picture.`;

async function paint(n) {
  const out = path.join(OUT, `map-mongkok-v2-${n}.png`);
  if (fs.existsSync(out)) return `${path.basename(out)}: already made`;
  const form = new FormData();
  form.append('model', 'chatgpt-image-latest');
  form.append('prompt', PROMPT);
  form.append('size', '1024x1536');
  form.append('quality', 'high');
  for (const f of ['map.webp', 'map-town.webp', 'map-island.webp']) {
    form.append('image[]', new Blob([fs.readFileSync(path.join(WORLD, f))], { type: 'image/webp' }), f);
  }
  const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form });
  const body = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${body.error?.message ?? ''}`);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(out, Buffer.from(body.data[0].b64_json, 'base64'));
  return `${path.basename(out)}: made`;
}

Promise.all(Array.from({ length: COUNT }, (_, i) => paint(i + 1).catch((e) => `${i + 1}: FAILED ${e.message}`))).then((r) => console.log(r.join('\n')));
