import { lang } from '@/languages';
import { randomInt, shuffle } from './random';

/** Splits romanisation into syllables and tones, e.g. "nei5 hou2" → [{ base: 'nei', tone: 5 }, { base: 'hou', tone: 2 }] */
export function parseTones(roman: string): { base: string; tone: number }[] {
  return lang().tones?.parse(roman) ?? roman.trim().split(/\s+/).map((base) => ({ base, tone: 0 }));
}

/**
 * Makes wrong-tone versions of a Jyutping string, e.g. "nei5 hou2" → "nei2 hou5".
 * Returns the correct answer plus up to `count` distinct distractors, shuffled.
 */
export function toneOptions(roman: string, count = 2): string[] {
  const syllables = parseTones(roman);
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
        while (tone === s.tone) tone = randomInt(1, lang().tones?.count ?? 1);
      }
      return `${s.base}${tone}`;
    });
    const candidate = changed.join(' ');
    if (candidate !== correct) options.add(candidate);
  }
  return shuffle([...options]);
}

/** Names of the tones, by number */
export const toneNames = (): Record<number, string> => lang().tones?.names ?? {};
