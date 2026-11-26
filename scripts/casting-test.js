/**
 * Casting test: each character says a line from their World mission in every voice of their gender,
 * so Tiffany can pick a voice per character.
 *   node scripts/casting-test.js
 * Writes voice-test/cast-<character>-<voice>.mp3 and voice-test/cast.json (what the page lists).
 * Existing clips are skipped. Uses ELEVENLABS_API_KEY from .env.local, model eleven_v4 in Cantonese.
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'voice-test');

const VOICES = {
  female: [
    { key: 'lotus', name: 'Lotus', id: 'eVQGYWLFAYLvlBbvSyCs', note: 'young, calm' },
    { key: 'cathy', name: 'Cathy', id: 'pyCpQJNpFBywhVAwOzn6', note: 'young, natural HK' },
    { key: 'ashley', name: 'Ashley Y', id: 'QGkOoAj7YgIlClms2TQU', note: 'young' },
  ],
  male: [
    { key: 'conrad', name: 'Conrad', id: 'm3H5X5MHcHEGcMyb4GG1', note: 'middle-aged, friendly' },
    { key: 'wognlee', name: 'Wognlee', id: 'iN00I1rG0iipkjK4TRQ9', note: 'middle-aged, casual' },
    { key: 'luckychan', name: 'Lucky Chan', id: 'cHDwXsKG0qHMNLIjOusN', note: 'older-sounding' },
  ],
};

/** `suggest` is my first guess; Tiffany decides */
const CAST = [
  { key: 'ling', name: 'Ling 阿玲', role: 'Café owner', gender: 'female', suggest: 'cathy', hz: '早晨！你要咩呀？要唔要菠蘿包呀？', en: 'Good morning! What would you like? Would you like a pineapple bun?' },
  { key: 'janje', name: 'Jan Je 珍姐', role: 'Fruit stall owner, 20 years at the market', gender: 'female', suggest: 'lotus', hz: '早晨！要啲咩呀？蘋果？十蚊一個。', en: 'Morning! What would you like? The apples? Ten dollars each.' },
  { key: 'leungje', name: 'Leung Je 梁姐', role: 'Dim sum restaurant hostess', gender: 'female', suggest: 'lotus', hz: '早晨！幾多位呀？好！呢邊請。', en: 'Good morning! How many people? OK! This way, please.' },
  { key: 'ahsi', name: 'Ah Si 阿詩', role: 'Young shop assistant', gender: 'female', suggest: 'ashley', hz: '歡迎光臨！隨便睇吓！呢件一百蚊，好靚㗎！', en: 'Welcome! Have a look around! This one’s a hundred dollars, it’s really nice!' },
  { key: 'ahyan', name: 'Ah Yan 阿欣', role: 'Your neighbour', gender: 'female', suggest: 'cathy', hz: '你好！入嚟坐啦！飲唔飲茶呀？', en: 'Hi! Come in and sit down! Would you like some tea?' },
  { key: 'kit', name: 'Kit 阿傑', role: 'Your new colleague', gender: 'male', suggest: 'wognlee', hz: '你好！我叫阿傑。你叫咩名呀？', en: 'Hello! I’m Kit. What’s your name?' },
  { key: 'chanbaak', name: 'Chan Baak 陳伯', role: 'Retired chess player in the park', gender: 'male', suggest: 'luckychan', hz: '早晨！坐啦，坐啦！嘩！你識講廣東話呀？', en: 'Morning! Sit down, sit down! Wow! You can speak Cantonese?' },
  { key: 'hosaang', name: 'Ho Saang 何生', role: 'MTR station staff', gender: 'male', suggest: 'conrad', hz: '中環？搭地鐵，三個站。唔遠，好近！', en: 'Central? Take the MTR, three stops. Not far, really close!' },
  { key: 'wongsaang', name: 'Wong Saang 黃生', role: 'Kind, patient pharmacist', gender: 'male', suggest: 'conrad', hz: '你好！有咩幫到你呀？邊度唔舒服呀？', en: 'Hello! How can I help you? What’s wrong?' },
  { key: 'learn', name: 'Learn lessons', role: 'Reads words and sentences in lessons', gender: 'any', suggest: 'cathy', hz: '你好。多謝。唔該。我想買呢件衫。', en: 'Hello. Thank you. Please. I want to buy this top.' },
];

function readKey() {
  const line = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8').split(/\r?\n/).find((l) => l.startsWith('ELEVENLABS_API_KEY='));
  return line ? line.slice('ELEVENLABS_API_KEY='.length).trim() : null;
}

async function main() {
  const key = readKey();
  if (!key) return console.log('No key in .env.local');
  fs.mkdirSync(OUT, { recursive: true });
  let made = 0;
  let chars = 0;
  const list = [];
  for (const c of CAST) {
    const voices = c.gender === 'any' ? [...VOICES.female, ...VOICES.male] : VOICES[c.gender];
    const clips = [];
    for (const v of voices) {
      const file = `cast-${c.key}-${v.key}.mp3`;
      const full = path.join(OUT, file);
      if (!fs.existsSync(full)) {
        const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}?output_format=mp3_44100_64`, {
          method: 'POST',
          headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
          body: JSON.stringify({ text: c.hz, model_id: 'eleven_v4', language_code: 'yue' }),
        });
        if (!res.ok) {
          console.log(`${c.key} / ${v.name}: ${res.status} ${(await res.text()).slice(0, 200)}`);
          continue;
        }
        fs.writeFileSync(full, Buffer.from(await res.arrayBuffer()));
        made++;
        chars += c.hz.length;
      }
      clips.push({ voice: v.key, name: v.name, note: v.note, file });
    }
    list.push({ ...c, clips });
  }
  fs.writeFileSync(path.join(OUT, 'cast.json'), JSON.stringify(list, null, 2));
  console.log(`Made ${made} clips (about ${chars} characters of credit). List: voice-test/cast.json`);
}

main();
