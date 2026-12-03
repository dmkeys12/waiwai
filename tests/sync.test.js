/**
 * Progress sync between the device and the account (src/data/sync.ts), against an in-memory device and
 * database. Run with: npm test
 */
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { device, tables, failNext, resetAll } = require('./fakes');
const { syncAll, clearAccountLanguage, forgetSyncedAccount } = require('../src/data/sync.ts');
const { mergeProgress } = require('../src/data/merge.ts');

const A = 'user-a';
const B = 'user-b';
// the device keeps Cantonese under the original keys, other languages under their own
const PROGRESS = 'gonggong:v1:local:progress';
const JA_PROGRESS = 'gonggong:v1:local:ja:progress';

const done = (accuracy = 1, at = '2026-11-01T10:00:00.000Z') => ({ completions: 1, bestAccuracy: accuracy, lastCompletedAt: at });
const progress = (lessons) => ({ xp: 10 * Object.keys(lessons).length, streak: { current: 1, longest: 1, lastActiveDate: '2026-11-01' }, lessons, words: {}, recentAttempts: [] });
const onDevice = (key = PROGRESS) => JSON.parse(device.get(key) ?? 'null');
const inAccount = (user, language = 'yue', kind = 'progress') => tables.progress_docs.find((r) => r.user_id === user && r.language === language && r.kind === kind)?.doc;
const lessonsOf = (p) => Object.keys(p?.lessons ?? {}).sort();

beforeEach(resetAll);

test('merging is safe to repeat and keeps the best of both', () => {
  const a = progress({ 'u1-l1': done(0.6), 'u1-l2': done() });
  const b = progress({ 'u1-l1': done(0.9, '2026-11-02T10:00:00.000Z'), 'u1-l3': done() });
  const once = mergeProgress(a, b);
  assert.deepEqual(lessonsOf(once), ['u1-l1', 'u1-l2', 'u1-l3']);
  assert.equal(once.lessons['u1-l1'].bestAccuracy, 0.9);
  assert.equal(once.lessons['u1-l1'].lastCompletedAt, '2026-11-02T10:00:00.000Z');
  assert.deepEqual(mergeProgress(once, b), once);
  assert.deepEqual(mergeProgress(once, once), once);
});

test('the first sign-in sends up what was done on the device before', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  assert.deepEqual(lessonsOf(inAccount(A)), ['u1-l1']);
});

test('two devices on one account end up with everything from both', async () => {
  tables.progress_docs.push({ user_id: A, language: 'yue', kind: 'progress', doc: progress({ 'u1-l2': done() }) });
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  const { changed } = await syncAll(A);
  assert.deepEqual(changed, ['yue']);
  assert.deepEqual(lessonsOf(onDevice()), ['u1-l1', 'u1-l2']);
  assert.deepEqual(lessonsOf(inAccount(A)), ['u1-l1', 'u1-l2']);
});

test('syncing again with nothing new changes nothing', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  const { changed } = await syncAll(A);
  assert.deepEqual(changed, []);
});

test('languages are kept apart', async () => {
  device.set(JA_PROGRESS, JSON.stringify(progress({ 'u13-l1': done() })));
  await syncAll(A);
  assert.deepEqual(lessonsOf(inAccount(A, 'ja')), ['u13-l1']);
  assert.equal(inAccount(A, 'yue'), undefined);
});

test('signing in as someone else on the same device does not give them the first person’s progress', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A); // A signed in, then signs out: the device still has A's progress
  tables.progress_docs.push({ user_id: B, language: 'yue', kind: 'progress', doc: progress({ 'u2-l1': done() }) });
  const { changed } = await syncAll(B);
  assert.deepEqual(lessonsOf(inAccount(B)), ['u2-l1'], 'B’s account gets none of A’s lessons');
  assert.deepEqual(lessonsOf(onDevice()), ['u2-l1'], 'the device now shows B’s progress');
  assert.ok(changed.includes('yue'));
  assert.deepEqual(lessonsOf(inAccount(A)), ['u1-l1'], 'A’s account is untouched');
});

test('someone new signing in after another account starts from nothing', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  await syncAll(B);
  assert.deepEqual(lessonsOf(onDevice()), []);
  assert.deepEqual(lessonsOf(inAccount(B)), []);
});

test('the same person signing back in keeps what they did while signed out', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done(), 'u1-l2': done() }))); // signed out, did another
  await syncAll(A);
  assert.deepEqual(lessonsOf(inAccount(A)), ['u1-l1', 'u1-l2']);
});

test('after deleting an account, the next account takes up what is on the device', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  await forgetSyncedAccount();
  await syncAll(B);
  assert.deepEqual(lessonsOf(inAccount(B)), ['u1-l1']);
});

test('resetting while signed in sticks (the account’s copy is cleared too)', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  await clearAccountLanguage(A, 'yue');
  device.delete(PROGRESS); // the device's reset
  await syncAll(A);
  assert.deepEqual(lessonsOf(onDevice()), []);
  assert.equal(inAccount(A), undefined);
});

test('…whereas clearing only the device would bring the progress straight back', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  device.delete(PROGRESS);
  await syncAll(A);
  assert.deepEqual(lessonsOf(onDevice()), ['u1-l1']);
});

test('resetting one language leaves the others in the account', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  device.set(JA_PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  await clearAccountLanguage(A, 'ja');
  assert.equal(inAccount(A, 'ja'), undefined);
  assert.deepEqual(lessonsOf(inAccount(A, 'yue')), ['u1-l1']);
});

test('a sync cut off by the connection loses nothing and finishes next time', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  failNext.upsert = 'progress_docs';
  await assert.rejects(syncAll(A), /network down/);
  assert.equal(inAccount(A), undefined);
  assert.deepEqual(lessonsOf(onDevice()), ['u1-l1'], 'the device keeps its progress');
  await syncAll(A);
  assert.deepEqual(lessonsOf(inAccount(A)), ['u1-l1']);
});

test('a sync that can’t read the account changes nothing on the device', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  const before = device.get(PROGRESS);
  failNext.select = 'progress_docs';
  await assert.rejects(syncAll(A));
  assert.equal(device.get(PROGRESS), before);
});

test('a cut-off first sync with another account still doesn’t merge the old progress in later', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'u1-l1': done() })));
  await syncAll(A);
  failNext.upsert = 'progress_docs';
  await assert.rejects(syncAll(B));
  await syncAll(B);
  assert.deepEqual(lessonsOf(inAccount(B)), []);
});

test('skill badges and medals are published once, for the leaderboard', async () => {
  device.set(PROGRESS, JSON.stringify(progress({ 'skill-s1-listening': done(0.9), 'skill-s1-reading': done(0.5) })));
  device.set(
    'gonggong:v1:local:world',
    JSON.stringify({ missions: { 'cafe-say-hello': { modes: { practice: { firstCompletedAt: '2026-11-01T10:00:00.000Z' } } } }, attempts: [], weakWords: {} }),
  );
  await syncAll(A);
  await syncAll(A);
  const mine = tables.achievements.filter((r) => r.user_id === A).map((r) => `${r.kind}:${r.item}`).sort();
  assert.deepEqual(mine, ['listening:s1', 'silver:cafe-say-hello'], 'a badge only at the pass mark, and no repeats');
});
