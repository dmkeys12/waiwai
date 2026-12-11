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
