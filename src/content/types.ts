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
  hanzi: string;
  /** Jyutping, syllables separated by spaces, e.g. "nei5 hou2" */
  jyutping: string;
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
export const PUNCTUATION = ['，', '。', '！', '？'] as const;
export type Punct = (typeof PUNCTUATION)[number];

export interface Sentence {
  id: SentenceId;
  /** Ordered word ids, with optional punctuation tokens, e.g. ['zousan', '！', 'neihou', '！'] */
  tokens: (WordId | Punct)[];
  english: string;
  note?: string;
  checked?: boolean;
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  sentence: SentenceId;
}

export interface Dialogue {
  title: string;
  lines: DialogueLine[];
  question: {
    prompt: string;
    options: string[];
    answerIndex: number;
  };
}

export interface Lesson {
  id: string;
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
  titleCantonese: string;
  icon: string;
  /** The section's colour: its tab when active; its units use shades of it */
  color: string;
  /** One line for the section's tab, e.g. "Hello, me and you, numbers" */
  description: string;
  unitIds: string[];
}

export interface Unit {
  id: string;
  /** The unit's banner colour on Learn (#RRGGBB, dark enough for white text); the app's teal if missing */
  color?: string;
  title: string;
  description: string;
  lessons: Lesson[];
  /** Shown on the course map but not playable yet */
  comingSoon?: boolean;
}
