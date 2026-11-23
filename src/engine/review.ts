import { ALL_LESSONS, hasWord } from '@/content';
import { Progress, wordsToReview } from '@/data';

/**
 * Which words the mistakes review uses, from saved progress.
 * Kept apart from buildLesson.ts so that stays free of app storage
 * (scripts/check-content.js compiles it on its own).
 */

/** Words on the mistakes review list that exist in the course, most-needed first */
export function reviewWordIds(p: Progress): string[] {
  return wordsToReview(p).filter(hasWord);
}

/** Words the learner has met: seen in practice, or taught in a finished lesson */
export function metWordIds(p: Progress): string[] {
  const ids = new Set(
    Object.entries(p.words)
      .filter(([, s]) => s.seen > 0)
      .map(([id]) => id),
  );
  for (const l of ALL_LESSONS) if (p.lessons[l.id]) l.newWords.forEach((w) => ids.add(w));
  return [...ids].filter(hasWord);
}
