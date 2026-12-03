import { segmentLine } from './segment';

/** A piece of a line: its text, and the kana to show above it if it's written with kanji */
export interface RubyPart {
  text: string;
  reading?: string;
}

const KANJI = /\p{Script=Han}/u;
const KANA = /[\p{Script=Hiragana}\p{Script=Katakana}ー]/u;

/**
 * Puts a word's reading over just its kanji: 食べます (たべます) → 食 (た) + べます. Kana the word and its
 * reading share at the start and end are left as they are.
 */
function split(text: string, reading: string): RubyPart[] {
  const t = [...text];
  const r = [...reading];
  let start = 0;
  while (start < t.length && start < r.length && KANA.test(t[start]) && t[start] === r[start]) start++;
  let end = 0;
  while (end < t.length - start && end < r.length - start && KANA.test(t[t.length - 1 - end]) && t[t.length - 1 - end] === r[r.length - 1 - end]) end++;
  const parts: RubyPart[] = [];
  if (start) parts.push({ text: t.slice(0, start).join('') });
  parts.push({ text: t.slice(start, t.length - end).join(''), reading: r.slice(start, r.length - end).join('') });
  if (end) parts.push({ text: t.slice(t.length - end).join('') });
  return parts;
}

/** A line in pieces, each word written with kanji carrying its reading (from the word bank and glossary) */
export function furigana(target: string, roman = ''): RubyPart[] {
  const parts: RubyPart[] = [];
  for (const seg of segmentLine(target, roman)) {
    const reading = seg.info?.reading;
    if (reading && KANJI.test(seg.text)) parts.push(...split(seg.text, reading));
    else parts.push({ text: seg.text });
  }
  // join neighbouring pieces without readings, so the line wraps like ordinary text where it can
  return parts.reduce<RubyPart[]>((out, p) => {
    const last = out[out.length - 1];
    if (last && !last.reading && !p.reading) last.text += p.text;
    else out.push({ ...p });
    return out;
  }, []);
}

/** How a line is read, in hiragana: its words' readings, its kana as it is (katakana made hiragana) */
export function readingOf(text: string): string {
  return segmentLine(text, '')
    .map((seg) => seg.info?.reading ?? seg.info?.target ?? seg.text)
    .join('')
    .replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}
