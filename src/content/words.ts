import { lang, liveList } from '@/languages';
import { Word } from './types';

/** The word bank of the language being learned (from its pack: src/languages/<id>/words.ts) */
export const WORDS: Word[] = liveList(() => lang().content.words);
