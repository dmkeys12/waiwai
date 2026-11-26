/**
 * Checks the course content from the command line (the same checks the app runs in development):
 *   node scripts/check-content.js
 * Compiles src/content/*.ts with the project's TypeScript into a temp folder, then runs validateContent().
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const ts = require('typescript');

const srcDir = path.join(__dirname, '..', 'src', 'content');
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'waiwai-content-'));

const engineDir = path.join(__dirname, '..', 'src', 'engine');
const files = [
  ...fs.readdirSync(srcDir).filter((f) => f.endsWith('.ts')).map((f) => path.join(srcDir, f)),
  ...['buildLesson.ts', 'random.ts', 'tones.ts', 'lessonVoices.ts'].map((f) => path.join(engineDir, f)),
];
for (const full of files) {
  const file = path.basename(full);
  // the engine imports '@/content'; point it at the compiled content in the same folder
  const source = fs.readFileSync(full, 'utf8').replace(/'@\/content'/g, "'./index'");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  fs.writeFileSync(path.join(outDir, file.replace(/\.ts$/, '.js')), outputText);
}

const content = require(path.join(outDir, 'index.js'));
const problems = content.validateContent();
const lessons = content.ALL_LESSONS;
const words = new Set(lessons.flatMap((l) => l.newWords));
console.log(`${content.PLAYABLE_UNITS.length} units, ${lessons.length} lessons, ${words.size} words taught`);

// every lesson must build without errors
for (const l of lessons) {
  for (const sid of [...l.sentences, ...(l.dialogue ? l.dialogue.lines.map((d) => d.sentence) : [])]) {
    try {
      content.sentenceItem(content.getSentence(sid));
    } catch (e) {
      problems.push(`${l.id}: ${e.message}`);
    }
  }
}

// build every lesson the way the app does (several times, since it's random) and check each exercise
const { buildLesson } = require(path.join(outDir, 'buildLesson.js'));
for (const l of lessons) {
  for (let run = 0; run < 20; run++) {
    let exercises;
    try {
      exercises = buildLesson(l);
    } catch (e) {
      problems.push(`${l.id}: building the lesson failed: ${e.message}`);
      break;
    }
    for (const ex of exercises) {
      if (ex.type === 'intro' || ex.type === 'repeat-audio' || ex.type === 'speak-sentence') continue;
      if (ex.type === 'translate-english') {
        if (ex.answer.some((w) => !ex.tiles.includes(w))) problems.push(`${l.id}: translate tiles for "${ex.item.english}" are missing a word`);
        if (ex.tiles.length < ex.answer.length + 2) problems.push(`${l.id}: translate for "${ex.item.english}" needs a couple of wrong words`);
        continue;
      }
      const n = ex.options ? ex.options.length : ex.tiles ? ex.tiles.length : ex.pairs ? ex.pairs.length : 2;
      const answer = ex.item ? (typeof ex.options?.[0] === 'string' ? ex.item.english : ex.item.hanzi) : null;
      if (n < 3 && ex.type !== 'tone-pick') problems.push(`${l.id}: a ${ex.type} exercise has only ${n} options`);
      if (ex.type === 'tone-pick' && n < 2) problems.push(`${l.id}: tone exercise for ${ex.item.hanzi} has no wrong answers`);
      if (ex.options && answer && typeof ex.options[0] === 'string' && ex.type === 'pick-meaning') {
        if (new Set(ex.options).size !== ex.options.length) problems.push(`${l.id}: duplicate English options for ${ex.item.hanzi}`);
      }
    }
  }
}

// every level with lessons must build a full checkpoint
const { buildCheckpoint } = require(path.join(outDir, 'buildLesson.js'));
for (const level of content.LEVELS.filter((lv) => lv.sectionIds.length)) {
  const unitIds = content.SECTIONS.filter((sec) => level.sectionIds.includes(sec.id)).flatMap((sec) => sec.unitIds);
  for (let run = 0; run < 20; run++) {
    let exercises;
    try {
      exercises = buildCheckpoint(unitIds, lessons);
    } catch (e) {
      problems.push(`${level.label} checkpoint: building it failed: ${e.message}`);
      break;
    }
    if (exercises.length < 15) problems.push(`${level.label} checkpoint has only ${exercises.length} questions`);
    for (const ex of exercises) {
      const n = ex.options ? ex.options.length : ex.tiles ? ex.tiles.length : ex.pairs ? ex.pairs.length : 3;
      if (n < 3 && ex.type !== 'tone-pick') problems.push(`${level.label} checkpoint: a ${ex.type} exercise has only ${n} options`);
    }
  }
}
for (const level of content.LEVELS) {
  for (const id of level.sectionIds) if (!content.SECTIONS.some((sec) => sec.id === id)) problems.push(`level ${level.label} lists unknown section "${id}"`);
}
fs.rmSync(outDir, { recursive: true, force: true });
const unique = [...new Set(problems)];
if (unique.length) {
  console.log(`\n${unique.length} problem(s):\n` + unique.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log('No problems found.');
