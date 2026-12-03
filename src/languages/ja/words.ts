import { Word } from '@/content/types';

/**
 * Japanese word bank. DRAFT: every entry needs checking (Tiffany, then a native speaker).
 * `reading` is the kana for anything written with kanji: it's shown above it as furigana.
 * Romaji is Hepburn, with long vowels marked (ō, ū).
 */
export const WORDS: Word[] = [
  // ── Unit 1 · Greetings ───────────────────────────────────────────
  { id: 'konnichiwa', target: 'こんにちは', roman: 'konnichiwa', english: 'hello', note: 'The last は is said “wa” here, not “ha”.' },
  { id: 'ohayou', target: 'おはようございます', roman: 'ohayō gozaimasu', english: 'good morning', note: 'Polite. With friends, just おはよう.' },
  { id: 'sayounara', target: 'さようなら', roman: 'sayōnara', english: 'goodbye', note: 'Fine in class and with people you won’t see for a while. Friends say じゃあね (bye!).' },

  { id: 'arigatou', target: 'ありがとうございます', roman: 'arigatō gozaimasu', english: 'thank you', note: 'Polite. With friends, just ありがとう.' },
  {
    id: 'sumimasen',
    target: 'すみません',
    roman: 'sumimasen',
    english: 'excuse me',
    gloss: 'excuse me / sorry',
    note: 'Calls a waiter, says sorry for a small thing, and thanks someone for their trouble.',
  },
  { id: 'douitashimashite', target: 'どういたしまして', roman: 'dō itashimashite', english: 'you’re welcome' },

  { id: 'hai', target: 'はい', roman: 'hai', english: 'yes' },
  { id: 'iie', target: 'いいえ', roman: 'iie', english: 'no', note: 'Quite direct: people often soften a “no” instead, e.g. with 結構です.' },
  { id: 'onegaishimasu', target: 'お願いします', reading: 'おねがいします', roman: 'onegai shimasu', english: 'please', note: 'For asking for something: “Yes, please.”' },
  { id: 'kekkou', target: '結構です', reading: 'けっこうです', roman: 'kekkō desu', english: 'no, thank you', gloss: 'no thanks', note: 'A polite way to turn down an offer.' },

  { id: 'gomennasai', target: 'ごめんなさい', roman: 'gomen nasai', english: 'sorry', note: 'For saying sorry to someone you know. To a stranger, すみません is common.' },
  { id: 'daijoubu', target: '大丈夫です', reading: 'だいじょうぶです', roman: 'daijōbu desu', english: 'it’s OK', gloss: 'it’s OK / I’m fine' },
  { id: 'kinishinaide', target: '気にしないでください', reading: 'きにしないでください', roman: 'ki ni shinaide kudasai', english: 'don’t worry about it' },
];
