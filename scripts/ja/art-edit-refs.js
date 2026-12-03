// node edit2.js <out.png> <prompt file> <image>... (first image is the picture to repaint, the rest are references)
const fs = require('fs');
const [out, promptFile, ...images] = process.argv.slice(2);
(async () => {
  const form = new FormData();
  form.append('model', process.env.MODEL); form.append('prompt', fs.readFileSync(promptFile, 'utf8'));
  form.append('size', process.env.SIZE || '1024x1536'); form.append('quality', 'high');
  images.forEach((f, i) => form.append('image[]', new Blob([fs.readFileSync(f)], { type: 'image/png' }), `img${i}.png`));
  const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer proxy-injected' }, body: form });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${body.error?.message ?? ''}`);
  fs.writeFileSync(out, Buffer.from(body.data[0].b64_json, 'base64'));
  console.log('made', out);
})().catch((e) => console.log('FAIL', out, e.message));
