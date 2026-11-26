/**
 * Voice comparison for Tiffany: the same tricky lines in each Cantonese voice and model.
 *   node scripts/voice-test.js
 * Writes MP3s and a listening page to voice-test/ (not committed). Clips that already exist are
 * skipped, so re-running only costs credits for new lines or voices. Uses the key in .env.local.
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'voice-test');

const VOICES = [
  { id: 'eVQGYWLFAYLvlBbvSyCs', name: 'Lotus', gender: 'female' },
  { id: 'm3H5X5MHcHEGcMyb4GG1', name: 'Conrad', gender: 'male' },
];
const MODELS = [
  { id: 'eleven_v4', label: 'v4 (newest)' },
  { id: 'eleven_multilingual_v2', label: 'Multilingual v2' },
];

/** Lines chosen to catch tone mistakes, Mandarin-sounding readings and stiff phrasing */
const LINES = [
  { hanzi: '詩、史、試、時、市、事', jyutping: 'si1, si2, si3, si4, si5, si6', english: 'The six tones on “si”', why: 'Every tone, one after another' },
  { hanzi: '媽媽罵馬。', jyutping: 'maa1 maa1 maa6 maa5.', english: 'Mum scolds the horse.', why: 'maa with three different tones' },
  { hanzi: '我想買呢件衫。', jyutping: 'ngo5 soeng2 maai5 ni1 gin6 saam1.', english: 'I want to buy this top.', why: '買 maai5 (buy)…' },
  { hanzi: '我想賣呢件衫。', jyutping: 'ngo5 soeng2 maai6 ni1 gin6 saam1.', english: 'I want to sell this top.', why: '…vs 賣 maai6 (sell)' },
  { hanzi: '你好！我叫阿明。', jyutping: 'nei5 hou2! ngo5 giu3 aa3 ming4.', english: 'Hi! I’m Ah Ming.', why: 'Basic greeting' },
  { hanzi: '早晨！', jyutping: 'zou2 san4!', english: 'Good morning!', why: 'Cantonese-only greeting' },
  { hanzi: '唔該，一杯奶茶。', jyutping: 'm4 goi1, jat1 bui1 naai5 caa4.', english: 'A milk tea, please.', why: '唔 m4 is a syllable with no vowel' },
  { hanzi: '多謝你！', jyutping: 'do1 ze6 nei5!', english: 'Thank you!', why: 'Thanks for a gift or compliment' },
  { hanzi: '你食咗飯未呀？', jyutping: 'nei5 sik6 zo2 faan6 mei6 aa3?', english: 'Have you eaten yet?', why: 'Particles 咗 and 呀' },
  { hanzi: '呢個幾多錢呀？', jyutping: 'ni1 go3 gei2 do1 cin2 aa3?', english: 'How much is this?', why: 'Shopping' },
  { hanzi: '我哋幾點見呀？', jyutping: 'ngo5 dei6 gei2 dim2 gin3 aa3?', english: 'What time shall we meet?', why: '我哋 (Cantonese “we”)' },
  { hanzi: '你係邊度人呀？', jyutping: 'nei5 hai6 bin1 dou6 jan4 aa3?', english: 'Where are you from?', why: '係 and 邊度 (Cantonese words)' },
  { hanzi: '一、二、三、四、五、六、七、八、九、十。', jyutping: 'jat1, ji6, saam1, sei3, ng5, luk6, cat1, baat3, gau2, sap6.', english: 'One to ten', why: 'Numbers, including 五 ng5' },
  { hanzi: '我好肚餓呀！', jyutping: 'ngo5 hou2 tou5 ngo6 aa3!', english: 'I’m starving!', why: 'Feelings' },
  { hanzi: '你食唔食得辣㗎？', jyutping: 'nei5 sik6 m4 sik6 dak1 laat6 gaa3?', english: 'Can you eat spicy food?', why: 'Rare character 㗎' },
  { hanzi: '呢餐我請！', jyutping: 'ni1 caan1 ngo5 ceng2!', english: 'This meal’s on me!', why: '請 ceng2 (colloquial reading)' },
  { hanzi: '唔使客氣！', jyutping: 'm4 sai2 haak3 hei3!', english: 'You’re welcome!', why: 'Common reply' },
  { hanzi: '地鐵站喺邊度呀？', jyutping: 'dei6 tit3 zaam6 hai2 bin1 dou6 aa3?', english: 'Where’s the MTR station?', why: '喺 hai2 (at)' },
  { hanzi: '我唔舒服，頭好痛。', jyutping: 'ngo5 m4 syu1 fuk6, tau4 hou2 tung3.', english: 'I don’t feel well, I have a headache.', why: 'Pharmacy' },
  { hanzi: '你嘅廣東話好好呀！', jyutping: 'nei5 ge3 gwong2 dung1 waa2 hou2 hou2 aa3!', english: 'Your Cantonese is really good!', why: '話 waa2 (changed tone)' },
  { hanzi: '得唔得閒呀？', jyutping: 'dak1 m4 dak1 haan4 aa3?', english: 'Are you free?', why: 'Colloquial question' },
  { hanzi: '正！拜拜！', jyutping: 'zeng3! baai1 baai3!', english: 'Great! Bye!', why: 'Slang 正 zeng3, and 拜拜' },
];

function readKey() {
  const file = path.join(__dirname, '..', '.env.local');
  const line = fs.existsSync(file) && fs.readFileSync(file, 'utf8').split(/\r?\n/).find((l) => l.startsWith('ELEVENLABS_API_KEY='));
  return line ? line.slice('ELEVENLABS_API_KEY='.length).trim().replace(/^["']|["']$/g, '') : null;
}

/** A few lines also made natively slower on v4, to compare with slowing the normal clip in the player */
const SLOW_LINES = [0, 2, 8, 19];
// v4 ignores voice_settings.speed, but follows a spoken direction at the start of the text
const SLOW_DIRECTION = '[speaking slowly and clearly] ';

const clipName = (li, v, m) => `${String(li + 1).padStart(2, '0')}-${v.name.toLowerCase()}-${m.id}.mp3`;

async function generate(key, text, voice, model) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice.id}?output_format=mp3_44100_64`;
  const body = (lang) =>
    JSON.stringify({ text, model_id: model.id, ...(lang ? { language_code: lang } : {}) });
  const opts = (lang) => ({ method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: body(lang) });
  // ask for Cantonese explicitly; older models that don't take a language code get a second try without it
  let res = await fetch(url, opts('yue'));
  if (res.status === 400 || res.status === 422) res = await fetch(url, opts(null));
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

function page() {
  const cols = MODELS.flatMap((m) => VOICES.map((v) => ({ m, v })));
  const rows = LINES.map((l, i) => {
    const cells = cols
      .map(({ m, v }) => {
        const f = clipName(i, v, m);
        return fs.existsSync(path.join(OUT, f))
          ? `<td><audio controls preload="none" src="${f}"></audio></td>`
          : '<td class="missing">not made</td>';
      })
      .join('');
    return `<tr><td class="line"><div class="hz">${l.hanzi}</div><div class="jp">${l.jyutping}</div><div class="en">${l.english}</div><div class="why">${l.why}</div></td>${cells}</tr>`;
  });
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WaiWai voice test</title>
<style>
:root{--bg:#11181B;--card:#1B2428;--text:#EAF0F1;--muted:#93A3A8;--border:#2C3A3F;--teal:#5ED3C3}
body{margin:0;padding:16px;background:var(--bg);color:var(--text);font-family:system-ui,sans-serif}
h1{color:var(--teal);margin:0 0 4px}p{color:var(--muted);max-width:760px;line-height:1.5}
.wrap{overflow-x:auto}table{border-collapse:collapse;min-width:900px}
th,td{border-bottom:1px solid var(--border);padding:10px;vertical-align:middle;text-align:left}
th{position:sticky;top:0;background:var(--card);font-size:13px}th small{display:block;color:var(--muted);font-weight:400}
.hz{font-size:22px;font-weight:600}.jp,.en{color:var(--muted);font-size:13px}.en{font-style:italic}.why{font-size:12px;color:var(--teal);margin-top:2px}
audio{width:190px;height:36px}.missing{color:var(--muted);font-size:12px}
</style></head><body>
<h1>WaiWai voice test</h1>
<p>Each line is spoken by two native Cantonese voices (Lotus, female; Conrad, male) on two ElevenLabs models.
For each, listen for: correct tones, natural Hong Kong Cantonese (not Mandarin-sounding), and a natural speed.
Which voice and model sounds best? Any lines that sound wrong?</p>
<div class="wrap"><table><thead><tr><th>Line</th>${cols.map(({ m, v }) => `<th>${v.name}<small>${m.label}</small></th>`).join('')}</tr></thead>
<tbody>${rows.join('')}</tbody></table></div></body></html>`;
}

async function main() {
  const key = readKey();
  if (!key) return console.log('No key in .env.local');
  fs.mkdirSync(OUT, { recursive: true });
  let made = 0;
  let chars = 0;
  const failed = [];
  for (const m of MODELS) {
    for (const v of VOICES) {
      for (let i = 0; i < LINES.length; i++) {
        const file = path.join(OUT, clipName(i, v, m));
        if (fs.existsSync(file)) continue;
        try {
          fs.writeFileSync(file, await generate(key, LINES[i].hanzi, v, m));
          made++;
          chars += LINES[i].hanzi.length;
        } catch (e) {
          failed.push(`${v.name} / ${m.id} / line ${i + 1}: ${e.message.slice(0, 200)}`);
          break; // one failure per voice+model is enough to report
        }
      }
    }
  }
  // natively slow versions (v4 only)
  const v4 = MODELS.find((m) => m.id === 'eleven_v4');
  for (const v of VOICES) {
    for (const i of SLOW_LINES) {
      const file = path.join(OUT, clipName(i, v, v4).replace('.mp3', '-slow.mp3'));
      if (fs.existsSync(file)) continue;
      try {
        fs.writeFileSync(file, await generate(key, SLOW_DIRECTION + LINES[i].hanzi, v, v4));
        made++;
        chars += LINES[i].hanzi.length;
      } catch (e) {
        failed.push(`${v.name} / slow / line ${i + 1}: ${e.message.slice(0, 200)}`);
        break;
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'index.html'), page());
  console.log(`Made ${made} clips (about ${chars} characters of credit). Page: voice-test/index.html`);
  if (failed.length) console.log('Problems:\n- ' + failed.join('\n- '));
}

main();
