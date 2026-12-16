/**
 * Pattern strength (src/engine/buildLesson.ts): new once its lesson is done, getting there once practised,
 * strong once practised on PATTERN_STRONG_DAYS different days. Days are counted in src/data/progress.ts.
 * Run with: npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./fakes');
const { applyAttempt } = require('../src/data/progress.ts');
const { EMPTY_PROGRESS } = require('../src/data/types.ts');
const { mergeProgress } = require('../src/data/merge.ts');
const { PATTERNS } = require('../src/content/index.ts');
const { patternState, PATTERN_PRACTICE_PREFIX, PATTERN_STRONG_DAYS } = require('../src/engine/buildLesson.ts');

const done = (lessonId, day) => ({ lessonId, startedAt: `${day}T10:00:00.000Z`, finishedAt: `${day}T10:05:00.000Z`, correctFirstTry: 1, totalGraded: 1, xpEarned: 0, wordResults: {} });

test('a pattern goes new, getting there, strong, counting each day once', () => {
  const p0 = PATTERNS[0];
  const practice = `${PATTERN_PRACTICE_PREFIX}${p0.id}`;
  let p = { ...EMPTY_PROGRESS };
  assert.equal(patternState(p0, p.lessons), 'unseen');
  p = applyAttempt(p, done(p0.lessonId, '2026-12-01'), '2026-12-01');
  assert.equal(patternState(p0, p.lessons), 'new');
  p = applyAttempt(p, done(practice, '2026-12-01'), '2026-12-01');
  p = applyAttempt(p, done(practice, '2026-12-01'), '2026-12-01');
  assert.equal(p.lessons[practice].days, 1);
  assert.equal(patternState(p0, p.lessons), 'growing');
  for (let d = 2; d <= PATTERN_STRONG_DAYS; d++) p = applyAttempt(p, done(practice, `2026-12-0${d}`), `2026-12-0${d}`);
  assert.equal(p.lessons[practice].days, PATTERN_STRONG_DAYS);
  assert.equal(patternState(p0, p.lessons), 'strong');
});

test('days survive a merge, and progress from before days were counted reads as one day', () => {
  const merged = mergeProgress({ ...EMPTY_PROGRESS, lessons: { a: { completions: 2, bestAccuracy: 1, lastCompletedAt: '2026-12-01T00:00:00.000Z', days: 2, lastDay: '2026-12-01' } } }, { ...EMPTY_PROGRESS, lessons: { a: { completions: 1, bestAccuracy: 1, lastCompletedAt: '2026-11-01T00:00:00.000Z' } } });
  assert.equal(merged.lessons.a.days, 2);
  const old = { ...EMPTY_PROGRESS, lessons: { a: { completions: 5, bestAccuracy: 1, lastCompletedAt: '2026-11-01T00:00:00.000Z' } } };
  assert.equal(applyAttempt(old, done('a', '2026-12-01'), '2026-12-01').lessons.a.days, 2);
});
