import type { LanguagePack } from '../types';
import { VOICES } from './voices';
import * as about from './aboutYou';
import { CALL_ANSWER, CALL_HELP_PHRASES, CALL_HELP_SHOWN, CALLER_REPLIES } from './chats/callPhrases';
import { CONVERSATIONS, PREVIEWS } from './chats';
import { checks } from './checks';
import { CLIPS } from './clips';
import { EVENINGS } from './evenings';
import { COURSE, SECTIONS } from './course';
import { GLOSSARY } from './glossary';
import { MISSIONS } from './missions';
import { MOUTHS } from './mouths';
import { PICTURES } from './pictures';
import { PATTERNS } from './patterns';
import { SENTENCES } from './sentences';
import { WORDS } from './words';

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
  cheers: [
    { target: '好叻！', roman: 'hou2 lek1', english: 'so clever!' },
    { target: '好嘢！', roman: 'hou2 je5', english: 'great!' },
    { target: '犀利！', roman: 'sai1 lei6', english: 'awesome!' },
  ],
  greetings: {
    hello: { target: '你好！', roman: 'nei5 hou2!' },
    morning: { target: '早晨！', roman: 'zou2 san4!' },
    everyone: { target: '大家好！', roman: 'daai6 gaa1 hou2!', english: 'Hi everyone!' },
    voiceTest: '你好！一齊學廣東話啦！',
  },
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

  roles: {
    doing: [
      'jiu', 'sik', 'heoi', 'giu', 'jam', 'zungji', 'jau', 'faan1', 'lai', 'sik1', 'gong', 'gin', 'zou', 'maai5', 'maai6',
      'sau', 'jung', 'daap', 'haanglou', 'zikhang', 'zyun', 'douArrive', 'ting', 'tai', 'daai3', 'geidak', 'faatsiu', 'kat',
      'jausik', 'tekbo', 'tenggo', 'haangsaan', 'tiumou', 'coenggo', 'hok', 'joekMeet', 'dang', 'goi', 'daa', 'manAsk',
      'fangaau', 'gokdak', 'heisan', 'fonggung', 'cungloeng', 'zyu', 'soengWant', 'si', 'zauLeave', 'teng', 'ming', 'giuzou',
      'wan', 'zyuCook', 'kinggai', 'ceotmun', 'daaiWear', 'hoi', 'gaanChoose', 'zangzik', 'jingsoeng', 'wun', 'teoicin',
      'geiSend', 'bong', 'deng', 'ceotfaat', 'zing', 'gwoCross', 'soengUp', 'lok', 'jap', 'ceot', 'dongsatlou', 'cidou', 'zoek',
      'zuk', 'baainin', 'fonggaa', 'lozau', 'lokjyu', 'pung', 'sikwu', 'jeng', 'syuLose',
    ],
    thing: [
      'caa', 'seoi2', 'faan', 'naaicaa', 'gaafe', 'min', 'baau', 'daantaat', 'bolobaau', 'maamaa', 'baabaa', 'gaajan',
      'gogo', 'zeze', 'daidai', 'muimui', 'zai', 'neoi', 'ukkei', 'saisaugaan', 'gwongdungwaa', 'cin', 'saamCloth',
      'hungsik', 'haksik', 'kaat', 'jingam', 'baatdaattung', 'deitit', 'baasi', 'diksi', 'zaam', 'geicoeng', 'jisang',
      'ze', 'hoenggong', 'ngaan', 'sauHand', 'goek', 'joekMed', 'joekfong', 'hei', 'jamngok', 'pangjau', 'munhau',
      'dinwaa', 'jatbun', 'jinggwok', 'zoucaan', 'syu', 'deizi', 'fong', 'cyufong', 'haakteng', 'leongeoi', 'taufaat',
      'jingman', 'ceothau', 'japhau', 'gaai', 'ngaangeng', 'laanghei', 'saugei', 'baaksik', 'saugeoi', 'jaugok',
      'baaugwo', 'geipiu', 'zaudim', 'wuziu', 'somsi', 'cong', 'mougan', 'jitseoi', 'coengWindow', 'dangLight',
      'munDoor', 'sifu', 'maalou', 'loukau', 'deitou', 'ningcaa', 'laimat', 'laisi', 'jyutbeng', 'saangjat', 'jan',
      'meng', 'je', 'lau', 'gung', 'tinhei',
    ],
    who: ['ngo', 'nei', 'keoi', 'ngodei', 'neidei', 'keoidei'],
    time: [
      'jigaa', 'gamjat', 'tingjat', 'kamjat', 'haujat', 'singkei', 'laibaai', 'muijat', 'zaumut', 'sengjat', 'jausi', 'tungsoeng',
      'haaci', 'jatzan', 'kammaan', 'jiging', 'aanzau', 'ziuzou', 'jemaan', 'jyut', 'nin', 'zungtau',
    ],
    not: ['m', 'mou', 'mei', 'mhai', 'msai', 'mhou'],
    english: {
      jiu: ['’d like', 'would like', 'want', 'like', 'take'],
      soengWant: ['’d like', 'would like'],
      sik: ['having', 'have', 'had', 'take', 'taken'],
      jam: ['having', 'have'],
      heoi: ['been', 'off to'],
      giu: ['called', 'name'],
      giuzou: ['called'],
      mou: ['doesn’t have', 'don’t have', 'haven’t', 'hasn’t', 'isn’t', 'aren’t', 'not'],
      jau: ['included', 'got'],
      gong: ['on the phone'],
      lai: ['on my way', 'back'],
      douArrive: ['there', 'here'],
      zyu: ['staying', 'stay'],
      daa: ['call'],
      tai: ['read', 'see', 'seeing'],
      ming: ['get it', 'got it'],
      wan: ['find', 'found'],
      hoi: ['on'],
      dongsatlou: ['lost'],
      zou: ['working', 'work'],
      jung: ['pay'],
      faatsiu: ['fever'],
      zungji: ['favourite'],
      joekMeet: ['meet'],
      zauLeave: ['off'],
      kinggai: ['chatting'],
      daai3: ['with me'],
      gaanChoose: ['go for'],
      jingsoeng: ['photos', 'photo'],
      ceotfaat: ['setting off'],
      wun: ['change'],
      fonggaa: ['holiday'],
    },
    count: [
      'jat', 'ji', 'saam', 'sei', 'ng', 'luk', 'cat', 'baat', 'gau', 'sap', 'ling', 'baak', 'cinK', 'maanK', 'loeng', 'go', 'bui',
      'ginItem', 'gaan', 'zoeng', 'bou', 'geido', 'gei', 'ci', 'dai', 'man',
    ],
  },

  negators: ['唔', '冇', '未'],
  speakingOptional: {
    // for beginners: a missed ending particle still counts, as a native speaker would understand
    relaxed: /唔該|呀|啦|喇|㗎|嘅|喎|囉|嘛|吖/g,
    normal: /唔該|呀|啦/g,
    strict: null,
  },

  checks,

  content: {
    words: WORDS,
    sentences: SENTENCES,
    patterns: PATTERNS,
    glossary: GLOSSARY,
    course: COURSE,
    sections: SECTIONS,
    pictures: PICTURES,
    about: {
      countries: about.COUNTRIES,
      places: about.PLACES,
      jobs: about.JOBS,
      defaults: about.ABOUT_DEFAULTS,
      introduction: about.introduction,
    },
    missions: MISSIONS,
    evenings: EVENINGS,
    conversations: CONVERSATIONS,
    previews: PREVIEWS,
    calls: { phrases: CALL_HELP_PHRASES, shown: CALL_HELP_SHOWN, replies: CALLER_REPLIES, answer: CALL_ANSWER },
    clips: CLIPS,
    voices: VOICES,
    mouths: MOUTHS,
  },
};
