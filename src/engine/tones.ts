import { randomInt, shuffle } from './random';

/** Splits "nei5 hou2" into [{ base: 'nei', tone: 5 }, { base: 'hou', tone: 2 }] */
export function parseJyutping(jyutping: string): { base: string; tone: number }[] {
  return jyutping
    .trim()
    .split(/\s+/)
    .map((syl) => {
      const m = syl.match(/^([a-z]+)([1-6])$/i);
      return m ? { base: m[1], tone: Number(m[2]) } : { base: syl, tone: 0 };
    });
}

/**
 * Makes wrong-tone versions of a Jyutping string, e.g. "nei5 hou2" → "nei2 hou5".
 * Returns the correct answer plus up to `count` distinct distractors, shuffled.
 */
export function toneOptions(jyutping: string, count = 2): string[] {
  const syllables = parseJyutping(jyutping);
  const correct = syllables.map((s) => `${s.base}${s.tone}`).join(' ');
  const options = new Set<string>([correct]);
  let attempts = 0;
  while (options.size < count + 1 && attempts < 50) {
    attempts++;
    const changed = syllables.map((s) => {
      if (s.tone === 0) return `${s.base}`;
      // change each syllable with 60% chance; at least one always changes below
      let tone = s.tone;
      if (Math.random() < 0.6) {
        while (tone === s.tone) tone = randomInt(1, 6);
      }
      return `${s.base}${tone}`;
    });
    const candidate = changed.join(' ');
    if (candidate !== correct) options.add(candidate);
  }
  return shuffle([...options]);
}

export const TONE_NAMES: Record<number, string> = {
  1: 'high level',
  2: 'high rising',
  3: 'mid level',
  4: 'low falling',
  5: 'low rising',
  6: 'low level',
};
