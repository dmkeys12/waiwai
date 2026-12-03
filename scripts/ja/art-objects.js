// node gen.js <jobs.json> <outdir> [only,ids]
const fs = require('fs'), path = require('path');
const [jobsFile, outDir, only] = process.argv.slice(2);
const ROOT = path.resolve(__dirname, '../..');
const STYLE = `Make one small picture of a single object in EXACTLY the art style of the reference characters
(WaiWai the calico cat's face, and Ah Yan, the young woman): the same clean, soft, slightly anime-like illustration,
with fine warm-brown line art, soft smooth shading, gentle warm highlights, clear friendly colours and a cute, cosy feel.
Draw it like an object from their world, in their style: NOT flat clip-art, NOT a thick-outlined sticker, NOT photo-real.
Keep the shape simple and bold so it stays clear and recognisable when shown small, at 60 pixels: one object, no clutter,
no scenery. Centred, filling about 80% of the square, on a fully transparent background. No frame, no circle, no text.`;
const REFS = [path.join(ROOT, 'assets/mascot/cat-face.png'), path.join(ROOT, 'assets/world/ahyan/ahyan-happy.webp')];
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8')).filter((j) => !only || only.split(',').includes(j.id));
async function paint(j) {
  const out = path.join(outDir, `${j.id}.png`);
  if (fs.existsSync(out)) return `${j.id}: already`;
  const form = new FormData();
  form.append('model', process.env.MODEL);
  const digits = /allowed/.test(j.what) ? '\nException: show exactly the digits, symbol or writing the description allows, nothing else written.' : '';
  form.append('prompt', `${STYLE}${digits}\n\nThe object: ${j.what}`);
  form.append('size', '1024x1024'); form.append('quality', 'medium'); form.append('background', 'transparent');
  for (const r of REFS) form.append('image[]', new Blob([fs.readFileSync(r)], { type: r.endsWith('.webp') ? 'image/webp' : 'image/png' }), path.basename(r));
  for (let a = 1; a <= 3; a++) {
    const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer proxy-injected' }, body: form });
    const body = await res.json().catch(() => ({}));
    if (res.ok) { fs.writeFileSync(out, Buffer.from(body.data[0].b64_json, 'base64')); return `${j.id}: made`; }
    if ((res.status === 429 || res.status >= 500) && a < 3) { await new Promise((r) => setTimeout(r, 15000 * a)); continue; }
    return `FAILED ${j.id}: ${res.status} ${(body.error?.message ?? '').slice(0, 200)}`;
  }
}
(async () => {
  const q = [...jobs]; let n = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { for (let j = q.shift(); j; j = q.shift()) console.log(`[${++n}/${jobs.length}]`, await paint(j)); }));
})();
