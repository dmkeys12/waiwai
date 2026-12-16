import { startReview } from '@/features/chat/engine/refresh';
import type { ChatReviewState, ChatSession } from '@/features/chat/types';
import { playedAs } from '@/features/chat/engine/medals';
import { ChatCompletionResult, ChatProgress, LessonAttempt, LessonSession, MissionAttempt, MissionMode, MissionModeProgress, MissionProgress, Progress, WordStat, WorldProgress } from './types';

/** After a mistake, a word needs this many separate sessions right before it leaves the review list */
export const REVIEW_AFTER_MISTAKE = 2;

/** Sessions still needed to clear a word (older saves have no `review`: any past mistake counts once) */
export function reviewDue(s: WordStat): number {
  return s.review ?? (s.wrong > 0 ? 1 : 0);
}

/** Words on the mistakes review list: most-needed first, then the ones seen longest ago */
export function wordsToReview(p: Progress): string[] {
  return Object.entries(p.words)
    .filter(([, s]) => reviewDue(s) > 0)
    .sort(([, a], [, b]) => reviewDue(b) - reviewDue(a) || b.wrong - a.wrong || a.lastSeenAt.localeCompare(b.lastSeenAt))
    .map(([id]) => id);
}

/** Pure function: puts words on the review list (e.g. from a wrong answer in a World mission) */
export function applyMarkForReview(p: Progress, wordIds: string[], at = new Date().toISOString()): Progress {
  if (!wordIds.length) return p;
  const words = { ...p.words };
  for (const id of new Set(wordIds)) {
    const prev = words[id] ?? { seen: 0, correct: 0, wrong: 0, lastSeenAt: at };
    words[id] = { ...prev, review: REVIEW_AFTER_MISTAKE };
  }
  return { ...p, words };
}

/** A word's days-answered-right count after a right answer today */
function rightDay(prev: WordStat, today: string): Pick<WordStat, 'rightDays' | 'lastRightDate' | 'rightSessions'> {
  // older saves have no day count: their right answers count as one day
  const before = prev.rightDays ?? (prev.correct > 0 ? 1 : 0);
  // ...and that day is when it was last seen, so more right answers the same day don't add one
  const lastRight = prev.lastRightDate ?? (prev.rightDays == null && prev.correct > 0 && prev.lastSeenAt ? localDate(new Date(prev.lastSeenAt)) : undefined);
  return { rightDays: lastRight === today ? before : before + 1, lastRightDate: today, rightSessions: (prev.rightSessions ?? 0) + 1 };
}

/** Pure function: counts right answers to words outside Learn (World and Chat replies); the review list is left as it is */
export function applyWordsRight(p: Progress, wordIds: string[], at = new Date().toISOString(), today = localDate()): Progress {
  const words = { ...p.words };
  for (const id of new Set(wordIds)) {
    const prev = words[id] ?? { seen: 0, correct: 0, wrong: 0, lastSeenAt: at };
    words[id] = { ...prev, seen: prev.seen + 1, correct: prev.correct + 1, lastSeenAt: at, ...rightDay(prev, today) };
  }
  return { ...p, words };
}

/** Pure function: applies a World mission attempt. */
export function applyMissionAttempt(w: WorldProgress, a: MissionAttempt): { world: WorldProgress; firstCompletion: boolean } {
  const weakWords = { ...w.weakWords };
  for (const id of a.incorrectVocabularyIds) weakWords[id] = (weakWords[id] ?? 0) + 1;

  const prev = w.missions[a.missionId];
  const firstCompletion = a.completed && !prev;
  const missions = { ...w.missions };
  if (a.completed && a.completedAt) {
    const accuracy = a.totalQuestions ? a.firstAttemptCorrect / a.totalQuestions : 1;
    // an older save's completions didn't say how they were played: they count as Guided
    const modes = { ...(prev?.modes ?? (prev ? { guided: { completions: prev.completions, bestAccuracy: prev.bestAccuracy, firstCompletedAt: prev.firstCompletedAt, lastCompletedAt: prev.lastCompletedAt } } : {})) };
    const mode = a.mode ?? 'guided';
    const before = modes[mode];
    modes[mode] = {
      completions: (before?.completions ?? 0) + 1,
      bestAccuracy: Math.max(before?.bestAccuracy ?? 0, accuracy),
      firstCompletedAt: before?.firstCompletedAt ?? a.completedAt,
      lastCompletedAt: a.completedAt,
    };
    missions[a.missionId] = {
      completions: (prev?.completions ?? 0) + 1,
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
      firstCompletedAt: prev?.firstCompletedAt ?? a.completedAt,
      lastCompletedAt: a.completedAt,
      modes,
    };
  }
  return { world: { missions, attempts: [a, ...w.attempts].slice(0, 100), weakWords }, firstCompletion };
}

/** Local calendar date as YYYY-MM-DD */
export function localDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(a: string, b: string): number {
  const toUtc = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

export function xpForAttempt(correctFirstTry: number, totalGraded: number): number {
  const perfect = totalGraded > 0 && correctFirstTry === totalGraded;
  return 10 + (perfect ? 5 : 0);
}

/** Streak as it should display today (it lapses if you skipped a day) */
export function currentStreak(p: Progress, today = localDate()): number {
  const last = p.streak.lastActiveDate;
  if (!last) return 0;
  return daysBetween(last, today) <= 1 ? p.streak.current : 0;
}

/**
 * Days since the learner last finished a lesson or played a World mission
 * (0 = today, 1 = yesterday), or null if they haven't started yet.
 */
export function daysSinceActive(p: Progress, w: WorldProgress, today = localDate()): number | null {
  const dates = [p.streak.lastActiveDate, ...w.attempts.map((a) => localDate(new Date(a.completedAt ?? a.startedAt)))].filter(
    (d): d is string => !!d,
  );
  if (!dates.length) return null;
  const latest = dates.reduce((a, b) => (a > b ? a : b));
  return daysBetween(latest, today);
}

/**
 * Pure function: applies a finished lesson to progress.
 * Kept free of storage so a backend could run the exact same rules.
 */
export function applyAttempt(p: Progress, a: LessonAttempt, today = localDate()): Progress {
  const last = p.streak.lastActiveDate;
  let current = p.streak.current;
  if (!last) current = 1;
  else {
    const gap = daysBetween(last, today);
    if (gap === 1) current += 1;
    else if (gap > 1) current = 1;
    // gap 0: already counted today
  }

  const accuracy = a.totalGraded ? a.correctFirstTry / a.totalGraded : 1;
  const prevLesson = p.lessons[a.lessonId];

  const words = { ...p.words };
  for (const [wordId, r] of Object.entries(a.wordResults)) {
    const prev = words[wordId] ?? { seen: 0, correct: 0, wrong: 0, lastSeenAt: a.finishedAt };
    // a mistake this session puts it on the review list (getting the retry right doesn't count);
    // a clean session counts towards taking it off
    const review = r.wrong > 0 ? REVIEW_AFTER_MISTAKE : r.correct > 0 ? Math.max(0, reviewDue(prev) - 1) : reviewDue(prev);
    words[wordId] = {
      seen: prev.seen + r.correct + r.wrong,
      correct: prev.correct + r.correct,
      wrong: prev.wrong + r.wrong,
      lastSeenAt: a.finishedAt,
      review,
      ...(r.correct > 0 ? rightDay(prev, today) : { rightDays: prev.rightDays, lastRightDate: prev.lastRightDate, rightSessions: prev.rightSessions }),
    };
  }

  return {
    xp: p.xp + a.xpEarned,
    streak: { current, longest: Math.max(p.streak.longest, current), lastActiveDate: today },
    lessons: {
      ...p.lessons,
      [a.lessonId]: {
        completions: (prevLesson?.completions ?? 0) + 1,
        bestAccuracy: Math.max(prevLesson?.bestAccuracy ?? 0, accuracy),
        lastCompletedAt: a.finishedAt,
        // (done before days were counted: that counts as one day)
        days: (prevLesson ? (prevLesson.days ?? 1) : 0) + (prevLesson?.lastDay === today ? 0 : 1),
        lastDay: today,
      },
    },
    words,
    recentAttempts: [a, ...p.recentAttempts].slice(0, 50),
    // finishing a lesson clears its saved place (other lessons' saves stay)
    sessions: withoutKey(p.sessions, a.lessonId),
  };
}

/** Pure function: saves (or with null, removes) a lesson left part-way through */
export function applyLessonSession(p: Progress, lessonId: string, s: LessonSession | null): Progress {
  const rest = withoutKey(p.sessions, lessonId);
  return { ...p, sessions: s ? { ...rest, [lessonId]: s } : rest };
}

function withoutKey<T>(record: Record<string, T> | undefined, key: string): Record<string, T> {
  const next = { ...record };
  delete next[key];
  return next;
}

/** Pure function: applies a finished Chat conversation. Replays can raise the best score but give no new XP. */
export function applyChatCompletion(c: ChatProgress, s: ChatSession, stars: 1 | 2 | 3, accuracy: number): ChatCompletionResult {
  const at = s.completedAt ?? s.updatedAt;
  const prev = c.conversations[s.conversationId];
  // a test played with help counts as its practice
  const played = playedAs(s);
  const prevBest = prev?.best[played];
  const better = !prevBest || stars > prevBest.stars || (stars === prevBest.stars && accuracy > prevBest.accuracy);
  const best = better ? { stars, accuracy, hintsUsed: s.hintsUsed, completedAt: at } : prevBest;
  const hadNoHintChallenge = prevBest !== undefined && s.mode === 'challenge' && prevBest.hintsUsed === 0;
  const sessions = { ...c.sessions };
  delete sessions[s.conversationId];
  return {
    chat: {
      sessions,
      conversations: {
        ...c.conversations,
        [s.conversationId]: {
          completions: (prev?.completions ?? 0) + 1,
          best: { ...prev?.best, [played]: best },
          firstCompletedAt: prev?.firstCompletedAt ?? at,
          lastCompletedAt: at,
          lastTranscript: s,
          // the first Challenge (or call) passed starts the refresh schedule; later plays leave it alone
          review: prev?.review ?? (played === 'challenge' || played === 'practice' || played === 'speak' ? startReview(at) : undefined),
        },
      },
    },
    firstInMode: !prevBest,
    firstNoHints: s.mode === 'challenge' && s.hintsUsed === 0 && !hadNoHintChallenge,
    newBest: !!prevBest && better && stars > prevBest.stars,
    played,
    newMedal: prevBest ? undefined : played === 'practice' ? 'silver' : played === 'speak' ? 'gold' : undefined,
  };
}

/** Pure function: saves a conversation's refresh schedule (results and badges are untouched) */
export function applyChatReview(c: ChatProgress, conversationId: string, review: ChatReviewState): ChatProgress {
  const prev = c.conversations[conversationId];
  if (!prev) return c;
  return { ...c, conversations: { ...c.conversations, [conversationId]: { ...prev, review } } };
}

export function applyChatSession(c: ChatProgress, conversationId: string, s: ChatSession | null): ChatProgress {
  const rest = { ...c.sessions };
  delete rest[conversationId];
  return { ...c, sessions: s ? { ...rest, [conversationId]: s } : rest };
}

/** The ways a mission has been finished. A save from before modes were recorded counts as Guided. */
export function missionModesDone(m: MissionProgress | undefined): Partial<Record<MissionMode, MissionModeProgress>> {
  if (!m) return {};
  return m.modes ?? { guided: { completions: m.completions, bestAccuracy: m.bestAccuracy, firstCompletedAt: m.firstCompletedAt, lastCompletedAt: m.lastCompletedAt } };
}
