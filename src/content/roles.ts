import { lang, onLanguageChange } from '@/languages';
import { segmentLine } from './segment';
import { WORDS } from './words';

/** The part a word plays in a sentence: the doing word, who does it, how many, the thing, when, or “not” */
export type Role = 'doing' | 'who' | 'count' | 'thing' | 'time' | 'not';

/** What each part is called, the same everywhere (pattern headings, the colour settings) */
export const ROLE_NAMES: Record<Role, string> = { who: 'Who', doing: 'Action', count: 'Quantity', thing: 'Thing', time: 'Time', not: 'Negation' };

/** English that says “not”, longest first */
const NOT_EN = ['not yet', 'doesn’t', 'haven’t', 'couldn’t', 'didn’t', 'hasn’t', 'wasn’t', 'aren’t', 'don’t', 'won’t', 'isn’t', 'can’t', 'never', 'not', 'no'];
const NEGATIVE = /^(don’t|doesn’t|didn’t|won’t|not|isn’t|aren’t|haven’t|hasn’t|can’t|couldn’t|wasn’t)\b/i;

/**
 * A doing word with a “not” ending (行きません): where the ending starts, in the characters and the romanisation.
 * Null for a word without one, or one that only looks like it (すみません, “excuse me”).
 */
function notEnding(wordId: string | undefined, text: string, roman: string): { at: number; romanAt: number } | null {
  const rule = lang().roles.notEnding;
  if (!rule || !wordId) return null;
  const w = WORDS.find((x) => x.id === wordId);
  if (!w || !NEGATIVE.test(w.english)) return null;
  const t = rule.target.exec(text);
  const r = rule.roman.exec(roman);
  return t && r ? { at: t.index, romanAt: r.index } : null;
}

let byId: Map<string, Role> | null = null;
onLanguageChange(() => {
  byId = null;
});

/** A word's usual part in a sentence (see roles in the language pack); undefined for everything else */
export function roleOf(wordId: string | undefined): Role | undefined {
  if (!wordId) return undefined;
  if (!byId) {
    byId = new Map();
    const { doing, who, count, thing, time, not } = lang().roles;
    for (const id of thing) byId.set(id, 'thing');
    for (const id of count) byId.set(id, 'count');
    for (const id of time) byId.set(id, 'time');
    for (const id of who) byId.set(id, 'who');
    for (const id of doing) byId.set(id, 'doing');
    for (const id of not) byId.set(id, 'not');
  }
  return byId.get(wordId);
}

/** A run of a line's characters, with the part they play (if any) */
export interface RoleSpan {
  text: string;
  role?: Role;
}

const cache = new Map<string, RoleSpan[] | null>();
onLanguageChange(() => cache.clear());

/**
 * A line cut into runs by the part each word plays, for colouring it. Null for a single word, or a line where no word
 * plays a part (a greeting), which stays plain.
 */
export function roleSpans(target: string, roman: string): RoleSpan[] | null {
  const key = `${target}|${roman}`;
  if (cache.has(key)) return cache.get(key)!;
  const segments = segmentLine(target, roman);
  const out: RoleSpan[] = [];
  const push = (text: string, role?: Role) => {
    const last = out[out.length - 1];
    if (last && last.role === role) last.text += text;
    else out.push({ text, role });
  };
  for (const s of segments) {
    const role = s.punct ? undefined : roleOf(s.info?.wordId);
    const end = s.punct ? null : notEnding(s.info?.wordId, s.text, s.roman);
    if (end) {
      push(s.text.slice(0, end.at), role);
      push(s.text.slice(end.at), 'not');
    } else push(s.text, role);
  }
  const result = out.some((s) => s.role) && segments.filter((s) => !s.punct).length > 1 ? out : null;
  if (cache.size > 2000) cache.clear();
  cache.set(key, result);
  return result;
}

/** The part each character of a line plays (index by character, as `[...target]`), or null as in roleSpans */
export function roleByChar(target: string, roman: string): (Role | undefined)[] | null {
  const spans = roleSpans(target, roman);
  if (!spans) return null;
  return spans.flatMap((s) => [...s.text].map(() => s.role));
}

/**
 * The romanisation line cut the same way, so 要 and jiu3 share a colour: each word's romanisation is found in the
 * line in turn. Null as in roleSpans.
 */
export function romanSpans(target: string, roman: string): RoleSpan[] | null {
  if (!roleSpans(target, roman)) return null;
  const out: RoleSpan[] = [];
  let at = 0;
  const push = (text: string, role?: Role) => {
    if (!text) return;
    const last = out[out.length - 1];
    if (last && last.role === role) last.text += text;
    else out.push({ text, role });
  };
  for (const s of segmentLine(target, roman)) {
    if (s.punct || !s.roman) continue;
    const i = roman.toLowerCase().indexOf(s.roman.toLowerCase(), at);
    if (i < 0) continue;
    push(roman.slice(at, i));
    const end = notEnding(s.info?.wordId, s.text, s.roman);
    if (end) {
      push(roman.slice(i, i + end.romanAt), roleOf(s.info?.wordId));
      push(roman.slice(i + end.romanAt, i + s.roman.length), 'not');
    } else push(roman.slice(i, i + s.roman.length), roleOf(s.info?.wordId));
    at = i + s.roman.length;
  }
  push(roman.slice(at));
  return out;
}

// English verb forms that don't follow the rules
const IRREGULAR: Record<string, string[]> = {
  go: ['goes', 'going', 'went', 'gone'], eat: ['ate', 'eaten'], have: ['has', 'had', 'having'], do: ['does', 'did', 'doing', 'done'],
  take: ['took', 'taken', 'taking'], come: ['came', 'coming'], get: ['got', 'getting'], buy: ['bought'], see: ['saw', 'seen'],
  speak: ['spoke', 'spoken'], drink: ['drank'], sleep: ['slept'], leave: ['left', 'leaving'], make: ['made', 'making'],
  meet: ['met'], think: ['thought'], feel: ['felt'], say: ['said'], wear: ['wore', 'wearing'], bring: ['brought'],
  sing: ['sang'], begin: ['began', 'beginning'], stop: ['stopped', 'stopping'], sit: ['sat', 'sitting'], run: ['ran', 'running'],
  send: ['sent'], hear: ['heard'], understand: ['understood'], find: ['found'], tell: ['told'], know: ['knew', 'known'],
  pay: ['paid'], sell: ['sold'], swim: ['swam', 'swimming'], fall: ['fell', 'falling'], catch: ['caught'], lose: ['lost'],
  shop: ['shopped', 'shopping'], put: ['putting'], cut: ['cutting'], live: ['lives', 'lived', 'living'], like: ['likes', 'liked'],
  arrive: ['arrived', 'arriving'], use: ['used', 'using'], choose: ['chose', 'choosing'], write: ['wrote', 'writing'],
  give: ['gave', 'giving'], dance: ['danced', 'dancing'], change: ['changed', 'changing'], close: ['closed', 'closing'],
  move: ['moved', 'moving'], hike: ['hiked', 'hiking'], wake: ['woke', 'waking'], ride: ['rode', 'riding'], be: ['am', 'is', 'are', 'was', 'were'],
};

/** A verb and the forms it takes in English sentences: go → go, goes, going, went, gone */
function verbForms(verb: string): string[] {
  const v = verb.toLowerCase();
  const out = [v, ...(IRREGULAR[v] ?? [])];
  out.push(/(s|sh|ch|x|o)$/.test(v) ? `${v}es` : /[^aeiou]y$/.test(v) ? `${v.slice(0, -1)}ies` : `${v}s`);
  out.push(/[^e]e$/.test(v) ? `${v.slice(0, -1)}ing` : /^[^aeiou]*[aeiou][bdgmnpt]$/.test(v) ? `${v}${v.slice(-1)}ing` : `${v}ing`);
  if (!IRREGULAR[v]) out.push(v.endsWith('e') ? `${v}d` : /[^aeiou]y$/.test(v) ? `${v.slice(0, -1)}ied` : `${v}ed`);
  return out;
}

/** The ways a word can show up in an English sentence, from its meaning ("want / would like" → want, wants, would like…) */
function englishForms(wordId: string, english: string, role: Role): string[] {
  const extra = lang().roles.english?.[wordId] ?? [];
  if (role === 'thing') {
    // "my older sister" → older sister(s), sister(s); "pineapple bun" → pineapple bun(s)
    const forms: string[] = [...extra];
    for (const part of english.replace(/\(.*?\)/g, '').split(/\/|,|;/)) {
      const base = part.trim().replace(/^(my|your|a|an|the) /, '');
      if (!base || base.length < 2) continue;
      const plural = /(s|sh|ch|x)$/.test(base) ? `${base}es` : /[^aeiou]y$/.test(base) ? `${base.slice(0, -1)}ies` : `${base}s`;
      forms.push(plural, base);
      const last = base.split(' ').pop()!;
      if (last !== base && last.length > 3) forms.push(`${last}s`, last);
    }
    return forms;
  }
  if (role !== 'doing') return [...extra, ...english.replace(/\(.*?\)/g, '').split(/\/|,|;/).map((x) => x.trim()).filter(Boolean)];
  const forms: string[] = [...extra];
  for (const part of english.replace(/\(.*?\)/g, '').split(/\/|,|;/)) {
    const words = part
      .replace(/[?!.…]/g, '')
      .trim()
      .replace(/^to /, '')
      .replace(/^(I|I’ll|I’m|we|you) /, '')
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length || /…/.test(words[0])) continue;
    // "am waiting", "is wearing", "don’t go": the whole phrase, or the word after the helper
    if (words.length > 1 && /^(am|is|are|was|were|have|has|got|let’s|can|can’t|don’t|doesn’t|won’t|isn’t)$/.test(words[0])) {
      forms.push(words.join(' '), words.slice(1).join(' '), words[1]);
      continue;
    }
    // a phrase keeps its other words ("go home" → going home), the verb alone matches too
    // (a helper on its own, “would” or “can”, says nothing)
    for (const f of verbForms(words[0])) forms.push([f, ...words.slice(1)].join(' '), ...(/^(would|can|could|will|may|might)$/.test(words[0]) ? [] : [f]));
  }
  return forms;
}

const WHO_EN: Record<string, string[]> = {
  I: ['I', 'me', 'my', 'myself'], you: ['you', 'your'], he: ['he', 'him', 'his', 'she', 'her', 'he/she', 'him/her', 'his/her'],
  we: ['we', 'us', 'our'], they: ['they', 'them', 'their'],
};
const COUNT_EN = ['a', 'an', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'hundred', 'thousand', 'how many', 'how much', 'how old', 'twice', 'once', 'times', 'cups?', 'cup of', 'glass(es)?'];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, '[’\']');

/**
 * A sentence's English cut by the part each word plays, matching the colours on the sentence itself: the doing word
 * ("’d like", "going"), who ("I", "he/she") and how many ("two", "a"). `wordIds`: the sentence's words. Null when the
 * doing word can't be found in the English: better uncoloured than coloured wrong.
 */
export function englishSpans(english: string, wordIds: string[]): RoleSpan[] | null {
  const getWordOrNull = (id: string) => WORDS.find((w) => w.id === id);
  const marks: { start: number; end: number; role: Role }[] = [];
  const taken = (a: number, b: number) => marks.some((m) => a < m.end && b > m.start);
  /** Marks the first of `forms` found (in that order, so the longest can come first) */
  const markFirst = (forms: string[], role: Role) => forms.some((f) => mark(escape(f), role));
  const mark = (pattern: string, role: Role) => {
    // a whole word or phrase, or a contraction's end (I’d like: ’d like)
    const re = new RegExp(`(?:(?<![\\p{L}’'])(?=\\p{L})|(?=[’']))(${pattern})(?![\\p{L}])`, 'giu');
    for (let m = re.exec(english); m; m = re.exec(english)) {
      if (!taken(m.index, m.index + m[0].length)) {
        marks.push({ start: m.index, end: m.index + m[0].length, role });
        return true;
      }
    }
    return false;
  };
  // “not” first, so “don’t want” gives “don’t” to not and “want” to the doing word
  for (const id of wordIds) {
    const w = getWordOrNull(id);
    if (!w) continue;
    const role = roleOf(id);
    if (role === 'not') markFirst([...new Set([...englishForms(id, w.english, role), ...NOT_EN])].sort((a, b) => b.length - a.length), 'not');
    else if (role === 'doing' && notEnding(id, w.target, w.roman)) markFirst(NOT_EN, 'not');
  }
  let doingFound = false;
  let hasDoing = false;
  for (const id of wordIds) {
    const role = roleOf(id);
    const w = getWordOrNull?.(id);
    if (role !== 'doing' || !w) continue;
    hasDoing = true;
    // longest forms first ("would like" before "like")
    const forms = [...new Set(englishForms(id, w.english, role))].sort((a, b) => b.length - a.length);
    if (markFirst(forms, 'doing')) doingFound = true;
  }
  // a doing word that can't be found means the English is worded too differently to colour safely
  if (hasDoing && !doingFound) return null;
  for (const id of wordIds) {
    const role = roleOf(id);
    const w = getWordOrNull?.(id);
    if (!w || role === 'doing' || role === 'not' || !role) continue;
    if (role === 'who') {
      const key = /^I\b/.test(w.english) ? 'I' : /^you/i.test(w.english) ? 'you' : /^(he|she)/i.test(w.english) ? 'he' : /^we/i.test(w.english) ? 'we' : /^they/i.test(w.english) ? 'they' : '';
      const forms = WHO_EN[key];
      if (forms) mark(forms.sort((a, b) => b.length - a.length).map(escape).join('|'), 'who');
    } else if (role === 'thing') {
      markFirst([...new Set(englishForms(id, w.english, role))].sort((a, b) => b.length - a.length), 'thing');
    } else if (role === 'time') {
      // "in the morning" → in the morning, morning; "often / all the time" → often, all the time
      const own = englishForms(id, w.english, role).flatMap((f) => [f, f.replace(/^(in|at|on) (the )?/, '')]);
      markFirst([...new Set(own)].filter((f) => f.length > 1).sort((a, b) => b.length - a.length), 'time');
    } else {
      const own = englishForms(id, w.english, role).filter((f) => f.length > 1 && !/measure|counter/i.test(f));
      if (!(own.length && mark(own.map(escape).join('|'), 'count'))) mark(COUNT_EN.join('|'), 'count');
    }
  }
  if (!marks.length) return null;
  marks.sort((a, b) => a.start - b.start);
  const out: RoleSpan[] = [];
  let at = 0;
  for (const m of marks) {
    if (m.start > at) out.push({ text: english.slice(at, m.start) });
    out.push({ text: english.slice(m.start, m.end), role: m.role });
    at = m.end;
  }
  if (at < english.length) out.push({ text: english.slice(at) });
  return out;
}
