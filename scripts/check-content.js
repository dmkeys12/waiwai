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
const lengths = {};
for (const l of lessons) {
  for (let run = 0; run < 20; run++) {
    let exercises;
    try {
      exercises = buildLesson(l);
      lengths[l.id] = exercises.length;
      for (const ex of exercises) {
        if (ex.type === 'fill-gap' && !ex.options.some((o) => o.key === ex.answer.key)) problems.push(`${l.id}: fill-the-gap answer isn't an option`);
        if (ex.type === 'reply' && new Set(ex.options.map((o) => o.target)).size !== ex.options.length) problems.push(`${l.id}: two replies read the same`);
      }
    } catch (e) {
      problems.push(`${l.id}: building the lesson failed: ${e.message}`);
      break;
    }
    for (const ex of exercises) {
      if (ex.type === 'intro' || ex.type === 'meet' || ex.type === 'repeat-audio' || ex.type === 'speak-sentence') continue;
      if (ex.type === 'translate-english') {
        if (ex.answer.some((w) => !ex.tiles.includes(w))) problems.push(`${l.id}: translate tiles for "${ex.item.english}" are missing a word`);
        if (ex.tiles.length < ex.answer.length + 2) problems.push(`${l.id}: translate for "${ex.item.english}" needs a couple of wrong words`);
        continue;
      }
      const n = ex.options ? ex.options.length : ex.tiles ? ex.tiles.length : ex.pairs ? ex.pairs.length : 2;
      const answer = ex.item ? (typeof ex.options?.[0] === 'string' ? ex.item.english : ex.item.target) : null;
      if (n < 3 && ex.type !== 'tone-pick') problems.push(`${l.id}: a ${ex.type} exercise has only ${n} options`);
      if (ex.type === 'tone-pick' && n < 2) problems.push(`${l.id}: tone exercise for ${ex.item.target} has no wrong answers`);
      if (ex.options && answer && typeof ex.options[0] === 'string' && ex.type === 'pick-meaning') {
        if (new Set(ex.options).size !== ex.options.length) problems.push(`${l.id}: duplicate English options for ${ex.item.target}`);
      }
    }
  }
}

// every level with lessons must build a full checkpoint
// how long lessons are (steps, before any retries of wrong answers)
{
  const n = Object.values(lengths).sort((x, y) => x - y);
  const s1 = Object.entries(lengths).filter(([id]) => /^u[123]-/.test(id)).map(([, v]) => v);
  console.log(`Lesson length: ${n[0]}-${n[n.length - 1]} steps, median ${n[Math.floor(n.length / 2)]}; s1 ${Math.min(...s1)}-${Math.max(...s1)}`);
}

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
// every section builds its three skill challenges: the right size, mixing its units, with sound answers
const { buildSkillChallenge } = require(path.join(outDir, 'buildLesson.js'));
const SIZE = { listening: 8, speaking: 6, reading: 8 };
const unitOfItem = new Map();
for (const l of lessons) {
  const u = content.unitOfLesson(l.id)?.id;
  for (const w of l.newWords) if (!unitOfItem.has(`w:${w}`)) unitOfItem.set(`w:${w}`, u);
  for (const sid of l.sentences) if (!unitOfItem.has(`s:${sid}`)) unitOfItem.set(`s:${sid}`, u);
}
const challengeCounts = {};
for (const sec of content.SECTIONS) {
  const playable = sec.unitIds.filter((u) => lessons.some((l) => l.id.startsWith(`${u}-`)));
  if (!playable.length) continue;
  for (const skill of content.SKILLS) {
    const name = `${sec.id} ${skill} challenge`;
    const unitsSeen = new Set();
    for (let run = 0; run < 20; run++) {
      let exercises;
      try {
        exercises = buildSkillChallenge(skill, sec.unitIds, lessons);
      } catch (e) {
        problems.push(`${name}: building it failed: ${e.message}`);
        break;
      }
      challengeCounts[name] = exercises.length;
      if (exercises.length < SIZE[skill] - 1) problems.push(`${name} has only ${exercises.length} questions (wants ${SIZE[skill]})`);
      const keys = exercises.map((ex) => ex.item.key);
      if (new Set(keys).size !== keys.length) problems.push(`${name} asks the same thing twice`);
      const types = { listening: ['listen-pick', 'pick-meaning'], speaking: ['say-it'], reading: ['pick-meaning', 'pick-cantonese', 'build-sentence'] }[skill];
      for (const ex of exercises) {
        if (!types.includes(ex.type)) problems.push(`${name} has a ${ex.type} question`);
        if (skill === 'listening' && ex.type === 'pick-meaning' && !ex.listen) problems.push(`${name}: a meaning question shows the words`);
        if (skill === 'reading' && ex.listen) problems.push(`${name}: a reading question is audio only`);
        if (ex.type === 'say-it' && /^[(（]/.test(ex.item.english.trim())) problems.push(`${name}: asks to say "${ex.item.english}"`);
        if (ex.options) {
          const answer = typeof ex.options[0] === 'string' ? ex.item.english : ex.item.target;
          const opts = ex.options.map((o) => (typeof o === 'string' ? o : o.target));
          if (!opts.includes(answer)) problems.push(`${name}: the answer to "${ex.item.english}" isn't an option`);
          if (new Set(opts).size !== opts.length) problems.push(`${name}: duplicate options for "${ex.item.english}"`);
          if (opts.length < 3) problems.push(`${name}: only ${opts.length} options for "${ex.item.english}"`);
        }
        const k = ex.item.kind === 'word' ? `w:${ex.item.wordIds[0]}` : `s:${ex.item.key.replace(/^s:/, '')}`;
        const u = unitOfItem.get(k) ?? unitOfItem.get(`s:${ex.item.key}`);
        if (u) unitsSeen.add(u);
      }
    }
    if (playable.length > 1 && unitsSeen.size < Math.min(playable.length, 2)) problems.push(`${name} only ever covers ${unitsSeen.size} unit(s)`);
  }
}
console.log('Skill challenges:', Object.entries(challengeCounts).map(([k, n]) => `${k.replace(' challenge', '')} ${n}`).join(' · '));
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
