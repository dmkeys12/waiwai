import { Word } from './types';

/**
 * Word bank. DRAFT: every entry needs checking by a native speaker.
 * Flip `checked: true` once Tiffany has confirmed the characters,
 * Jyutping, meaning and note.
 */
export const WORDS: Word[] = [
  // ── Unit 1 · Greetings ───────────────────────────────────────────
  { id: 'neihou', hanzi: '你好', jyutping: 'nei5 hou2', english: 'hello' },
  {
    id: 'zousan',
    hanzi: '早晨',
    jyutping: 'zou2 san4',
    english: 'good morning',
    note: 'Used until roughly late morning. Very common in Hong Kong.',
  },
  { id: 'baaibaai', hanzi: '拜拜', jyutping: 'baai1 baai3', english: 'bye' },

  {
    id: 'doze',
    hanzi: '多謝',
    jyutping: 'do1 ze6',
    english: 'thank you (for a gift)',
    note: 'Use 多謝 when someone gives you something or compliments you.',
  },
  {
    id: 'mgoi',
    hanzi: '唔該',
    jyutping: 'm4 goi1',
    english: 'thank you (for a service)',
    note: 'Use 唔該 when someone does something for you, like a waiter bringing food. Also means "excuse me".',
  },
  {
    id: 'msaihaakhei',
    hanzi: '唔使客氣',
    jyutping: 'm4 sai2 haak3 hei3',
    english: "you're welcome",
    note: 'Literally "no need to be polite".',
  },

  { id: 'hai', hanzi: '係', jyutping: 'hai6', english: 'yes / to be' },
  { id: 'mhai', hanzi: '唔係', jyutping: 'm4 hai6', english: 'no / is not' },
  { id: 'hou', hanzi: '好', jyutping: 'hou2', english: 'good / OK' },
  {
    id: 'mhou',
    hanzi: '唔好',
    jyutping: 'm4 hou2',
    english: "not good / don't",
    note: '唔 (m4) makes things negative. You will see it a lot!',
  },

  { id: 'deoimzyu', hanzi: '對唔住', jyutping: 'deoi3 m4 zyu6', english: 'sorry' },
  { id: 'moumantai', hanzi: '冇問題', jyutping: 'mou5 man6 tai4', english: 'no problem' },
  {
    id: 'mousi',
    hanzi: '冇事',
    jyutping: 'mou5 si6',
    english: "it's nothing / I'm OK",
  },

  // ── Unit 2 · Me and you ──────────────────────────────────────────
  { id: 'ngo', hanzi: '我', jyutping: 'ngo5', english: 'I / me' },
  { id: 'nei', hanzi: '你', jyutping: 'nei5', english: 'you' },
  {
    id: 'keoi',
    hanzi: '佢',
    jyutping: 'keoi5',
    english: 'he / she',
    note: 'Cantonese uses the same word for he, she and it.',
  },
  { id: 'dou', hanzi: '都', jyutping: 'dou1', english: 'also / too' },

  { id: 'giu', hanzi: '叫', jyutping: 'giu3', english: 'to be called' },
  { id: 'me', hanzi: '咩', jyutping: 'me1', english: 'what' },
  { id: 'meng', hanzi: '名', jyutping: 'meng2', english: 'name' },
  {
    id: 'aa',
    hanzi: '呀',
    jyutping: 'aa3',
    english: '(friendly ending)',
    note: 'A sentence-ending particle that makes questions sound softer and friendlier.',
  },

  {
    id: 'aaming',
    hanzi: '阿明',
    jyutping: 'aa3 ming4',
    english: 'Ah Ming (a name)',
    note: 'Adding 阿 (aa3) before a name is a friendly, casual way to address someone.',
  },

  { id: 'ngodei', hanzi: '我哋', jyutping: 'ngo5 dei6', english: 'we / us' },
  { id: 'neidei', hanzi: '你哋', jyutping: 'nei5 dei6', english: 'you (plural)' },
  {
    id: 'keoidei',
    hanzi: '佢哋',
    jyutping: 'keoi5 dei6',
    english: 'they / them',
    note: 'Add 哋 (dei6) to make I, you and he/she plural.',
  },

  // ── Unit 3 · Numbers ────────────────────────────────────────────
  { id: 'jat', hanzi: '一', jyutping: 'jat1', english: 'one' },
  { id: 'ji', hanzi: '二', jyutping: 'ji6', english: 'two', note: 'Use 二 when counting. For “two of something”, Cantonese uses 兩 (loeng5), which you’ll meet soon.' },
  { id: 'saam', hanzi: '三', jyutping: 'saam1', english: 'three' },
  { id: 'sei', hanzi: '四', jyutping: 'sei3', english: 'four', note: 'Careful: 四 (sei3, four) sounds a bit like 死 (sei2, die), so 4 is an unlucky number in Hong Kong.' },
  { id: 'ng', hanzi: '五', jyutping: 'ng5', english: 'five', note: '五 is just a hummed “ng” sound, with no vowel.' },
  { id: 'luk', hanzi: '六', jyutping: 'luk6', english: 'six' },
  { id: 'cat', hanzi: '七', jyutping: 'cat1', english: 'seven' },
  { id: 'baat', hanzi: '八', jyutping: 'baat3', english: 'eight', note: '八 sounds like 發 (faat3, to prosper), so 8 is a lucky number.' },
  { id: 'gau', hanzi: '九', jyutping: 'gau2', english: 'nine' },
  { id: 'sap', hanzi: '十', jyutping: 'sap6', english: 'ten', note: 'Bigger numbers are built from these: 十一 is 11, 二十 is 20, 二十三 is 23.' },
  { id: 'loeng', hanzi: '兩', jyutping: 'loeng5', english: 'two (of something)', note: 'Use 兩, not 二, before a measure word: 兩個人 (two people).' },
  { id: 'go', hanzi: '個', jyutping: 'go3', english: '(measure word, general)', note: 'Cantonese puts a measure word between a number and a noun: 三個人 (three people).' },
  { id: 'jan', hanzi: '人', jyutping: 'jan4', english: 'person / people' },
  { id: 'geido', hanzi: '幾多', jyutping: 'gei2 do1', english: 'how many / how much' },
  { id: 'ling', hanzi: '零', jyutping: 'ling4', english: 'zero' },
  { id: 'baak', hanzi: '百', jyutping: 'baak3', english: 'hundred', note: '一百 is 100, 兩百 is 200.' },
  { id: 'seoi', hanzi: '歲', jyutping: 'seoi3', english: 'years old' },
];
