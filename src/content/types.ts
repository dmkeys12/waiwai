import type { Role } from './roles';
/**
 * Content model for WaiWai.
 *
 * Lessons are written as data (words + sentences), and the lesson engine
 * turns them into exercises automatically. To add a lesson you only need to
 * add words/sentences and list them in course.ts. No UI code required.
 */

export type WordId = string;
export type SentenceId = string;

export interface Word {
  id: WordId;
  /** Traditional characters, Hong Kong style, e.g. "你好" */
  target: string;
  /** Romanisation: Jyutping syllables separated by spaces, e.g. "nei5 hou2"; romaji, e.g. "arigatō gozaimasu" */
  roman: string;
  /** How it's read in kana, where it's written with kanji (Japanese): shown above it as furigana */
  reading?: string;
  /** The main English meaning used in exercises */
  english: string;
  /** One or two words shown under the word in the word-by-word breakdown (made from `english` if missing) */
  gloss?: string;
  /** Optional teaching note shown when the word is introduced */
  note?: string;
  /** Set to true once a native speaker (Tiffany) has checked it */
  checked?: boolean;
}

/** Full-width punctuation that can appear between word tokens */
export const PUNCTUATION = ['，', '、', '。', '！', '？', '…'] as const;
export type Punct = (typeof PUNCTUATION)[number];

export interface Sentence {
  id: SentenceId;
  /** Ordered word ids, with optional punctuation tokens, e.g. ['zousan', '！', 'neihou', '！'] */
  tokens: (WordId | Punct)[];
  english: string;
  /**
   * Wrong meanings that keep the sentence's main word but change another part (who, how many, not,
   * this or that…), shown as the wrong options in "What does this mean?" so spotting the noun isn't
   * enough. Written by hand: none of them may also be right.
   */
  nearMisses?: string[];
  note?: string;
  checked?: boolean;
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  sentence: SentenceId;
}

export interface Dialogue {
  title: string;
  /**
   * Who plays A and B: a World character id (shown with their picture and name, in their recorded voice)
   * or 'you' (the learner). Without a cast the lines show as A and B.
   */
  cast?: { A: string; B: string };
  lines: DialogueLine[];
  question: {
    prompt: string;
    options: string[];
    answerIndex: number;
  };
}

/**
 * "What would you say?": the unit's guide says `line` (a sentence) and/or there's a `situation` (English),
 * and you pick `reply` over the `wrong` ones. Each id is a word or sentence id already taught by then.
 * The wrong replies are written by hand so none of them could also be right.
 */
export interface Exchange {
  situation?: string;
  line?: SentenceId;
  reply: WordId | SentenceId;
  wrong: [WordId | SentenceId, WordId | SentenceId];
}

export interface Lesson {
  id: string;
  /** "What would you say?" turns for this lesson (DRAFT: for Tiffany to check) */
  exchanges?: Exchange[];
  /** Emoji for the lesson's topic, shown in its circle on Learn (e.g. 👋 for Hello) */
  icon?: string;
  title: string;
  /** Words introduced in this lesson (keep it to 3-5) */
  newWords: WordId[];
  /** Sentences built only from words already learned */
  sentences: SentenceId[];
  /** Optional short conversation at the end of the lesson */
  dialogue?: Dialogue;
  /** Review lessons mix everything learned so far instead of introducing words */
  isReview?: boolean;
}

/**
 * A section groups a few units into one stage of the course (about 3 units, a week or two of regular use).
 * Sections organise Learn only; World places are linked lesson by lesson, not by section.
 */
export interface Section {
  id: string;
  title: string;
  /** DRAFT: to check with a native speaker */
  targetTitle: string;
  icon: string;
  /** The section's colour: its tab when active; its units use shades of it */
  color: string;
  /** One line for the section's tab, e.g. "Hello, me and you, numbers" */
  description: string;
  unitIds: string[];
}

/**
 * The World character who teaches a unit: they say its lines in Repeat and Translate (in their recorded
 * voice), sit in the lesson header, and introduce themselves at the start of the unit's first lesson.
 */
export interface UnitHost {
  /** World character id (src/features/world/data/world.ts) */
  id: string;
  /** DRAFT: their first words to you, said in their voice on the meet card */
  greeting: { target: string; roman: string; english: string };
  /** One or two English sentences: who they are and what they'll help you with */
  about: string;
}

export interface Unit {
  id: string;
  host?: UnitHost;
  /** The unit's banner colour on Learn (#RRGGBB, dark enough for white text); the app's teal if missing */
  color?: string;
  title: string;
  description: string;
  lessons: Lesson[];
  /** Shown on the course map but not playable yet */
  comingSoon?: boolean;
}

/** A part of a sentence pattern: who, doing, how many, the thing (or a part with no role, e.g. a particle) */
export interface PatternSlot {
  /** Colours the slot as on coloured sentences; leave out for a part that plays none of them */
  role?: Role;
  /** What the slot is, e.g. "who", "doing", "how many", "thing" */
  label: string;
  /** The words filling it in the example, as written, e.g. 一個 */
  target: string;
  /** The slot changes though it has no part (a describing word: 攰, 開心, 貴), or though it's an action (聽歌 for 行山) */
  swap?: boolean;
}

/**
 * One frame, many sentences: once a lesson has taught every part of a frame (我 + 要 + 一個 + 菠蘿包), a card shows
 * the frame in coloured parts, then a few drills swap one part at a time (我要一個蛋撻, 佢要一個菠蘿包…).
 * The drills are ordinary sentences, so they can use only words taught by the pattern's lesson.
 */
export interface Pattern {
  id: string;
  /** The lesson that completes the frame: its pattern step comes at the end of it */
  lessonId: string;
  /** The frame in English, e.g. "I’d like + how many + thing" */
  title: string;
  /** The example, cut into its parts (they join up into the example, leaving out punctuation) */
  slots: PatternSlot[];
  example: SentenceId;
  /** Sentences that change one part of the example, 3 or 4 */
  drills: SentenceId[];
  /**
   * More sentences in the frame, only for the card's playground (each swaps parts the way the drills do), so the
   * words you can swap in combine. Taught words only, and each has to fit the frame (see fitPattern).
   */
  extras?: SentenceId[];
  /** A line on how the frame works, under the parts */
  note?: string;
}
