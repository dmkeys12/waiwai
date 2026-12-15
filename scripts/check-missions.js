/**
 * Checks that every World mission only uses words Learn has taught by the mission's lesson
 * (its recommendedLessonId), in the other person's lines and in every reply you can pick:
 *   node scripts/check-missions.js            one line per mission (Cantonese)
 *   node scripts/check-missions.js -v         and each line with its new words
 *   node scripts/check-missions.js <id>       one mission in detail
 *   --lang ja                                 Japanese instead
 * Uses the same rule as Chat (src/features/chat/engine/newWords.ts): names and particles don't count.
 * Exits with code 1 if any mission uses a word it hasn't taught yet.
 */
const path = require('path');
const { SRC } = require('./lib/load-ts');

const args = process.argv.slice(2);
const li = args.indexOf('--lang');
const langId = li >= 0 ? args.splice(li, 2)[1] : 'yue';
require(path.join(SRC, 'languages', 'index.ts')).setLanguage(langId);

const { COURSE } = require(path.join(SRC, 'content', 'index.ts'));
const { untaughtWords } = require(path.join(SRC, 'features', 'chat', 'engine', 'newWords.ts'));
const { MISSIONS } = require(path.join(SRC, 'features', 'world', 'data', 'missions', 'index.ts'));

const lessons = COURSE.flatMap((u) => u.lessons);
/** the word-bank ids taught up to and including a lesson */
function taughtBy(lessonId) {
  const at = lessons.findIndex((l) => l.id === lessonId);
  return new Set(lessons.slice(0, at + 1).flatMap((l) => l.newWords ?? []));
}

const arg = args[0];
let bad = 0;
for (const m of MISSIONS) {
  if (!m.recommendedLessonId) continue; // street chats with strangers aren't tied to a lesson
  if (arg && arg !== '-v' && arg !== m.id) continue;
  const known = taughtBy(m.recommendedLessonId);
  const lines = [];
  for (const n of Object.values(m.nodes)) {
    const said = [['them', n.line], ...(n.choices ?? []).map((c) => [c.isAppropriate ? 'you ✓' : 'you ✗', c])];
    for (const [who, l] of said) {
      if (!l?.target) continue;
      const fresh = untaughtWords(l.target, l.roman, known);
      if (fresh.length) lines.push(`    ${who.padEnd(5)} ${l.target}   new: ${fresh.join(' ')}`);
    }
  }
  if (lines.length) bad++;
  console.log(`${lines.length ? '✗' : '✓'} ${m.id.padEnd(28)} ${m.recommendedLessonId.padEnd(7)} ${lines.length} lines with new words`);
  if (arg && lines.length) console.log(lines.join('\n'));
}
console.log(`\n${bad} missions use words they haven't taught yet`);
process.exit(bad ? 1 : 0);
