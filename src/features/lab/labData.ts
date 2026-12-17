/**
 * Try-outs of new lesson types (see /lesson-lab): each one is made from what the course already has (pattern
 * sentences, lesson sentences, dialogues), so it works in every unit of both languages without new writing.
 */
import { getSentence, getWord, isPunct, knownSentencesUpTo, Pattern, patternVariants, PATTERNS, sentenceItem, type Item } from '@/content';
import { COURSE } from '@/content/course';
import { PICTURES } from '@/content/pictures';
import { ROLE_NAMES, roleOf, type Role } from '@/content/roles';
import { SENTENCES } from '@/content/sentences';
import type { Sentence } from '@/content/types';
import { lang } from '@/languages';

/** One part of a sentence in a pattern's frame: its words, and the part they play */
export interface Part {
  text: string;
  roman: string;
  /** What the words mean, short (for instructions) */
  gloss: string;
  words: string[];
  role?: Role;
  /** A slot that changes though it has no colour (a describing word) */
  swap?: boolean;
  label: string;
}

/** A sentence cut into its pattern's parts */
export interface Frame {
  pattern: Pattern;
  sentence: Sentence;
  item: Item;
  parts: Part[];
}

/** A single word as something to show and say */
export interface WordBit {
  key: string;
  id: string;
  text: string;
  roman: string;
  gloss: string;
  role?: Role;
}

const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
export const shuffle = <T,>(xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const words = (s: Sentence) => s.tokens.filter((t) => !isPunct(t));
/** A word's meaning, short: the first sense, without notes in brackets */
export const glossOf = (id: string) => {
  const en = getWord(id).english;
  // measure words (個, 杯, つ) read better left out: “two” rather than “two cup”
  if (/measure word|counter/i.test(en)) return '';
  return en.split(/[;,/]/)[0].replace(/\(.*?\)/g, '').trim();
};
export const wordBit = (id: string, key = id): WordBit => {
  const w = getWord(id);
  return { key, id, text: w.target, roman: w.roman, gloss: glossOf(id), role: roleOf(id) };
};
/** Up to `n` other words from `pool` that don't look like any of the answer's (nor each other) */
function extras(pool: string[], answer: string[], n: number): string[] {
  const seen = new Set(answer.map((id) => getWord(id).target));
  const out: string[] = [];
  for (const id of shuffle(pool)) {
    const t = getWord(id).target;
    if (seen.has(t)) continue;
    seen.add(t);
    out.push(id);
    if (out.length === n) break;
  }
  return out;
}
/** The answer's words and a few others, as shuffled tiles */
const tilesFor = (answer: string[], pool: string[]) => shuffle([...answer, ...extras(pool, answer, 3)].map((id, i) => wordBit(id, `${id}#${i}`)));

export const partName = (p: { role?: Role; label: string }) => (p.role ? ROLE_NAMES[p.role] : p.label.charAt(0).toUpperCase() + p.label.slice(1));

/** The lesson a pattern belongs to, as "Unit 4" */
export function unitLabel(lessonId: string): string {
  const i = COURSE.findIndex((u) => u.lessons.some((l) => l.id === lessonId));
  return i < 0 ? '' : `Unit ${i + 1}`;
}

/** A sentence cut into a pattern's parts, by each part's written length in its filler */
function frameOf(p: Pattern, s: Sentence, fillers: string[]): Frame | null {
  const ws = words(s);
  let w = 0;
  const parts: Part[] = [];
  for (let i = 0; i < p.slots.length; i++) {
    const slot = p.slots[i];
    const ids: string[] = [];
    let text = '';
    while (w < ws.length && text.length < fillers[i].length) {
      ids.push(ws[w]);
      text += getWord(ws[w++]).target;
    }
    if (text !== fillers[i]) return null;
    parts.push({
      text,
      roman: ids.map((id) => getWord(id).roman).join(' '),
      gloss: ids.map(glossOf).filter(Boolean).join(' '),
      words: ids,
      role: slot.role,
      swap: slot.swap,
      label: slot.label,
    });
  }
  return w === ws.length ? { pattern: p, sentence: s, item: sentenceItem(s), parts } : null;
}

const frameCache = new Map<string, Frame[]>();
/** Every sentence in a pattern's frame that you'd know by its lesson, cut into parts */
export function framesOf(p: Pattern): Frame[] {
  const key = `${lang().id}:${p.id}`;
  if (!frameCache.has(key)) {
    const known = knownSentencesUpTo(p.lessonId).map((s) => s.id);
    const out: Frame[] = [];
    for (const v of patternVariants(p, known)) {
      const s = getSentence(v.item.key.slice(2));
      const f = frameOf(p, s, v.fillers);
      if (f) out.push(f);
    }
    frameCache.set(key, out);
  }
  return frameCache.get(key)!;
}

export const patterns = () => PATTERNS.filter((p) => framesOf(p).length >= 2);

const changeable = (p: Part) => !!p.role || !!p.swap;

// ── 1. Change one part ────────────────────────────────────────────
export interface ChangeOne {
  kind: 'change';
  pattern: Pattern;
  from: Frame;
  to: Frame;
  /** The part that changes */
  at: number;
  /** What can go in it: the right words and some others for the same part */
  options: string[];
}

export function makeChangeOne(p: Pattern): ChangeOne | null {
  const fs = framesOf(p);
  const pairs: [Frame, Frame, number][] = [];
  for (const a of fs)
    for (const b of fs) {
      if (a === b) continue;
      const diff = a.parts.map((x, i) => (x.text !== b.parts[i].text ? i : -1)).filter((i) => i >= 0);
      if (diff.length === 1 && changeable(a.parts[diff[0]])) pairs.push([a, b, diff[0]]);
    }
  if (!pairs.length) return null;
  const [from, to, at] = pick(pairs);
  const others = [...new Set(fs.map((f) => f.parts[at].text))].filter((t) => t !== from.parts[at].text && t !== to.parts[at].text);
  return { kind: 'change', pattern: p, from, to, at, options: shuffle([to.parts[at].text, ...shuffle(others).slice(0, 2)]) };
}

// ── 2. Sort the parts ─────────────────────────────────────────────
export interface SortParts {
  kind: 'sort';
  frame: Frame;
  /** The coloured boxes to sort into, in the usual order */
  boxes: Role[];
}

const ROLE_ORDER: Role[] = ['who', 'time', 'not', 'doing', 'count', 'thing'];
export function makeSortParts(p: Pattern): SortParts | null {
  const f = pick(framesOf(p));
  const roles = [...new Set(f.parts.map((x) => x.role).filter((r): r is Role => !!r))];
  if (roles.length < 2) return null;
  // one box that nothing goes in, so the last one isn't a given
  const spare = shuffle(ROLE_ORDER.filter((r) => !roles.includes(r)))[0];
  return { kind: 'sort', frame: f, boxes: ROLE_ORDER.filter((r) => roles.includes(r) || r === spare) };
}

// ── 3. Grow the sentence ──────────────────────────────────────────
export interface Grow {
  kind: 'grow';
  from: Sentence;
  to: Sentence;
  /** The words that go in, together */
  adds: string[];
  /** Where they go: how many of the first sentence's words come before them */
  at: number;
}

/** The new words if `b` is `a` with a few words put in at one place */
function insertion(a: string[], b: string[]): { adds: string[]; at: number } | null {
  const extra = b.length - a.length;
  if (extra < 1 || extra > 2 || a.length < 2) return null;
  for (let at = 0; at <= a.length; at++) {
    const joined = [...a.slice(0, at), ...b.slice(at, at + extra), ...a.slice(at)];
    if (joined.join('|') === b.join('|')) return { adds: b.slice(at, at + extra), at };
  }
  return null;
}

const growCache = new Map<string, Grow[]>();
export function growSteps(): Grow[] {
  const key = lang().id;
  if (!growCache.has(key)) {
    const out: Grow[] = [];
    for (const a of SENTENCES)
      for (const b of SENTENCES) {
        if (a === b) continue;
        const ins = insertion(words(a), words(b));
        // the new words play a part (time, not, who…), so their place is something to learn
        if (ins && ins.adds.some((w) => roleOf(w))) out.push({ kind: 'grow', from: a, to: b, ...ins });
      }
    growCache.set(key, out);
  }
  return growCache.get(key)!;
}
export const makeGrow = (from?: Sentence): Grow | null => {
  const all = growSteps();
  const next = from ? all.filter((g) => g.from.id === from.id) : all;
  return next.length ? pick(next) : null;
};
export const growsOn = (s: Sentence) => growSteps().some((g) => g.from.id === s.id);

// ── 4. Spot the mistake ───────────────────────────────────────────
export interface Spot {
  kind: 'spot';
  frame: Frame;
  /** The parts as shown, with the mistake */
  shown: Part[];
  /** Which of the shown parts are wrong (tapping any of them counts) */
  wrong: number[];
  why: string;
}

const JA_PARTICLES = ['は', 'が', 'を', 'に', 'で', 'へ', 'も', 'と'];

export function makeSpot(p: Pattern): Spot | null {
  const known = new Set(SENTENCES.map((s) => sentenceItem(s).target.replace(/[\p{P}\s]/gu, '')));
  for (let tries = 0; tries < 12; tries++) {
    const f = pick(framesOf(p));
    // in Japanese, half the time a particle is wrong
    const particles = lang().id === 'ja' ? f.parts.map((x, i) => (!x.role && !x.swap && JA_PARTICLES.includes(x.text) ? i : -1)).filter((i) => i >= 0) : [];
    if (particles.length && Math.random() < 0.5) {
      const i = pick(particles);
      const other = pick(JA_PARTICLES.filter((x) => x !== f.parts[i].text));
      const shown = f.parts.map((x, j) => (j === i ? { ...x, text: other, roman: '', gloss: '' } : x));
      if (known.has(shown.map((x) => x.text).join(''))) continue;
      return { kind: 'spot', frame: f, shown, wrong: [i], why: `This needs ${f.parts[i].text}, not ${other}.` };
    }
    // otherwise two parts swap places
    const coloured = f.parts.map((x, i) => (x.role ? i : -1)).filter((i) => i >= 0);
    const swaps: [number, number][] = [];
    for (let a = 0; a < coloured.length; a++) for (let b = a + 1; b < coloured.length; b++) swaps.push([coloured[a], coloured[b]]);
    if (!swaps.length) return null;
    const [i, j] = pick(swaps);
    if (f.parts[i].text === f.parts[j].text) continue;
    const shown = f.parts.map((x, k) => (k === i ? f.parts[j] : k === j ? f.parts[i] : x));
    if (known.has(shown.map((x) => x.text).join(''))) continue;
    return { kind: 'spot', frame: f, shown, wrong: [i, j], why: `${partName(f.parts[i])} comes before ${partName(f.parts[j]).toLowerCase()} here.` };
  }
  return null;
}

// ── 5. Hear it, build it ──────────────────────────────────────────
export interface Hear {
  kind: 'hear';
  frame: Frame;
  tiles: WordBit[];
}

export function makeHear(p: Pattern): Hear | null {
  const fs = framesOf(p);
  const f = pick(fs);
  const answer = words(f.sentence);
  // the other words are ones that could go in the same frame: you have to hear which
  return { kind: 'hear', frame: f, tiles: tilesFor(answer, fs.flatMap((x) => words(x.sentence))) };
}

// ── 6. Answer the question ────────────────────────────────────────
export interface Answer {
  kind: 'answer';
  question: Sentence;
  answer: Sentence;
  tiles: WordBit[];
  /** Who asks and who answers, if the dialogue has a cast */
  asker?: string;
}

const answerCache = new Map<string, Omit<Answer, 'tiles'>[]>();
function questionPairs() {
  const key = lang().id;
  if (!answerCache.has(key)) {
    const out: Omit<Answer, 'tiles'>[] = [];
    for (const u of COURSE)
      for (const l of u.lessons) {
        const d = l.dialogue;
        if (!d) continue;
        d.lines.forEach((line, i) => {
          const next = d.lines[i + 1];
          if (!next || next.speaker === line.speaker) return;
          const q = getSentence(line.sentence);
          const a = getSentence(next.sentence);
          if (!/[？?]$/.test(sentenceItem(q).target) || words(a).length < 2) return;
          out.push({ kind: 'answer', question: q, answer: a, asker: d.cast?.[line.speaker] });
        });
      }
    answerCache.set(key, out);
  }
  return answerCache.get(key)!;
}

export function makeAnswer(): Answer | null {
  const pairs = questionPairs();
  if (!pairs.length) return null;
  const pair = pick(pairs);
  const answer = words(pair.answer);
  return { ...pair, tiles: tilesFor(answer, pairs.flatMap((x) => words(x.answer))) };
}

// ── 7. Describe the picture ───────────────────────────────────────
export interface Picture {
  kind: 'picture';
  frame: Frame;
  tiles: WordBit[];
}

/** Whether a part can be shown as a picture or a sign (a thing with a picture, who, a number, not) */
const showable = (x: Part) => !x.role || x.role === 'doing' || x.role === 'who' || x.role === 'not' || x.role === 'count' || (x.role === 'thing' && x.words.every((w) => PICTURES[w] || !roleOf(w))) || x.role === 'time';

export function makePicture(p: Pattern): Picture | null {
  const fs = framesOf(p).filter((f) => f.parts.some((x) => x.role === 'thing' && x.words.some((w) => PICTURES[w])) && f.parts.every(showable));
  if (!fs.length) return null;
  const f = pick(fs);
  const answer = words(f.sentence);
  return { kind: 'picture', frame: f, tiles: tilesFor(answer, framesOf(p).flatMap((x) => words(x.sentence))) };
}

/** A sign for a who word, by its meaning */
export function whoSign(gloss: string): string {
  const g = gloss.toLowerCase();
  if (/^(we|us)/.test(g)) return '👫';
  if (/^they/.test(g)) return '👥';
  if (/^you/.test(g)) return '👉';
  if (/^(i|me|my)\b/.test(g)) return '🙋';
  return '🧑';
}

// ── 8. Particle mood ──────────────────────────────────────────────
export interface Mood {
  kind: 'mood';
  sentence: Sentence;
  /** The sentence up to its last particle, and what comes after it (punctuation) */
  before: string;
  after: string;
  answer: string;
  options: string[];
}

/** What each sentence-end particle adds, in a few words (shown after you answer) */
export const MOODS: Record<string, Record<string, string>> = {
  yue: {
    呀: 'softens a question or a remark: friendly',
    啦: 'a suggestion or a request: “let’s”, “go on”',
    㗎: '“you know”: explaining or reassuring',
    喇: 'something has changed: “now”, “already”',
    吖: 'a light suggestion: “how about…?”',
    囉: '“so”, “then”: the obvious conclusion',
  },
  ja: {
    ね: 'asks the listener to agree: “isn’t it?”',
    よ: 'tells them something new: “you know”',
    か: 'makes it a question',
  },
};

const moodCache = new Map<string, Omit<Mood, 'options'>[]>();
export function makeMood(): Mood | null {
  const id = lang().id;
  const set = MOODS[id] ?? {};
  if (!moodCache.has(id)) {
    const out: Omit<Mood, 'options'>[] = [];
    for (const s of SENTENCES) {
      const ws = words(s);
      const last = getWord(ws[ws.length - 1]).target;
      if (!(last in set) || ws.length < 2) continue;
      // よね is both: leave it out
      if (id === 'ja' && getWord(ws[ws.length - 2]).target === 'よ') continue;
      const target = sentenceItem(s).target;
      const end = target.lastIndexOf(last);
      out.push({ kind: 'mood', sentence: s, before: target.slice(0, end), after: target.slice(end + last.length), answer: last });
    }
    moodCache.set(id, out);
  }
  const all = moodCache.get(id)!;
  if (!all.length) return null;
  // the rarer particles come up as often as 呀 and か
  const byEnd = Object.keys(set).filter((k) => all.some((m) => m.answer === k));
  const answer = pick(byEnd);
  const m = pick(all.filter((x) => x.answer === answer));
  const common = id === 'yue' ? ['呀', '啦', '㗎', '喇'] : ['ね', 'よ', 'か'];
  return { ...m, options: shuffle([...new Set([...common, m.answer])]) };
}
