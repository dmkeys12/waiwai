import { CLIPS } from './clips';
import type { LanguagePack } from '../types';
import * as about from './aboutYou';
import { CALL_ANSWER, CALL_HELP_PHRASES, CALL_HELP_SHOWN, CALLER_REPLIES } from './chats/callPhrases';
import { COURSE, SECTIONS } from './course';
import { GLOSSARY } from './glossary';
import { CONVERSATIONS, PREVIEWS } from './chats';
import { VOICES } from './voices';
import { MISSIONS } from './missions';
import { ICON_ART, PICTURES, WORD_ART } from './pictures';
import { SENTENCES } from './sentences';
import { WORDS } from './words';

/**
 * Japanese (DRAFT pilot): standard Tokyo Japanese in the polite form, written in kanji and kana with furigana,
 * romaji (Hepburn) underneath. No recordings yet, so everything is spoken by the device's Japanese voice.
 */
export const JAPANESE: LanguagePack = {
  id: 'ja',
  name: 'Japanese',
  nativeName: '日本語',
  draft: true,
  romanName: 'Romaji',
  place: 'Japan',
  tagline: 'Japanese, one small bite at a time',
  visitPlace: 'Japan',
  nameHint: (name) => `Names from other languages are written in katakana (e.g. ケン for Ken). Type ${name} in katakana if you know how.`,
  praise: 'すごい! (great job!)',
  greetings: {
    hello: { target: 'こんにちは！', roman: 'konnichiwa!' },
    morning: { target: 'おはようございます！', roman: 'ohayō gozaimasu!' },
    everyone: { target: 'はじめまして。', roman: 'hajimemashite.', english: 'Nice to meet you.' },
    voiceTest: 'こんにちは！一緒に日本語を勉強しましょう！',
  },
  scriptHint: 'Kanji and kana, with furigana, e.g. お願いします',
  romanHint: 'Romaji, e.g. onegai shimasu',

  voices: {
    lang: 'ja-JP',
    matches: (v) => /^ja/i.test(v.language) || /japanese|日本語/i.test(v.name),
    preferred: /ja[-_]jp/i,
    // Microsoft Keita (Edge, Windows), Apple Otoya and Hattori, plus any voice whose name says it's male
    male: /keita|otoya|hattori|ichiro|\bmale\b|男/i,
    missingHelp: [
      'Android / Samsung: Settings › General management › Text-to-speech › choose Google’s engine › install voice data for Japanese.',
      'iPhone: Settings › Accessibility › Spoken Content › Voices › Japanese.',
      'Web: Microsoft Edge and Chrome include Japanese voices.',
    ],
  },

  listen: {
    ios: ['ja-JP'],
    other: ['ja-JP'],
    notSupported: 'This phone can’t recognise Japanese yet. On Android, add Japanese in Google’s speech settings.',
  },

  roman: {
    syllable: /^[a-zāīūēō']+$/i,
    toneless: (s) => s,
  },

  script: {
    wordChar: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u,
    oneSyllablePerChar: false,
    furigana: true,
  },

  particleIds: ['wa', 'ka', 'no', 'o', 'ga', 'niAt'],

  speakingOptional: { relaxed: null, normal: null, strict: null },
  matchByReading: true,

  // the same places, on Tokyo streets, with their own names and signs
  world: {
    placeNames: { home: '家', cafe: '喫茶店', office: 'オフィス', market: '八百屋', park: '公園', family: 'おばあちゃんの家', dimsum: '定食屋', mtr: '駅', clothes: '服屋', pharmacy: '薬局' },
    places: {
      home: {
        intro: 'Aoi lives just down the corridor in this little Tokyo apartment block. She’s invited you over for a cup of tea and a chat.',
        welcome: 'Welcome to Aoi’s! いらっしゃい！',
      },
      cafe: {
        name: 'Café',
        intro: 'Sakura runs this old-fashioned kissaten (喫茶店): dark wood, slow jazz and the best coffee on the street. Regulars have their own cups.',
        welcome: 'Welcome to the café! いらっしゃいませ！',
      },
      office: {
        intro: 'It’s your first day at a busy Tokyo office. Takumi sits at the next desk, and he’s the first person to say hello.',
        welcome: 'Welcome to the office! ようこそ！',
      },
      market: {
        name: 'Greengrocer',
        sign: ['Greengrocer', '八百屋'],
        intro: 'Nakamura-san has run this greengrocer’s (八百屋) for twenty years. She knows every regular by name, and she’s always happy to chat about what’s in season.',
        welcome: 'Welcome! いらっしゃいませ！',
      },
      park: {
        intro: 'Yamada-san is retired, and most mornings he’s on the bench under the cherry trees with his shogi (将棋) board, waiting for someone to play. Today the seat across from him is empty.',
        welcome: 'Welcome to the park! ようこそ！',
      },
      family: {
        sign: ['Grandma’s', 'おばあちゃん'],
        intro: 'Grandma lives in an old wooden house just by the station. Every Sunday the whole family comes for dinner: rice, miso soup and grilled fish, and she’ll want to hear all your news.',
        welcome: 'Welcome to Grandma’s! いらっしゃい！',
      },
      dimsum: {
        name: 'Restaurant',
        sign: ['Restaurant', '定食屋'],
        intro: 'A busy little teishokuya (定食屋) by the station: set meals of rice, soup and a main dish, quick and good. Satō-san runs the front and finds everyone a seat.',
        welcome: 'Welcome! いらっしゃいませ！',
      },
      mtr: {
        name: 'Station',
        intro: 'The station is where most journeys start. Suzuki-san sits at the ticket office window, helping people find their train and the right exit.',
        welcome: 'Welcome to the station! ようこそ！',
      },
      clothes: {
        sign: ['Clothes', '服屋'],
        intro: 'A bright little boutique full of shirts, T-shirts and dresses in every colour. Miki works at the till and loves helping people find the right size.',
        welcome: 'Welcome! いらっしゃいませ！',
      },
      pharmacy: {
        intro: 'You woke up feeling unwell, so you’ve come to the pharmacy by the station. Takahashi-san, the pharmacist, is kind and patient, and always knows what to suggest.',
        welcome: 'Welcome to the pharmacy! いらっしゃいませ！',
      },
    },
    // open to look round; their conversations come later
    placesOpen: true,
    comingSoon: 'Conversations here are coming soon. For now, practise in Learn.',
  },

  // the same cast, with Japanese names: given names for the young, family name + さん for the rest (DRAFT)
  characters: {
    ling: { name: 'Sakura', targetName: 'さくら' },
    kit: { name: 'Takumi', targetName: 'たくみ' },
    janje: { name: 'Nakamura-san', targetName: '中村さん', role: 'Greengrocer' },
    chanbaak: { name: 'Yamada-san', targetName: '山田さん', role: 'Shogi player in the park' },
    leungje: { name: 'Satō-san', targetName: '佐藤さん' },
    hosaang: { name: 'Suzuki-san', targetName: '鈴木さん', role: 'Station staff' },
    ahsi: { name: 'Miki', targetName: 'みき' },
    wongsaang: { name: 'Takahashi-san', targetName: '高橋さん' },
    ahyan: { name: 'Aoi', targetName: 'あおい' },
    laisifu: { name: 'Kimura-san', targetName: '木村さん' },
    ahkei: { name: 'Haruka', targetName: 'はるか', role: 'Aoi’s friend' },
    fongje: { name: 'Hayashi-san', targetName: '林さん', role: 'Food stall owner' },
    ahfung: { name: 'Shōta', targetName: 'しょうた' },
    ahman: { name: 'Mai', targetName: 'まい' },
    cheungsaang: { name: 'Kobayashi-san', targetName: '小林さん' },
    ahkeung: { name: 'Daiki', targetName: 'だいき' },
    leibaak: { name: 'Inoue-san', targetName: '井上さん' },
    ahching: { name: 'Hina', targetName: 'ひな' },
    meije: { name: 'Katō-san', targetName: '加藤さん' },
    grandma: { name: 'Grandma', targetName: 'おばあちゃん' },
  },

  content: {
    words: WORDS,
    sentences: SENTENCES,
    glossary: GLOSSARY,
    course: COURSE,
    sections: SECTIONS,
    pictures: PICTURES,
    wordArt: WORD_ART,
    iconArt: ICON_ART,
    about: {
      countries: about.COUNTRIES,
      places: about.PLACES,
      jobs: about.JOBS,
      defaults: about.ABOUT_DEFAULTS,
      introduction: about.introduction,
    },
    missions: MISSIONS,
    evenings: {},
    conversations: CONVERSATIONS,
    previews: PREVIEWS,
    calls: { phrases: CALL_HELP_PHRASES, shown: CALL_HELP_SHOWN, replies: CALLER_REPLIES, answer: CALL_ANSWER },
    clips: CLIPS,
    voices: VOICES,
    mouths: {},
  },
};
