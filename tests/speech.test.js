/**
 * Counting what the learner says before they've finished (src/audio/speechMatch.ts). Run with: npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../scripts/lib/load-ts.js');
const { matchSpokenSoFar } = require('../src/audio/speechMatch.ts');

const opts = (...t) => t.map((target) => ({ target }));

test('counts an option as soon as all of it has been heard', () => {
  assert.equal(matchSpokenSoFar(['多謝'], opts('多謝。', '唔該。'))?.option.target, '多謝。');
});

test('waits while only part of it has been heard', () => {
  assert.equal(matchSpokenSoFar(['多'], opts('多謝。', '唔該。')), null);
});

test('waits when they could be part-way through a longer option', () => {
  assert.equal(matchSpokenSoFar(['多謝'], opts('多謝。', '多謝你。')), null);
  assert.equal(matchSpokenSoFar(['多謝你'], opts('多謝。', '多謝你。'))?.option.target, '多謝你。');
});
