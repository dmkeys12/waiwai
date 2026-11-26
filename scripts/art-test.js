/**
 * Art test: generates new World art in the same style as the existing pictures, using them as references.
 *   node scripts/art-test.js            make whatever in JOBS is missing
 * Writes PNGs to art-test/ (not committed) for review. Uses OPENAI_API_KEY from .env.local.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'art-test');
const WORLD = path.join(ROOT, 'assets', 'world');
const MODELS = ['chatgpt-image-latest', 'gpt-image-2'];

const JOBS = [
  {
    file: 'grandma-flat-v2.png',
    size: '1536x1024',
    refs: ['home.webp'],
    prompt: `Paint a new background that matches the reference image's art style exactly: a clean, bright anime-style background
with simple shapes, smooth flat colours and soft gradients, warm sunny afternoon light with soft window-shadow patterns on the wall,
not too much fine detail or texture, and not dark.
The scene: a Hong Kong grandmother's flat, ready for Sunday family dinner.
Composition (important), laid out like the reference: a wide wooden dining table runs across the whole lower third of the picture,
seen from the front at table height, with just a few home-cooked Cantonese dishes on it (a steamed fish, a bowl of soup, a plate of choi sum,
some rice bowls and chopsticks). Behind it, the middle of the picture is a plain, uncluttered wall where a person will later stand.
Around the edges only: a wooden cabinet with a few framed family photos, a red Chinese calendar, a potted plant,
and a window with a sunny view of Hong Kong tower blocks.
No people, no animals, no text, no letters, no signs.`,
  },
  {
    file: 'grandma-happy-v2.png',
    size: '1024x1536',
    refs: ['ahyan/ahyan-happy.webp'],
    prompt: `Draw a new character that matches the reference image's art style exactly: clean anime-style line art,
smooth flat colours with soft simple shading, minimal texture, a friendly, slightly stylised face (not realistic, only a few soft lines for age),
waist-up, on a plain pure white background.
The character: a kind Hong Kong grandmother (嫲嫲) in her seventies, short permed grey hair, round friendly face,
wearing a soft pink floral blouse under a light beige cardigan, with a jade bangle on one wrist.
Pose: facing the viewer, forearms resting at the bottom edge of the picture as if on a table, hands loosely clasped.
Expression: happy and warm, smiling, looking at the viewer.
Only this one person. No text, no objects, nothing behind her.`,
  },
];


// Grandma's other expressions: her v2 picture keeps her the same; Ah Yan's matching picture shows the pose
const SAME = `The first image is the character. Draw exactly the same woman, with the same face, hair, outfit, jade bangle, colours and
clean anime art style, waist-up on a plain pure white background, the same size and position in the frame. Change only her expression and pose,
as described. The second image only shows the kind of pose to use; do not copy that person.
No text, no objects, nothing behind her.`;
JOBS.push(
  {
    file: 'grandma-calm-v2.png',
    size: '1024x1536',
    refs: ['../../art-test/grandma-happy-v2.png', 'ahyan/ahyan-calm.webp'],
    prompt: `${SAME}
Expression: calm and attentive, a small gentle closed-mouth smile, listening kindly. Forearms resting at the bottom edge, hands loosely clasped.`,
  },
  {
    file: 'grandma-puzzled-v2.png',
    size: '1024x1536',
    refs: ['../../art-test/grandma-happy-v2.png', 'ahyan/ahyan-puzzled.webp'],
    prompt: `${SAME}
Expression: puzzled, as if she didn't quite catch what was said: head tilted slightly, eyebrows raised, a small questioning look.
Forearms still resting at the bottom edge.`,
  },
  {
    file: 'grandma-wave-v2.png',
    size: '1024x1536',
    refs: ['../../art-test/grandma-happy-v2.png', 'ahyan/ahyan-wave.webp'],
    prompt: `${SAME}
Expression and pose: happily waving hello with one hand raised beside her face, palm towards the viewer, big warm smile.
The other forearm rests at the bottom edge.`,
  },
);

function readKey() {
  const m = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m);
  return m ? m[1].trim() : null;
}

async function generate(key, job, model) {
  const form = new FormData();
  form.append('model', model);
  form.append('prompt', job.prompt);
  form.append('size', job.size);
  form.append('quality', 'high');
  for (const ref of job.refs) {
    const buf = fs.readFileSync(path.join(WORLD, ref));
    const type = ref.endsWith('.png') ? 'image/png' : 'image/webp';
    form.append('image[]', new Blob([buf], { type }), path.basename(ref));
  }
  const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${body.error?.message ?? ''}`.slice(0, 300));
  return { png: Buffer.from(body.data[0].b64_json, 'base64'), usage: body.usage };
}

async function main() {
  const key = readKey();
  if (!key) return console.log('No OPENAI_API_KEY in .env.local');
  fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(
    JOBS.map(async (job) => {
      const file = path.join(OUT, job.file);
      if (fs.existsSync(file)) return console.log(`${job.file}: already made`);
      for (const model of MODELS) {
        try {
          const t = Date.now();
          const { png, usage } = await generate(key, job, model);
          fs.writeFileSync(file, png);
          console.log(`${job.file}: made with ${model} in ${Math.round((Date.now() - t) / 1000)}s${usage ? `, ${usage.total_tokens} tokens` : ''}`);
          return;
        } catch (e) {
          console.log(`${job.file}: ${model} failed: ${e.message}`);
        }
      }
    }),
  );
}

main();
