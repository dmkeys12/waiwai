/**
 * Counting what the learner says before they've finished (src/audio/speechMatch.ts). Run with: npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../scripts/lib/load-ts.js');
const { matchSpokenSoFar, matchSpoken, soundsLikeStartOf } = require('../src/audio/speechMatch.ts');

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

// Kit's chat: they pause at the comma and the recogniser stops after 唔係, sometimes mishearing it as 唔睇
const kit = opts('對唔住，我唔係阿芳。我叫阿明。', '唔係，我叫阿明。');

test('hears the start of an option, before a pause, as worth listening on for', () => {
  assert.equal(soundsLikeStartOf('唔睇', kit), true);
  assert.equal(soundsLikeStartOf('唔係', kit), true);
  assert.equal(soundsLikeStartOf('今日天氣好好', kit), false);
});

test('the start and the rest, put together, count', () => {
  assert.equal(matchSpoken(['唔睇' + '我叫阿明'], kit).option?.target, '唔係，我叫阿明。');
});

test('a no is not a yes: 唔係 doesn’t count as 係呀', () => {
  const all = opts('唔係，我叫阿明。', '對唔住，我唔係阿芳。我叫阿明。', '係呀！');
  assert.equal(matchSpoken(['唔係'], all).option, null);
  assert.equal(matchSpoken(['係呀'], all).option?.target, '係呀！');
  assert.equal(soundsLikeStartOf('唔係', all), true);
});

test('a whole answer, even a wrong one, isn’t the start of one', () => {
  // Ling's café: 我叫阿明 misheard as 有機呀明 — as long as the shorter answer, so judge it, don't wait for more
  assert.equal(soundsLikeStartOf('有機呀明', opts('我叫阿明。', '我叫阿明。你呢？')), false);
});

test('marks which part of the line was missed', () => {
  const { markSpoken } = require('../src/audio/speechMatch.ts');
  const m = markSpoken('有機呀明', '我叫阿明。', 'ngo5 giu3 aa3 ming4.');
  assert.deepEqual(m.map((c) => c.mark), ['miss', 'miss', 'ok', 'ok']);
  assert.deepEqual(m.map((c) => c.roman), ['ngo5', 'giu3', 'aa3', 'ming4']);
  assert.deepEqual(markSpoken('我叫阿明', '我叫阿明。', 'ngo5 giu3 aa3 ming4.').map((c) => c.mark), ['ok', 'ok', 'ok', 'ok']);
});

test('Japanese: marks word by word, by sound, even when the recogniser writes it in kanji', () => {
  const languages = require('../src/languages/index.ts');
  languages.setLanguage('ja');
  try {
    const { markSpoken } = require('../src/audio/speechMatch.ts');
    const byWord = (m) => m.map((c) => `${c.char}${c.mark[0]}`).join('');
    // all of it heard, written however the recogniser likes
    assert.ok(markSpoken('明日学校に行きます', '明日、学校に行きます。', 'ashita, gakkou ni ikimasu.').every((c) => c.mark === 'ok'));
    assert.ok(markSpoken('アシタガッコウニイキマス', '明日、学校に行きます。', 'ashita, gakkou ni ikimasu.').every((c) => c.mark === 'ok'));
    // 明日 left out: its two characters are missed together, the rest heard
    const m = markSpoken('学校に行きます', '明日、学校に行きます。', 'ashita, gakkou ni ikimasu.');
    assert.deepEqual(m.slice(0, 2).map((c) => c.mark), ['miss', 'miss']);
    assert.ok(m.slice(2).every((c) => c.mark === 'ok'), byWord(m));
    // the characters line up with the line, without its punctuation
    assert.equal(m.map((c) => c.char).join(''), '明日学校に行きます');
  } finally {
    languages.setLanguage('yue');
  }
});
