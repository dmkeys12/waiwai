import type { LanguageId, LanguagePack } from './types';
import { JAPANESE } from './ja';
import { CANTONESE } from './yue';

export type { LanguageContent, LanguageId, LanguagePack } from './types';

/** Every language the app can teach */
export const LANGUAGES: Record<LanguageId, LanguagePack> = { yue: CANTONESE, ja: JAPANESE };

export const DEFAULT_LANGUAGE: LanguageId = 'yue';

let active: LanguagePack = LANGUAGES[DEFAULT_LANGUAGE];
const listeners: (() => void)[] = [];

/** The language being learned */
export function lang(): LanguagePack {
  return active;
}

/**
 * Switch the language being learned. Every live list and record (below) is refilled from the new pack,
 * then anything registered with onLanguageChange runs, so lookups and caches built from content start over.
 * The app remounts its screens afterwards.
 */
export function setLanguage(id: LanguageId) {
  const next = LANGUAGES[id] ?? LANGUAGES[DEFAULT_LANGUAGE];
  if (next === active) return;
  active = next;
  for (const l of listeners) l();
}

/** Run `fn` whenever the language changes (e.g. to clear a cache built from the content) */
export function onLanguageChange(fn: () => void) {
  listeners.push(fn);
}

/**
 * A list that always holds the active language's content: the same array, refilled in place when the
 * language changes, so modules can import it as a constant (e.g. WORDS) and still follow the language.
 */
export function liveList<T>(pick: () => T[]): T[] {
  const list: T[] = [];
  const fill = () => {
    list.splice(0, list.length, ...pick());
  };
  fill();
  listeners.push(fill);
  return list;
}

/** Like liveList, for an object keyed by id: the same object, its keys replaced when the language changes */
export function liveRecord<T extends object>(pick: () => T): T {
  const record = {} as T;
  const fill = () => {
    for (const k of Object.keys(record)) delete (record as Record<string, unknown>)[k];
    Object.assign(record, pick());
  };
  fill();
  listeners.push(fill);
  return record;
}
