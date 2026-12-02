import { lang } from '@/languages';
/**
 * "About you": the choices a learner can pick in Settings so they practise introducing themselves.
 * Picked from lists (not typed) so every option has checked characters, Jyutping and audio.
 * Only the name is typed, and it's used as written (English names are normal in Hong Kong: 我叫Dale).
 *
 * DRAFT: every list here needs checking by a native speaker (Tiffany).
 */

export interface AboutOption {
  id: string;
  english: string;
  target: string;
  roman: string;
}

export interface AboutYou {
  /** As typed; empty = the default name */
  name: string;
  countryId: string | null;
  placeId: string | null;
  jobId: string | null;
}

export const EMPTY_ABOUT_YOU: AboutYou = { name: '', countryId: null, placeId: null, jobId: null };

/** Where you're from: said as 我係___人 */
export const COUNTRIES: AboutOption[] = [
  { id: 'uk', english: 'the UK', target: '英國', roman: 'jing1 gwok3' },
  { id: 'scotland', english: 'Scotland', target: '蘇格蘭', roman: 'sou1 gaak3 laan4' },
  { id: 'ireland', english: 'Ireland', target: '愛爾蘭', roman: 'oi3 ji5 laan4' },
  { id: 'usa', english: 'the US', target: '美國', roman: 'mei5 gwok3' },
  { id: 'canada', english: 'Canada', target: '加拿大', roman: 'gaa1 naa4 daai6' },
  { id: 'australia', english: 'Australia', target: '澳洲', roman: 'ou3 zau1' },
  { id: 'nz', english: 'New Zealand', target: '紐西蘭', roman: 'nau2 sai1 laan4' },
  { id: 'southafrica', english: 'South Africa', target: '南非', roman: 'naam4 fei1' },
  { id: 'france', english: 'France', target: '法國', roman: 'faat3 gwok3' },
  { id: 'germany', english: 'Germany', target: '德國', roman: 'dak1 gwok3' },
  { id: 'italy', english: 'Italy', target: '意大利', roman: 'ji3 daai6 lei6' },
  { id: 'spain', english: 'Spain', target: '西班牙', roman: 'sai1 baan1 ngaa4' },
  { id: 'netherlands', english: 'the Netherlands', target: '荷蘭', roman: 'ho4 laan1' },
  { id: 'sweden', english: 'Sweden', target: '瑞典', roman: 'seoi6 din2' },
  { id: 'brazil', english: 'Brazil', target: '巴西', roman: 'baa1 sai1' },
  { id: 'mexico', english: 'Mexico', target: '墨西哥', roman: 'mak6 sai1 go1' },
  { id: 'japan', english: 'Japan', target: '日本', roman: 'jat6 bun2' },
  { id: 'korea', english: 'Korea', target: '韓國', roman: 'hon4 gwok3' },
  { id: 'china', english: 'China', target: '中國', roman: 'zung1 gwok3' },
  { id: 'taiwan', english: 'Taiwan', target: '台灣', roman: 'toi4 waan1' },
  { id: 'hongkong', english: 'Hong Kong', target: '香港', roman: 'hoeng1 gong2' },
  { id: 'singapore', english: 'Singapore', target: '新加坡', roman: 'san1 gaa3 bo1' },
  { id: 'malaysia', english: 'Malaysia', target: '馬來西亞', roman: 'maa5 loi4 sai1 aa3' },
  { id: 'philippines', english: 'the Philippines', target: '菲律賓', roman: 'fei1 leot6 ban1' },
  { id: 'thailand', english: 'Thailand', target: '泰國', roman: 'taai3 gwok3' },
  { id: 'vietnam', english: 'Vietnam', target: '越南', roman: 'jyut6 naam4' },
  { id: 'indonesia', english: 'Indonesia', target: '印尼', roman: 'jan3 nei4' },
  { id: 'india', english: 'India', target: '印度', roman: 'jan3 dou6' },
];

/** Where you live now: said as 我住喺___ */
export const PLACES: AboutOption[] = [
  { id: 'hk', english: 'Hong Kong', target: '香港', roman: 'hoeng1 gong2' },
  { id: 'hkisland', english: 'Hong Kong Island', target: '港島', roman: 'gong2 dou2' },
  { id: 'kowloon', english: 'Kowloon', target: '九龍', roman: 'gau2 lung4' },
  { id: 'nt', english: 'the New Territories', target: '新界', roman: 'san1 gaai3' },
  { id: 'central', english: 'Central', target: '中環', roman: 'zung1 waan4' },
  { id: 'cwb', english: 'Causeway Bay', target: '銅鑼灣', roman: 'tung4 lo4 waan1' },
  { id: 'mongkok', english: 'Mong Kok', target: '旺角', roman: 'wong6 gok3' },
  { id: 'tst', english: 'Tsim Sha Tsui', target: '尖沙咀', roman: 'zim1 saa1 zeoi2' },
  { id: 'shatin', english: 'Sha Tin', target: '沙田', roman: 'saa1 tin4' },
  { id: 'saikung', english: 'Sai Kung', target: '西貢', roman: 'sai1 gung3' },
  { id: 'london', english: 'London', target: '倫敦', roman: 'leon4 deon1' },
  { id: 'manchester', english: 'Manchester', target: '曼徹斯特', roman: 'maan6 cit3 si1 dak6' },
  { id: 'sydney', english: 'Sydney', target: '悉尼', roman: 'sik1 nei4' },
  { id: 'melbourne', english: 'Melbourne', target: '墨爾本', roman: 'mak6 ji5 bun2' },
  { id: 'newyork', english: 'New York', target: '紐約', roman: 'nau2 joek3' },
  { id: 'toronto', english: 'Toronto', target: '多倫多', roman: 'do1 leon4 do1' },
  { id: 'vancouver', english: 'Vancouver', target: '溫哥華', roman: 'wan1 go1 waa4' },
  { id: 'singaporecity', english: 'Singapore', target: '新加坡', roman: 'san1 gaa3 bo1' },
];

/** What you do: every job fits 我係___ */
export const JOBS: AboutOption[] = [
  { id: 'teacher', english: 'a teacher', target: '老師', roman: 'lou5 si1' },
  { id: 'student', english: 'a student', target: '學生', roman: 'hok6 saang1' },
  { id: 'doctor', english: 'a doctor', target: '醫生', roman: 'ji1 sang1' },
  { id: 'dentist', english: 'a dentist', target: '牙醫', roman: 'ngaa4 ji1' },
  { id: 'nurse', english: 'a nurse', target: '護士', roman: 'wu6 si6' },
  { id: 'engineer', english: 'an engineer', target: '工程師', roman: 'gung1 cing4 si1' },
  { id: 'programmer', english: 'a programmer', target: '程式員', roman: 'cing4 sik1 jyun4' },
  { id: 'accountant', english: 'an accountant', target: '會計師', roman: 'wui6 gai3 si1' },
  { id: 'lawyer', english: 'a lawyer', target: '律師', roman: 'leot6 si1' },
  { id: 'designer', english: 'a designer', target: '設計師', roman: 'cit3 gai3 si1' },
  { id: 'architect', english: 'an architect', target: '建築師', roman: 'gin3 zuk1 si1' },
  { id: 'manager', english: 'a manager', target: '經理', roman: 'ging1 lei5' },
  { id: 'secretary', english: 'a secretary', target: '秘書', roman: 'bei3 syu1' },
  { id: 'chef', english: 'a chef', target: '廚師', roman: 'cyu4 si1' },
  { id: 'driver', english: 'a driver', target: '司機', roman: 'si1 gei1' },
  { id: 'police', english: 'a police officer', target: '警察', roman: 'ging2 caat3' },
  { id: 'journalist', english: 'a journalist', target: '記者', roman: 'gei3 ze2' },
  { id: 'socialworker', english: 'a social worker', target: '社工', roman: 'se5 gung1' },
  { id: 'scientist', english: 'a scientist', target: '科學家', roman: 'fo1 hok6 gaa1' },
  { id: 'artist', english: 'an artist', target: '藝術家', roman: 'ngai6 seot6 gaa1' },
  { id: 'translator', english: 'a translator', target: '翻譯', roman: 'faan1 jik6' },
];

/** Used for anything left blank, so everyone gets a full introduction */
export const ABOUT_DEFAULTS = {
  name: { target: '阿明', roman: 'aa3 ming4' },
  countryId: 'uk',
  placeId: 'hk',
  jobId: 'teacher',
};

const find = (list: AboutOption[], id: string | null, fallback: string) =>
  list.find((o) => o.id === id) ?? list.find((o) => o.id === fallback)!;

export type AboutTopic = 'name' | 'country' | 'place' | 'job';

/** One filled-in detail, ready to drop into a sentence */
export interface AboutSlot {
  target: string;
  /** A typed name is used as written (we don't know its Jyutping) */
  roman: string;
  /** For English sentences, e.g. "Ah Ming", "the UK", "an engineer" */
  english: string;
  isDefault: boolean;
}

/** The learner's details, with the defaults filling any gaps */
export function aboutSlots(about: AboutYou): Record<AboutTopic, AboutSlot> {
  const name = about.name.trim();
  const country = find(COUNTRIES, about.countryId, ABOUT_DEFAULTS.countryId);
  const place = find(PLACES, about.placeId, ABOUT_DEFAULTS.placeId);
  const job = find(JOBS, about.jobId, ABOUT_DEFAULTS.jobId);
  const slot = (o: AboutOption, chosen: string | null): AboutSlot => ({ target: o.target, roman: o.roman, english: o.english, isDefault: !chosen });
  return {
    name: name
      ? { target: name, roman: name, english: name, isDefault: false }
      : { ...ABOUT_DEFAULTS.name, english: 'Ah Ming', isDefault: true },
    country: slot(country, about.countryId),
    place: slot(place, about.placeId),
    job: slot(job, about.jobId),
  };
}

export interface IntroLine {
  topic: AboutTopic;
  target: string;
  roman: string;
  english: string;
  /** true when it uses the default because nothing was chosen */
  isDefault: boolean;
}

/** The learner's self-introduction, one line per topic */
export function introduction(about: AboutYou): IntroLine[] {
  const s = aboutSlots(about);
  return [
    { topic: 'name', target: `我叫${s.name.target}。`, roman: `ngo5 giu3 ${s.name.roman}.`, english: `My name is ${s.name.english}.`, isDefault: s.name.isDefault },
    {
      topic: 'country',
      target: `我係${s.country.target}人。`,
      roman: `ngo5 hai6 ${s.country.roman} jan4.`,
      english: `I’m from ${s.country.english}.`,
      isDefault: s.country.isDefault,
    },
    {
      topic: 'place',
      target: `我住喺${s.place.target}。`,
      roman: `ngo5 zyu6 hai2 ${s.place.roman}.`,
      english: `I live in ${s.place.english}.`,
      isDefault: s.place.isDefault,
    },
    { topic: 'job', target: `我係${s.job.target}。`, roman: `ngo5 hai6 ${s.job.roman}.`, english: `I’m ${s.job.english}.`, isDefault: s.job.isDefault },
  ];
}

/** Problems with the lists (checked with the rest of the content) */
export function validateAboutYou(): string[] {
  const problems: string[] = [];
  for (const [name, list] of [
    ['country', COUNTRIES],
    ['place', PLACES],
    ['job', JOBS],
  ] as const) {
    const ids = new Set<string>();
    for (const o of list) {
      if (ids.has(o.id)) problems.push(`about you: two ${name} options share the id "${o.id}"`);
      ids.add(o.id);
      const syllables = o.roman.trim().split(/\s+/);
      if (syllables.some((s) => !lang().roman.syllable.test(s))) problems.push(`about you ${name} "${o.id}": badly formed ${lang().romanName}`);
      if (lang().script.oneSyllablePerChar && [...o.target].length !== syllables.length)
        problems.push(`about you ${name} "${o.id}": characters and ${lang().romanName} don't line up`);
    }
  }
  for (const [list, id] of [
    [COUNTRIES, ABOUT_DEFAULTS.countryId],
    [PLACES, ABOUT_DEFAULTS.placeId],
    [JOBS, ABOUT_DEFAULTS.jobId],
  ] as const) {
    if (!list.some((o) => o.id === id)) problems.push(`about you: default "${id}" isn't in its list`);
  }
  return problems;
}
