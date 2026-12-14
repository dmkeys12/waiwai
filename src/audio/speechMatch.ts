import { readingOf } from '@/content/furigana';
import { segmentLine } from '@/content/segment';
import { lang, onLanguageChange } from '@/languages';
import { GLOSSARY } from '@/content/glossary';
import { WORDS } from '@/content/words';

/**
 * Matching what the speech recogniser heard against the Cantonese we expected.
 *
 * The recogniser returns Chinese characters, not sounds, and it sometimes picks a different
 * character that sounds the same. So two characters count as matching when they're the same
 * character, or when we know they share the same Jyutping (same syllable and tone).
 * How forgiving it is depends on the learner's Speaking check setting (see LEVELS).
 * Pure functions, no React or native code, so this can be tested anywhere.
 */

/** How closely spoken answers must match: set in Settings › Speaking check */
export type SpeakingLevel = 'relaxed' | 'normal' | 'strict';

interface Level {
  /** Share of the expected characters that must be heard, in order */
  minRecall: number;
  /** Share of what was heard that must belong to the expected line */
  minPrecision: number;
  /** A character counts if it has the right sound in any tone (a tone slip is fine) */
  anyTone: boolean;
}

export const LEVELS: Record<SpeakingLevel, Level> = {
  // for beginners: a tone slip or a missed ending particle still counts, as a native speaker would understand
  relaxed: { minRecall: 0.6, minPrecision: 0.4, anyTone: true },
  // most of the line, in the right tones
  normal: { minRecall: 0.75, minPrecision: 0.5, anyTone: false },
  // nearly every character, in the right tones, nothing left out
  strict: { minRecall: 0.9, minPrecision: 0.7, anyTone: false },
};

const STRIP = /[\s，。！？、；：,.!?;:'"“”‘’…~～\-()（）]/g;

/** Characters only, without spaces or punctuation */
export function targetChars(text: string): string[] {
  return [...text.replace(STRIP, '')];
}

function syllables(roman: string): string[] {
  return roman
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** Character -> the Jyutping readings we know for it */
const sounds = new Map<string, Set<string>>();

/** Teach the matcher the readings in a line (ignored if characters and syllables don't line up) */
export function learnReadings(target: string, roman: string) {
  const cs = targetChars(target);
  const ss = syllables(roman);
  if (cs.length !== ss.length) return;
  cs.forEach((c, i) => {
    if (!sounds.has(c)) sounds.set(c, new Set());
    sounds.get(c)!.add(ss[i]);
  });
}

function learnContent() {
  sounds.clear();
  for (const w of WORDS) learnReadings(w.target, w.roman);
  for (const [target, roman] of GLOSSARY) learnReadings(target, roman);
}
learnContent();
onLanguageChange(learnContent);

const toneless = (syllable: string) => lang().roman.toneless(syllable);

function sameSound(a: string, b: string, anyTone: boolean): boolean {
  if (a === b) return true;
  const sa = sounds.get(a);
  const sb = sounds.get(b);
  if (!sa || !sb) return false;
  for (const x of sa) for (const y of sb) if (x === y || (anyTone && toneless(x) === toneless(y))) return true;
  return false;
}

/** Length of the longest common subsequence, using sound-alike matching */
function lcs(a: string[], b: string[], anyTone: boolean): number {
  const prev = new Array(b.length + 1).fill(0);
  const cur = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      cur[j] = sameSound(a[i - 1], b[j - 1], anyTone) ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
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

/** What's compared: the text itself, or (for languages that match by reading) how it's read, in kana */
const spoken = (text: string) => (lang().matchByReading ? readingOf(text) : text);

const DIGITS = '〇一二三四五六七八九';

/** A whole number in characters: 15 → 十五, 2024 → 二千二十四 (no 一 before 十, 百 or 千, as it's said) */
function numberInCharacters(n: number): string {
  if (n === 0) return '〇';
  const man = lang().id === 'ja' ? '万' : '萬';
  const under = (x: number) => {
    let out = '';
    for (const [size, mark] of [[1000, '千'], [100, '百'], [10, '十']] as const) {
      const d = Math.floor(x / size) % 10;
      if (d) out += (d === 1 ? '' : DIGITS[d]) + mark;
    }
    return out + (x % 10 ? DIGITS[x % 10] : '');
  };
  return n >= 10000 ? under(Math.floor(n / 10000)) + man + under(n % 10000) : under(n);
}

/**
 * The recogniser writes numbers in digits: "五、六、七" comes back as "567" and "十五" as "15". Ways to read the
 * digits back as characters: digit by digit (五六七), and as whole numbers (五百六十七).
 */
function digitReadings(heard: string): string[] {
  if (!/[0-9０-９]/.test(heard)) return [heard];
  const ascii = heard.replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));
  const byDigit = ascii.replace(/[0-9]/g, (d) => DIGITS[+d]);
  const whole = ascii.replace(/[0-9]+/g, (n) => (n.length > 8 ? n.replace(/[0-9]/g, (d) => DIGITS[+d]) : numberInCharacters(+n)));
  return [...new Set([byDigit, whole])];
}

/** One says no where the other says yes: a different number of negative words (see negators) */
function flipped(heard: string[], expected: string[]): boolean {
  const negators = lang().negators;
  if (!negators?.length) return false;
  const count = (cs: string[]) => cs.filter((c) => negators.includes(c)).length;
  return count(heard) !== count(expected);
}

export function scoreSpeech(heard: string, expected: string, level: SpeakingLevel = 'normal'): MatchScore {
  const readings = digitReadings(heard);
  if (readings.length > 1) return readings.map((h) => scoreSpeech(h, expected, level)).reduce(bestOf);
  heard = readings[0];
  const { minRecall, minPrecision, anyTone } = LEVELS[level];
  const h = targetChars(spoken(heard));
  const e = targetChars(spoken(expected));
  if (!h.length || !e.length) return { recall: 0, precision: 0, accepted: false };
  const common = lcs(h, e, anyTone);
  const recall = common / e.length;
  const precision = common / h.length;
  return { recall, precision, accepted: recall >= minRecall && precision >= minPrecision && !flipped(h, e) };
}

/** The line without the extras this level lets you leave out (or the whole line, if that would leave nothing) */
function withoutOptional(text: string, level: SpeakingLevel): string {
  // extras that can be left out or said slightly differently and still count (e.g. ending particles)
  const optional = lang().speakingOptional[level];
  if (!optional) return text;
  const core = text.replace(optional, '');
  return targetChars(core).length >= 1 ? core : text;
}

function bestOf(a: MatchScore, b: MatchScore): MatchScore {
  if (a.accepted !== b.accepted) return a.accepted ? a : b;
  return a.recall + a.precision >= b.recall + b.precision ? a : b;
}

/**
 * Picks which option the learner said, from the recogniser's alternatives.
 * Returns the best option and what was heard, or no option if nothing was close enough.
 */
export function matchSpoken<T extends { target: string }>(
  alternatives: string[],
  options: T[],
  prefer: (o: T) => boolean = () => false,
  level: SpeakingLevel = 'normal',
): { option: T | null; heard: string } {
  let best: { option: T; heard: string; s: MatchScore } | null = null;
  const better = (a: MatchScore, ao: T, b: MatchScore, bo: T) =>
    a.recall + a.precision !== b.recall + b.precision
      ? a.recall + a.precision > b.recall + b.precision
      : prefer(ao) && !prefer(bo);
  for (const heard of alternatives) {
    for (const option of options) {
      const s = bestOf(scoreSpeech(heard, option.target, level), scoreSpeech(heard, withoutOptional(option.target, level), level));
      if (!s.accepted) continue;
      if (!best || better(s, option, best.s, best.option)) best = { option, heard, s };
    }
  }
  return best ? { option: best.option, heard: best.heard } : { option: null, heard: alternatives[0] ?? '' };
}

/**
 * While they're still talking: the option they've already said all of, if there's one, so it can count straight
 * away instead of waiting for the recogniser to decide they've stopped (a second or two of quiet). Only when every
 * character of it has been heard, and they can't be part-way through a longer option that starts the same way
 * (多謝 while there's also 多謝你).
 */
export function matchSpokenSoFar<T extends { target: string }>(
  alternatives: string[],
  options: T[],
  prefer: (o: T) => boolean = () => false,
  level: SpeakingLevel = 'normal',
): { option: T; heard: string } | null {
  const heard = alternatives[0];
  if (!heard) return null;
  const { option } = matchSpoken([heard], options, prefer, level);
  if (!option) return null;
  const whole = scoreSpeech(heard, option.target, level);
  const core = scoreSpeech(heard, withoutOptional(option.target, level), level);
  if (!((whole.accepted && whole.recall === 1) || (core.accepted && core.recall === 1))) return null;
  const longer = options.some((o) => {
    if (o === option) return false;
    const s = scoreSpeech(heard, o.target, level);
    return s.precision === 1 && s.recall < 1;
  });
  return longer ? null : { option, heard };
}

/**
 * Heard only the start of an option: they paused part-way (often at a comma, 唔係，我叫…) and the recogniser took
 * the pause as the end. Then it's worth listening on for the rest instead of saying it wasn't right. True when
 * what was heard is shorter than every option, well short of one and enough of it matches that option's opening characters.
 */
export function soundsLikeStartOf(heard: string, options: { target: string }[], level: SpeakingLevel = 'normal'): boolean {
  const h = targetChars(spoken(heard));
  if (!h.length) return false;
  const { minPrecision, anyTone } = LEVELS[level];
  // as long as a whole answer it could be (not one saying the opposite, 係呀 for 唔係): they said a line, perhaps
  // not quite right, not the start of one
  const lengths = options.map((o) => targetChars(spoken(o.target))).filter((e) => !flipped(h, e)).map((e) => e.length);
  if (lengths.length && h.length >= Math.min(...lengths)) return false;
  return options.some((o) => {
    const e = targetChars(spoken(o.target));
    if (h.length > e.length * 0.7) return false;
    return lcs(h, e.slice(0, h.length + 1), anyTone) / h.length >= minPrecision;
  });
}

/** How one character of the line came across: heard, heard in another tone, or not heard */
export type CharMark = 'ok' | 'tone' | 'miss';
export interface SpokenChar {
  char: string;
  /** Its romanisation (Jyutping), when the line's characters and syllables line up */
  roman?: string;
  mark: CharMark;
}

/**
 * Which parts of a line came across, character by character, for showing where it went wrong: what was heard is
 * lined up against the line (the same matching as scoreSpeech), and each character of the line is marked heard,
 * heard in another tone (the right syllable, so probably a tone slip), or not heard. For a language matched by
 * reading (Japanese) it goes word by word instead: see markByReading.
 */
export function markSpoken(heard: string, target: string, roman: string): SpokenChar[] | null {
  if (lang().matchByReading) return markByReading(heard, target, roman);
  const h = targetChars(digitReadings(heard)[0]);
  const e = targetChars(target);
  const ss = syllables(roman);
  const romanOf = (i: number) => (ss.length === e.length ? ss[i] : undefined);
  // best alignment: a match in the right tone scores 2, in another tone 1
  const score = (a: string, b: string) => (sameSound(a, b, false) ? 2 : sameSound(a, b, true) ? 1 : 0);
  const n = e.length;
  const m = h.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const s = score(e[i - 1], h[j - 1]);
      dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1], s ? dp[i - 1][j - 1] + s : 0);
    }
  const marks: CharMark[] = new Array(n).fill('miss');
  for (let i = n, j = m; i > 0 && j > 0; ) {
    const s = score(e[i - 1], h[j - 1]);
    if (s && dp[i][j] === dp[i - 1][j - 1] + s) {
      marks[i - 1] = s === 2 ? 'ok' : 'tone';
      i--;
      j--;
    } else if (dp[i][j] === dp[i - 1][j]) i--;
    else j--;
  }
  return e.map((char, i) => ({ char, roman: romanOf(i), mark: marks[i] }));
}

/** The option nearest to what was heard (for showing where it went wrong when nothing counted) */
export function closestOption<T extends { target: string }>(heard: string, options: T[], level: SpeakingLevel = 'normal'): T | null {
  let best: { o: T; v: number } | null = null;
  for (const o of options) {
    const s = scoreSpeech(heard, o.target, level);
    const v = s.recall + s.precision;
    if (v > 0 && (!best || v > best.v)) best = { o, v };
  }
  return best?.o ?? null;
}

const toHiragana = (s: string) => s.replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
/** Just the kana of a reading: the sounds, without punctuation, spaces or anything the recogniser wrote in kanji we don't know */
const kanaOf = (s: string) => [...toHiragana(s).replace(/[^\u3041-\u3096\u30FC]/g, '')];

/**
 * Japanese, word by word: what was heard and the line are both turned into kana (the recogniser writes おいしい
 * as 美味しい, so the characters can't be compared), lined up sound by sound, and each word of the line is marked
 * by how much of its reading was heard: all of it, part of it ('tone', shown orange: close), or none.
 * A word's characters all share its mark, since 明日 is read あした as a whole and has no sound per kanji.
 */
function markByReading(heard: string, target: string, roman: string): SpokenChar[] | null {
  const words = segmentLine(target, roman).filter((w) => !w.punct && targetChars(w.text).length);
  const e = words.flatMap((w, wi) => kanaOf(w.info?.reading ?? w.info?.target ?? w.text).map((c) => ({ c, wi })));
  const h = kanaOf(readingOf(heard));
  if (!e.length) return null;
  const n = e.length;
  const m = h.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) dp[i][j] = e[i - 1].c === h[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const heardCount = new Array(words.length).fill(0);
  const total = new Array(words.length).fill(0);
  for (const x of e) total[x.wi]++;
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (e[i - 1].c === h[j - 1] && dp[i][j] === dp[i - 1][j - 1] + 1) {
      heardCount[e[i - 1].wi]++;
      i--;
      j--;
    } else if (dp[i][j] === dp[i - 1][j]) i--;
    else j--;
  }
  return words.flatMap((w, wi) => {
    // a word with no kana to compare (a number written in digits, say) can't be judged: leave it unmarked as heard
    const mark: CharMark = !total[wi] || heardCount[wi] === total[wi] ? 'ok' : heardCount[wi] ? 'tone' : 'miss';
    return targetChars(w.text).map((char) => ({ char, mark }));
  });
}
