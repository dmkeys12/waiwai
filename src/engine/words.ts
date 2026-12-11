import { getWord, hasWord, PLAYABLE_UNITS, Unit, Word } from '@/content';
import { localDate, Progress, reviewDue, WordStat } from '@/data';
import { metWordIds } from './review';

/**
 * My Words: every word the course teaches, unit by unit, coloured by how well you know it.
 * A "session" is one lesson, World mission or Chat; the lesson that teaches a word always gets it
 * right, so that alone doesn't show you know it.
 *  - new: met, right in at most one session
 *  - growing: right in GROWING_SESSIONS separate sessions
 *  - strong: right in STRONG_SESSIONS sessions, on STRONG_DAYS different days (it has stuck overnight)
 *  - review: on the mistakes review list, unless it was already strong: one mistake (a wrong
 *    sentence gives one to every word in it) only takes a strong word down to growing
 *  - unseen: not met yet
 */
export type WordState = 'strong' | 'growing' | 'new' | 'review' | 'unseen';

export const GROWING_SESSIONS = 2;
export const STRONG_SESSIONS = 4;
export const STRONG_DAYS = 2;

/** How often a word has been answered right: separate sessions and different days */
export interface RightCount {
  sessions: number;
  days: number;
}

/**
 * Sessions and days each word was answered right in the saved recent lessons. Saves from before these
 * were counted only have totals, so this finds what learners already did.
 */
export function rightInHistory(p: Progress): Map<string, RightCount> {
  const out = new Map<string, { sessions: number; days: Set<string> }>();
  for (const a of p.recentAttempts ?? []) {
    const day = localDate(new Date(a.finishedAt));
    for (const [id, r] of Object.entries(a.wordResults ?? {})) {
      if (!(r.correct > 0)) continue;
      const c = out.get(id) ?? out.set(id, { sessions: 0, days: new Set() }).get(id)!;
      c.sessions += 1;
      c.days.add(day);
    }
  }
  return new Map([...out].map(([id, c]) => [id, { sessions: c.sessions, days: c.days.size }]));
}

/** The best count from the word's own record and the saved lessons */
export function rightCount(s: WordStat | undefined, history?: RightCount): RightCount {
  const any = s && s.correct > 0 ? 1 : 0;
  return {
    sessions: Math.max(s?.rightSessions ?? any, history?.sessions ?? 0),
    days: Math.max(s?.rightDays ?? any, history?.days ?? 0),
  };
}

export function wordState(s: WordStat | undefined, met: boolean, count: RightCount = rightCount(s)): WordState {
  if (!met && !s?.seen) return 'unseen';
  const strong = count.sessions >= STRONG_SESSIONS && count.days >= STRONG_DAYS;
  if (s && reviewDue(s) > 0) return strong ? 'growing' : 'review';
  if (strong) return 'strong';
  if (count.sessions >= GROWING_SESSIONS) return 'growing';
  return 'new';
}

export interface UnitWords {
  unit: Unit;
  /** 1-based, as on Learn */
  no: number;
  words: { word: Word; state: WordState; stat?: WordStat; count: RightCount }[];
}

/** Words grouped by the unit that first teaches them, with how well each is known */
export function myWords(p: Progress): UnitWords[] {
  const met = new Set(metWordIds(p));
  const history = rightInHistory(p);
  const seen = new Set<string>();
  return PLAYABLE_UNITS.map((unit, i) => {
    const ids = unit.lessons.flatMap((l) => l.newWords).filter((id) => hasWord(id) && !seen.has(id) && (seen.add(id), true));
    return {
      unit,
      no: i + 1,
      words: ids.map((id) => {
        const count = rightCount(p.words[id], history.get(id));
        return { word: getWord(id), state: wordState(p.words[id], met.has(id), count), stat: p.words[id], count };
      }),
    };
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
