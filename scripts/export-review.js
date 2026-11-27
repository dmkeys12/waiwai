/**
 * Exports every line of Cantonese in the app for Tiffany's review page.
 *   node scripts/export-review.js            writes art-test/review/items.json
 * One record per line: { id, group, sub, canto, jp, en, note?, who?, ok? }.
 * The id is stable (it comes from the content's own ids), so reviews saved on the page stay attached
 * when the content is exported again. Run it again whenever content changes, then republish the page.
 */
/* global __dirname */
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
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
const { GLOSSARY } = require(path.join(SRC, 'content', 'glossary.ts'));
const { MISSIONS } = require(path.join(SRC, 'features', 'world', 'data', 'missions', 'index.ts'));
const { CHARACTERS, LOCATIONS } = require(path.join(SRC, 'features', 'world', 'data', 'world.ts'));
const { CONVERSATIONS } = require(path.join(SRC, 'features', 'chat', 'data', 'index.ts'));
const { personalise, EXAMPLE_SLOTS } = require(path.join(SRC, 'features', 'chat', 'engine', 'personalise.ts'));
const { CALL_HELP_PHRASES, CALLER_REPLIES } = require(path.join(SRC, 'features', 'chat', 'data', 'callPhrases.ts'));

const items = [];
const seen = new Set();
function add(item) {
  if (!item.canto || seen.has(item.id)) return;
  seen.add(item.id);
  items.push(item);
}
const who = (id) => (id === 'narrator' ? 'Narrator' : (CHARACTERS[id] ? `${CHARACTERS[id].name} ${CHARACTERS[id].nameCantonese}` : id));

// 1. Course: section and unit titles
for (const sec of content.SECTIONS) {
  add({ id: `section:${sec.id}`, group: 'Course titles', sub: 'Section names', canto: sec.titleCantonese, jp: '', en: sec.title, note: 'Section title in the Learn menu' });
}
for (const loc of LOCATIONS) {
  add({ id: `place:${loc.id}`, group: 'Course titles', sub: 'World places', canto: loc.nameCantonese, jp: '', en: loc.name, note: 'Place name on the World map' });
}
for (const c of Object.values(CHARACTERS)) {
  add({ id: `character:${c.id}`, group: 'Course titles', sub: 'Character names', canto: c.nameCantonese, jp: '', en: c.name, note: c.role });
}

// 2. Learn: each unit's words, then its sentences, in lesson order
const { WORDS } = require(path.join(SRC, 'content', 'words.ts'));
const word = new Map(WORDS.map((w) => [w.id, w]));
content.COURSE.forEach((unit, ui) => {
  const group = `Unit ${ui + 1} · ${unit.title}`;
  for (const l of unit.lessons) {
    for (const wid of l.newWords) {
      const w = word.get(wid);
      add({ id: `word:${w.id}`, group, sub: `Words · ${l.title}`, canto: w.hanzi, jp: w.jyutping, en: w.english, note: w.note });
    }
  }
  for (const l of unit.lessons) {
    const ids = [...l.sentences, ...(l.dialogue ? l.dialogue.lines.map((d) => d.sentence) : [])];
    for (const sid of ids) {
      const s = content.getSentence(sid);
      const item = content.sentenceItem(s);
      add({ id: `sentence:${s.id}`, group, sub: `Sentences · ${l.title}`, canto: item.hanzi, jp: item.jyutping, en: s.english, note: s.note });
    }
  }
});

// 3. World missions: the character's lines and your replies (replies that don't fit are marked)
for (const m of MISSIONS) {
  const place = LOCATIONS.find((l) => l.id === m.locationId);
  const group = `World · ${place ? place.name : m.locationId}`;
  const sub = m.title;
  for (const n of Object.values(m.nodes)) {
    if (n.line) add({ id: `mission:${m.id}:${n.id}`, group, sub, canto: n.line.cantonese, jp: n.line.jyutping, en: n.line.english, who: who(n.speakerId) });
    for (const c of n.choices ?? []) {
      add({
        id: `mission:${m.id}:${c.id}`,
        group,
        sub,
        canto: c.cantonese,
        jp: c.jyutping,
        en: c.english,
        who: c.isAppropriate ? 'Your reply' : 'Your reply (doesn’t fit)',
        note: c.isAppropriate ? undefined : c.feedback,
      });
    }
  }
}

// 4. Chats and calls (with the example name, country, place and job)
for (const raw of CONVERSATIONS) {
  const conv = personalise(raw, EXAMPLE_SLOTS);
  const group = `${conv.kind === 'call' ? 'Call' : 'Chat'} · ${conv.title}`;
  conv.keyPhrases.forEach((k, i) => add({ id: `chat:${conv.id}:key${i}`, group, sub: 'Key phrases', canto: k.cantonese, jp: k.jyutping, en: k.english }));
  for (const n of Object.values(conv.nodes)) {
    n.messages.forEach((msg, i) =>
      add({ id: `chat:${conv.id}:${n.id}:m${i}`, group, sub: 'Conversation', canto: msg.cantonese, jp: msg.jyutping, en: msg.english, who: who(conv.characterId) }),
    );
    for (const r of n.replies ?? []) {
      add({
        id: `chat:${conv.id}:${n.id}:${r.id}`,
        group,
        sub: 'Conversation',
        canto: r.cantonese,
        jp: r.jyutping,
        en: r.english,
        who: r.valid ? 'Your reply' : 'Your reply (doesn’t fit)',
        note: r.valid ? r.note : r.feedback,
      });
    }
  }
}
for (const p of CALL_HELP_PHRASES) add({ id: `callhelp:${p.id}`, group: 'Calls · Asking to repeat', sub: 'What you can say', canto: p.cantonese, jp: p.jyutping, en: p.english });
for (const [k, r] of Object.entries(CALLER_REPLIES)) add({ id: `callreply:${k}`, group: 'Calls · Asking to repeat', sub: 'What the caller says', canto: r.cantonese, jp: r.jyutping, en: r.english });

// 5. About you: the options and the self-introduction
for (const o of content.COUNTRIES) add({ id: `country:${o.id}`, group: 'About you', sub: 'Countries', canto: o.hanzi, jp: o.jyutping, en: o.english });
for (const o of content.PLACES) add({ id: `place-option:${o.id}`, group: 'About you', sub: 'Places', canto: o.hanzi, jp: o.jyutping, en: o.english });
for (const o of content.JOBS) add({ id: `job:${o.id}`, group: 'About you', sub: 'Jobs', canto: o.hanzi, jp: o.jyutping, en: o.english });
content.introduction(content.EMPTY_ABOUT_YOU).forEach((l, i) =>
  add({ id: `intro:${i}`, group: 'About you', sub: 'Self-introduction (with the example details)', canto: l.hanzi, jp: l.jyutping, en: l.english }),
);

// 6. Little lines around the app
const cheers = [
  ['好叻！', 'hou2 lek1!', 'So clever!'],
  ['好嘢！', 'hou2 je5!', 'Great!'],
  ['犀利！', 'sai1 lei6!', 'Awesome!'],
];
cheers.forEach(([c, j, e], i) => add({ id: `cheer:${i}`, group: 'Around the app', sub: 'Cheers after a right answer', canto: c, jp: j, en: e }));
add({ id: 'greet:morning', group: 'Around the app', sub: 'The cat’s greeting on Learn', canto: '早晨！', jp: 'zou2 san4!', en: 'Good morning!' });
add({ id: 'greet:hello', group: 'Around the app', sub: 'The cat’s greeting on Learn', canto: '你好！', jp: 'nei5 hou2!', en: 'Hello!' });
add({ id: 'answer:wai', group: 'Around the app', sub: 'Answering a call', canto: '喂？', jp: 'wai2?', en: 'Hello? (answering the phone)' });

// 7. The glossary (meanings shown in the word-by-word breakdown)
for (const [hanzi, jp, en, gloss, particle] of GLOSSARY) {
  add({
    id: `glossary:${hanzi}:${jp}`,
    group: 'Glossary (word by word)',
    sub: particle ? 'Particles' : 'Words',
    canto: hanzi,
    jp,
    en,
    note: gloss && gloss !== en ? `Short meaning under the word: “${gloss}”` : undefined,
  });
}

const out = path.join(ROOT, 'art-test', 'review', 'items.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
// one record per line, so the file stays easy to read and diff
fs.writeFileSync(out, '[\n' + items.map((i) => JSON.stringify(i)).join(',\n') + '\n]\n');
const groups = [...new Set(items.map((i) => i.group))];
console.log(`${items.length} lines in ${groups.length} groups → ${path.relative(ROOT, out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
