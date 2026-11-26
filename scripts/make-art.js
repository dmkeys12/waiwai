/**
 * Paints new World art with the OpenAI image API, in the style of the existing pictures.
 *   node scripts/make-art.js            maps, place backgrounds and happy characters
 *   node scripts/make-art.js --faces    the calm, puzzled and waving versions of each character
 * What to paint is listed in scripts/art-specs.js. Output goes to art-test/ for review (not committed);
 * pictures already made are skipped. Uses OPENAI_API_KEY from .env.local.
 */
const fs = require('fs');
const path = require('path');
const { MAPS, MAP_PROMPT, PLACES, BG_PROMPT, CHAR_PROMPT, SAME, EXPRESSIONS } = require('./art-specs');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'art-test');
const WORLD = path.join(ROOT, 'assets', 'world');
const MODEL = 'chatgpt-image-latest';
const FACES = process.argv.includes('--faces');

const key = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!key) throw new Error('No OPENAI_API_KEY in .env.local');

async function paint({ file, size, refs, prompt }) {
  const out = path.join(OUT, file);
  if (fs.existsSync(out)) return 'skipped';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  for (let attempt = 1; attempt <= 3; attempt++) {
    const form = new FormData();
    form.append('model', MODEL);
    form.append('prompt', prompt);
    form.append('size', size);
    form.append('quality', 'high');
    for (const ref of refs) {
      const buf = fs.readFileSync(ref);
      form.append('image[]', new Blob([buf], { type: ref.endsWith('.png') ? 'image/png' : 'image/webp' }), path.basename(ref));
    }
    const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form });
    const body = await res.json().catch(() => ({}));
    if (res.ok) {
      fs.writeFileSync(out, Buffer.from(body.data[0].b64_json, 'base64'));
      return 'made';
    }
    const msg = `${res.status} ${body.error?.message ?? ''}`.slice(0, 200);
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      await new Promise((r) => setTimeout(r, 15000 * attempt));
      continue;
    }
    throw new Error(msg);
  }
}

function jobs() {
  if (FACES) {
    return PLACES.flatMap((p) =>
      Object.entries(EXPRESSIONS).map(([face, how]) => ({
        file: `${p.id}/${face}.png`,
        size: '1024x1536',
        refs: [path.join(OUT, p.id, 'happy.png'), path.join(WORLD, p.gender === 'male' ? `kit/kit-${face === 'wave' ? 'happy' : face}.webp` : `ahyan/ahyan-${face}.webp`)],
        prompt: `${SAME}\n${how}`,
      })),
    );
  }
  return [
    ...MAPS.map((m) => ({ file: `maps/${m.id}.png`, size: '1024x1536', refs: [path.join(WORLD, 'map-town.webp')], prompt: MAP_PROMPT(m.scene) })),
    ...PLACES.flatMap((p) => [
      { file: `${p.id}/bg.png`, size: '1536x1024', refs: [path.join(WORLD, 'home.webp')], prompt: BG_PROMPT(p.setting) },
      {
        file: `${p.id}/happy.png`,
        size: '1024x1536',
        refs: [path.join(WORLD, p.gender === 'male' ? 'kit/kit-happy.webp' : 'ahyan/ahyan-happy.webp')],
        prompt: CHAR_PROMPT(p.character),
      },
    ]),
  ];
}

async function main() {
  const queue = jobs();
  const total = queue.length;
  let done = 0;
  const failed = [];
  async function worker() {
    for (let j = queue.shift(); j; j = queue.shift()) {
      try {
        const r = await paint(j);
        console.log(`${++done}/${total} ${j.file}: ${r}`);
      } catch (e) {
        failed.push(`${j.file}: ${e.message}`);
        console.log(`${++done}/${total} ${j.file}: FAILED ${e.message}`);
      }
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  if (failed.length) console.log(`\n${failed.length} failed:\n- ${failed.join('\n- ')}`);
}

main();
