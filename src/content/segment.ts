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
  hanzi: string;
  jyutping: string;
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
  jyutping: string;
  punct?: boolean;
  /** What the word means; missing if it isn't in the word bank or glossary */
  info?: WordInfo;
  /** Meaning of each character, for compound words where every character is known on its own */
  parts?: { hanzi: string; jyutping: string; gloss: string }[];
}

const HAN = /\p{Script=Han}/u;
const SYLLABLE = /^[a-z]+[1-6]$/;

/** Sentence-final and other particles: they don't translate word for word */
const PARTICLE_IDS = new Set(['aa', 'laa', 'laaNow', 'gaa']);

/** Short version of a meaning for under the word: before any "/" or "(", at most about 14 letters */
export function shortGloss(english: string): string {
  let g = english.replace(/\(.*?\)/g, '').split(/ \/ |\/|;|,/)[0].trim();
  if (!g) g = english.replace(/[()]/g, '').trim();
  if (g.length > 14) g = g.split(' ').reduce((out, w) => (out && (out + ' ' + w).length > 14 ? out : out ? `${out} ${w}` : w), '');
  return g;
}

function fromWord(w: Word): WordInfo {
  const particle = PARTICLE_IDS.has(w.id);
  return {
    hanzi: w.hanzi,
    jyutping: w.jyutping,
    english: w.english,
    gloss: w.gloss ?? shortGloss(w.english),
    particle,
    note: w.note,
    wordId: w.id,
  };
}

let dict: Map<string, WordInfo[]> | null = null;
let longest = 1;

/** Characters → every word written that way (word bank first, then the glossary) */
function dictionary(): Map<string, WordInfo[]> {
  if (dict) return dict;
  dict = new Map();
  const add = (info: WordInfo) => {
    const list = dict!.get(info.hanzi) ?? [];
    if (!list.some((x) => x.jyutping === info.jyutping && x.wordId)) list.push(info);
    dict!.set(info.hanzi, list);
    longest = Math.max(longest, [...info.hanzi].length);
  };
  for (const w of WORDS) add(fromWord(w));
  for (const [hanzi, jyutping, english, gloss, particle] of GLOSSARY) {
    add({ hanzi, jyutping, english, gloss: gloss ?? shortGloss(english), particle: !!particle });
  }
  return dict;
}

/** Jyutping syllables, one per Han character (punctuation and anything else dropped) */
function syllables(jyutping: string): string[] {
  return jyutping
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((s) => SYLLABLE.test(s));
}

function pick(entries: WordInfo[] | undefined, reading: string): WordInfo | undefined {
  if (!entries?.length) return undefined;
  // same reading wins; with no readings to compare, take the first
  return entries.find((e) => e.jyutping === reading) ?? (reading ? undefined : entries[0]);
}

/** Meanings of each character in a compound, if every one is known on its own */
function partsOf(chars: string[], readings: string[]): Segment['parts'] {
  if (chars.length < 2) return undefined;
  const parts = chars.map((c, i) => {
    const e = pick(dictionary().get(c), readings[i] ?? '');
    return e && { hanzi: c, jyutping: e.jyutping, gloss: e.gloss };
  });
  return parts.every(Boolean) ? (parts as NonNullable<Segment['parts']>) : undefined;
}

/** Split any line of Cantonese (with its Jyutping) into words */
export function segmentLine(cantonese: string, jyutping: string): Segment[] {
  const words = dictionary(); // load first: it also sets the longest word length
  const chars = [...cantonese];
  const han = chars.filter((c) => HAN.test(c));
  const sylls = syllables(jyutping);
  const aligned = sylls.length === han.length;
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
      if (text.trim()) out.push({ text, jyutping: '', punct: true });
      i = j;
      continue;
    }
    // the run of Han characters starting here
    let run = 0;
    while (i + run < chars.length && HAN.test(chars[i + run])) run++;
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
          hanzi: c + '唔' + text,
          jyutping: aligned ? sylls.slice(h, h + 2 + len).join(' ') : '',
          english: `${word.english}? (A唔A asks a yes/no question)`,
          gloss: `${word.gloss}?`,
          note: `Say the first part, then 唔, then the whole word: ${c}唔${text} asks “${word.gloss}?”. Answer with ${text} (yes) or 唔${text} (no).`,
        };
        out.push({ text: asked.hanzi, jyutping: asked.jyutping, info: asked });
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
        out.push({ text, jyutping: aligned ? readings.join(' ') : (info?.jyutping ?? ''), info, parts: info ? partsOf([...text], readings) : undefined });
        i += len;
        h += len;
        matched = true;
      }
    }
  }
  return out;
}

/** A Learn sentence is stored word by word already, so use its own tokens */
export function segmentSentence(s: Sentence, words: Map<string, Word>): Segment[] {
  return s.tokens.map((t) => {
    if ((PUNCTUATION as readonly string[]).includes(t)) return { text: t, jyutping: '', punct: true };
    const w = words.get(t)!;
    const info = fromWord(w);
    return { text: w.hanzi, jyutping: w.jyutping, info, parts: partsOf([...w.hanzi], w.jyutping.split(' ')) };
  });
}
