/**
 * Everything the app needs to know about the language being learned, apart from the course itself.
 * One pack per language (src/languages/<id>/): the app asks the active pack (see ./index.ts) instead of
 * assuming Cantonese, so adding a language means adding a pack, not changing screens.
 */

import type { AboutDefaults, AboutOption, AboutSlot, AboutTopic, IntroLine } from '@/content/aboutYou';
import type { GlossaryEntry } from '@/content/glossary';
import type { Pattern, Section, Sentence, Unit, Word } from '@/content/types';
import type { CallHelp, CallHelpPhrase } from '@/features/chat/data/callPhrases';
import type { ChatLine, Conversation, ConversationPreview } from '@/features/chat/types';
import type { Evening } from '@/features/world/data/evening';
import type { WorldMission } from '@/features/world/types';

export type LanguageId = 'yue' | 'ja';

/** The language's recorded voices (ElevenLabs): who says what, so recordings are found by "voice|text" */
export interface RecordedVoices {
  /** ElevenLabs model and language code they're recorded with */
  model: string;
  languageCode: string;
  /** Voice name (also its folder in assets/audio) → ElevenLabs voice id */
  ids: Record<string, string>;
  /**
   * Voices made by re-voicing another voice's recording with ElevenLabs' voice changer (speech-to-speech):
   * the line is recorded in `from`'s voice, then changed into this voice's id, keeping its Cantonese.
   * The model and seed are fixed so a line comes out the same each time.
   */
  revoiced?: Record<string, { from: string; model: string; seed: number }>;
  /**
   * Lines the voice gets wrong, and what it's sent instead: the same sounds written with characters it reads the
   * way we want (阿零 for 阿玲, so 玲 comes out ling4). Learners still see the real line.
   */
  sayAs?: Record<string, string>;
  /** Lines recorded again because a take came out wrong: the take to use (each take has its own seed and file) */
  retake?: Record<string, number>;
  /**
   * Words the voice can misread on their own (a lone 二 comes out in Mandarin, "èr"): recorded with text before and
   * after for context, which the voice reads but doesn't say. By "voice|text": [before, after, seed (the take
   * that came out clearest, optional)].
   */
  context?: Record<string, [string, string] | [string, string, number]>;
  /**
   * Single words cut out of a short list the voice says naturally (a lone word can come out in Mandarin or mumbled;
   * in a list it's said the way people say it). By "voice|text": [what's said, which item to keep (from 0)].
   * The list's recording is kept in assets/audio/<voice>/sources.
   */
  cut?: Record<string, [string, number]>;
  /** Lessons, the learner's own replies, and anything not said by a character */
  learn: string;
  /** World character id → voice name */
  cast: Record<string, string>;
  /**
   * Kanji read more than one way (四 よん or し, 家 いえ or うち): the voice is sent their kana, as the course
   * reads them, in any line that has one (with the numbers around them), and every word said on its own goes as kana too.
   */
  readAloud?: string[];
}

/** How strict a spoken answer check is (Settings › Speaking check) */
export type SpeakingLevelId = 'relaxed' | 'normal' | 'strict';

/** A device text-to-speech voice, as far as the pack needs to know */
export interface VoiceInfo {
  name: string;
  identifier: string;
  language: string;
}

/** A language's course and conversations: everything written in it */
export interface LanguageContent {
  words: Word[];
  sentences: Sentence[];
  /** Sentence patterns, each practised at the end of the lesson that completes it */
  patterns: Pattern[];
  /** Words used in World and Chat that the lessons don't teach, for the word-by-word view */
  glossary: GlossaryEntry[];
  course: Unit[];
  sections: Section[];
  /** Pictures for words, by word id */
  pictures: Record<string, string>;
  /** "About you": the options to pick from, and how the learner introduces themselves */
  about: {
    countries: AboutOption[];
    places: AboutOption[];
    jobs: AboutOption[];
    defaults: AboutDefaults;
    introduction(slots: Record<AboutTopic, AboutSlot>): IntroLine[];
  };
  /** World conversations, in display order */
  missions: WorldMission[];
  /** How some of them are different in the evening, by mission id */
  evenings: Record<string, Evening>;
  /** Chat conversations, in the order Learn unlocks them, and those still to come */
  conversations: Conversation[];
  previews: ConversationPreview[];
  /** What you can say on a call to have the caller repeat themselves, and what they say back */
  calls: {
    phrases: CallHelpPhrase[];
    shown: string[];
    replies: Record<CallHelp, ChatLine>;
    /** How you pick up the phone (喂？ in Cantonese, もしもし in Japanese) */
    answer: ChatLine;
  };
  /** Words without a picture of their own that use another word's drawing (by word id), e.g. a Cantonese word's */
  wordArt?: Record<string, string>;
  /** A lesson that borrows another lesson's drawing (lesson id → the Cantonese lesson id; '' for the emoji) */
  iconArt?: Record<string, string>;
  /** Recordings, by "voice|text", and how loud they are over time (for mouths) */
  clips: Record<string, number>;
  /** Who the recordings are said by */
  voices: RecordedVoices;
  mouths: Record<string, string>;
}

export interface LanguagePack {
  id: LanguageId;
  /** The language's name in English, e.g. "Cantonese" */
  name: string;
  /** Its name in itself, e.g. "廣東話" */
  nativeName: string;
  /** Still being written and checked: shown as a draft in the language picker */
  draft?: boolean;
  /** The romanisation shown under the words, e.g. "Jyutping" */
  romanName: string;
  /** Where the course is set, e.g. "Hong Kong" */
  place: string;
  /** The app's tagline for this language */
  tagline: string;
  /** Where people go to visit, for the welcome's "Travel" reason, e.g. "Hong Kong or Macau" */
  visitPlace: string;
  /** Settings hint under "Your name": how people say their (English) name in the language */
  nameHint(name: string): string;
  /** A short "great job!" in the language, with its meaning */
  praise: string;
  /** Short cheers under “Well done!” after a right answer (the first is also used on its own) */
  cheers: { target: string; roman: string; english: string }[];
  /** The little “huh?” a World character says after a reply that doesn't fit (default 吓？) */
  huh?: string;
  /** Everyday greetings the app itself uses (welcome, You tab, places), and the Settings voice test line */
  greetings: {
    hello: { target: string; roman: string };
    morning: { target: string; roman: string };
    /** Opens the self-introduction */
    everyone: { target: string; roman: string; english: string };
    voiceTest: string;
  };
  /** Settings hint for "Show characters", e.g. "Traditional characters, e.g. 你好" */
  scriptHint: string;
  /** Settings hint for the romanisation, e.g. "Romanisation with tone numbers, e.g. nei5 hou2" */
  romanHint: string;

  /** Device text-to-speech, used for anything without a recording */
  voices: {
    /** Language code to ask for when no particular voice is chosen */
    lang: string;
    /** Whether a device voice speaks this language */
    matches(v: VoiceInfo): boolean;
    /** Voices (by language code) to rank a little higher among those that match */
    preferred?: RegExp;
    /** Names of the device's known male voices for this language */
    male: RegExp;
    /** Settings help when the device has no voice for the language, one line per platform */
    missingHelp: string[];
  };

  /** Speech recognition */
  listen: {
    /** Language codes, best first (the next is tried if one isn't supported) */
    ios: string[];
    other: string[];
    /** Shown when the phone can't recognise the language */
    notSupported: string;
  };

  /** Romanisation rules */
  roman: {
    /** One well-formed syllable, e.g. "nei5" */
    syllable: RegExp;
    /** A syllable without its tone mark/number */
    toneless(syllable: string): string;
  };

  /** Tones, for languages that have them */
  tones?: {
    /** Tone numbers in use, e.g. 1–6 */
    count: number;
    names: Record<number, string>;
    /** Splits romanisation into syllables and tones: "nei5 hou2" → [{ base: 'nei', tone: 5 }, …] */
    parse(roman: string): { base: string; tone: number }[];
  };

  /** Writing */
  script: {
    /** A character that belongs to a word (not punctuation or a Latin letter) */
    wordChar: RegExp;
    /** Whether each character is one syllable of the romanisation (Chinese yes, Japanese kana/kanji no) */
    oneSyllablePerChar: boolean;
    /** Show each word's reading (its `reading`, in kana) above it: furigana */
    furigana?: boolean;
  };

  /** Word-bank ids of particles: they're shown in the word-by-word view but don't translate word for word */
  particleIds: string[];

  /**
   * Word-bank ids by the part they usually play in a sentence, for colouring sentences: the doing word (要, 食, 去)
   * stands out, and who (我, 你) and how many (一, 兩, 個) are tinted more quietly. Everything else is the thing.
   */
  roles: {
    doing: string[];
    who: string[];
    count: string[];
    /** The things a sentence is about: food, places, people, objects (菠蘿包, 機場, 姐姐) */
    thing: string[];
    /** When and how often: 今日, 聽日, 成日 */
    time: string[];
    /** Saying no: 唔, 冇, 未 */
    not: string[];
    /**
     * A “not” ending on a doing word, coloured as its own part: 行き|ません (Japanese makes “not” this way). Only words
     * whose English starts with a “not” (don’t go) are cut, so すみません stays whole.
     */
    notEnding?: { target: RegExp; roman: RegExp };
    /** Other ways a word shows up in English sentences, for colouring the English to match (要 → ’d like; doing and not words) */
    english?: Record<string, string[]>;
  };

  /** Extras a spoken answer may leave out, by Speaking check level (e.g. sentence-final particles) */
  speakingOptional: Record<SpeakingLevelId, RegExp | null>;
  /**
   * Characters that make a line negative (唔, 冇, 未): a spoken answer with more or fewer of them than the line says
   * the opposite, however close the rest is (唔係 is "no", not 係 "yes")
   */
  negators?: string[];
  /**
   * Compare spoken answers by their reading (kana) rather than by the characters written: the recogniser may write
   * the same words in kanji or in kana, so both what's heard and what's expected are turned into kana first
   */
  matchByReading?: boolean;

  /** World, where it differs from Cantonese's: the places' names, and whether they open yet */
  world?: {
    placeNames: Record<string, string>;
    placesOpen: boolean;
    /** places open already, when the rest aren't */
    openPlaces?: string[];
    /** shown when you tap a place that isn't open */
    comingSoon: string;
    /** Where a place here differs from Hong Kong's: its English name, its sign, its scene-setting text and its welcome */
    places?: Record<string, { name?: string; sign?: [string, string]; intro?: string; welcome?: string }>;
  };

  /** The cast's names in this language, in English and written in it, by World character id (else the Cantonese ones) */
  characters?: Record<string, { name: string; targetName: string; /** where their job differs here, e.g. a greengrocer, not a fruit stall */ role?: string }>;

  /** Content checks only this language needs (e.g. no Simplified characters in a Traditional course) */
  checks?(): string[];

  /** The course and conversations */
  content: LanguageContent;
}
