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

/** The cast's family names (and さん), so their kanji get furigana */
const NAMES: GlossaryEntry[] = [
  ['さん', 'san', 'Mr / Ms (after a name)', 'Mr/Ms'],
  ['中村', 'nakamura', 'Nakamura (a family name)', 'Nakamura', false, 'なかむら'],
  ['山田', 'yamada', 'Yamada (a family name)', 'Yamada', false, 'やまだ'],
  ['佐藤', 'satō', 'Satō (a family name)', 'Satō', false, 'さとう'],
  ['鈴木', 'suzuki', 'Suzuki (a family name)', 'Suzuki', false, 'すずき'],
  ['高橋', 'takahashi', 'Takahashi (a family name)', 'Takahashi', false, 'たかはし'],
  ['木村', 'kimura', 'Kimura (a family name)', 'Kimura', false, 'きむら'],
  ['林', 'hayashi', 'Hayashi (a family name)', 'Hayashi', false, 'はやし'],
  ['小林', 'kobayashi', 'Kobayashi (a family name)', 'Kobayashi', false, 'こばやし'],
  ['井上', 'inoue', 'Inoue (a family name)', 'Inoue', false, 'いのうえ'],
  ['加藤', 'katō', 'Katō (a family name)', 'Katō', false, 'かとう'],
];

export const GLOSSARY: GlossaryEntry[] = [
  ...NAMES,
  ['です', 'desu', 'am / is / are (polite)', 'is'],
  ['から', 'kara', 'from', 'from', true],
  ['来ました', 'kimashita', 'came', 'came', false, 'きました'],
  ['に', 'ni', 'in / at / to', 'in', true],
  ['住んでいます', 'sunde imasu', 'live (am living)', 'live', false, 'すんでいます'],
  ['私', 'watashi', 'I / me', 'I', false, 'わたし'],
  ['もう一度', 'mō ichido', 'once more', 'once more', false, 'もういちど'],
  ['言います', 'iimasu', 'say', 'say', false, 'いいます'],
  // shop and everyday phrases from the World
  ['いらっしゃいませ', 'irasshaimase', 'welcome (to the shop)!', 'welcome!'],
  ['ありがとうございました', 'arigatō gozaimashita', 'thank you (for coming / for what you did)', 'thank you'],
  ['袋', 'fukuro', 'bag', 'bag', false, 'ふくろ'],
  ['おばあちゃん', 'obāchan', 'grandma', 'grandma'],
  ['たくみ', 'takumi', 'Takumi (a name)', 'Takumi'],
  ['だいき', 'daiki', 'Daiki (a name)', 'Daiki'],
  ['さくら', 'sakura', 'Sakura (a name)', 'Sakura'],
  ['あおい', 'aoi', 'Aoi (a name)', 'Aoi'],
  ['もしもし', 'moshi moshi', 'hello? (on the phone)', 'hello?'],
  ['はじめまして', 'hajimemashite', 'nice to meet you', 'nice to meet you'],
  ['またね', 'mata ne', 'see you!', 'see you!'],
  ['また', 'mata', 'again / see you', 'again'],
  ['で', 'de', 'at (a place)', 'at', true],
  ['いい', 'ii', 'good', 'good'],
  ['ね', 'ne', 'isn’t it? (friendly)', 'isn’t it', true],
  ['今日', 'kyō', 'today', 'today', false, 'きょう'],
  ['払います', 'haraimasu', 'pay', 'pay', false, 'はらいます'],
  ['お待ちしています', 'omachi shite imasu', 'we look forward to seeing you', 'see you soon', false, 'おまちしています'],
  ['はるか', 'haruka', 'Haruka (a name)', 'Haruka'],
  // shops, the station, the pharmacy and Grandma's
  ['ありがとう', 'arigatō', 'thanks (to family and friends)', 'thanks'],
  ['こちらへどうぞ', 'kochira e dōzo', 'this way, please', 'this way'],
  ['お飲み物', 'o-nomimono', 'something to drink', 'drink', false, 'おのみもの'],
  ['お気をつけて', 'o-ki o tsukete', 'take care / have a good trip', 'take care', false, 'おきをつけて'],
  ['ちょっと', 'chotto', 'a little / a bit', 'a bit'],
  ['じゃあ', 'jā', 'well then', 'well then'],
  ['お会計', 'okaikei', 'the bill', 'bill', false, 'おかいけい'],
  ['どう', 'dō', 'how', 'how'],
  ['お支払い', 'o-shiharai', 'payment', 'payment', false, 'おしはらい'],
  ['どうしましたか', 'dō shimashita ka', 'what’s the matter?', 'what’s wrong?'],
  ['飲んでください', 'nonde kudasai', 'please take (medicine) / please drink', 'please take', false, 'のんでください'],
  ['休んでください', 'yasunde kudasai', 'please rest', 'please rest', false, 'やすんでください'],
  ['わかりました', 'wakarimashita', 'I see / understood', 'I see'],
  ['いらっしゃい', 'irasshai', 'come in! / welcome!', 'welcome!'],
  ['よ', 'yo', 'you know (telling someone something)', 'you know', true],
  ['一回', 'ikkai', 'once', 'once', false, 'いっかい'],
  ['三回', 'sankai', 'three times', '3 times', false, 'さんかい'],
  // place names, and numbers that change sound together
  ['八百屋', 'yaoya', 'greengrocer', 'greengrocer', false, 'やおや'],
  ['喫茶店', 'kissaten', 'café', 'café', false, 'きっさてん'],
  ['公園', 'kōen', 'park', 'park', false, 'こうえん'],
  ['家', 'ie', 'home', 'home', false, 'いえ'],
  ['三百', 'sanbyaku', 'three hundred', '300', false, 'さんびゃく'],
  ['六百', 'roppyaku', 'six hundred', '600', false, 'ろっぴゃく'],
  ['八百', 'happyaku', 'eight hundred', '800', false, 'はっぴゃく'],
  ['三千', 'sanzen', 'three thousand', '3000', false, 'さんぜん'],
  ...aboutWords,
];
