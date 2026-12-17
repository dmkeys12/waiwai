#!/usr/bin/env node
/**
 * Play-through check: plays the app's sessions to their end in a real browser, giving a right answer at every
 * step, and checks each one finished (and, for lessons and practice, was saved).
 *
 * Needs the dev server: the lesson, mission and chat screens share what's on screen on `window` in dev builds only.
 *   npx expo start --web --port 8081
 *   node scripts/play-through.js [--base http://localhost:8081] [--lang yue|ja] [--workers 4] [--shots <dir>]
 *     [--all | --quick | --only <kinds>] [--pattern <pattern id>] [--match <text in a session's name>]
 *
 * What it plays (kinds, for --only, comma-separated):
 *   practice   pattern practices: the course's first and last pattern (all of them with --all, each also as a
 *              strong pattern, whose drills are harder)
 *   daily      a daily practice: mistakes, then the pattern that's due
 *   lessons    every lesson (with --quick, 10 at random)
 *   tests      every level checkpoint and section skill challenge (speaking steps are skipped, which is allowed)
 *   missions   every World mission, picking a fitting reply each time (and again picking the other fitting reply
 *              where there's a choice of two that lead different ways)
 *   chats      every Chat conversation and phone call, the same way
 *   wrong      wrong answers: one per lesson (it must be marked wrong, asked again at the end, and the lesson still
 *              finish), and in missions, chats and calls a reply that doesn't fit at every turn that has one (it
 *              must get "Not quite" feedback, then the conversation carries on to its end)
 * With no option it plays practice and daily; --all plays everything; --quick (run before each deploy) plays
 * practice, daily, 10 lessons, 2 tests, 5 missions, 3 chats, and wrong answers in 2 lessons, 2 missions and 2 chats.
 *
 * Exits 1 if any reply or answer was marked wrong, a session didn't reach its end, or the page threw an error.
 */
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const BASE = opt('base', 'http://localhost:8081');
const LANG = opt('lang', 'yue');
const SHOTS = opt('shots', null);
const ALL = args.includes('--all');
const QUICK = args.includes('--quick');
const KINDS = new Set(opt('only') ? opt('only').split(',') : ALL || QUICK ? ['practice', 'daily', 'lessons', 'tests', 'missions', 'chats', 'wrong'] : ['practice', 'daily']);
// only the sessions whose name has this in it (e.g. "call", "mission park-")
const MATCH = opt('match', null);
const WORKERS = Number(opt('workers', ALL || QUICK ? 4 : 1));

require('./lib/load-ts');
const SRC = path.join(__dirname, '..', 'src');
require(path.join(SRC, 'languages', 'index.ts')).setLanguage(LANG);
const { ALL_LESSONS, PATTERNS, SECTIONS, knownWordsUpTo } = require(path.join(SRC, 'content', 'index.ts'));
const { LEVELS, SKILLS, checkpointId, skillChallengeId } = require(path.join(SRC, 'content', 'levels.ts'));
const { PATTERN_PRACTICE_PREFIX } = require(path.join(SRC, 'engine', 'buildLesson.ts'));
const { MISSIONS } = require(path.join(SRC, 'features', 'world', 'data', 'missions', 'index.ts'));
const { CONVERSATIONS } = require(path.join(SRC, 'features', 'chat', 'data', 'index.ts'));

const PREFIX = LANG === 'yue' ? 'gonggong:v1:local:' : `gonggong:v1:local:${LANG}:`;
const order = (p) => ALL_LESSONS.findIndex((l) => l.id === p.lessonId);
const inOrder = [...PATTERNS].sort((a, b) => order(a) - order(b));
const patterns = opt('pattern') ? [PATTERNS.find((p) => p.id === opt('pattern'))] : ALL ? inOrder : [inOrder[0], inOrder[inOrder.length - 1]];
if (patterns.some((p) => !p)) throw new Error(`No pattern ${opt('pattern')} in ${LANG}`);
const some = (list, n) => (QUICK ? [...list].sort(() => Math.random() - 0.5).slice(0, n) : list);

/** Progress with every lesson up to `lessonId` done two days ago (before it, with `before`), and a few of its words on the review list */
function progressUpTo(lessonId, before = false) {
  const at = new Date(Date.now() - 2 * 864e5).toISOString();
  const upTo = ALL_LESSONS.slice(0, ALL_LESSONS.findIndex((l) => l.id === lessonId) + (before ? 0 : 1));
  const lessons = Object.fromEntries(upTo.map((l) => [l.id, { completions: 1, bestAccuracy: 1, lastCompletedAt: at }]));
  const words = Object.fromEntries(knownWordsUpTo(lessonId).slice(-4).map((w) => [w.id, { seen: 3, correct: 1, wrong: 2, lastSeenAt: at, review: 2 }]));
  return { xp: 100, streak: { current: 1, longest: 1, lastActiveDate: at.slice(0, 10) }, lessons, words };
}
const everything = () => progressUpTo(ALL_LESSONS[ALL_LESSONS.length - 1].id);

const bare = (s) => (s || '').replace(/[\p{P}\s]/gu, '');

/** Finding and tapping buttons by what they say */
function tapper(page) {
  const buttons = page.locator('[role="button"]');
  /**
   * Indices of the buttons whose text is `text` (or, failing that, contains it), skipping `used`, and lines already
   * said (a chat bubble opens Word by word: it's never an answer)
   */
  const find = async (text, used = new Set()) => {
    const texts = await buttons.evaluateAll((els) => els.map((e) => (/word by word/i.test(e.getAttribute('aria-label') ?? '') ? '' : e.innerText)));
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
    return (near.length ? near : hits.filter(([t]) => inOrder(t))).sort((a, b) => a[0].length - b[0].length).map(([, i]) => i);
  };
  const tap = async (text, used) => {
    const [i] = await find(text, used);
    if (i === undefined) throw new Error(`no button "${text}"`);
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
  return { tap, tapExact, tapInOrder };
}

/** A lesson, practice, review, checkpoint or challenge, to its end screen (`endText`, if given) */
/** What each part of a sentence is called (the boxes of sort-parts: see ROLE_NAMES) */
const PART_NAMES = { who: 'Who', doing: 'Action', count: 'Quantity', thing: 'Thing', time: 'Time', not: 'Negation' };

/** The choices of a one-answer step, and the right one ({ options, right }), for giving a wrong answer on purpose */
function choicesOf(ex) {
  if (ex.type === 'pick-meaning') return { options: ex.options, right: ex.item.english };
  if (['pick-cantonese', 'listen-pick'].includes(ex.type)) return { options: ex.options.map((o) => o.target), right: ex.item.target };
  if (ex.type === 'pick-picture') return { options: ex.options.map((o) => o.english), right: ex.item.english };
  if (['fill-gap', 'reply'].includes(ex.type)) return { options: ex.options.map((o) => o.target), right: ex.answer.target };
  return undefined;
}

/** `missOne`: answer the first step with choices wrong, and check it's marked wrong and asked again at the end */
async function playLesson(page, url, endText, label, log, missOne = false) {
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(4000);
  const { tap, tapExact, tapInOrder } = tapper(page);
  // the daily practice opens with a screen saying what's in it
  if (!(await tapExact('Start review'))) await tapExact('Start practice');
  let wrong = 0;
  let missed = null;
  const tries = {};
  for (let n = 0; n < 200; n++) {
    const state = await page.evaluate(() => ({ ex: window.__lessonStep, fb: window.__lessonFeedback, index: window.__lessonIndex, length: window.__lessonLength, done: window.__lessonDone }));
    if (state.done) {
      await page.waitForTimeout(800);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-end.png`) });
      if (endText && !(await page.getByText(endText, { exact: true }).count())) throw new Error(`finished, but no "${endText}"`);
      if (missOne && !missed) throw new Error('no step to answer wrong');
      if (missed && !missed.again) throw new Error(`the step answered wrong (${missed.type}) wasn't asked again`);
      return wrong;
    }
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
    // asked again (a copy at the end, with the same question)
    if (missed && state.index > missed.index && ex.type === missed.type && JSON.stringify(choicesOf(ex)?.right) === JSON.stringify(missed.right)) missed.again = true;
    const choices = missOne && !missed && choicesOf(ex);
    const miss = choices && choices.options.find((o) => bare(o) !== bare(choices.right));
    if (miss) {
      await tap(miss);
      await tapExact('Check');
      await page.waitForTimeout(400);
      const after = await page.evaluate(() => ({ fb: window.__lessonFeedback, length: window.__lessonLength }));
      log.push(`  answered wrong on purpose: ${miss}`);
      if (!after.fb || after.fb.correct) throw new Error(`a wrong answer (${miss}) wasn't marked wrong`);
      if (!after.fb.solution) throw new Error('a wrong answer got no correction');
      if (after.length !== state.length + 1) throw new Error('a wrong answer wasn’t added to be asked again');
      missed = { index: state.index, type: ex.type, right: choices.right };
      continue;
    }
    switch (ex.type) {
      case 'intro':
      case 'pattern':
      case 'meet':
        if (!(await tapExact('Got it')) && !(await tapExact('Nice to meet you!')) && !(await tapExact('Good to see you again!'))) await tapExact('Continue');
        await page.waitForTimeout(ex.type === 'meet' ? 1200 : 0);
        break;
      case 'repeat-audio':
      case 'speak-sentence':
        await page.getByText('Can’t speak now').last().click({ timeout: 2000 });
        break;
      case 'say-it':
        // skipping is the only way here: in a test it counts as missed, which is fine
        await page.getByText('Skip this one').last().click({ timeout: 2000 });
        await page.waitForTimeout(400);
        // outside tests, skipping isn't marked wrong (or asked again)
        if (!/\/(exam|skill)-/.test(url) && (await page.evaluate(() => window.__lessonFeedback))) throw new Error('skipping "say it" was marked wrong');
        continue;
      case 'pick-meaning':
      case 'pick-picture':
        // (a picture comes with its meaning)
        await tap(ex.item.english);
        break;
      case 'pick-cantonese':
      case 'listen-pick':
        await tap(ex.item.target);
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
      case 'sort-parts':
        // each word, then the box for its part
        for (const part of ex.parts) {
          await page.getByRole('button', { name: part.target, exact: true }).first().click({ timeout: 2000 });
          await page.getByRole('button', { name: `${PART_NAMES[part.role]} box`, exact: true }).click({ timeout: 2000 });
          await page.waitForTimeout(150);
        }
        break;
      case 'listen-build':
      case 'picture-build':
      case 'build-sentence': {
        // the tiles that spell the sentence, in order: searching, since a longer tile can lead the wrong way
        // (は and はい before いつ)
        const spell = (rest, left) => {
          if (!rest) return [];
          for (const t of left.filter((x) => bare(x.target) && rest.startsWith(bare(x.target))).sort((a, b) => bare(b.target).length - bare(a.target).length)) {
            const after = spell(rest.slice(bare(t.target).length), left.filter((x) => x !== t));
            if (after) return [t.target, ...after];
          }
          return null;
        };
        const tiles = spell(bare(ex.item.target), ex.tiles);
        if (!tiles) throw new Error(`can't build ${ex.item.target} from ${ex.tiles.map((x) => x.target).join(' ')}`);
        await tapInOrder(tiles);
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
  throw new Error('too many steps');
}

/**
 * A conversation (World mission or Chat), picking a fitting reply each time: the first one, or with `pick` 'last'
 * the last. `read` gets what's on screen: { at: node id, replies: [{ target, ok }] when it's your turn, done, busy, wrong }.
 */
async function playConversation(page, url, read, pick, label, log, wrongFirst = false) {
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(4000);
  const { tap, tapExact } = tapper(page);
  let wrong = 0;
  let at = null;
  let since = Date.now();
  // turns where a reply that doesn't fit has been tried
  const triedWrong = new Set();
  for (;;) {
    const s = await read(page);
    if (!s) {
      if (await page.getByText('This conversation isn’t ready yet').count()) throw new Error('"This conversation isn’t ready yet"');
      // Chat without medals opens on a page to pick the way to play it
      if ((await tapExact('Start · Guided')) || (await tapExact('Replay · Guided'))) continue;
      throw new Error('Nothing on window: is this a dev build?');
    }
    if (s.done) {
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-end.png`) });
      return wrong;
    }
    if (s.at !== at) {
      at = s.at;
      since = Date.now();
    } else if (Date.now() - since > 45000) throw new Error(`stuck at ${at}`);
    // a phone call rings first
    if (s.ringing) {
      await page.getByRole('button', { name: 'Answer the call' }).click({ timeout: 2000 });
      await page.waitForTimeout(500);
      continue;
    }
    if (s.tapInstead && !s.busy) {
      await page.getByText('Can’t speak right now? Tap instead').last().click({ timeout: 2000 });
      continue;
    }
    if (s.busy || !s.replies?.length) {
      await page.waitForTimeout(400);
      continue;
    }
    const fitting = s.replies.filter((r) => r.ok);
    if (!fitting.length) throw new Error(`no fitting reply at ${s.at}`);
    const unfit = s.replies.find((r) => !r.ok);
    if (wrongFirst && unfit && !triedWrong.has(s.at)) {
      triedWrong.add(s.at);
      log.push(`${s.at}: ${unfit.target} (doesn't fit, on purpose)`);
      await tap(unfit.target);
      await page.waitForTimeout(600);
      const after = await read(page);
      if (!after?.wrong) throw new Error(`"${unfit.target}" at ${s.at} wasn't marked as not fitting`);
      if (!after.feedback) throw new Error(`"${unfit.target}" at ${s.at} got no feedback`);
      if (!(await page.getByText('Not quite', { exact: false }).count())) throw new Error(`no "Not quite" shown at ${s.at}`);
      if (!(await page.getByText(after.feedback.slice(0, 20), { exact: false }).count())) throw new Error(`the feedback isn't shown at ${s.at}`);
      continue;
    }
    const r = pick === 'last' ? fitting[fitting.length - 1] : fitting[0];
    log.push(`${s.at}: ${r.target}`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${label}-${s.at}.png`) });
    await tap(r.target);
    await page.waitForTimeout(500);
    const after = await read(page);
    // (marked wrong now: not the reply tried on purpose before it)
    if (after?.wrong && after.wrong !== s.wrong) {
      wrong++;
      log.push(`  ✗ marked wrong: ${r.target}`);
      await page.waitForTimeout(500);
    }
    // (a reply that does nothing leaves the same turn on screen: caught as stuck, above)
  }
}

const readMission = (page) =>
  page.evaluate(() => {
    const m = window.__mission;
    return m && { at: m.nodeId, replies: m.choices, done: m.done, busy: m.echo, wrong: m.wrong, feedback: m.feedback };
  });
const readChat = (page) =>
  page.evaluate(() => {
    const c = window.__chat;
    if (!c) return undefined;
    if (c.saving === 'error') throw new Error('the result couldn’t be saved');
    return { at: c.nodeId, replies: c.replies, done: c.status === 'completed' && c.saving === 'saved', busy: c.step !== 'idle', wrong: c.wrong, feedback: c.feedback, tapInstead: c.sayIt, ringing: c.ringing };
  });

/** Whether a conversation has a turn with two fitting replies that lead different ways (worth playing both) */
const branches = (nodes, replies) => Object.values(nodes).some((n) => new Set((replies(n) ?? []).filter((r) => r.ok).map((r) => r.next)).size > 1);

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  /** Opens a fresh page with this progress, plays it with `play(page, log)`, then checks what was saved */
  let played = 0;
  const run = async (label, progress, play, check = () => '') => {
    if (MATCH && !label.includes(MATCH)) return;
    played++;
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
    const log = [];
    let problem = '';
    try {
      const wrong = await play(page, log);
      const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '{}'), `${PREFIX}progress`);
      problem = wrong ? `${wrong} marked wrong` : errors.length ? `page error: ${errors[0]}` : check(saved);
    } catch (e) {
      problem = e.message;
    }
    console.log(`${problem ? '✗' : '✓'} ${label}: ${log.filter((l) => !l.startsWith(' ')).length} steps${problem ? ` — ${problem}` : ''}`);
    if (problem) {
      console.log(log.map((l) => `    ${l}`).join('\n'));
      failed++;
    }
    await page.close();
  };
  const lesson = (url, endText) => (page, log) => playLesson(page, url, endText, url.slice(1).replace(/\//g, '-'), log);

  const jobs = [];
  if (KINDS.has('practice'))
    for (const p of patterns) {
      const id = `${PATTERN_PRACTICE_PREFIX}${p.id}`;
      jobs.push(() => run(`practice ${p.id}`, progressUpTo(p.lessonId), lesson(`/lesson/${id}`, 'Pattern practised!'), (s) => (s.lessons?.[id]?.completions === 1 && s.lessons[id].days === 1 ? '' : `${id} not recorded`)));
      if (ALL) {
        // a strong pattern (practised on three days, yesterday last): the harder drills
        const strong = progressUpTo(p.lessonId);
        strong.lessons[id] = { completions: 3, bestAccuracy: 1, lastCompletedAt: new Date(Date.now() - 864e5).toISOString(), days: 3, lastDay: '2000-01-01' };
        jobs.push(() => run(`strong practice ${p.id}`, strong, lesson(`/lesson/${id}`, 'Pattern practised!'), (s) => (s.lessons?.[id]?.completions === 4 && s.lessons[id].days === 4 ? '' : `${id} not recorded`)));
      }
    }
  if (KINDS.has('daily')) {
    // mistakes to review, then the pattern that's due (none practised yet, so the course's first)
    const first = `${PATTERN_PRACTICE_PREFIX}${inOrder[0].id}`;
    jobs.push(() => run('daily practice', everything(), lesson('/lesson/review', 'Review complete!'), (s) => (s.lessons?.[first] ? '' : `the daily pattern (${first}) was not recorded`)));
  }
  if (KINDS.has('lessons'))
    for (const l of some(ALL_LESSONS, 10)) jobs.push(() => run(`lesson ${l.id}`, progressUpTo(l.id, true), lesson(`/lesson/${l.id}`, 'Lesson complete!'), (s) => (s.lessons?.[l.id]?.completions === 1 ? '' : `${l.id} not recorded`)));
  if (KINDS.has('tests')) {
    // (levels still to come have no sections, and no checkpoint to take)
    const tests = [...LEVELS.filter((v) => v.sectionIds.length).map((v) => checkpointId(v.id)), ...SECTIONS.flatMap((sec) => SKILLS.map((k) => skillChallengeId(sec.id, k)))];
    for (const id of some(tests, 2)) jobs.push(() => run(`test ${id}`, everything(), lesson(`/lesson/${id}`), (s) => (s.lessons?.[id] ? '' : `${id} not recorded`)));
  }
  if (KINDS.has('missions'))
    for (const m of some(MISSIONS, 5))
      for (const pick of ['first', ...(branches(m.nodes, (n) => n.choices?.map((c) => ({ ok: c.isAppropriate, next: c.nextNodeId }))) && !QUICK ? ['last'] : [])])
        jobs.push(() => run(`mission ${m.id}${pick === 'last' ? ' (other way)' : ''}`, everything(), (page, log) => playConversation(page, `/mission/${m.id}?mode=practice`, readMission, pick, `mission-${m.id}-${pick}`, log)));
  if (KINDS.has('chats'))
    for (const c of some(CONVERSATIONS, 3))
      for (const pick of ['first', ...(branches(c.nodes, (n) => n.replies?.map((r) => ({ ok: r.valid, next: r.nextNodeId }))) && !QUICK ? ['last'] : [])])
        jobs.push(() => run(`${c.kind === 'call' ? 'call' : 'chat'} ${c.id}${pick === 'last' ? ' (other way)' : ''}`, everything(), (page, log) => playConversation(page, `/chat/${c.id}?mode=guided`, readChat, pick, `chat-${c.id}-${pick}`, log)));
  if (KINDS.has('wrong')) {
    for (const l of some(ALL_LESSONS, 2))
      jobs.push(() =>
        run(`lesson ${l.id}, one answer wrong`, progressUpTo(l.id, true), (page, log) => playLesson(page, `/lesson/${l.id}`, 'Lesson complete!', `wrong-${l.id}`, log, true), (s) =>
          s.lessons?.[l.id]?.bestAccuracy < 1 ? '' : `${l.id}: the wrong answer didn't lower its score`,
        ),
      );
    for (const m of some(MISSIONS, 2))
      jobs.push(() => run(`mission ${m.id}, wrong replies`, everything(), (page, log) => playConversation(page, `/mission/${m.id}?mode=practice`, readMission, 'first', `wrong-mission-${m.id}`, log, true)));
    for (const c of some(CONVERSATIONS, 2))
      jobs.push(() => run(`${c.kind === 'call' ? 'call' : 'chat'} ${c.id}, wrong replies`, everything(), (page, log) => playConversation(page, `/chat/${c.id}?mode=guided`, readChat, 'first', `wrong-chat-${c.id}`, log, true)));
  }

  console.log(`${LANG}: ${[...KINDS].join(', ')}${MATCH ? ` matching "${MATCH}"` : ''}, ${WORKERS} at a time`);
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      while (jobs.length) await jobs.shift()();
    }),
  );
  console.log(`${played - failed} of ${played} played through`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
