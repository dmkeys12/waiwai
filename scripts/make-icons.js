/**
 * Trial: custom illustrated lesson icons in the style of the app icon (flat colours, bold dark
 * outline, simple shapes that read at 30-40px), to replace the emoji on Learn.
 *   node scripts/make-icons.js [versions]             lesson and section icons (default 2 versions each)
 *   node scripts/make-icons.js [versions] --words     word pictures for new-word cards and picture questions
 *     --painted       in the painted style of the World scenes instead of the flat app-icon style
 *     --character     in the style of WaiWai's face and the World characters (Ah Yan), without their backgrounds
 *     --only=a,b,c    just these ids
 *   node scripts/make-icons.js [versions] --all --character
 *     every section, lesson and word picture still to draw (from art-test/art-list.json, made by
 *     scripts/art-list.js; what to draw comes from scripts/icon-specs.js). Ones already in assets are skipped.
 * Writes art-test/icons/ or art-test/words/<id>-<n>.png (transparent, 1024 square). Ones already made are skipped.
 * Uses OPENAI_API_KEY from .env.local, with assets/icon.png as the style reference.
 * About $0.035 per image at medium quality.
 */
/* global __dirname, Buffer */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ALL = process.argv.includes('--all');
const WORDS = process.argv.includes('--words');
const PAINTED = process.argv.includes('--painted');
const CHARACTER = process.argv.includes('--character');
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const OUT = path.join(ROOT, 'art-test', (WORDS ? 'words' : 'icons') + (PAINTED ? '-painted' : CHARACTER ? '-character' : ''));
const VERSIONS = Number(process.argv.find((a) => /^\d+$/.test(a)) || 2);
const key = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!key) throw new Error('No OPENAI_API_KEY in .env.local');

const STYLE = `Make one small app icon illustration in EXACTLY the art style of the reference picture (the WaiWai app icon):
flat solid colours with at most one soft highlight, thick rounded dark-brown outlines (#3B2A22), chunky simple
shapes, cute and friendly, no fine detail. It must stay clear and recognisable when shown tiny, at 32 pixels.
Draw ONLY the object described, centred, filling about 80% of the square, on a fully transparent background.
No teal square, no frame, no circle behind it, no shadow, no text, no letters.`;

/** Section 1 and Unit 1's lessons (the emoji each one replaces) */
const ICONS = [
  { id: 'section-first-words', was: '🌱', what: 'A small green sprout with two round leaves, growing from a little mound of brown soil.' },
  { id: 'hello', was: '👋', what: 'A friendly open hand waving hello, palm facing us, warm peach skin, with two short curved motion lines beside it.' },
  { id: 'thanks', was: '🙏', what: 'Two hands pressed together palm to palm in a polite thank-you gesture, warm peach skin, with three tiny sparkles above.' },
  { id: 'yes-no', was: '👍', what: 'Two round speech-bubble badges side by side, slightly overlapping: a green one with a white tick, and a coral-red one with a white cross.' },
  { id: 'sorry', was: '🙇', what: 'The calico cat from the reference (orange and dark-brown patches, orange collar with a gold paw tag), seen from the FRONT, facing us: head tilted down apologetically, ears drooping, eyes closed, both front paws pressed together under her chin, a small sweat drop. Her whole face must be clearly visible.' },
  { id: 'cafe-review', was: '☕', what: 'A Hong Kong cha chaan teng milk tea: a thick white ceramic cup on a saucer, full of caramel-coloured milk tea, with two wisps of steam rising.' },
];

/**
 * Word pictures (replacing the emoji in src/languages/yue/pictures.ts). Each must point at ONE word, so
 * near neighbours get clearly different pictures: thanks for a gift vs for a service; yes vs good vs
 * no problem; no vs don't.
 */
const WORD_PICS = [
  { id: 'neihou', was: '🤝', what: 'Two friendly hands meeting in a handshake, warm peach skin, with a tiny heart above. (Means: hello.)' },
  { id: 'zousan', was: '🌅', what: 'A bright orange morning sun rising over two soft green hills, with short sun rays. (Means: good morning.)' },
  { id: 'baaibaai', was: '👋', what: 'A small open doorway on the left and a hand waving goodbye on the right, with motion lines. (Means: bye.)' },
  { id: 'doze', was: '🎁', what: 'A wrapped present: a red gift box with a gold ribbon and a big bow. (Means: thank you for a gift.)' },
  { id: 'mgoi', was: '🛎️', what: 'A hand holding out a cup of tea on a small tray, as if a waiter is serving it. (Means: thank you for a service.)' },
  { id: 'msaihaakhei', was: '😊', what: 'A round, simple smiling face (NOT a cat, NOT an animal: a plain yellow emoji-style face) with rosy cheeks, and two open hands beside it, palms up, in a warm "no need to thank me" gesture. (Means: you’re welcome.)' },
  { id: 'hai', was: '✅', what: 'A round green badge with a big white tick in it. (Means: yes.)' },
  { id: 'mhai', was: '❌', what: 'A round coral-red badge with a big white cross in it. (Means: no, it is not.)' },
  { id: 'hou', was: '👍', what: 'A hand giving a thumbs up, warm peach skin, with two small sparkles. (Means: good / OK.)' },
  { id: 'mhou', was: '🙅', what: 'A hand held up with the palm facing us in a firm "stop, don’t" gesture, inside a red circle with a diagonal line. (Means: don’t / not good.)' },
  { id: 'deoimzyu', was: '🙇', what: 'The calico cat from the reference (orange and dark-brown patches, orange collar with a gold paw tag), seen from the FRONT, facing us: head tilted down apologetically, ears drooping, eyes closed, both front paws pressed together under her chin, a small sweat drop. Her whole face must be clearly visible. (Means: sorry.)' },
  { id: 'moumantai', was: '👌', what: 'A hand making the OK sign (thumb and finger in a circle), warm peach skin, with a small star. (Means: no problem.)' },
  { id: 'mousi', was: '😌', what: 'A plain round yellow emoji-style face (NOT a cat, NOT an animal) with eyes gently closed, a relaxed little smile and a small puff of breath, as if saying "phew, I’m fine". (Means: it’s nothing / I’m OK.)' },
];

/** The World scenes' look: soft painted light, no thick outlines (references: the café and the home scene) */
const STYLE_PAINTED = `Make one small picture of a single object in EXACTLY the painted art style of the reference pictures
(WaiWai's World scenes): soft painted illustration, warm golden light, gentle shading and highlights, rich natural colours,
cosy and friendly. NO thick black outlines (soft painted edges, or a thin warm-brown line at most). Keep the shape simple
and bold so it stays clear and recognisable when shown small, at 60 pixels: one object, no clutter, no scenery.
Centred, filling about 80% of the square, on a fully transparent background. No frame, no circle behind it, no text, no letters.`;
/** The characters' look: WaiWai's face and Ah Yan, cut out (no scenery) */
const STYLE_CHARACTER = `Make one small picture of a single object in EXACTLY the art style of the reference characters
(WaiWai the calico cat's face, and Ah Yan, the young woman): the same clean, soft, slightly anime-like illustration,
with fine warm-brown line art, soft smooth shading, gentle warm highlights, clear friendly colours and a cute, cosy feel.
Draw it like an object from their world, in their style: NOT flat clip-art, NOT a thick-outlined sticker, NOT photo-real.
Keep the shape simple and bold so it stays clear and recognisable when shown small, at 60 pixels: one object, no clutter,
no scenery. Centred, filling about 80% of the square, on a fully transparent background. No frame, no circle, no text.`;
const CHARACTER_REFS = [path.join(ROOT, 'assets', 'mascot', 'cat-face.png'), path.join(ROOT, 'assets', 'world', 'ahyan', 'ahyan-happy.webp')];
const PAINTED_REFS = [path.join(ROOT, 'assets', 'world', 'cafe.webp'), path.join(ROOT, 'assets', 'world', 'home.webp')];

async function paint(icon) {
  const dir = icon.out ?? OUT;
  const outs = Array.from({ length: VERSIONS }, (_, i) => path.join(dir, `${icon.id}-${i + 1}.png`));
  if (outs.every((o) => fs.existsSync(o))) return `${icon.id}: already made`;
  const form = new FormData();
  form.append('model', 'chatgpt-image-latest');
  const digits = /allowed/.test(icon.what) ? '\nException: show exactly the digits or symbol the description allows, nothing else written.' : '';
  form.append('prompt', `${PAINTED ? STYLE_PAINTED : CHARACTER ? STYLE_CHARACTER : STYLE}${digits}\n\nThe object: ${icon.what}`);
  form.append('size', '1024x1024');
  form.append('quality', 'medium');
  form.append('background', 'transparent');
  form.append('n', String(VERSIONS));
  for (const ref of PAINTED ? PAINTED_REFS : CHARACTER ? CHARACTER_REFS : [path.join(ROOT, 'assets', 'icon.png')]) {
    form.append('image[]', new Blob([fs.readFileSync(ref)], { type: ref.endsWith('.webp') ? 'image/webp' : 'image/png' }), path.basename(ref));
  }
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form });
    const body = await res.json().catch(() => ({}));
    if (res.ok) {
      body.data.forEach((d, i) => fs.writeFileSync(outs[i], Buffer.from(d.b64_json, 'base64')));
      return `${icon.id}: made ${body.data.length}`;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      await new Promise((r) => setTimeout(r, 15000 * attempt));
      continue;
    }
    throw new Error(`${icon.id}: ${res.status} ${(body.error?.message ?? '').slice(0, 200)}`);
  }
}

/** --all: everything from art-test/art-list.json that isn't in the app yet */
function allJobs() {
  const { iconSpec, wordSpec, EXTRA_ICONS } = require('./icon-specs');
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'art-test', 'art-list.json'), 'utf8'));
  const done = new Set(['s1', 'u1-l1', 'u1-l2', 'u1-l3', 'u1-l4', 'u1-l5']);
  const iconsOut = path.join(ROOT, 'art-test', 'icons-character');
  const wordsOut = path.join(ROOT, 'art-test', 'words-character');
  return [
    ...[...list.sections, ...list.lessons].filter((i) => !done.has(i.id)).map((i) => ({ id: i.id, what: iconSpec(i), out: iconsOut })),
    ...EXTRA_ICONS.map((i) => ({ ...i, out: iconsOut })),
    ...list.words.filter((w) => !fs.existsSync(path.join(ROOT, 'assets', 'words', `${w.id}.webp`))).map((w) => ({ id: w.id, what: wordSpec(w), out: wordsOut })),
  ];
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  for (const d of ['icons-character', 'words-character']) fs.mkdirSync(path.join(ROOT, 'art-test', d), { recursive: true });
  // three at a time
  const queue = (ALL ? allJobs() : WORDS ? WORD_PICS : ICONS).filter((i) => !ONLY || ONLY.includes(i.id));
  const total = queue.length;
  console.log(`${total} to draw`);
  const results = [];
  await Promise.all(
    // the account allows 20 reference images a minute (2 per request), so only a few at once
    Array.from({ length: ALL ? 2 : 3 }, async () => {
      for (let icon = queue.shift(); icon; icon = queue.shift()) {
        try {
          results.push(await paint(icon));
        } catch (e) {
          results.push(`FAILED ${e.message}`);
        }
        console.log(`[${results.length}/${total}] ${results[results.length - 1]}`);
      }
    }),
  );
}

main();
