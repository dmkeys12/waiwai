/**
 * Generates the app's recorded audio with ElevenLabs, for every language with recorded voices
 * (each language's voices, model and cast are in src/languages/<id>/voices.ts).
 *   node scripts/generate-audio.js                make any missing clips, every language
 *   node scripts/generate-audio.js --lang ja      just one language
 *   node scripts/generate-audio.js --dry-run      just count what's missing and the credits it would use
 *
 * It reads the app's own content (Learn words and sentences, World missions, Chat conversations,
 * About you lines), works out who says each line (src/audio/cast.ts), and saves one MP3 per
 * line and voice in assets/audio/<voice>/. Clips that already exist are never remade, so changing
 * a line only costs that line. Then it writes src/languages/<id>/clips.ts, which the app uses to find them.
 * Clips no longer used by any content are listed (not deleted) so they can be removed by hand.
 *
 * Needs ELEVENLABS_API_KEY in .env.local (or in the environment).
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const AUDIO_DIR = path.join(ROOT, 'assets', 'audio');
const DRY = process.argv.includes('--dry-run');
// list lines where a kanji read on its own as kana sits against another kanji (likely part of a word the
// segmenter doesn't know, so read wrong, like 今 in 今晩 read いま)
const READINGS = process.argv.includes('--readings');
const ONLY = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : null;

// ---- load the app's TypeScript content directly (with the "@/..." alias) ----
require('./lib/load-ts');

const languages = require(path.join(SRC, 'languages', 'index.ts'));
const content = require(path.join(SRC, 'content', 'index.ts'));
const { WORDS } = require(path.join(SRC, 'content', 'words.ts'));
const { SENTENCES } = require(path.join(SRC, 'content', 'sentences.ts'));
const { MISSIONS } = require(path.join(SRC, 'features', 'world', 'data', 'missions', 'index.ts'));
const { EVENINGS } = require(path.join(SRC, 'features', 'world', 'data', 'evening.ts'));
const { LOCATIONS } = require(path.join(SRC, 'features', 'world', 'data', 'world.ts'));
const { CONVERSATIONS } = require(path.join(SRC, 'features', 'chat', 'data', 'index.ts'));
const { mahjongLines } = require(path.join(SRC, 'features', 'mahjong', 'tiles.ts'));
const { personalise, EXAMPLE_SLOTS } = require(path.join(SRC, 'features', 'chat', 'engine', 'personalise.ts'));
const { learnVoice, voiceFor, clipKey } = require(path.join(SRC, 'audio', 'cast.ts'));
const { lessonCharacter } = require(path.join(SRC, 'engine', 'lessonVoices.ts'));
const { CALL_HELP_PHRASES, CALLER_REPLIES } = require(path.join(SRC, 'features', 'chat', 'data', 'callPhrases.ts'));

/** Everything the app can say in the active language, and who says it: "voice|text" -> { voice, text, from } */
function wantedLines() {
  const lang = languages.lang();
  const LEARN_VOICE = learnVoice();
  const wanted = new Map();
  // the romaji, where there is one, tells the voice which reading a kanji has (何 なに or なん)
  function add(voice, text, from, roman) {
    const t = (text || '').trim();
    if (!t || ![...t].some((c) => lang.script.wordChar.test(c))) return;
    const key = clipKey(voice, t);
    if (!wanted.has(key)) wanted.set(key, { voice, text: t, from, roman });
  }
  const greetings = [lang.greetings.morning.target, lang.greetings.hello.target];

  // Learn: every word and every sentence (lessons, dialogues and exercises all use these)
  for (const w of WORDS) add(LEARN_VOICE, w.target, 'word');
  for (const s of SENTENCES) add(LEARN_VOICE, content.sentenceItem(s).target, 'sentence', content.sentenceItem(s).roman);
  for (const g of greetings) add(LEARN_VOICE, g, 'home greeting');
  // Lessons: a World character says the lesson's sentences in "Repeat what you hear" and "Translate"
  for (const u of content.PLAYABLE_UNITS) if (u.host) add(voiceFor(u.host.id), u.host.greeting.target, `${u.id} host greeting`);
  for (const l of content.ALL_LESSONS) {
    // the unit's host if it has one (see lessonSpeaker in src/engine/buildLesson.ts)
    const host = content.unitOfLesson(l.id)?.host?.id;
    const who = voiceFor(host ?? lessonCharacter(l.id));
    // a unit with a host: they say its words too, wherever they come up (see teacherOf in src/content)
    if (host) for (const id of l.newWords) add(who, content.getWord(id).target, `${l.id} word`);
    // "What would you say?": the guide's line in their voice (your replies are in the lesson voice, recorded above)
    for (const x of l.exchanges ?? []) if (x.line) { const it = content.sentenceItem(content.getSentence(x.line)); add(who, it.target, `${l.id} exchange`, it.roman); }
    for (const sid of l.sentences) { const it = content.sentenceItem(content.getSentence(sid)); add(who, it.target, `${l.id} character`, it.roman); }
    // review conversations: each line in its speaker's voice (the learner's lines are in the lesson voice, recorded above)
    const cast = l.dialogue?.cast;
    for (const line of l.dialogue?.lines ?? []) {
      const speaker = cast?.[line.speaker];
      if (speaker && speaker !== 'you') { const it = content.sentenceItem(content.getSentence(line.sentence)); add(voiceFor(speaker), it.target, `${l.id} dialogue`, it.roman); }
    }
  }
  add(LEARN_VOICE, lang.greetings.voiceTest, 'settings test');

  // World: each character's lines and greeting; the learner's replies in the lesson voice
  for (const loc of LOCATIONS) {
    if (!loc.characterId) continue;
    for (const g of greetings) add(voiceFor(loc.characterId), g, `${loc.id} greeting`);
  }
  for (const m of [...MISSIONS, ...EVENINGS]) {
    for (const n of Object.values(m.nodes)) {
      if (n.line) add(voiceFor(n.speakerId), n.line.target, m.id, n.line.roman);
      for (const c of n.choices ?? []) add(LEARN_VOICE, c.target, `${m.id} reply`, c.roman);
    }
  }

  // Chat: the character's messages and key phrases, the learner's replies. Lines with the learner's
  // country, place or job are made for every option; lines with their typed name can't be, so only
  // the example name is recorded (the phone's voice says the rest).
  const slotSets = [EXAMPLE_SLOTS];
  const opt = (o) => ({ target: o.target, roman: o.roman, english: o.english });
  for (const o of content.COUNTRIES) slotSets.push({ ...EXAMPLE_SLOTS, country: opt(o) });
  for (const o of content.PLACES) slotSets.push({ ...EXAMPLE_SLOTS, place: opt(o) });
  for (const o of content.JOBS) slotSets.push({ ...EXAMPLE_SLOTS, job: opt(o) });
  for (const conv of CONVERSATIONS) {
    const who = voiceFor(conv.characterId);
    for (const slots of slotSets) {
      const c = personalise(conv, slots);
      for (const n of Object.values(c.nodes)) {
        for (const m of n.messages) add(who, m.target, conv.id, m.roman);
        for (const r of n.replies ?? []) add(LEARN_VOICE, r.target, `${conv.id} reply`, r.roman);
      }
      for (const k of c.keyPhrases) add(who, k.target, `${conv.id} key phrase`);
    }
  }

  // Calls: answering the phone and asking the caller to repeat (learner voice), and the caller agreeing (their voice)
  add(LEARN_VOICE, lang.content.calls.answer.target, 'call answer');
  for (const p of CALL_HELP_PHRASES) add(LEARN_VOICE, p.target, 'call help');
  for (const conv of CONVERSATIONS) {
    if (conv.kind !== 'call') continue;
    for (const r of Object.values(CALLER_REPLIES)) add(voiceFor(conv.characterId), r.target, `${conv.id} repeat`);
  }

  // About you: the self-introduction, with every option for each line
  add(LEARN_VOICE, lang.greetings.everyone.target, 'introduction');
  for (const line of content.introduction(content.EMPTY_ABOUT_YOU)) add(LEARN_VOICE, line.target, 'introduction');
  const lineFor = (about, topic) => content.introduction({ ...content.EMPTY_ABOUT_YOU, ...about }).find((l) => l.topic === topic).target;
  for (const o of content.COUNTRIES) add(LEARN_VOICE, lineFor({ countryId: o.id }, 'country'), 'introduction');
  for (const o of content.PLACES) add(LEARN_VOICE, lineFor({ placeId: o.id }, 'place'), 'introduction');
  for (const o of content.JOBS) add(LEARN_VOICE, lineFor({ jobId: o.id }, 'job'), 'introduction');

  // Mahjong at Grandma's (Cantonese only): every tile's name and every call, in each player's voice
  if (lang.id === 'yue') for (const l of mahjongLines()) add(voiceFor(l.who), l.target, 'mahjong', l.roman);
  return wanted;
}

// ---- what the voice is sent ----
const { segmentLine } = require(path.join(SRC, 'content', 'segment.ts'));
const KANJI = /\p{Script=Han}/u;
const NUMBERS = /^[一二三四五六七八九十百千歳円]+$/;
/**
 * The text the voice reads: the line itself, or (for a language with readAloud) a word on its own as its kana,
 * and in a line with an ambiguous kanji, those and the numbers around them as kana, so they're read as the course teaches.
 */
/** Particles on their own, read as they're said, not as they're written: は is "wa", へ "e", を "o" */
const PARTICLES = { は: { roman: 'wa', say: 'わ' }, へ: { roman: 'e', say: 'え' }, を: { roman: 'o', say: 'お' } };

function spokenText(text, roman = '') {
  const said = languages.lang().content.voices.sayAs?.[text];
  if (said) return said;
  const particle = PARTICLES[text];
  if (particle && WORDS.some((w) => w.target === text && w.roman === particle.roman)) return particle.say;
  const tricky = languages.lang().content.voices.readAloud;
  if (!tricky?.length || !KANJI.test(text)) return text;
  const word = WORDS.find((w) => w.target === text && w.reading);
  if (word) return word.reading;
  const segs = segmentLine(text, roman);
  if (!segs.some((s) => tricky.includes(s.text))) return text;
  return segs.map((s) => (s.info?.reading && (tricky.includes(s.text) || NUMBERS.test(s.text)) ? s.info.reading : s.text)).join('');
}

// ---- make what's missing ----
// named after what's actually said, so changing how a line is read makes it again
const takeOf = (text) => languages.lang().content.voices.retake?.[text] ?? 1;
// text read before and after for context, not said (see `context` in the voices file)
const contextOf = (voice, text) => languages.lang().content.voices.context?.[`${voice}|${text}`];
// a single word cut out of a list (see `cut` in the voices file)
const cutOf = (voice, text) => languages.lang().content.voices.cut?.[`${voice}|${text}`];
const sourceFor = (voice, say) => path.join(AUDIO_DIR, voice, 'sources', crypto.createHash('sha1').update(`${voice}|${say}`).digest('hex').slice(0, 16) + '.mp3');
const fileFor = ({ voice, text, roman }) => {
  const ctx = contextOf(voice, text);
  const cut = cutOf(voice, text);
  const id = cut
    ? `${voice}|cut|${cut[0]}#${cut[1]}`
    : `${voice}|${spokenText(text, roman)}${takeOf(text) > 1 ? `#${takeOf(text)}` : ''}${ctx ? `|${ctx[0]}|${ctx[1]}${ctx[2] ? `#${ctx[2]}` : ''}` : ''}`;
  return path.join(AUDIO_DIR, voice, crypto.createHash('sha1').update(id).digest('hex').slice(0, 16) + '.mp3');
};

function readKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  const file = path.join(ROOT, '.env.local');
  const line = fs.existsSync(file) && fs.readFileSync(file, 'utf8').split(/\r?\n/).find((l) => l.startsWith('ELEVENLABS_API_KEY='));
  return line ? line.slice('ELEVENLABS_API_KEY='.length).trim() : null;
}

async function tts(key, voices, voice, text, from, take = 1, ctx) {
  // a re-voiced voice: record the line in the voice it's made from (or use that clip if it's already recorded), then change it
  const recipe = voices.revoiced?.[voice];
  const source = recipe && (from && fs.existsSync(from) ? fs.readFileSync(from) : await tts(key, voices, recipe.from, text, undefined, take, ctx));
  for (let attempt = 1; attempt <= 3; attempt++) {
    let res;
    if (recipe) {
      const form = new FormData();
      form.append('audio', new Blob([source], { type: 'audio/mpeg' }), 'line.mp3');
      form.append('model_id', recipe.model);
      form.append('seed', String(recipe.seed));
      res = await fetch(`https://api.elevenlabs.io/v1/speech-to-speech/${voices.ids[voice]}?output_format=mp3_44100_64`, {
        method: 'POST',
        headers: { 'xi-api-key': key, Accept: 'audio/mpeg' },
        body: form,
      });
    } else
      res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voices.ids[voice]}?output_format=mp3_44100_64`, {
        method: 'POST',
        headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({
          text,
          model_id: voices.model,
          language_code: voices.languageCode,
          ...(take > 1 ? { seed: take } : ctx?.[2] ? { seed: ctx[2] } : {}),
          ...(ctx ? { previous_text: ctx[0] || undefined, next_text: ctx[1] || undefined } : {}),
        }),
      });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const body = (await res.text()).slice(0, 200);
    // busy or rate limited: wait and try again
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      continue;
    }
    throw new Error(`${res.status} ${body}`);
  }
}

/**
 * One word out of a recorded list ("一、二、三"): the sound between the pauses, with a little of the quiet either side.
 * Needs ffmpeg. Fails if the pauses don't split it into the expected number of words.
 */
function cutWord(source, count, index, out) {
  const { execFileSync } = require('child_process');
  // ffmpeg reports the quiet stretches on stderr
  const { stderr } = require('child_process').spawnSync('ffmpeg', ['-i', source, '-af', 'silencedetect=noise=-35dB:d=0.06', '-f', 'null', '-'], { encoding: 'utf8' });
  const starts = [...stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const ends = [...stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const duration = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', source], { encoding: 'utf8' });
  // the words: from the end of one quiet stretch to the start of the next
  const words = [];
  let from = 0;
  starts.forEach((s, i) => {
    if (s - from > 0.05) words.push([from, s]);
    from = ends[i] ?? duration;
  });
  if (duration - from > 0.05) words.push([from, duration]);
  if (words.length !== count) throw new Error(`cutting ${path.basename(source)}: found ${words.length} words, expected ${count}`);
  const [a, b] = words[index];
  const pad = 0.04;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', source, '-ss', String(Math.max(0, a - pad)), '-to', String(Math.min(duration, b + pad)), '-ar', '44100', '-b:a', '64k', out]);
}

async function makeLanguage(id) {
  languages.setLanguage(id);
  const lang = languages.lang();
  const voices = lang.content.voices;
  const manifest = path.join(SRC, 'languages', id, 'clips.ts');
  const all = [...wantedLines().values()];
  const missing = all.filter((w) => !fs.existsSync(fileFor(w)));
  const chars = missing.reduce((n, w) => n + w.text.length, 0);
  const byVoice = {};
  for (const w of all) byVoice[w.voice] = (byVoice[w.voice] || 0) + 1;
  console.log(`${lang.name}: ${all.length} lines in the app (${Object.entries(byVoice).map(([v, n]) => `${v} ${n}`).join(', ')}).`);
  console.log(`${missing.length} to make, about ${chars} credits.`);
  if (READINGS) {
    const tricky = voices.readAloud ?? [];
    for (const w of all) {
      const segs = segmentLine(w.text, w.roman || '');
      segs.forEach((seg, i) => {
        if (!tricky.includes(seg.text) || !seg.info?.reading) return;
        // numbers and counters next to each other are fine (八時, 何月, 三十分)
        const touching = [segs[i - 1]?.text.slice(-1), segs[i + 1]?.text[0]].some((c) => c && KANJI.test(c) && !/[一二三四五六七八九十百千時半分歳円月日枚階回午後]/.test(c));
        if (touching) console.log(`  ${w.text}  →  ${spokenText(w.text, w.roman)}`);
      });
    }
    return;
  }
  if (DRY) return;

  if (missing.length) {
    const key = readKey();
    if (!key) throw new Error('No ELEVENLABS_API_KEY in .env.local');
    let done = 0;
    const failed = [];
    // a few at a time: quicker, and within the Starter plan's limit on parallel requests
    const queue = [...missing];
    async function worker() {
      for (let w = queue.shift(); w; w = queue.shift()) {
        try {
          const file = fileFor(w);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          const recipe = voices.revoiced?.[w.voice];
          const from = recipe && fileFor({ ...w, voice: recipe.from });
          const take = takeOf(w.text);
          const ctx = contextOf(w.voice, w.text);
          const cut = cutOf(w.voice, w.text);
          if (cut) {
            // record the list once (kept in sources), then cut the word out at the pauses
            const source = sourceFor(w.voice, cut[0]);
            if (!fs.existsSync(source)) {
              fs.mkdirSync(path.dirname(source), { recursive: true });
              fs.writeFileSync(source, await tts(key, voices, w.voice, cut[0], undefined, 1));
            }
            cutWord(source, cut[0].split(/[、，]/).length, cut[1], file);
            continue;
          }
          // a retake (or a take with context) records its source again too, rather than re-voicing one that came out wrong
          fs.writeFileSync(file, await tts(key, voices, w.voice, spokenText(w.text, w.roman), take > 1 || ctx ? undefined : from, take, ctx));
        } catch (e) {
          failed.push(`${w.voice} "${w.text}" (${w.from}): ${e.message}`);
          if (/quota|credits|payment/i.test(e.message)) queue.length = 0; // out of credit: stop
        }
        if (++done % 50 === 0) console.log(`  ${done}/${missing.length}`);
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    if (failed.length) console.log(`${failed.length} failed:\n- ` + failed.slice(0, 20).join('\n- '));
  }

  // ---- the manifest the app reads ----
  const made = all.filter((w) => fs.existsSync(fileFor(w))).sort((a, b) => clipKey(a.voice, a.text).localeCompare(clipKey(b.voice, b.text)));
  const lines = made.map((w) => {
    const rel = path.relative(path.dirname(manifest), fileFor(w)).split(path.sep).join('/');
    return `  ${JSON.stringify(clipKey(w.voice, w.text))}: require(${JSON.stringify(rel)}),`;
  });
  fs.writeFileSync(
    manifest,
    `// Generated by scripts/generate-audio.js. Don't edit by hand: run the script again instead.\n` +
      `// Recorded ${lang.name} clips, by "voice|text" (see src/audio/cast.ts).\n\n` +
      `export const CLIPS: Record<string, number> = {\n${lines.join('\n')}\n};\n`,
  );

  const used = new Set(made.map(fileFor));
  const unused = [];
  for (const v of Object.keys(voices.ids)) {
    const dir = path.join(AUDIO_DIR, v);
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (!used.has(path.join(dir, f))) unused.push(`${v}/${f}`);
  }
  const size = made.reduce((n, w) => n + fs.statSync(fileFor(w)).size, 0);
  console.log(`Manifest: ${made.length} clips, ${(size / 1048576).toFixed(1)} MB.`);
  if (unused.length) console.log(`${unused.length} clips are no longer used (safe to delete): ${unused.slice(0, 10).join(', ')}${unused.length > 10 ? '…' : ''}`);
}

async function main() {
  const ids = ONLY ? [ONLY] : Object.keys(languages.LANGUAGES);
  for (const id of ids) await makeLanguage(id);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
