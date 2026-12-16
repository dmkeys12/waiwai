#!/usr/bin/env node
/**
 * Play-through check: drives a pattern practice and a daily practice session to their end screens in a real
 * browser, answering every step right, and checks what was saved.
 *
 * Needs the dev server (the lesson screen shares its current step on `window` in dev builds only):
 *   npx expo start --web --port 8081
 *   node scripts/play-through.js [--base http://localhost:8081] [--lang yue|ja] [--pattern <pattern id>] [--shots <dir>]
 *
 * Without --pattern it plays the course's first and last patterns. With --all it plays every lesson, and every
 * pattern's practice as a new pattern and as a strong one (harder drills), --workers at a time (default 4).
 * Exits 1 if any step was marked wrong, a session didn't reach its end screen, or it wasn't recorded.
 */
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const BASE = opt('base', 'http://localhost:8081');
const LANG = opt('lang', 'yue');
const SHOTS = opt('shots', null);
const ALL = args.includes('--all');
const WORKERS = Number(opt('workers', ALL ? 4 : 1));

require('./lib/load-ts');
const SRC = path.join(__dirname, '..', 'src');
require(path.join(SRC, 'languages', 'index.ts')).setLanguage(LANG);
const { ALL_LESSONS, PATTERNS, knownWordsUpTo } = require(path.join(SRC, 'content', 'index.ts'));
const { PATTERN_PRACTICE_PREFIX } = require(path.join(SRC, 'engine', 'buildLesson.ts'));

const PREFIX = LANG === 'yue' ? 'gonggong:v1:local:' : `gonggong:v1:local:${LANG}:`;
const order = (p) => ALL_LESSONS.findIndex((l) => l.id === p.lessonId);
const inOrder = [...PATTERNS].sort((a, b) => order(a) - order(b));
const patterns = opt('pattern') ? [PATTERNS.find((p) => p.id === opt('pattern'))] : ALL ? inOrder : [inOrder[0], inOrder[inOrder.length - 1]];
if (patterns.some((p) => !p)) throw new Error(`No pattern ${opt('pattern')} in ${LANG}`);

/** Progress with every lesson up to `lessonId` done two days ago (before it, with `before`), and a few of its words on the review list */
function progressUpTo(lessonId, before = false) {
  const at = new Date(Date.now() - 2 * 864e5).toISOString();
  const upTo = ALL_LESSONS.slice(0, ALL_LESSONS.findIndex((l) => l.id === lessonId) + (before ? 0 : 1));
  const lessons = Object.fromEntries(upTo.map((l) => [l.id, { completions: 1, bestAccuracy: 1, lastCompletedAt: at }]));
  const words = Object.fromEntries(knownWordsUpTo(lessonId).slice(-4).map((w) => [w.id, { seen: 3, correct: 1, wrong: 2, lastSeenAt: at, review: 2 }]));
  return { xp: 100, streak: { current: 1, longest: 1, lastActiveDate: at.slice(0, 10) }, lessons, words };
}

const bare = (s) => (s || '').replace(/[\p{P}\s]/gu, '');

async function play(page, url, endText, label) {
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(4000);
  const buttons = page.locator('[role="button"]');
  /** Indices of the buttons whose text is `text` (or, failing that, contains it), skipping `used` */
  const find = async (text, used = new Set()) => {
    const texts = await buttons.evaluateAll((els) => els.map((e) => e.innerText));
    const want = bare(text);
    if (!want) return [];
    const hits = texts.map((t, i) => [bare(t), i]).filter(([t, i]) => t && !used.has(i));
    const exact = hits.filter(([t]) => t === want);
    // (Japanese shows small readings above the kanji, in among its letters: then the letters only need to come in order)
    const inOrder = (t) => {
      let k = 0;
      for (const c of t) if (c === want[k]) k++;
      return k === want.length;
    };
    const near = exact.length ? exact : hits.filter(([t]) => t.includes(want));
    return (near.length ? near : hits.filter(([t]) => want && inOrder(t))).sort((a, b) => a[0].length - b[0].length).map(([, i]) => i);
  };
  const tap = async (text, used) => {
    const [i] = await find(text, used);
    if (i === undefined) return undefined;
    await buttons.nth(i).click({ timeout: 2000 });
    await page.waitForTimeout(150);
    return i;
  };
  const tapExact = async (text) => {
    const b = page.getByRole('button', { name: text, exact: true });
    if (!(await b.count())) return false;
    await b.last().click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(300);
    return true;
  };
  /** Tap these in order, each its own button (word tiles can repeat) */
  // (found before tapping any: a tapped tile also shows in the answer row, which moves the rest along)
  const tapInOrder = async (texts) => {
    const used = new Set();
    const tiles = [];
    for (const t of texts) {
      const [i] = await find(t, used);
      if (i === undefined) throw new Error(`no tile "${t}"`);
      used.add(i);
      tiles.push(await buttons.nth(i).elementHandle());
    }
    for (const tile of tiles) {
      await tile.click({ timeout: 2000 });
      await page.waitForTimeout(150);
    }
  };

  // the daily practice opens with a screen saying what's in it
  if (await tapExact('Start review')) {} else await tapExact('Start practice');

  const log = [];
  let wrong = 0;
  const tries = {};
  try {
    for (let n = 0; n < 80; n++) {
      if (await page.getByText(endText, { exact: true }).count()) {
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-end.png`) });
        return { done: true, wrong, log };
      }
      const state = await page.evaluate(() => ({ ex: window.__lessonStep, fb: window.__lessonFeedback, index: window.__lessonIndex, length: window.__lessonLength }));
      const ex = state.ex;
      if (!ex) throw new Error('No step on window: is this a dev build?');
      tries[state.index] ??= 0;
      if (state.fb) {
        if (!(await tapExact('Continue'))) await page.waitForTimeout(500);
        continue;
      }
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-${String(n).padStart(2, '0')}-${ex.type}.png`) });
      // the same step again and again: an answer that couldn't be given
      if (++tries[state.index] > 3) throw new Error(`stuck on step ${state.index + 1} (${ex.type})`);
      log.push(`${state.index + 1}/${state.length} ${ex.type}`);
      switch (ex.type) {
        case 'intro':
        case 'pattern':
        case 'meet':
          if (!(await tapExact('Got it')) && !(await tapExact('Nice to meet you!')) && !(await tapExact('Good to see you again!'))) await tapExact('Continue');
          await page.waitForTimeout(ex.type === 'meet' ? 1200 : 0);
          break;
        case 'repeat-audio':
        case 'speak-sentence':
        case 'say-it':
          await page.getByText('Can’t speak now').last().click({ timeout: 2000 });
          break;
        case 'pick-meaning':
          await tap(ex.item.english);
          break;
        case 'pick-cantonese':
        case 'listen-pick':
          await tap(ex.item.target);
          break;
        case 'pick-picture':
          // a picture and its meaning
          await tap(ex.item.english);
          break;
        case 'tone-pick':
          await tap(ex.item.roman);
          break;
        case 'fill-gap':
        case 'reply':
          await tap(ex.answer.target);
          break;
        case 'dialogue':
          await tap(ex.options[ex.answerIndex]);
          break;
        case 'translate-english':
          await tapInOrder(ex.answer);
          break;
        case 'build-sentence': {
          // the tiles that spell the sentence, in order (longest first where two would fit)
          let rest = bare(ex.item.target);
          const order = [];
          const left = [...ex.tiles];
          while (rest) {
            const t = left.filter((x) => bare(x.target) && rest.startsWith(bare(x.target))).sort((a, b) => bare(b.target).length - bare(a.target).length)[0];
            if (!t) throw new Error(`can't build ${ex.item.target} from ${ex.tiles.map((x) => x.target).join(' ')}`);
            order.push(t.target);
            left.splice(left.indexOf(t), 1);
            rest = rest.slice(bare(t.target).length);
          }
          await tapInOrder(order);
          break;
        }
        case 'match-pairs':
          for (const p of ex.pairs) {
            await tap(p.target);
            await tap(p.english);
          }
          break;
        default:
          throw new Error(`don't know how to answer ${ex.type}`);
      }
      await tapExact('Check');
      await page.waitForTimeout(400);
      const fb = await page.evaluate(() => window.__lessonFeedback);
      if (fb && !fb.correct && !fb.silent) {
        wrong++;
        log.push(`  ✗ marked wrong: ${fb.solution ?? ''}`);
      }
    }
  } catch (e) {
    e.log = log;
    throw e;
  }
  return { done: false, wrong, log };
}

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  const run = async (label, progress, url, endText, check) => {
    const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.evaluate(
      ({ PREFIX, LANG, progress }) => {
        localStorage.clear();
        localStorage.setItem('gonggong:v1:local:language', LANG);
        localStorage.setItem('gonggong:v1:local:settings', JSON.stringify({ onboarded: true, autoPlayAudio: false, soundEffects: false, showRoman: false, unlockAll: true }));
        localStorage.setItem(`${PREFIX}progress`, JSON.stringify(progress));
      },
      { PREFIX, LANG, progress },
    );
    let r;
    try {
      r = await play(page, url, endText, label);
    } catch (e) {
      r = { done: false, wrong: 0, log: [...(e.log ?? []), `  error: ${e.message}`] };
    }
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '{}'), `${PREFIX}progress`);
    const problem = !r.done ? `didn't reach "${endText}"` : r.wrong ? `${r.wrong} marked wrong` : errors.length ? `page errors: ${errors[0]}` : check(saved);
    console.log(`${problem ? '✗' : '✓'} ${label}: ${r.log.filter((l) => !l.startsWith(' ')).length} steps${problem ? ` — ${problem}` : ''}`);
    if (problem) console.log(r.log.map((l) => `    ${l}`).join('\n'));
    if (problem) failed++;
    await page.close();
  };

  const jobs = [];
  for (const p of patterns) {
    const id = `${PATTERN_PRACTICE_PREFIX}${p.id}`;
    jobs.push(() => run(`${LANG} practice ${p.id}`, progressUpTo(p.lessonId), `/lesson/${id}`, 'Pattern practised!', (s) => (s.lessons?.[id]?.completions === 1 && s.lessons[id].days === 1 ? '' : `${id} not recorded`)));
    if (ALL) {
      // a strong pattern (practised on three days, yesterday last): the harder drills
      const strong = progressUpTo(p.lessonId);
      strong.lessons[id] = { completions: 3, bestAccuracy: 1, lastCompletedAt: new Date(Date.now() - 864e5).toISOString(), days: 3, lastDay: '2000-01-01' };
      jobs.push(() => run(`${LANG} strong practice ${p.id}`, strong, `/lesson/${id}`, 'Pattern practised!', (s) => (s.lessons?.[id]?.completions === 4 && s.lessons[id].days === 4 ? '' : `${id} not recorded`)));
    }
  }
  // daily practice: review words, then the pattern that's due (none practised yet, so the course's first)
  const first = `${PATTERN_PRACTICE_PREFIX}${inOrder[0].id}`;
  jobs.push(() => run(`${LANG} daily practice`, progressUpTo(inOrder[inOrder.length - 1].lessonId), '/lesson/review', 'Review complete!', (s) => (s.lessons?.[first] ? '' : `the daily pattern (${first}) was not recorded`)));
  if (ALL)
    for (const l of ALL_LESSONS) jobs.push(() => run(`${LANG} lesson ${l.id}`, progressUpTo(l.id, true), `/lesson/${l.id}`, 'Lesson complete!', (s) => (s.lessons?.[l.id]?.completions === 1 ? '' : `${l.id} not recorded`)));
  const total = jobs.length;
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      while (jobs.length) await jobs.shift()();
    }),
  );
  console.log(`${total - failed} of ${total} played through`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
