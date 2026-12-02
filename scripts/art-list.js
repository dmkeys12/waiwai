/**
 * Lists everything that gets an illustrated picture, for scripts/make-icons.js:
 * every lesson's icon, every section's icon, and every word picture (src/content/pictures.ts).
 *   node scripts/art-list.js        writes art-test/art-list.json
 */
/* global __dirname */
const fs = require('fs');
const os = require('os');
const path = require('path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const srcDir = path.join(ROOT, 'src', 'content');
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'waiwai-art-'));
for (const file of fs.readdirSync(srcDir).filter((f) => f.endsWith('.ts'))) {
  const { outputText } = ts.transpileModule(fs.readFileSync(path.join(srcDir, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  fs.writeFileSync(path.join(outDir, file.replace(/\.ts$/, '.js')), outputText);
}
const content = require(path.join(outDir, 'index.js'));
const { PICTURES } = require(path.join(outDir, 'pictures.js'));

const sections = content.SECTIONS.map((s) => ({ id: s.id, kind: 'section', emoji: s.icon, title: s.title, about: s.description }));
const lessons = content.COURSE.flatMap((u) =>
  u.lessons
    .filter((l) => l.icon)
    .map((l) => ({
      id: l.id,
      kind: 'lesson',
      emoji: l.icon,
      title: l.title,
      unit: u.title,
      review: !!l.isReview,
      words: l.newWords.map((w) => content.getWord(w).english),
    })),
);
const words = Object.entries(PICTURES).map(([id, emoji]) => {
  const w = content.getWord(id);
  return { id, kind: 'word', emoji, target: w.target, english: w.english, note: w.note };
});
const out = path.join(ROOT, 'art-test', 'art-list.json');
fs.writeFileSync(out, JSON.stringify({ sections, lessons, words }, null, 1));
console.log(`${sections.length} sections, ${lessons.length} lessons, ${words.length} word pictures -> ${out}`);
