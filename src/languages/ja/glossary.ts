import type { GlossaryEntry } from '@/content/glossary';
import { COUNTRIES, JOBS, PLACES } from './aboutYou';

/**
 * Words used outside the lessons (the self-introduction, later World and Chat), for the word-by-word view
 * and for furigana. [written form, romaji, meaning, short gloss, particle?, reading in kana]
 * DRAFT: needs checking.
 */
const READINGS: Record<string, string> = {
  韓国: 'かんこく',
  中国: 'ちゅうごく',
  台湾: 'たいわん',
  香港: 'ほんこん',
  東京: 'とうきょう',
  大阪: 'おおさか',
  京都: 'きょうと',
  横浜: 'よこはま',
  日本: 'にほん',
  教師: 'きょうし',
  学生: 'がくせい',
  医者: 'いしゃ',
  看護師: 'かんごし',
  会計士: 'かいけいし',
  弁護士: 'べんごし',
  会社員: 'かいしゃいん',
  科学者: 'かがくしゃ',
  翻訳者: 'ほんやくしゃ',
};

const aboutWords: GlossaryEntry[] = [...COUNTRIES, ...PLACES, ...JOBS]
  .filter((o, i, all) => all.findIndex((x) => x.target === o.target) === i)
  .map((o) => [o.target, o.roman, o.english.replace(/^(the|an?) /, ''), undefined, false, READINGS[o.target]]);

export const GLOSSARY: GlossaryEntry[] = [
  ['です', 'desu', 'am / is / are (polite)', 'is'],
  ['から', 'kara', 'from', 'from', true],
  ['来ました', 'kimashita', 'came', 'came', false, 'きました'],
  ['に', 'ni', 'in / at / to', 'in', true],
  ['住んでいます', 'sunde imasu', 'live (am living)', 'live', false, 'すんでいます'],
  ['私', 'watashi', 'I / me', 'I', false, 'わたし'],
  ['もう一度', 'mō ichido', 'once more', 'once more', false, 'もういちど'],
  ['言います', 'iimasu', 'say', 'say', false, 'いいます'],
  ...aboutWords,
];
