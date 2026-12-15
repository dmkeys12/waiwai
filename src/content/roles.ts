import { lang, onLanguageChange } from '@/languages';
import { segmentLine } from './segment';

/** The part a word plays in a sentence: the doing word, who does it, how many, or the thing */
export type Role = 'doing' | 'who' | 'count' | 'thing';

let byId: Map<string, Role> | null = null;
onLanguageChange(() => {
  byId = null;
});

/** A word's usual part in a sentence (see roles in the language pack); undefined for everything else */
export function roleOf(wordId: string | undefined): Role | undefined {
  if (!wordId) return undefined;
  if (!byId) {
    byId = new Map();
    const { doing, who, count } = lang().roles;
    for (const id of count) byId.set(id, 'count');
    for (const id of who) byId.set(id, 'who');
    for (const id of doing) byId.set(id, 'doing');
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
 * A line cut into runs by the part each word plays, for colouring it. Null for a line with no doing word (a single
 * word, a greeting): colouring only who and how many would say nothing.
 */
export function roleSpans(target: string, roman: string): RoleSpan[] | null {
  const key = `${target}|${roman}`;
  if (cache.has(key)) return cache.get(key)!;
  const segments = segmentLine(target, roman);
  const out: RoleSpan[] = [];
  for (const s of segments) {
    const role = s.punct ? undefined : roleOf(s.info?.wordId);
    const last = out[out.length - 1];
    if (last && last.role === role) last.text += s.text;
    else out.push({ text: s.text, role });
  }
  const result = out.some((s) => s.role === 'doing') && segments.filter((s) => !s.punct).length > 1 ? out : null;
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
