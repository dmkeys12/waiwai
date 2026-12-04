import type { ChatMode, ChatSession } from '../types';

/**
 * How a finished conversation is scored. Kept in one place so it can be tuned.
 * Only things the app can really judge are scored: picking a reply that fits, first time,
 * and (in Challenge) how many hints were needed. Free branch choices are never graded,
 * and finishing always earns at least one star.
 */
export const SCORING = {
  /** Accuracy (right first time ÷ graded questions) needed for 3 and 2 stars */
  threeStars: 0.85,
  twoStars: 0.6,
  /** Challenge: each hint takes this much off, up to `maxHintPenalty` */
  hintPenalty: 0.06,
  maxHintPenalty: 0.45,
  /** XP the first time each mode is finished (replays give none, so it can't be farmed) */
  firstCompletionXp: { guided: 10, challenge: 15, practice: 15, speakPractice: 15, speak: 20 } as Record<ChatMode, number>,
  /** Extra XP the first time a Challenge is finished with no hints */
  noHintBonusXp: 5,
};

export function accuracy(s: ChatSession): number {
  return s.graded ? s.firstTry / s.graded : 1;
}

export function scoreSession(s: ChatSession): number {
  const hint = s.mode === 'challenge' || s.mode === 'practice' || s.mode === 'speak' ? Math.min(SCORING.maxHintPenalty, s.hintsUsed * SCORING.hintPenalty) : 0;
  return Math.max(0, accuracy(s) - hint);
}

export function starsFor(s: ChatSession): 1 | 2 | 3 {
  const score = scoreSession(s);
  if (score >= SCORING.threeStars) return 3;
  if (score >= SCORING.twoStars) return 2;
  return 1;
}
