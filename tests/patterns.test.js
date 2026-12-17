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
const { buildPatternPractice, duePattern, patternState, PATTERN_PRACTICE_PREFIX, PATTERN_STRONG_DAYS, PATTERN_FADE_DAYS, PATTERN_STRONG_FADE_DAYS } = require('../src/engine/buildLesson.ts');

const done = (lessonId, day) => ({ lessonId, startedAt: `${day}T10:00:00.000Z`, finishedAt: `${day}T10:05:00.000Z`, correctFirstTry: 1, totalGraded: 1, xpEarned: 0, wordResults: {} });

const DAY = 864e5;

test('a pattern goes new, getting there, strong, counting each day once', () => {
  const p0 = PATTERNS[0];
  const now = Date.parse('2026-12-03T12:00:00.000Z');
  const practice = `${PATTERN_PRACTICE_PREFIX}${p0.id}`;
  let p = { ...EMPTY_PROGRESS };
  assert.equal(patternState(p0, p.lessons, now), 'unseen');
  p = applyAttempt(p, done(p0.lessonId, '2026-12-01'), '2026-12-01');
  assert.equal(patternState(p0, p.lessons, now), 'new');
  p = applyAttempt(p, done(practice, '2026-12-01'), '2026-12-01');
  p = applyAttempt(p, done(practice, '2026-12-01'), '2026-12-01');
  assert.equal(p.lessons[practice].days, 1);
  assert.equal(patternState(p0, p.lessons, now), 'growing');
  for (let d = 2; d <= PATTERN_STRONG_DAYS; d++) p = applyAttempt(p, done(practice, `2026-12-0${d}`), `2026-12-0${d}`);
  assert.equal(p.lessons[practice].days, PATTERN_STRONG_DAYS);
  assert.equal(patternState(p0, p.lessons, now), 'strong');
});

test('days survive a merge, and progress from before days were counted reads as one day', () => {
  const merged = mergeProgress({ ...EMPTY_PROGRESS, lessons: { a: { completions: 2, bestAccuracy: 1, lastCompletedAt: '2026-12-01T00:00:00.000Z', days: 2, lastDay: '2026-12-01' } } }, { ...EMPTY_PROGRESS, lessons: { a: { completions: 1, bestAccuracy: 1, lastCompletedAt: '2026-11-01T00:00:00.000Z' } } });
  assert.equal(merged.lessons.a.days, 2);
  const old = { ...EMPTY_PROGRESS, lessons: { a: { completions: 5, bestAccuracy: 1, lastCompletedAt: '2026-11-01T00:00:00.000Z' } } };
  assert.equal(applyAttempt(old, done('a', '2026-12-01'), '2026-12-01').lessons.a.days, 2);
});

test('a practised pattern left too long needs practice, and daily practice brings it back first', () => {
  const [a, b] = PATTERNS;
  const now = Date.parse('2026-12-30T12:00:00.000Z');
  const ago = (days) => new Date(now - days * DAY).toISOString();
  const lessons = {
    [a.lessonId]: { completions: 1, bestAccuracy: 1, lastCompletedAt: ago(60) },
    [b.lessonId]: { completions: 1, bestAccuracy: 1, lastCompletedAt: ago(90) },
    [`${PATTERN_PRACTICE_PREFIX}${a.id}`]: { completions: 1, bestAccuracy: 1, lastCompletedAt: ago(PATTERN_FADE_DAYS - 1), days: 1 },
  };
  assert.equal(patternState(a, lessons, now), 'growing');
  // b was met longest ago, so it's the one due
  assert.equal(duePattern(lessons, now).id, b.id);
  lessons[`${PATTERN_PRACTICE_PREFIX}${a.id}`].lastCompletedAt = ago(PATTERN_FADE_DAYS);
  assert.equal(patternState(a, lessons, now), 'review');
  // a needs practice: it comes first
  assert.equal(duePattern(lessons, now).id, a.id);
  // a strong one lasts longer
  Object.assign(lessons[`${PATTERN_PRACTICE_PREFIX}${a.id}`], { days: PATTERN_STRONG_DAYS, lastCompletedAt: ago(PATTERN_STRONG_FADE_DAYS - 1) });
  assert.equal(patternState(a, lessons, now), 'strong');
});

test('practice gets harder as a pattern grows: more making sentences, less picking meanings', () => {
  const kinds = (state) => PATTERNS.flatMap((p) => buildPatternPractice(p, p.lessonId, state).slice(1)).map((e) => e.type);
  const share = (list, types) => list.filter((t) => types.includes(t)).length / list.length;
  const make = ['build-sentence', 'listen-build', 'picture-build', 'translate-english'];
  const fresh = kinds('new');
  const strong = kinds('strong');
  assert.ok(!fresh.includes('translate-english'));
  assert.ok(share(strong, make) > share(fresh, make) + 0.2, `${share(strong, make)} vs ${share(fresh, make)}`);
  assert.ok(share(strong, ['pick-meaning']) < share(fresh, ['pick-meaning']));
});
