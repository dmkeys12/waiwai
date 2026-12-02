import { lang, liveList } from '@/languages';
import { Sentence } from './types';

/** Sentences in the language being learned (from its pack: src/languages/<id>/sentences.ts) */
export const SENTENCES: Sentence[] = liveList(() => lang().content.sentences);
