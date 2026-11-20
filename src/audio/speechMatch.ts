import { WORDS } from '@/content/words';

/**
 * Matching what the speech recogniser heard against the Cantonese we expected.
 *
 * The recogniser returns Chinese characters, not sounds, and it sometimes picks a different
 * character that sounds the same. So two characters count as matching when they're the same
 * character, or when we know they share the same Jyutping (same syllable and tone).
 * Pure functions, no React or native code, so this can be tested anywhere.
 */

const STRIP = /[\s，。！？、；：,.!?;:'"“”‘’…~～\-()（）]/g;

/** Characters only, without spaces or punctuation */
export function hanziChars(text: string): string[] {
  return [...text.replace(STRIP, '')];
}

function syllables(jyutping: string): string[] {
  return jyutping
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** Character -> the Jyutping readings we know for it */
const sounds = new Map<string, Set<string>>();

/** Teach the matcher the readings in a line (ignored if characters and syllables don't line up) */
export function learnReadings(hanzi: string, jyutping: string) {
  const cs = hanziChars(hanzi);
  const ss = syllables(jyutping);
  if (cs.length !== ss.length) return;
  cs.forEach((c, i) => {
    if (!sounds.has(c)) sounds.set(c, new Set());
    sounds.get(c)!.add(ss[i]);
  });
}

for (const w of WORDS) learnReadings(w.hanzi, w.jyutping);

function sameSound(a: string, b: string): boolean {
  if (a === b) return true;
  const sa = sounds.get(a);
  const sb = sounds.get(b);
  if (!sa || !sb) return false;
  for (const s of sa) if (sb.has(s)) return true;
  return false;
}

/** Length of the longest common subsequence, using sound-alike matching */
function lcs(a: string[], b: string[]): number {
  const prev = new Array(b.length + 1).fill(0);
  const cur = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      cur[j] = sameSound(a[i - 1], b[j - 1]) ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
  }
  return prev[b.length];
}

export interface MatchScore {
  /** Share of the expected characters that were heard, in order (0 to 1) */
  recall: number;
  /** Share of the heard characters that belong to the expected line (0 to 1) */
  precision: number;
  accepted: boolean;
}

/** Most of the expected line must be heard, and most of what was heard must belong to it */
const MIN_RECALL = 0.75;
const MIN_PRECISION = 0.5;

export function scoreSpeech(heard: string, expected: string): MatchScore {
  const h = hanziChars(heard);
  const e = hanziChars(expected);
  if (!h.length || !e.length) return { recall: 0, precision: 0, accepted: false };
  const common = lcs(h, e);
  const recall = common / e.length;
  const precision = common / h.length;
  return { recall, precision, accepted: recall >= MIN_RECALL && precision >= MIN_PRECISION };
}

/** Polite extras a learner can leave out and still be understood: 唔該 (please) and sentence-final 呀/啦 */
const OPTIONAL = /唔該|呀|啦/g;

/** The line without its optional extras (or the whole line, if that would leave nothing) */
function withoutOptional(text: string): string {
  const core = text.replace(OPTIONAL, '');
  return hanziChars(core).length >= 1 ? core : text;
}

function bestOf(a: MatchScore, b: MatchScore): MatchScore {
  if (a.accepted !== b.accepted) return a.accepted ? a : b;
  return a.recall + a.precision >= b.recall + b.precision ? a : b;
}

/**
 * Picks which option the learner said, from the recogniser's alternatives.
 * Returns the best option and what was heard, or no option if nothing was close enough.
 */
export function matchSpoken<T extends { cantonese: string }>(
  alternatives: string[],
  options: T[],
  prefer: (o: T) => boolean = () => false,
): { option: T | null; heard: string } {
  let best: { option: T; heard: string; s: MatchScore } | null = null;
  const better = (a: MatchScore, ao: T, b: MatchScore, bo: T) =>
    a.recall + a.precision !== b.recall + b.precision
      ? a.recall + a.precision > b.recall + b.precision
      : prefer(ao) && !prefer(bo);
  for (const heard of alternatives) {
    for (const option of options) {
      const s = bestOf(scoreSpeech(heard, option.cantonese), scoreSpeech(heard, withoutOptional(option.cantonese)));
      if (!s.accepted) continue;
      if (!best || better(s, option, best.s, best.option)) best = { option, heard, s };
    }
  }
  return best ? { option: best.option, heard: best.heard } : { option: null, heard: alternatives[0] ?? '' };
}
