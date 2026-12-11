/**
 * My Words counts (src/data/progress.ts): right answers from Learn, World and Chat, and the separate days a word was right.
 * Run with: npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./fakes');
const { applyAttempt, applyWordsRight } = require('../src/data/progress.ts');
const { EMPTY_PROGRESS } = require('../src/data/types.ts');
const { mergeProgress } = require('../src/data/merge.ts');

const lesson = (wordResults, finishedAt = '2026-12-01T10:00:00.000Z') => ({ lessonId: 'u1-l1', startedAt: finishedAt, finishedAt, correctFirstTry: 1, totalGraded: 1, xpEarned: 10, wordResults });

test('a word answered right on two days counts two days, however many times each day', () => {
  let p = applyAttempt({ ...EMPTY_PROGRESS }, lesson({ w_hello: { correct: 3, wrong: 0 } }), '2026-12-01');
  p = applyWordsRight(p, ['w_hello', 'w_hello'], '2026-12-01T12:00:00.000Z', '2026-12-01');
  assert.equal(p.words.w_hello.rightDays, 1);
  assert.equal(p.words.w_hello.correct, 4);
  p = applyWordsRight(p, ['w_hello'], '2026-12-02T12:00:00.000Z', '2026-12-02');
  assert.equal(p.words.w_hello.rightDays, 2);
  assert.equal(p.words.w_hello.lastRightDate, '2026-12-02');
});

test('a wrong answer alone adds no day, and World or Chat right answers leave the review list alone', () => {
  let p = applyAttempt({ ...EMPTY_PROGRESS }, lesson({ w_tea: { correct: 0, wrong: 1 } }), '2026-12-01');
  assert.equal(p.words.w_tea.rightDays, undefined);
  p = applyWordsRight(p, ['w_tea'], '2026-12-01T12:00:00.000Z', '2026-12-01');
  assert.equal(p.words.w_tea.rightDays, 1);
  assert.equal(p.words.w_tea.review, 2);
});

test('older saves with right answers but no day count start from one day', () => {
  const old = { ...EMPTY_PROGRESS, words: { w_rice: { seen: 5, correct: 5, wrong: 0, lastSeenAt: '2026-11-01T10:00:00.000Z' } } };
  const p = applyWordsRight(old, ['w_rice'], '2026-12-01T12:00:00.000Z', '2026-12-01');
  assert.equal(p.words.w_rice.rightDays, 2);
});

test('merging two devices keeps the most days', () => {
  const a = applyWordsRight({ ...EMPTY_PROGRESS }, ['w_hello'], '2026-12-01T12:00:00.000Z', '2026-12-01');
  const b = applyWordsRight(applyWordsRight({ ...EMPTY_PROGRESS }, ['w_hello'], '2026-12-02T12:00:00.000Z', '2026-12-02'), ['w_hello'], '2026-12-03T12:00:00.000Z', '2026-12-03');
  const m = mergeProgress(a, b);
  assert.equal(m.words.w_hello.rightDays, 2);
  assert.equal(m.words.w_hello.lastRightDate, '2026-12-03');
});

test('one session leaves a word yellow; more sessions make it growing; strong also needs two days', () => {
  require('../scripts/lib/load-ts');
  const { wordState } = require('../src/engine/words.ts');
  const stat = { seen: 5, correct: 5, wrong: 0, lastSeenAt: '2026-12-01T10:00:00.000Z', review: 0 };
  assert.equal(wordState(undefined, false), 'unseen');
  assert.equal(wordState(undefined, true), 'new');
  assert.equal(wordState(stat, true, { sessions: 1, days: 1 }), 'new');
  assert.equal(wordState(stat, true, { sessions: 2, days: 1 }), 'growing');
  assert.equal(wordState(stat, true, { sessions: 6, days: 1 }), 'growing');
  assert.equal(wordState(stat, true, { sessions: 4, days: 2 }), 'strong');
  assert.equal(wordState({ ...stat, review: 2 }, true, { sessions: 6, days: 3 }), 'growing');
  assert.equal(wordState({ ...stat, review: 2 }, true, { sessions: 2, days: 1 }), 'review');
});

test('sessions and days from saved lessons count', () => {
  require('../scripts/lib/load-ts');
  const { rightInHistory } = require('../src/engine/words.ts');
  const at = (d) => new Date(2026, 11, d, 10).toISOString();
  const attempts = [1, 2, 2, 5].map((d) => lesson({ w_hello: { correct: 2, wrong: 0 } }, at(d)));
  assert.deepEqual(rightInHistory({ ...EMPTY_PROGRESS, recentAttempts: attempts }).get('w_hello'), { sessions: 4, days: 3 });
});
