import { lang, liveList, liveRecord } from '@/languages';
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

/** Where you're from, where you live and what you do: the options in the language's pack */
export const COUNTRIES: AboutOption[] = liveList(() => lang().content.about.countries);
export const PLACES: AboutOption[] = liveList(() => lang().content.about.places);
export const JOBS: AboutOption[] = liveList(() => lang().content.about.jobs);

export interface AboutDefaults {
  name: { target: string; roman: string; english: string };
  countryId: string;
  placeId: string;
  jobId: string;
}

/** Used for anything left blank, so everyone gets a full introduction */
export const ABOUT_DEFAULTS: AboutDefaults = liveRecord(() => lang().content.about.defaults);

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
      : { ...ABOUT_DEFAULTS.name, isDefault: true },
    country: slot(country, about.countryId),
    place: slot(place, about.placeId),
    job: slot(job, about.jobId),
  };
}

/** For chats: always the default name, because every chat line is recorded with it; a typed name
 *  (which has no recording) would fall back to the phone's own voice in the middle of the line */
export function chatSlots(about: AboutYou): Record<AboutTopic, AboutSlot> {
  return aboutSlots({ ...about, name: '' });
}

export interface IntroLine {
  topic: AboutTopic;
  target: string;
  roman: string;
  english: string;
  /** true when it uses the default because nothing was chosen */
  isDefault: boolean;
}

/** The learner's self-introduction, one line per topic (worded by the language's pack) */
export function introduction(about: AboutYou): IntroLine[] {
  return lang().content.about.introduction(aboutSlots(about));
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
