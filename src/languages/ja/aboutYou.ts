import type { AboutDefaults, AboutOption, AboutSlot, AboutTopic, IntroLine } from '@/content/aboutYou';

/**
 * "About you" in Japanese: the options a learner can pick, and how they introduce themselves (polite form).
 * Anything written with kanji is in the glossary too, so it gets its furigana.
 * DRAFT: every list here needs checking (Tiffany, then a native speaker).
 */

/** Where you're from: said as ___から来ました */
export const COUNTRIES: AboutOption[] = [
  { id: 'uk', english: 'the UK', target: 'イギリス', roman: 'igirisu' },
  { id: 'scotland', english: 'Scotland', target: 'スコットランド', roman: 'sukottorando' },
  { id: 'ireland', english: 'Ireland', target: 'アイルランド', roman: 'airurando' },
  { id: 'usa', english: 'the US', target: 'アメリカ', roman: 'amerika' },
  { id: 'canada', english: 'Canada', target: 'カナダ', roman: 'kanada' },
  { id: 'australia', english: 'Australia', target: 'オーストラリア', roman: 'ōsutoraria' },
  { id: 'nz', english: 'New Zealand', target: 'ニュージーランド', roman: 'nyūjīrando' },
  { id: 'france', english: 'France', target: 'フランス', roman: 'furansu' },
  { id: 'germany', english: 'Germany', target: 'ドイツ', roman: 'doitsu' },
  { id: 'italy', english: 'Italy', target: 'イタリア', roman: 'itaria' },
  { id: 'spain', english: 'Spain', target: 'スペイン', roman: 'supein' },
  { id: 'brazil', english: 'Brazil', target: 'ブラジル', roman: 'burajiru' },
  { id: 'korea', english: 'Korea', target: '韓国', roman: 'kankoku' },
  { id: 'china', english: 'China', target: '中国', roman: 'chūgoku' },
  { id: 'taiwan', english: 'Taiwan', target: '台湾', roman: 'taiwan' },
  { id: 'hongkong', english: 'Hong Kong', target: '香港', roman: 'honkon' },
  { id: 'singapore', english: 'Singapore', target: 'シンガポール', roman: 'shingapōru' },
  { id: 'philippines', english: 'the Philippines', target: 'フィリピン', roman: 'firipin' },
  { id: 'thailand', english: 'Thailand', target: 'タイ', roman: 'tai' },
  { id: 'vietnam', english: 'Vietnam', target: 'ベトナム', roman: 'betonamu' },
  { id: 'india', english: 'India', target: 'インド', roman: 'indo' },
];

/** Where you live now: said as ___に住んでいます */
export const PLACES: AboutOption[] = [
  { id: 'tokyo', english: 'Tokyo', target: '東京', roman: 'tōkyō' },
  { id: 'osaka', english: 'Osaka', target: '大阪', roman: 'ōsaka' },
  { id: 'kyoto', english: 'Kyoto', target: '京都', roman: 'kyōto' },
  { id: 'yokohama', english: 'Yokohama', target: '横浜', roman: 'yokohama' },
  { id: 'japan', english: 'Japan', target: '日本', roman: 'nihon' },
  { id: 'london', english: 'London', target: 'ロンドン', roman: 'rondon' },
  { id: 'sydney', english: 'Sydney', target: 'シドニー', roman: 'shidonī' },
  { id: 'newyork', english: 'New York', target: 'ニューヨーク', roman: 'nyūyōku' },
  { id: 'toronto', english: 'Toronto', target: 'トロント', roman: 'toronto' },
  { id: 'hk', english: 'Hong Kong', target: '香港', roman: 'honkon' },
  { id: 'singaporecity', english: 'Singapore', target: 'シンガポール', roman: 'shingapōru' },
];

/** What you do: every job fits ___です */
export const JOBS: AboutOption[] = [
  { id: 'teacher', english: 'a teacher', target: '教師', roman: 'kyōshi' },
  { id: 'student', english: 'a student', target: '学生', roman: 'gakusei' },
  { id: 'doctor', english: 'a doctor', target: '医者', roman: 'isha' },
  { id: 'nurse', english: 'a nurse', target: '看護師', roman: 'kangoshi' },
  { id: 'engineer', english: 'an engineer', target: 'エンジニア', roman: 'enjinia' },
  { id: 'programmer', english: 'a programmer', target: 'プログラマー', roman: 'puroguramā' },
  { id: 'accountant', english: 'an accountant', target: '会計士', roman: 'kaikeishi' },
  { id: 'lawyer', english: 'a lawyer', target: '弁護士', roman: 'bengoshi' },
  { id: 'designer', english: 'a designer', target: 'デザイナー', roman: 'dezainā' },
  { id: 'officeworker', english: 'an office worker', target: '会社員', roman: 'kaishain' },
  { id: 'chef', english: 'a chef', target: 'シェフ', roman: 'shefu' },
  { id: 'scientist', english: 'a scientist', target: '科学者', roman: 'kagakusha' },
  { id: 'artist', english: 'an artist', target: 'アーティスト', roman: 'ātisuto' },
  { id: 'translator', english: 'a translator', target: '翻訳者', roman: "hon'yakusha" },
];

/** Used for anything left blank, so everyone gets a full introduction */
export const ABOUT_DEFAULTS: AboutDefaults = {
  name: { target: 'ケン', roman: 'ken', english: 'Ken' },
  countryId: 'uk',
  placeId: 'tokyo',
  jobId: 'teacher',
};

/** The learner's self-introduction, one line per topic (polite form) */
export function introduction(s: Record<AboutTopic, AboutSlot>): IntroLine[] {
  return [
    { topic: 'name', target: `${s.name.target}です。`, roman: `${s.name.roman} desu.`, english: `I’m ${s.name.english}.`, isDefault: s.name.isDefault },
    {
      topic: 'country',
      target: `${s.country.target}から来ました。`,
      roman: `${s.country.roman} kara kimashita.`,
      english: `I’m from ${s.country.english}.`,
      isDefault: s.country.isDefault,
    },
    {
      topic: 'place',
      target: `${s.place.target}に住んでいます。`,
      roman: `${s.place.roman} ni sunde imasu.`,
      english: `I live in ${s.place.english}.`,
      isDefault: s.place.isDefault,
    },
    { topic: 'job', target: `${s.job.target}です。`, roman: `${s.job.roman} desu.`, english: `I’m ${s.job.english}.`, isDefault: s.job.isDefault },
  ];
}
