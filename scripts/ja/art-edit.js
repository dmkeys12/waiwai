// node edit.js <reference.png> <out.png> <prompt file>
const fs = require('fs');
const [ref, out, promptFile] = process.argv.slice(2);
(async () => {
  const form = new FormData();
  form.append('model', process.env.MODEL); form.append('prompt', fs.readFileSync(promptFile, 'utf8'));
  form.append('size', process.env.SIZE || '1024x1536'); form.append('quality', 'high');
  form.append('image[]', new Blob([fs.readFileSync(ref)], { type: 'image/png' }), 'ref.png');
  const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer proxy-injected' }, body: form });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${body.error?.message ?? ''}`);
  fs.writeFileSync(out, Buffer.from(body.data[0].b64_json, 'base64'));
  console.log('made', out);
})().catch((e) => console.log('FAIL', e.message));
