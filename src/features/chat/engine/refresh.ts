import type { ChatLine, ChatReply, ChatReviewState, Conversation, RefreshResult } from '../types';

/**
 * Conversation Refresh: a two-minute look back at a conversation you've already passed.
 * Once a Challenge (or a phone call) is finished, the conversation comes back after a few days for four
 * quick questions built from its own lines: "what did they say?" (listening) and "pick a reply that fits".
 * How it goes moves the next refresh further away or brings it back sooner. It never touches the
 * Guided/Challenge results or the level badges.
 * Pure functions, no app imports, so scripts/check-chat.js can test them.
 */

export const REFRESH = {
  /** Days until the next refresh at each step of the schedule */
  intervalDays: [3, 7, 14, 30, 60, 120],
  /** Share right first time to count as remembered */
  passRatio: 0.75,
  /** Not remembered yet: try again after this many days */
  retryDays: 1,
  questions: 4,
  /** At most this many scheduled refreshes are offered a day */
  dailyLimit: 3,
  minutes: 2,
};

// ── Dates (the learner's local calendar) ──────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0');

/** A local calendar date, YYYY-MM-DD */
export function localDate(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

/** Whole days from one local date to another */
export function daysBetween(from: string, to: string): number {
  const utc = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(to) - utc(from)) / 86400000);
}

// ── The schedule ──────────────────────────────────────────────────────

/** The schedule after a first pass: the first refresh comes three days later */
export function startReview(passedAt: string): ChatReviewState {
  return { stage: 0, nextDue: addDays(localDate(new Date(passedAt)), REFRESH.intervalDays[0]), reviews: 0, missed: [], recent: [] };
}

/** The parts of a conversation's saved progress the schedule needs */
export interface ReviewRecord {
  review?: ChatReviewState;
  best: { challenge?: { completedAt: string }; practice?: { completedAt: string }; speak?: { completedAt: string } };
}

/**
 * A conversation's schedule, or null if it hasn't been passed yet. Saves from before refreshes existed
 * have a Challenge result but no schedule: theirs starts from the date of that result (three days after
 * it), so nothing is made up and a long-ago pass is simply due now.
 */
export function reviewStateOf(record: ReviewRecord | undefined): ChatReviewState | null {
  if (!record) return null;
  if (record.review) return record.review;
  const passed = record.best.challenge ?? record.best.practice ?? record.best.speak;
  return passed ? startReview(passed.completedAt) : null;
}

export const isDue = (s: ChatReviewState, today: string) => s.nextDue <= today;

export type RefreshStatus = 'none' | 'fresh' | 'due' | 'practice';

/** none: not passed yet · fresh: not due · due · practice: due again after a refresh that didn't go well */
export function refreshStatus(s: ChatReviewState | null, today: string): RefreshStatus {
  if (!s) return 'none';
  if (!isDue(s, today)) return 'fresh';
  return s.lastResult === 'practice' ? 'practice' : 'due';
}

/**
 * The refreshes to offer today: conversations due (and open), the ones to practise first, then the most
 * overdue. `ready` is capped so a learner coming back after weeks away isn't handed a pile.
 */
export function refreshQueue(records: Record<string, ReviewRecord>, openIds: string[], today: string) {
  const states = openIds.map((id) => ({ id, s: reviewStateOf(records[id]) })).filter((x): x is { id: string; s: ChatReviewState } => !!x.s);
  const due = states
    .filter((x) => isDue(x.s, today))
    .sort(
      (a, b) =>
        Number(b.s.lastResult === 'practice') - Number(a.s.lastResult === 'practice') ||
        a.s.nextDue.localeCompare(b.s.nextDue) ||
        (a.s.lastReviewedAt ?? '').localeCompare(b.s.lastReviewedAt ?? ''),
    )
    .map((x) => x.id);
  const doneToday = states.filter((x) => x.s.lastScheduledOn === today).length;
  return { due, doneToday, ready: due.slice(0, Math.max(0, REFRESH.dailyLimit - doneToday)) };
}

// ── Questions ─────────────────────────────────────────────────────────

export type RefreshQuestion =
  /** Hear one of their lines (words hidden) and pick what it means */
  | { kind: 'listen'; key: string; nodeId: string; line: ChatLine; options: string[]; answer: string }
  /** Their message, then pick a reply that fits (every reply comes from that same message) */
  | { kind: 'reply'; key: string; nodeId: string; prompt: ChatLine[]; replies: ChatReply[] };

type Candidate = { kind: 'listen'; key: string; nodeId: string; line: ChatLine } | { kind: 'reply'; key: string; nodeId: string };

const norm = (s: string) => s.trim().toLowerCase().replace(/[.!?。！？]+$/, '');

function shuffle<T>(items: T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Every English meaning in the conversation, for wrong answers that sound like they belong */
function meanings(conv: Conversation): string[] {
  const all = new Map<string, string>();
  for (const n of Object.values(conv.nodes)) {
    for (const l of [...n.messages, ...(n.replies ?? []).filter((r) => r.valid)]) if (l.english) all.set(norm(l.english), l.english);
  }
  return [...all.values()];
}

/** Lines and messages that can make a question */
export function refreshCandidates(conv: Conversation): Candidate[] {
  const out: Candidate[] = [];
  const enough = meanings(conv).length >= 3;
  for (const n of Object.values(conv.nodes)) {
    if (enough) {
      n.messages.forEach((line, i) => {
        // a single word or "喂？" makes a thin question
        if (line.english && [...line.target.replace(/[，。！？、,.!?\s]/g, '')].length >= 3) {
          out.push({ kind: 'listen', key: `listen:${n.id}:${i}`, nodeId: n.id, line });
        }
      });
    }
    // a reply question needs their message and at least one reply that fits and one that doesn't
    const replies = n.replies ?? [];
    if (n.messages.length && replies.some((r) => r.valid) && replies.some((r) => !r.valid)) {
      out.push({ kind: 'reply', key: `reply:${n.id}`, nodeId: n.id });
    }
  }
  return out;
}

/**
 * Picks the questions for one refresh: last time's mistakes first, then ones not asked recently, with a
 * little chance mixed in so it isn't the same four every time. Listening and replies take turns, and
 * no message is used twice. A short conversation gets a shorter refresh rather than repeats.
 */
export function pickRefresh(conv: Conversation, state: ChatReviewState | null, rng: () => number = Math.random): RefreshQuestion[] {
  const missed = new Set(state?.missed ?? []);
  const recent = new Set(state?.recent ?? []);
  const scored = refreshCandidates(conv)
    .map((c) => ({ c, score: (missed.has(c.key) ? 100 : 0) + (recent.has(c.key) ? 0 : 20) + rng() * 15 }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.c);
  const used = new Set<string>();
  const picked: Candidate[] = [];
  const take = (c: Candidate) => {
    used.add(c.nodeId);
    picked.push(c);
  };
  // last time's mistakes first (they're at the top of the list)
  for (const c of scored) if (missed.has(c.key) && !used.has(c.nodeId) && picked.length < REFRESH.questions) take(c);
  // then take turns between listening and replies, preferring ones not asked recently over keeping the turns
  const free = (c: Candidate) => !used.has(c.nodeId);
  while (picked.length < REFRESH.questions) {
    const want = picked.filter((c) => c.kind === 'listen').length <= picked.filter((c) => c.kind === 'reply').length ? 'listen' : 'reply';
    const next =
      scored.find((c) => free(c) && c.kind === want && !recent.has(c.key)) ??
      scored.find((c) => free(c) && !recent.has(c.key)) ??
      scored.find((c) => free(c) && c.kind === want) ??
      scored.find(free);
    if (!next) break;
    take(next);
  }
  // listening and replies alternate on screen, starting with listening
  const listens = picked.filter((c) => c.kind === 'listen');
  const replies = picked.filter((c) => c.kind === 'reply');
  picked.length = 0;
  while (listens.length || replies.length) {
    const l = listens.shift();
    if (l) picked.push(l);
    const r = replies.shift();
    if (r) picked.push(r);
  }
  const pool = meanings(conv);
  return picked.map((c): RefreshQuestion => {
    if (c.kind === 'listen') {
      const wrong = shuffle(pool.filter((m) => norm(m) !== norm(c.line.english)), rng).slice(0, 2);
      return { ...c, answer: c.line.english, options: shuffle([c.line.english, ...wrong], rng) };
    }
    const node = conv.nodes[c.nodeId];
    const replies = node.replies ?? [];
    const valid = shuffle(replies.filter((r) => r.valid), rng).slice(0, 2);
    const invalid = shuffle(replies.filter((r) => !r.valid), rng).slice(0, 3 - valid.length);
    return { kind: 'reply', key: c.key, nodeId: c.nodeId, prompt: node.messages, replies: shuffle([...valid, ...invalid], rng) };
  });
}

// ── Results ───────────────────────────────────────────────────────────

export interface RefreshAnswer {
  key: string;
  /** Right first time */
  correct: boolean;
  /** Jyutping, English or the words were revealed first (hearing it again or slower isn't a hint) */
  hinted: boolean;
}

export function gradeRefresh(answers: RefreshAnswer[]): RefreshResult {
  const right = answers.filter((a) => a.correct).length;
  if (!answers.length || right / answers.length < REFRESH.passRatio) return 'practice';
  return answers.some((a) => a.hinted) ? 'hints' : 'strong';
}

/**
 * The schedule after a finished refresh.
 * - Due (a scheduled refresh): remembered with no hints → a step further on; with hints → same gap again;
 *   not yet → one step back and again in a day.
 * - Early (not due yet): practice only. The schedule stays as it was, but the mistakes are remembered.
 * - The same refresh saved twice changes nothing the second time.
 */
export function applyRefresh(
  prev: ChatReviewState,
  answers: RefreshAnswer[],
  opts: { today: string; now: string; refreshId: string },
): { review: ChatReviewState; result: RefreshResult; scheduled: boolean } {
  const result = gradeRefresh(answers);
  if (prev.lastRefreshId === opts.refreshId) return { review: prev, result, scheduled: false };
  const keys = answers.map((a) => a.key);
  const base: ChatReviewState = {
    ...prev,
    missed: answers.filter((a) => !a.correct || a.hinted).map((a) => a.key),
    recent: [...keys, ...prev.recent.filter((k) => !keys.includes(k))].slice(0, REFRESH.questions * 2),
    lastReviewedAt: opts.now,
    lastRefreshId: opts.refreshId,
  };
  if (!isDue(prev, opts.today)) return { review: base, result, scheduled: false };
  const last = REFRESH.intervalDays.length - 1;
  const stage = result === 'strong' ? Math.min(prev.stage + 1, last) : result === 'hints' ? prev.stage : Math.max(0, prev.stage - 1);
  const nextDue = addDays(opts.today, result === 'practice' ? REFRESH.retryDays : REFRESH.intervalDays[stage]);
  return {
    review: { ...base, stage, nextDue, lastResult: result, lastScheduledOn: opts.today, reviews: prev.reviews + 1 },
    result,
    scheduled: true,
  };
}
