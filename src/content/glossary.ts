import { lang, liveList } from '@/languages';

/**
 * Extra words for the word-by-word breakdown: words used in World missions and Chat that the lessons
 * don't teach (yet). They only explain, they're never tested.
 * Each entry: [written form, romanisation, meaning, short gloss shown under the word (optional), particle?, reading in kana?]
 */
export type GlossaryEntry = [target: string, roman: string, english: string, gloss?: string, particle?: boolean, reading?: string];

/** The glossary of the language being learned (from its pack: src/languages/<id>/glossary.ts) */
export const GLOSSARY: GlossaryEntry[] = liveList(() => lang().content.glossary);
