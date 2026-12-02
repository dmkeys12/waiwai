import type { LanguageId, LanguagePack } from './types';
import { CANTONESE } from './yue';

export type { LanguageId, LanguagePack } from './types';

/** Every language the app can teach */
export const LANGUAGES: Record<LanguageId, LanguagePack> = { yue: CANTONESE };

export const DEFAULT_LANGUAGE: LanguageId = 'yue';

let active: LanguagePack = LANGUAGES[DEFAULT_LANGUAGE];

/** The language being learned */
export function lang(): LanguagePack {
  return active;
}

/** Switch the language being learned (the app remounts its screens after this) */
export function setLanguage(id: LanguageId) {
  active = LANGUAGES[id] ?? LANGUAGES[DEFAULT_LANGUAGE];
}
