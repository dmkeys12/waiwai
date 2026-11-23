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
  hanzi: string;
  jyutping: string;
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
  { id: 'uk', english: 'the UK', hanzi: '英國', jyutping: 'jing1 gwok3' },
  { id: 'scotland', english: 'Scotland', hanzi: '蘇格蘭', jyutping: 'sou1 gaak3 laan4' },
  { id: 'ireland', english: 'Ireland', hanzi: '愛爾蘭', jyutping: 'oi3 ji5 laan4' },
  { id: 'usa', english: 'the US', hanzi: '美國', jyutping: 'mei5 gwok3' },
  { id: 'canada', english: 'Canada', hanzi: '加拿大', jyutping: 'gaa1 naa4 daai6' },
  { id: 'australia', english: 'Australia', hanzi: '澳洲', jyutping: 'ou3 zau1' },
  { id: 'nz', english: 'New Zealand', hanzi: '紐西蘭', jyutping: 'nau2 sai1 laan4' },
  { id: 'southafrica', english: 'South Africa', hanzi: '南非', jyutping: 'naam4 fei1' },
  { id: 'france', english: 'France', hanzi: '法國', jyutping: 'faat3 gwok3' },
  { id: 'germany', english: 'Germany', hanzi: '德國', jyutping: 'dak1 gwok3' },
  { id: 'italy', english: 'Italy', hanzi: '意大利', jyutping: 'ji3 daai6 lei6' },
  { id: 'spain', english: 'Spain', hanzi: '西班牙', jyutping: 'sai1 baan1 ngaa4' },
  { id: 'netherlands', english: 'the Netherlands', hanzi: '荷蘭', jyutping: 'ho4 laan1' },
  { id: 'sweden', english: 'Sweden', hanzi: '瑞典', jyutping: 'seoi6 din2' },
  { id: 'brazil', english: 'Brazil', hanzi: '巴西', jyutping: 'baa1 sai1' },
  { id: 'mexico', english: 'Mexico', hanzi: '墨西哥', jyutping: 'mak6 sai1 go1' },
  { id: 'japan', english: 'Japan', hanzi: '日本', jyutping: 'jat6 bun2' },
  { id: 'korea', english: 'Korea', hanzi: '韓國', jyutping: 'hon4 gwok3' },
  { id: 'china', english: 'China', hanzi: '中國', jyutping: 'zung1 gwok3' },
  { id: 'taiwan', english: 'Taiwan', hanzi: '台灣', jyutping: 'toi4 waan1' },
  { id: 'hongkong', english: 'Hong Kong', hanzi: '香港', jyutping: 'hoeng1 gong2' },
  { id: 'singapore', english: 'Singapore', hanzi: '新加坡', jyutping: 'san1 gaa3 bo1' },
  { id: 'malaysia', english: 'Malaysia', hanzi: '馬來西亞', jyutping: 'maa5 loi4 sai1 aa3' },
  { id: 'philippines', english: 'the Philippines', hanzi: '菲律賓', jyutping: 'fei1 leot6 ban1' },
  { id: 'thailand', english: 'Thailand', hanzi: '泰國', jyutping: 'taai3 gwok3' },
  { id: 'vietnam', english: 'Vietnam', hanzi: '越南', jyutping: 'jyut6 naam4' },
  { id: 'indonesia', english: 'Indonesia', hanzi: '印尼', jyutping: 'jan3 nei4' },
  { id: 'india', english: 'India', hanzi: '印度', jyutping: 'jan3 dou6' },
];

/** Where you live now: said as 我住喺___ */
export const PLACES: AboutOption[] = [
  { id: 'hk', english: 'Hong Kong', hanzi: '香港', jyutping: 'hoeng1 gong2' },
  { id: 'hkisland', english: 'Hong Kong Island', hanzi: '港島', jyutping: 'gong2 dou2' },
  { id: 'kowloon', english: 'Kowloon', hanzi: '九龍', jyutping: 'gau2 lung4' },
  { id: 'nt', english: 'the New Territories', hanzi: '新界', jyutping: 'san1 gaai3' },
  { id: 'central', english: 'Central', hanzi: '中環', jyutping: 'zung1 waan4' },
  { id: 'cwb', english: 'Causeway Bay', hanzi: '銅鑼灣', jyutping: 'tung4 lo4 waan1' },
  { id: 'mongkok', english: 'Mong Kok', hanzi: '旺角', jyutping: 'wong6 gok3' },
  { id: 'tst', english: 'Tsim Sha Tsui', hanzi: '尖沙咀', jyutping: 'zim1 saa1 zeoi2' },
  { id: 'shatin', english: 'Sha Tin', hanzi: '沙田', jyutping: 'saa1 tin4' },
  { id: 'saikung', english: 'Sai Kung', hanzi: '西貢', jyutping: 'sai1 gung3' },
  { id: 'london', english: 'London', hanzi: '倫敦', jyutping: 'leon4 deon1' },
  { id: 'manchester', english: 'Manchester', hanzi: '曼徹斯特', jyutping: 'maan6 cit3 si1 dak6' },
  { id: 'sydney', english: 'Sydney', hanzi: '悉尼', jyutping: 'sik1 nei4' },
  { id: 'melbourne', english: 'Melbourne', hanzi: '墨爾本', jyutping: 'mak6 ji5 bun2' },
  { id: 'newyork', english: 'New York', hanzi: '紐約', jyutping: 'nau2 joek3' },
  { id: 'toronto', english: 'Toronto', hanzi: '多倫多', jyutping: 'do1 leon4 do1' },
  { id: 'vancouver', english: 'Vancouver', hanzi: '溫哥華', jyutping: 'wan1 go1 waa4' },
  { id: 'singaporecity', english: 'Singapore', hanzi: '新加坡', jyutping: 'san1 gaa3 bo1' },
];

/** What you do: every job fits 我係___ */
export const JOBS: AboutOption[] = [
  { id: 'teacher', english: 'a teacher', hanzi: '老師', jyutping: 'lou5 si1' },
  { id: 'student', english: 'a student', hanzi: '學生', jyutping: 'hok6 saang1' },
  { id: 'doctor', english: 'a doctor', hanzi: '醫生', jyutping: 'ji1 sang1' },
  { id: 'dentist', english: 'a dentist', hanzi: '牙醫', jyutping: 'ngaa4 ji1' },
  { id: 'nurse', english: 'a nurse', hanzi: '護士', jyutping: 'wu6 si6' },
  { id: 'engineer', english: 'an engineer', hanzi: '工程師', jyutping: 'gung1 cing4 si1' },
  { id: 'programmer', english: 'a programmer', hanzi: '程式員', jyutping: 'cing4 sik1 jyun4' },
  { id: 'accountant', english: 'an accountant', hanzi: '會計師', jyutping: 'wui6 gai3 si1' },
  { id: 'lawyer', english: 'a lawyer', hanzi: '律師', jyutping: 'leot6 si1' },
  { id: 'designer', english: 'a designer', hanzi: '設計師', jyutping: 'cit3 gai3 si1' },
  { id: 'architect', english: 'an architect', hanzi: '建築師', jyutping: 'gin3 zuk1 si1' },
  { id: 'manager', english: 'a manager', hanzi: '經理', jyutping: 'ging1 lei5' },
  { id: 'secretary', english: 'a secretary', hanzi: '秘書', jyutping: 'bei3 syu1' },
  { id: 'chef', english: 'a chef', hanzi: '廚師', jyutping: 'cyu4 si1' },
  { id: 'driver', english: 'a driver', hanzi: '司機', jyutping: 'si1 gei1' },
  { id: 'police', english: 'a police officer', hanzi: '警察', jyutping: 'ging2 caat3' },
  { id: 'journalist', english: 'a journalist', hanzi: '記者', jyutping: 'gei3 ze2' },
  { id: 'socialworker', english: 'a social worker', hanzi: '社工', jyutping: 'se5 gung1' },
  { id: 'scientist', english: 'a scientist', hanzi: '科學家', jyutping: 'fo1 hok6 gaa1' },
  { id: 'artist', english: 'an artist', hanzi: '藝術家', jyutping: 'ngai6 seot6 gaa1' },
  { id: 'translator', english: 'a translator', hanzi: '翻譯', jyutping: 'faan1 jik6' },
];

/** Used for anything left blank, so everyone gets a full introduction */
export const ABOUT_DEFAULTS = {
  name: { hanzi: '阿明', jyutping: 'aa3 ming4' },
  countryId: 'uk',
  placeId: 'hk',
  jobId: 'teacher',
};

const find = (list: AboutOption[], id: string | null, fallback: string) =>
  list.find((o) => o.id === id) ?? list.find((o) => o.id === fallback)!;

export type AboutTopic = 'name' | 'country' | 'place' | 'job';

/** One filled-in detail, ready to drop into a sentence */
export interface AboutSlot {
  hanzi: string;
  /** A typed name is used as written (we don't know its Jyutping) */
  jyutping: string;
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
  const slot = (o: AboutOption, chosen: string | null): AboutSlot => ({ hanzi: o.hanzi, jyutping: o.jyutping, english: o.english, isDefault: !chosen });
  return {
    name: name
      ? { hanzi: name, jyutping: name, english: name, isDefault: false }
      : { ...ABOUT_DEFAULTS.name, english: 'Ah Ming', isDefault: true },
    country: slot(country, about.countryId),
    place: slot(place, about.placeId),
    job: slot(job, about.jobId),
  };
}

export interface IntroLine {
  topic: AboutTopic;
  hanzi: string;
  jyutping: string;
  english: string;
  /** true when it uses the default because nothing was chosen */
  isDefault: boolean;
}

/** The learner's self-introduction, one line per topic */
export function introduction(about: AboutYou): IntroLine[] {
  const s = aboutSlots(about);
  return [
    { topic: 'name', hanzi: `我叫${s.name.hanzi}。`, jyutping: `ngo5 giu3 ${s.name.jyutping}.`, english: `My name is ${s.name.english}.`, isDefault: s.name.isDefault },
    {
      topic: 'country',
      hanzi: `我係${s.country.hanzi}人。`,
      jyutping: `ngo5 hai6 ${s.country.jyutping} jan4.`,
      english: `I’m from ${s.country.english}.`,
      isDefault: s.country.isDefault,
    },
    {
      topic: 'place',
      hanzi: `我住喺${s.place.hanzi}。`,
      jyutping: `ngo5 zyu6 hai2 ${s.place.jyutping}.`,
      english: `I live in ${s.place.english}.`,
      isDefault: s.place.isDefault,
    },
    { topic: 'job', hanzi: `我係${s.job.hanzi}。`, jyutping: `ngo5 hai6 ${s.job.jyutping}.`, english: `I’m ${s.job.english}.`, isDefault: s.job.isDefault },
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
      const syllables = o.jyutping.trim().split(/\s+/);
      if (syllables.some((s) => !/^[a-z]+[1-6]$/.test(s))) problems.push(`about you ${name} "${o.id}": badly formed Jyutping`);
      if ([...o.hanzi].length !== syllables.length) problems.push(`about you ${name} "${o.id}": characters and Jyutping don't line up`);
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
