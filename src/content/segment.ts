import { lang, onLanguageChange } from '@/languages';
import { GLOSSARY } from './glossary';
import type { Sentence, Word } from './types';
import { PUNCTUATION } from './types';
import { WORDS } from './words';

/**
 * Splits a Cantonese line into words for the word-by-word breakdown.
 * Learn sentences are already stored word by word; other lines (missions, chats) are matched against
 * the word bank and the glossary, longest word first, using the Jyutping to pick between words that
 * share characters (e.g. 好 hou2 "good" and 好 hou3 "like").
 */

export interface WordInfo {
  target: string;
  roman: string;
  /** Its reading in kana, where it's written with kanji (Japanese) */
  reading?: string;
  english: string;
  /** One or two words shown under the word on the line */
  gloss: string;
  particle: boolean;
  note?: string;
  /** Word-bank id (Learn words only), for "learned" and "add to review" */
  wordId?: string;
}

export interface Segment {
  /** Characters (or punctuation) as written */
  text: string;
  /** Jyutping for these characters ('' if unknown or punctuation) */
  roman: string;
  punct?: boolean;
  /** What the word means; missing if it isn't in the word bank or glossary */
  info?: WordInfo;
  /** Meaning of each character, for compound words where every character is known on its own */
  parts?: { target: string; roman: string; gloss: string }[];
}

// a character that belongs to a word, and a well-formed syllable, in the language being learned
const HAN = { test: (c: string) => lang().script.wordChar.test(c) };
const SYLLABLE = { test: (s: string) => lang().roman.syllable.test(s) };

/** Short version of a meaning for under the word: before any "/" or "(", at most about 14 letters */
export function shortGloss(english: string): string {
  let g = english.replace(/\(.*?\)/g, '').split(/ \/ |\/|;|,/)[0].trim();
  if (!g) g = english.replace(/[()]/g, '').trim();
  if (g.length > 14) g = g.split(' ').reduce((out, w) => (out && (out + ' ' + w).length > 14 ? out : out ? `${out} ${w}` : w), '');
  return g;
}

function fromWord(w: Word): WordInfo {
  // particles (e.g. sentence-final ones) don't translate word for word
  const particle = lang().particleIds.includes(w.id);
  return {
    target: w.target,
    roman: w.roman,
    reading: w.reading,
    english: w.english,
    gloss: w.gloss ?? shortGloss(w.english),
    particle,
    note: w.note,
    wordId: w.id,
  };
}

let dict: Map<string, WordInfo[]> | null = null;
let longest = 1;
onLanguageChange(() => {
  dict = null;
  longest = 1;
});

/** Characters → every word written that way (word bank first, then the glossary) */
function dictionary(): Map<string, WordInfo[]> {
  if (dict) return dict;
  dict = new Map();
  const add = (info: WordInfo) => {
    const list = dict!.get(info.target) ?? [];
    if (!list.some((x) => x.roman === info.roman && x.wordId)) list.push(info);
    dict!.set(info.target, list);
    longest = Math.max(longest, [...info.target].length);
  };
  for (const w of WORDS) add(fromWord(w));
  for (const [target, roman, english, gloss, particle, reading] of GLOSSARY) {
    add({ target, roman, english, gloss: gloss ?? shortGloss(english), particle: !!particle, reading });
  }
  return dict;
}

/** Jyutping syllables, one per Han character (punctuation and anything else dropped) */
function syllables(roman: string): string[] {
  return roman
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((s) => SYLLABLE.test(s));
}

function pick(entries: WordInfo[] | undefined, reading: string): WordInfo | undefined {
  if (!entries?.length) return undefined;
  // same reading wins; with no readings to compare, take the first
  return entries.find((e) => e.roman === reading) ?? (reading ? undefined : entries[0]);
}

/** Meanings of each character in a compound, if every one is known on its own */
function partsOf(chars: string[], readings: string[]): Segment['parts'] {
  if (chars.length < 2) return undefined;
  const parts = chars.map((c, i) => {
    const e = pick(dictionary().get(c), readings[i] ?? '');
    return e && { target: c, roman: e.roman, gloss: e.gloss };
  });
  return parts.every(Boolean) ? (parts as NonNullable<Segment['parts']>) : undefined;
}

/** Split any line (with its romanisation) into words: the longest known word first */
export function segmentLine(target: string, roman: string): Segment[] {
  const words = dictionary(); // load first: it also sets the longest word length
  const chars = [...target];
  const han = chars.filter((c) => HAN.test(c));
  const sylls = syllables(roman);
  // one syllable per character (Chinese): the reading picks between words written the same way
  const aligned = lang().script.oneSyllablePerChar && sylls.length === han.length;
  const out: Segment[] = [];
  let h = 0; // index into han / sylls
  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    if (!HAN.test(c)) {
      // punctuation, spaces, Latin letters: one piece each (runs of letters together)
      let j = i + 1;
      while (j < chars.length && !HAN.test(chars[j]) && /[\w]/.test(c) && /[\w]/.test(chars[j])) j++;
      const text = chars.slice(i, j).join('');
      if (text.trim()) out.push({ text, roman: '', punct: true });
      i = j;
      continue;
    }
    // the run of Han characters starting here
    let run = 0;
    while (i + run < chars.length && HAN.test(chars[i + run])) run++;
    // Japanese (no syllable per character to go by): the split of the whole run that leaves the fewest
    // characters unexplained, then has the fewest words, so これはいくら is これ|は|いくら, not これ|はい|く|ら
    if (!lang().script.oneSyllablePerChar) {
      out.push(...bestSplit(chars.slice(i, i + run), words, romanWords(roman)));
      i += run;
      continue;
    }
    let matched = false;
    // "A唔A" questions (好唔好, 得唔得閒, 鍾唔鍾意): keep them together as one asking word
    if (run >= 3 && chars[i + 1] === '唔' && chars[i + 2] === c) {
      for (let len = Math.min(longest, run - 2); len >= 1 && !matched; len--) {
        const text = chars.slice(i + 2, i + 2 + len).join('');
        const readings = aligned ? sylls.slice(h + 2, h + 2 + len) : [];
        const word = pick(words.get(text), readings.join(' '));
        if (!word) continue;
        const asked: WordInfo = {
          ...word,
          target: c + '唔' + text,
          roman: aligned ? sylls.slice(h, h + 2 + len).join(' ') : '',
          english: `${word.english}? (A唔A asks a yes/no question)`,
          gloss: `${word.gloss}?`,
          note: `Say the first part, then 唔, then the whole word: ${c}唔${text} asks “${word.gloss}?”. Answer with ${text} (yes) or 唔${text} (no).`,
        };
        out.push({ text: asked.target, roman: asked.roman, info: asked });
        i += 2 + len;
        h += 2 + len;
        matched = true;
      }
      if (matched) continue;
    }
    for (let len = Math.min(longest, run); len >= 1 && !matched; len--) {
      const text = chars.slice(i, i + len).join('');
      const readings = aligned ? sylls.slice(h, h + len) : [];
      const info = pick(words.get(text), readings.join(' '));
      if (info || len === 1) {
        out.push({ text, roman: aligned ? readings.join(' ') : (info?.roman ?? ''), info, parts: info ? partsOf([...text], readings) : undefined });
        i += len;
        h += len;
        matched = true;
      }
    }
  }
  return out;
}

/** The words of a line's romaji, to tell apart words written the same way (何 is なん or なに) */
function romanWords(roman: string): Set<string> {
  return new Set(roman.toLowerCase().split(/[^a-zāīūēō']+/).filter(Boolean));
}

/** Of words written the same way, the one whose romaji is in the line (else the first) */
function pickByRoman(entries: WordInfo[] | undefined, said: Set<string>): WordInfo | undefined {
  if (!entries || entries.length < 2 || !said.size) return pick(entries, '');
  return entries.find((e) => e.roman.toLowerCase().split(' ').every((w) => said.has(w))) ?? entries[0];
}

/** Words for a run of characters: fewest unexplained characters first, then fewest words */
function bestSplit(run: string[], words: Map<string, WordInfo[]>, said: Set<string> = new Set()): Segment[] {
  // best[k]: the best way to split the first k characters
  const best: { cost: number; from: number; info?: WordInfo }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= run.length; end++) {
    best[end] = { cost: Infinity, from: 0 };
    for (let len = 1; len <= Math.min(longest, end); len++) {
      const info = pickByRoman(words.get(run.slice(end - len, end).join('')), said);
      if (!info && len > 1) continue;
      const cost = best[end - len].cost + (info ? 1 : 100);
      if (cost < best[end].cost) best[end] = { cost, from: end - len, info };
    }
  }
  const out: Segment[] = [];
  for (let end = run.length; end > 0; end = best[end].from) {
    const { from, info } = best[end];
    const text = run.slice(from, end).join('');
    out.unshift({ text, roman: info?.roman ?? '', info, parts: info ? partsOf([...text], []) : undefined });
  }
  return out;
}

/** A Learn sentence is stored word by word already, so use its own tokens */
export function segmentSentence(s: Sentence, words: Map<string, Word>): Segment[] {
  return s.tokens.map((t) => {
    if ((PUNCTUATION as readonly string[]).includes(t)) return { text: t, roman: '', punct: true };
    const w = words.get(t)!;
    const info = fromWord(w);
    return { text: w.target, roman: w.roman, info, parts: partsOf([...w.target], w.roman.split(' ')) };
  });
}
