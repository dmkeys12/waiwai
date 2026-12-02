import type { LanguagePack } from '../types';

/** Cantonese, as spoken in Hong Kong, written in Traditional characters with Jyutping */
export const CANTONESE: LanguagePack = {
  id: 'yue',
  name: 'Cantonese',
  nativeName: '廣東話',
  romanName: 'Jyutping',
  place: 'Hong Kong',
  tagline: 'Cantonese, one small bite at a time',
  visitPlace: 'Hong Kong or Macau',
  nameHint: (name) => `English names are fine: people in Hong Kong say 我叫${name} all the time.`,
  praise: '好叻! (great job!)',
  scriptHint: 'Traditional characters, e.g. 你好',
  romanHint: 'Romanisation with tone numbers, e.g. nei5 hou2',

  voices: {
    lang: 'zh-HK',
    matches: (v) => /^(yue|zh[-_]hk|zh[-_]yue)/i.test(v.language) || /cantonese|粵|粤|hong kong|香港/i.test(v.name),
    preferred: /zh[-_]hk/i,
    // Microsoft WanLung (Edge, natural) and Danny (Windows), plus any voice whose name says it's male
    male: /wanlung|danny|\bmale\b|男/i,
    missingHelp: [
      'Android / Samsung: Settings › General management › Text-to-speech › choose Google’s engine › install voice data for Chinese (Hong Kong) / Cantonese.',
      'iPhone: Settings › Accessibility › Spoken Content › Voices › Chinese (Hong Kong).',
      'Web: Microsoft Edge and Chrome include Cantonese voices.',
    ],
  },

  // Apple calls it zh-HK; Google prefers yue-Hant-HK but zh-HK works as a fallback
  listen: {
    ios: ['zh-HK'],
    other: ['yue-Hant-HK', 'zh-HK'],
    notSupported: 'This phone can’t recognise Cantonese yet. On Android, add “Cantonese (Hong Kong)” in Google’s speech settings.',
  },

  roman: {
    syllable: /^[a-z]+[1-6]$/,
    toneless: (s) => s.replace(/[1-6]$/, ''),
  },

  tones: {
    count: 6,
    names: {
      1: 'high level',
      2: 'high rising',
      3: 'mid level',
      4: 'low falling',
      5: 'low rising',
      6: 'low level',
    },
    parse: (roman) =>
      roman
        .trim()
        .split(/\s+/)
        .map((syl) => {
          const m = syl.match(/^([a-z]+)([1-6])$/i);
          return m ? { base: m[1], tone: Number(m[2]) } : { base: syl, tone: 0 };
        }),
  },

  script: { wordChar: /\p{Script=Han}/u, oneSyllablePerChar: true },

  particleIds: ['aa', 'laa', 'laaNow', 'gaa'],

  speakingOptional: {
    // for beginners: a missed ending particle still counts, as a native speaker would understand
    relaxed: /唔該|呀|啦|喇|㗎|嘅|喎|囉|嘛|吖/g,
    normal: /唔該|呀|啦/g,
    strict: null,
  },
};
