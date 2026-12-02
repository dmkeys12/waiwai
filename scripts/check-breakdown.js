/**
 * Checks the word-by-word breakdown: splits every World mission and Chat line into words and lists
 * the words that neither the word bank (src/content/words.ts) nor the glossary (src/content/glossary.ts)
 * can explain, most common first, so they can be added to the glossary.
 *   node scripts/check-breakdown.js          summary and the unexplained words
 *   node scripts/check-breakdown.js --lines  also print each line split into words
 */
/* global __dirname */
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');

const SRC = path.join(__dirname, '..', 'src');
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

const { segmentLine } = require(path.join(SRC, 'content', 'segment.ts'));
const { MISSIONS } = require(path.join(SRC, 'features', 'world', 'data', 'missions', 'index.ts'));
const { EVENINGS } = require(path.join(SRC, 'features', 'world', 'data', 'evening.ts'));
const { CONVERSATIONS } = require(path.join(SRC, 'features', 'chat', 'data', 'index.ts'));
const { personalise, EXAMPLE_SLOTS } = require(path.join(SRC, 'features', 'chat', 'engine', 'personalise.ts'));

const lines = [];
for (const m of [...MISSIONS, ...EVENINGS]) {
  for (const n of Object.values(m.nodes)) {
    if (n.line) lines.push([m.id, n.line]);
    for (const c of n.choices ?? []) lines.push([m.id, c]);
  }
}
for (const raw of CONVERSATIONS) {
  const c = personalise(raw, EXAMPLE_SLOTS);
  for (const n of Object.values(c.nodes)) {
    for (const l of n.messages) lines.push([c.id, l]);
    for (const r of n.replies ?? []) lines.push([c.id, r]);
  }
}

const { CALL_HELP_PHRASES, CALLER_REPLIES } = require(path.join(SRC, 'features', 'chat', 'data', 'callPhrases.ts'));
for (const l of [...CALL_HELP_PHRASES, ...Object.values(CALLER_REPLIES)]) lines.push(['call help', l]);

const SHOW = process.argv.includes('--lines');
const unknown = new Map(); // "字 reading" -> count
let words = 0;
let known = 0;
let misaligned = 0;
for (const [from, l] of lines) {
  const segs = segmentLine(l.cantonese, l.jyutping);
  const han = [...l.cantonese].filter((c) => /\p{Script=Han}/u.test(c)).length;
  const sylls = l.jyutping.toLowerCase().split(/[^a-z0-9]+/).filter((s) => /^[a-z]+[1-6]$/.test(s)).length;
  if (han !== sylls) misaligned++;
  for (const s of segs) {
    if (s.punct) continue;
    words++;
    if (s.info) known++;
    else {
      const k = `${s.text} ${s.jyutping}`;
      unknown.set(k, (unknown.get(k) ?? 0) + 1);
    }
  }
  if (SHOW) console.log(`${from}: ${segs.map((s) => (s.punct ? s.text : s.info ? `[${s.text}]` : `?${s.text}`)).join(' ')}`);
}
const list = [...unknown.entries()].sort((a, b) => b[1] - a[1]);
console.log(`${lines.length} lines, ${words} words, ${known} explained (${Math.round((known / words) * 100)}%).`);
if (misaligned) console.log(`${misaligned} line(s) have a different number of characters and Jyutping syllables.`);
console.log(`${list.length} different words not explained yet:`);
console.log(list.map(([k, n]) => `${k}${n > 1 ? ` ×${n}` : ''}`).join('\n'));
