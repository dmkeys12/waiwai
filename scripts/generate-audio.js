/**
 * Generates the app's recorded Cantonese audio with ElevenLabs (eleven_v4, Cantonese).
 *   node scripts/generate-audio.js            make any missing clips
 *   node scripts/generate-audio.js --dry-run  just count what's missing and the credits it would use
 *
 * It reads the app's own content (Learn words and sentences, World missions, Chat conversations,
 * About you lines), works out who says each line (src/audio/cast.ts), and saves one MP3 per
 * line and voice in assets/audio/<voice>/. Clips that already exist are never remade, so changing
 * a line only costs that line. Then it writes src/audio/clips.ts, which the app uses to find them.
 * Clips no longer used by any content are listed (not deleted) so they can be removed by hand.
 *
 * Needs ELEVENLABS_API_KEY in .env.local.
 */
const crypto = require('crypto');
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const AUDIO_DIR = path.join(ROOT, 'assets', 'audio');
const MANIFEST = path.join(SRC, 'audio', 'clips.ts');
const DRY = process.argv.includes('--dry-run');

// ---- load the app's TypeScript content directly (with the "@/..." alias) ----
require.extensions['.ts'] = (mod, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    fileName: filename,
  });
  mod._compile(outputText, filename);
};
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith('@/')) request = path.join(SRC, request.slice(2));
  return resolve.call(this, request, ...rest);
};

const content = require(path.join(SRC, 'content', 'index.ts'));
const { WORDS } = require(path.join(SRC, 'content', 'words.ts'));
const { SENTENCES } = require(path.join(SRC, 'content', 'sentences.ts'));
const { MISSIONS } = require(path.join(SRC, 'features', 'world', 'data', 'missions', 'index.ts'));
const { EVENINGS } = require(path.join(SRC, 'features', 'world', 'data', 'evening.ts'));
const { LOCATIONS } = require(path.join(SRC, 'features', 'world', 'data', 'world.ts'));
const { CONVERSATIONS } = require(path.join(SRC, 'features', 'chat', 'data', 'index.ts'));
const { personalise, EXAMPLE_SLOTS } = require(path.join(SRC, 'features', 'chat', 'engine', 'personalise.ts'));
const { VOICE_IDS, LEARN_VOICE, voiceFor, clipKey } = require(path.join(SRC, 'audio', 'cast.ts'));

// ---- everything the app can say, and who says it ----
const wanted = new Map(); // key -> { voice, text, from }
function add(voice, text, from) {
  const t = (text || '').trim();
  if (!t || !/[㐀-鿿]/.test(t)) return;
  const key = clipKey(voice, t);
  if (!wanted.has(key)) wanted.set(key, { voice, text: t, from });
}

// Learn: every word and every sentence (lessons, dialogues and exercises all use these)
for (const w of WORDS) add(LEARN_VOICE, w.hanzi, 'word');
for (const s of SENTENCES) add(LEARN_VOICE, content.sentenceItem(s).hanzi, 'sentence');
for (const g of ['早晨！', '你好！']) add(LEARN_VOICE, g, 'home greeting');
// Lessons: a World character says the lesson's sentences in "Repeat what you hear" and "Translate"
const { lessonCharacter } = require(path.join(SRC, 'engine', 'lessonVoices.ts'));
for (const u of content.PLAYABLE_UNITS) if (u.host) add(voiceFor(u.host.id), u.host.greeting.hanzi, `${u.id} host greeting`);
for (const l of content.ALL_LESSONS) {
  // the unit's host if it has one (see lessonSpeaker in src/engine/buildLesson.ts)
  const host = content.unitOfLesson(l.id)?.host?.id;
  const who = voiceFor(host ?? lessonCharacter(l.id));
  // a unit with a host: they say its words too, wherever they come up (see teacherOf in src/content)
  if (host) for (const id of l.newWords) add(who, content.getWord(id).hanzi, `${l.id} word`);
  // "What would you say?": the guide's line in their voice (your replies are in the lesson voice, recorded above)
  for (const x of l.exchanges ?? []) if (x.line) add(who, content.sentenceItem(content.getSentence(x.line)).hanzi, `${l.id} exchange`);
  for (const sid of l.sentences) add(who, content.sentenceItem(content.getSentence(sid)).hanzi, `${l.id} character`);
  // review conversations: each line in its speaker's voice (the learner's lines are in the lesson voice, recorded above)
  const cast = l.dialogue?.cast;
  for (const line of l.dialogue?.lines ?? []) {
    const speaker = cast?.[line.speaker];
    if (speaker && speaker !== 'you') add(voiceFor(speaker), content.sentenceItem(content.getSentence(line.sentence)).hanzi, `${l.id} dialogue`);
  }
}
add(LEARN_VOICE, '你好！一齊學廣東話啦！', 'settings test');

// World: each character's lines and greeting; the learner's replies in the lesson voice
for (const loc of LOCATIONS) {
  if (!loc.characterId) continue;
  for (const g of ['早晨！', '你好！']) add(voiceFor(loc.characterId), g, `${loc.id} greeting`);
}
for (const m of [...MISSIONS, ...EVENINGS]) {
  for (const n of Object.values(m.nodes)) {
    if (n.line) add(voiceFor(n.speakerId), n.line.cantonese, m.id);
    for (const c of n.choices ?? []) add(LEARN_VOICE, c.cantonese, `${m.id} reply`);
  }
}

// Chat: the character's messages and key phrases, the learner's replies. Lines with the learner's
// country, place or job are made for every option; lines with their typed name can't be, so only
// the example name is recorded (the phone's voice says the rest).
const slotSets = [EXAMPLE_SLOTS];
const opt = (o) => ({ hanzi: o.hanzi, jyutping: o.jyutping, english: o.english });
for (const o of content.COUNTRIES) slotSets.push({ ...EXAMPLE_SLOTS, country: opt(o) });
for (const o of content.PLACES) slotSets.push({ ...EXAMPLE_SLOTS, place: opt(o) });
for (const o of content.JOBS) slotSets.push({ ...EXAMPLE_SLOTS, job: opt(o) });
for (const conv of CONVERSATIONS) {
  const who = voiceFor(conv.characterId);
  for (const slots of slotSets) {
    const c = personalise(conv, slots);
    for (const n of Object.values(c.nodes)) {
      for (const m of n.messages) add(who, m.cantonese, conv.id);
      for (const r of n.replies ?? []) add(LEARN_VOICE, r.cantonese, `${conv.id} reply`);
    }
    for (const k of c.keyPhrases) add(who, k.cantonese, `${conv.id} key phrase`);
  }
}

// Calls: asking the caller to repeat (learner voice), and the caller agreeing (their voice)
const { CALL_HELP_PHRASES, CALLER_REPLIES } = require(path.join(SRC, 'features', 'chat', 'data', 'callPhrases.ts'));
for (const p of CALL_HELP_PHRASES) add(LEARN_VOICE, p.cantonese, 'call help');
for (const conv of CONVERSATIONS) {
  if (conv.kind !== 'call') continue;
  for (const r of Object.values(CALLER_REPLIES)) add(voiceFor(conv.characterId), r.cantonese, `${conv.id} repeat`);
}

// About you: the self-introduction, for every option
add(LEARN_VOICE, '大家好！', 'introduction');
for (const line of content.introduction(content.EMPTY_ABOUT_YOU)) add(LEARN_VOICE, line.hanzi, 'introduction');
for (const o of content.COUNTRIES) add(LEARN_VOICE, `我係${o.hanzi}人。`, 'introduction');
for (const o of content.PLACES) add(LEARN_VOICE, `我住喺${o.hanzi}。`, 'introduction');
for (const o of content.JOBS) add(LEARN_VOICE, `我係${o.hanzi}。`, 'introduction');

// ---- make what's missing ----
const fileFor = ({ voice, text }) =>
  path.join(AUDIO_DIR, voice, crypto.createHash('sha1').update(`${voice}|${text}`).digest('hex').slice(0, 16) + '.mp3');

function readKey() {
  const file = path.join(ROOT, '.env.local');
  const line = fs.existsSync(file) && fs.readFileSync(file, 'utf8').split(/\r?\n/).find((l) => l.startsWith('ELEVENLABS_API_KEY='));
  return line ? line.slice('ELEVENLABS_API_KEY='.length).trim() : null;
}

async function tts(key, voice, text) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_IDS[voice]}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: 'eleven_v4', language_code: 'yue' }),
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

async function main() {
  const all = [...wanted.values()];
  const missing = all.filter((w) => !fs.existsSync(fileFor(w)));
  const chars = missing.reduce((n, w) => n + w.text.length, 0);
  const byVoice = {};
  for (const w of all) byVoice[w.voice] = (byVoice[w.voice] || 0) + 1;
  console.log(`${all.length} lines in the app (${Object.entries(byVoice).map(([v, n]) => `${v} ${n}`).join(', ')}).`);
  console.log(`${missing.length} to make, about ${chars} credits.`);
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
          fs.writeFileSync(file, await tts(key, w.voice, w.text));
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
    const rel = path.relative(path.dirname(MANIFEST), fileFor(w)).split(path.sep).join('/');
    return `  ${JSON.stringify(clipKey(w.voice, w.text))}: require(${JSON.stringify(rel)}),`;
  });
  fs.writeFileSync(
    MANIFEST,
    `// Generated by scripts/generate-audio.js. Don't edit by hand: run the script again instead.\n` +
      `// Recorded Cantonese clips, by "voice|text" (see src/audio/cast.ts).\n\n` +
      `export const CLIPS: Record<string, number> = {\n${lines.join('\n')}\n};\n`,
  );

  const used = new Set(made.map(fileFor));
  const unused = [];
  for (const v of fs.existsSync(AUDIO_DIR) ? fs.readdirSync(AUDIO_DIR) : []) {
    for (const f of fs.readdirSync(path.join(AUDIO_DIR, v))) if (!used.has(path.join(AUDIO_DIR, v, f))) unused.push(`${v}/${f}`);
  }
  const size = made.reduce((n, w) => n + fs.statSync(fileFor(w)).size, 0);
  console.log(`Manifest: ${made.length} clips, ${(size / 1048576).toFixed(1)} MB.`);
  if (unused.length) console.log(`${unused.length} clips are no longer used (safe to delete): ${unused.slice(0, 10).join(', ')}${unused.length > 10 ? '…' : ''}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
