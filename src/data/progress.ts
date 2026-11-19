import { LessonAttempt, Progress } from './types';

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
    words[wordId] = {
      seen: prev.seen + r.correct + r.wrong,
      correct: prev.correct + r.correct,
      wrong: prev.wrong + r.wrong,
      lastSeenAt: a.finishedAt,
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
      },
    },
    words,
    recentAttempts: [a, ...p.recentAttempts].slice(0, 50),
  };
}
