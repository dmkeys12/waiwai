/**
 * Everything the app needs to know about the language being learned, apart from the course itself.
 * One pack per language (src/languages/<id>/): the app asks the active pack (see ./index.ts) instead of
 * assuming Cantonese, so adding a language means adding a pack, not changing screens.
 */

export type LanguageId = 'yue';

/** How strict a spoken answer check is (Settings › Speaking check) */
export type SpeakingLevelId = 'relaxed' | 'normal' | 'strict';

/** A device text-to-speech voice, as far as the pack needs to know */
export interface VoiceInfo {
  name: string;
  identifier: string;
  language: string;
}

export interface LanguagePack {
  id: LanguageId;
  /** The language's name in English, e.g. "Cantonese" */
  name: string;
  /** Its name in itself, e.g. "廣東話" */
  nativeName: string;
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
  };

  /** Word-bank ids of particles: they're shown in the word-by-word view but don't translate word for word */
  particleIds: string[];

  /** Extras a spoken answer may leave out, by Speaking check level (e.g. sentence-final particles) */
  speakingOptional: Record<SpeakingLevelId, RegExp | null>;
}
