import { getWord, hasWord, PLAYABLE_UNITS, Unit, Word } from '@/content';
import { Progress, reviewDue, WordStat } from '@/data';
import { metWordIds } from './review';

/**
 * My Words: every word the course teaches, unit by unit, coloured by how well you know it.
 *  - strong: answered right on STRONG_DAYS separate days (and not on the mistakes list)
 *  - growing: answered right again on a later day than the first (GROWING_DAYS)
 *  - new: taught or met, and at most answered right on one day (the lesson that teaches a word
 *    always gets it right, so that alone doesn't show you know it)
 *  - review: on the mistakes review list
 *  - unseen: not met yet
 */
export type WordState = 'strong' | 'growing' | 'new' | 'review' | 'unseen';

/** Separate days a word has to be answered right to count as strong */
export const STRONG_DAYS = 4;
/** Separate days for "getting there": right again on another day */
export const GROWING_DAYS = 2;

/** Days a word was answered right (older saves have no day count: any right answers count as one day) */
export function rightDaysOf(s?: WordStat): number {
  if (!s) return 0;
  return s.rightDays ?? (s.correct > 0 ? 1 : 0);
}

export function wordState(s: WordStat | undefined, met: boolean): WordState {
  if (!met && !s?.seen) return 'unseen';
  if (s && reviewDue(s) > 0) return 'review';
  const days = rightDaysOf(s);
  if (days >= STRONG_DAYS) return 'strong';
  if (days >= GROWING_DAYS) return 'growing';
  return 'new';
}

export interface UnitWords {
  unit: Unit;
  /** 1-based, as on Learn */
  no: number;
  words: { word: Word; state: WordState; stat?: WordStat }[];
}

/** Words grouped by the unit that first teaches them, with how well each is known */
export function myWords(p: Progress): UnitWords[] {
  const met = new Set(metWordIds(p));
  const seen = new Set<string>();
  return PLAYABLE_UNITS.map((unit, i) => {
    const ids = unit.lessons.flatMap((l) => l.newWords).filter((id) => hasWord(id) && !seen.has(id) && (seen.add(id), true));
    return { unit, no: i + 1, words: ids.map((id) => ({ word: getWord(id), state: wordState(p.words[id], met.has(id)), stat: p.words[id] })) };
  }).filter((u) => u.words.length > 0);
}

export function countStates(units: UnitWords[]): Record<WordState, number> & { total: number } {
  const out = { strong: 0, growing: 0, new: 0, review: 0, unseen: 0, total: 0 };
  for (const u of units) for (const w of u.words) {
    out[w.state] += 1;
    out.total += 1;
  }
  return out;
}
