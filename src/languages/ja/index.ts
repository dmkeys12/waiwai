import { CLIPS } from './clips';
import { MOUTHS } from './mouths';
import type { LanguagePack } from '../types';
import * as about from './aboutYou';
import { CALL_ANSWER, CALL_HELP_PHRASES, CALL_HELP_SHOWN, CALLER_REPLIES } from './chats/callPhrases';
import { COURSE, SECTIONS } from './course';
import { GLOSSARY } from './glossary';
import { CONVERSATIONS, PREVIEWS } from './chats';
import { VOICES } from './voices';
import { MISSIONS } from './missions';
import { EVENINGS } from './evenings';
import { ICON_ART, PICTURES, WORD_ART } from './pictures';
import { PATTERNS } from './patterns';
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
  // DRAFT: for Tiffany to check
  cheers: [
    { target: 'すごい！', roman: 'sugoi', english: 'amazing!' },
    { target: 'いいね！', roman: 'ii ne', english: 'nice!' },
    { target: 'よくできました！', roman: 'yoku dekimashita', english: 'well done!' },
  ],
  huh: 'え？',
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

  roles: {
    doing: [
      'kudasai', 'tabemasu', 'ikimasu', 'nomimasu', 'onegaishimasu', 'suki', 'hoshii', 'imasu', 'imasen', 'kaerimasu', 'kimasu',
      'hanashimasu', 'tabemashita', 'kaimasu', 'arimasu', 'haraimasu', 'magatte', 'arukimasu', 'tsukaremashita', 'sukimashita',
      'kawakimashita', 'furimasu', 'motteikimasu', 'hikimashita', 'demasu', 'yasumimasu', 'mimasu', 'kikimasu', 'shimasu',
      'ikimasen', 'ikimashou', 'aimashou', 'okuremasu', 'tsukimasu', 'shimashita', 'mimashita', 'ikimashita', 'itta', 'arimasen',
      'shimasendeshita', 'imashita', 'okimasu', 'nemasu', 'hajimarimasu', 'abite', 'tabete', 'shimasen', 'sundeimasu', 'ikitai',
      'tabetai', 'kangaemasu', 'nishimasu', 'wakarimasu', 'wakarimasen', 'wakarimashita', 'itte', 'hanashite', 'kikoemasu',
      'kikoemasen', 'mitsukarimasen', 'arimashita', 'shiteimasu', 'tabeteimasu', 'mukatteimasu', 'tsukimashita', 'demashita',
      'matteimasu', 'kaketeimasu', 'kiteimasu', 'tsukete', 'shitai', 'okuritai', 'dekimasu', 'dekimasen', 'tetsudaimashou',
      'shitaDid', 'demasen', 'tsukimasen', 'naoshimasu', 'machimasu', 'watatte', 'agatte', 'haitte', 'dekakemasu', 'kakarimasu',
      'mayoimashita', 'misete', 'tomarimashita', 'okuremashita', 'katta', 'tsukutta', 'kiteiru', 'kekkonshimasu', 'moraimashita',
      'shimashouka', 'tabeteimasen', 'toomoimasu',
    ],
    thing: [
      'ocha', 'mizu', 'gohan', 'koohii', 'pan', 'raamen', 'onigiri', 'keeki', 'haha', 'chichi', 'kazoku', 'okaasan',
      'ani', 'ane', 'otouto', 'imouto', 'kodomo', 'kyoudai', 'ie', 'ringo', 'toire', 'nihongo', 'asagohan',
      'hirugohan', 'fuku', 'shatsu', 'kutsu', 'kaado', 'genkin', 'densha', 'chikatetsu', 'basu', 'takushii', 'eki',
      'kuukou', 'tenki', 'kasa', 'nihon', 'me', 'mimi', 'te', 'ashi', 'kusuri', 'yakkyoku', 'eiga', 'ongaku',
      'supootsu', 'ryouri', 'tomodachi', 'karaoke', 'shigoto', 'apaato', 'heya', 'daidokoro', 'ofuro', 'sumaho',
      'tokei', 'kami', 'eigo', 'deguchi', 'iriguchi', 'denwa', 'michi', 'megane', 'eakon', 'nedan', 'shashin',
      'reshiito', 'yuubinkyoku', 'nimotsu', 'hoteru', 'chiketto', 'pasupooto', 'washitsu', 'waifai', 'oyu', 'onsen',
      'denki', 'kagi', 'shingou', 'kado', 'kousaten', 'konbini', 'chizu', 'obentou', 'purezento', 'otoshidama',
      'sakura', 'shiken', 'shawaa', 'hito', 'mono', 'onamae', 'kyouto', 'okinawa', 'shumi', 'tanjoubi', 'otanjoubi',
      'koori',
    ],
    who: ['watashi'],
    time: [
      'ima', 'kyou', 'ashita', 'kinou', 'mainichi', 'shuumatsu', 'kondo', 'yoru', 'asa', 'gozen', 'gogo', 'itsumo', 'yoku',
      'tokidoki', 'amari', 'mou', 'mousugu', 'zutto', 'raigetsu', 'raishuu', 'kotoshi', 'nanyoubi', 'nanji', 'mada',
    ],
    // Japanese says “not” with an ending (行きません): see notEnding
    not: [],
    notEnding: { target: /(ません(でした)?|なかった|ない)$/, roman: /(masen( deshita)?|nakatta|nai)$/ },
    english: {
      ikimasen: ['not going', 'not coming', 'going', 'coming', 'go'],
      imasu: ['’m at', '’s at', 'is at', 'are at', 'have', 'at'],
      shimasu: ['top up', 'cook', 'play', 'study', 'do'],
      arimasu: ['have', 'got', 'do'],
      tabemashita: ['eaten', 'had', 'have', 'eat'],
      shiteimasu: ['on the phone', 'doing', 'cooking', 'studying'],
      shimashita: ['booked', 'cooked', 'did', 'done'],
      matteimasu: ['waiting', 'wait'],
      tabemasu: ['having', 'have'],
      sukimashita: ['hungry'],
      furimasu: ['raining', 'rain', 'snow'],
      nomimasu: ['take'],
      tsukimasu: ['there', 'arrive'],
      kaketeimasu: ['wearing', 'wears', 'wear'],
      kiteimasu: ['wearing', 'wears'],
      shitai: ['’d like to', 'want to'],
      kaerimasu: ['back', 'home'],
      kudasai: ['please', 'don’t forget'],
      mayoimashita: ['lost'],
      kawakimashita: ['thirsty'],
      demasu: ['have'],
      aimashou: ['meet'],
      hoshii: ['like', 'want'],
      kikoemasu: ['hear'],
      tabeteimasu: ['eating'],
      mukatteimasu: ['on my way'],
      tsukimashita: ['arrived'],
      okuritai: ['’d like to send', 'send'],
      tetsudaimashou: ['help'],
      dekakemasu: ['popping out', 'going out', 'go out'],
      kakarimasu: ['takes', 'take'],
      ikitai: ['’d like to go', 'want to go'],
      tsukutta: ['makes', 'made'],
      motteikimasu: ['bring', 'take'],
    },
    count: [
      'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyuu', 'juu', 'hyaku', 'sen', 'man', 'hitori', 'futari', 'sannin',
      'nanmeisama', 'oikutsu', 'sai', 'hitotsu', 'futatsu', 'mittsu', 'en', 'kai', 'mai', 'meOrdinal', 'haku', 'nanpaku', 'ichido',
      'ikura',
    ],
  },

  speakingOptional: { relaxed: null, normal: null, strict: null },
  matchByReading: true,

  // the same places, on Tokyo streets, with their own names and signs
  world: {
    placeNames: { home: '家', cafe: '喫茶店', office: 'オフィス', market: '八百屋', park: '公園', family: 'おばあちゃんの家', dimsum: '定食屋', mtr: '駅', clothes: '服屋', pharmacy: '薬局', taxi: 'タクシー乗り場', snacks: '屋台', cinema: '映画館', electronics: '電気屋', salon: '美容院', pier: '遊覧船乗り場', seafood: '海鮮料理', bikes: 'レンタサイクル', beach: '海の家', hiking: 'ハイキングコース' },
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
      // downtown
      taxi: {
        sign: ['Taxi', 'タクシー'],
        intro: 'Kimura-san has driven a Tokyo taxi for thirty years: white lace seat covers, a door that opens by itself, and a story for every street. He loves a chat on the way.',
        welcome: 'Hop in! どうぞ！',
      },
      snacks: {
        name: 'Food Stall',
        sign: ['Food stall', '屋台'],
        intro: 'Takoyaki and yakitori: Hayashi-san’s little yatai (屋台) is the best-smelling corner of the street, and there’s always room for one more on the bench.',
        welcome: 'Welcome! いらっしゃい！',
      },
      cinema: {
        sign: ['Cinema', '映画館'],
        intro: 'An old cinema with a glowing marquee. Haruka works at the ticket desk at weekends and always knows which film is worth seeing.',
        welcome: 'Welcome to the cinema! いらっしゃいませ！',
      },
      electronics: {
        sign: ['Electronics', '電気屋'],
        intro: 'A narrow shop packed floor to ceiling with phones, watches and gadgets. Shōta knows every one of them, and he’s happy to help you choose.',
        welcome: 'Welcome! いらっしゃいませ！',
      },
      salon: {
        sign: ['Hair salon', '美容院'],
        intro: 'A bright little salon (美容院) above the busy street. Mai has cut hair here for ten years and loves trying new styles.',
        welcome: 'Welcome to the salon! いらっしゃいませ！',
      },
      // Enoshima
      pier: {
        name: 'Boat Pier',
        sign: ['Boats', '遊覧船'],
        intro: 'Sightseeing boats (遊覧船) leave this little pier for trips round Enoshima. Kobayashi-san sells the tickets and knows every timetable by heart.',
        welcome: 'Welcome to the pier! いらっしゃいませ！',
      },
      seafood: {
        sign: ['Seafood', '海鮮'],
        intro: 'Fish tanks bubble by the door and the windows look out over the sea. Daiki will help you choose: Enoshima is famous for shirasu (tiny whitebait).',
        welcome: 'Welcome! いらっしゃいませ！',
      },
      bikes: {
        sign: ['Bike rental', '自転車'],
        intro: 'Inoue-san has rented bikes to visitors since he retired from fishing. Rows of bikes wait outside, ready for a ride along the coast.',
        welcome: 'Welcome! いらっしゃい！',
      },
      beach: {
        name: 'Beach Hut',
        sign: ['Beach hut', '海の家'],
        intro: 'In summer, umi no ie (海の家, beach huts) open all along the sand, with cold drinks, shaved ice and somewhere to sit in the shade. Hina works here every weekend.',
        welcome: 'Welcome to the beach! いらっしゃいませ！',
      },
      hiking: {
        sign: ['Trail', '山道'],
        intro: 'The path climbs through the trees past little shrines to a lookout over the sea. On a clear day you can see Mount Fuji. Katō-san is resting at the shelter and loves to help other walkers.',
        welcome: 'Welcome to the trail! こんにちは！',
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
    ahkei: { name: 'Haruka', targetName: 'はるか', role: 'Cinema ticket desk' },
    fongje: { name: 'Hayashi-san', targetName: '林さん', role: 'Food stall owner' },
    ahfung: { name: 'Shōta', targetName: 'しょうた' },
    ahman: { name: 'Mai', targetName: 'まい' },
    cheungsaang: { name: 'Kobayashi-san', targetName: '小林さん', role: 'Boat pier ticket office' },
    ahkeung: { name: 'Daiki', targetName: 'だいき', role: 'Seafood restaurant' },
    leibaak: { name: 'Inoue-san', targetName: '井上さん' },
    ahching: { name: 'Hina', targetName: 'ひな', role: 'Beach hut' },
    meije: { name: 'Katō-san', targetName: '加藤さん' },
    grandma: { name: 'Grandma', targetName: 'おばあちゃん' },
  },

  content: {
    words: WORDS,
    sentences: SENTENCES,
    patterns: PATTERNS,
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
    evenings: EVENINGS,
    conversations: CONVERSATIONS,
    previews: PREVIEWS,
    calls: { phrases: CALL_HELP_PHRASES, shown: CALL_HELP_SHOWN, replies: CALLER_REPLIES, answer: CALL_ANSWER },
    clips: CLIPS,
    voices: VOICES,
    mouths: MOUTHS,
  },
};
