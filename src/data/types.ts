/**
 * Data shapes for user state. These mirror the future SQL tables in
 * docs/future-backend-schema.sql so a server-backed store can drop in later.
 */

export interface User {
  id: string;
  displayName: string;
  /** true until real accounts exist; every install is a local guest */
  isGuest: boolean;
}

export type ThemeSetting = 'dark' | 'light' | 'system';

export interface Settings {
  /** Colour theme; 'system' follows the device */
  theme: ThemeSetting;
  showCharacters: boolean;
  showJyutping: boolean;
  autoPlayAudio: boolean;
  /** 1.0 = normal speed */
  speechRate: number;
  /** Device/browser voice identifier; null = pick the best Cantonese voice automatically */
  voiceId: string | null;
  /** Voice for male characters (e.g. Kit); null = a male voice if there is one, else a deeper main voice */
  maleVoiceId: string | null;
  /** Tester mode: every lesson playable regardless of progress */
  unlockAll: boolean;
  /** Tester mode: units whose lessons are all playable */
  unlockedUnits: string[];
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  showCharacters: true,
  showJyutping: true,
  autoPlayAudio: true,
  speechRate: 0.85,
  voiceId: null,
  maleVoiceId: null,
  unlockAll: false,
  unlockedUnits: [],
};

export interface WordResult {
  correct: number;
  wrong: number;
}

/** One finished lesson. Maps to a row in lesson_attempts. */
export interface LessonAttempt {
  lessonId: string;
  startedAt: string; // ISO timestamp
  finishedAt: string; // ISO timestamp
  xpEarned: number;
  correctFirstTry: number;
  totalGraded: number;
  wordResults: Record<string, WordResult>;
}

export interface LessonProgress {
  completions: number;
  bestAccuracy: number; // 0..1
  lastCompletedAt: string;
}

export interface WordStat {
  seen: number;
  correct: number;
  wrong: number;
  lastSeenAt: string;
  /**
   * Mistakes review: how many more separate sessions must get this word right before it
   * leaves the review list (0 = nothing to review). A mistake sets it to 2.
   * Missing on older saves; see `reviewDue`.
   */
  review?: number;
}

export interface Progress {
  xp: number;
  streak: { current: number; longest: number; lastActiveDate: string | null }; // local YYYY-MM-DD
  lessons: Record<string, LessonProgress>;
  words: Record<string, WordStat>;
  /** Most recent attempts, newest first (capped locally; a server would keep them all) */
  recentAttempts: LessonAttempt[];
}

export const EMPTY_PROGRESS: Progress = {
  xp: 0,
  streak: { current: 0, longest: 0, lastActiveDate: null },
  lessons: {},
  words: {},
  recentAttempts: [],
};

/** One play-through of a World mission. Maps to a row in mission_attempts. */
export interface MissionAttempt {
  missionId: string;
  startedAt: string;
  completedAt?: string;
  completed: boolean;
  firstAttemptCorrect: number;
  totalQuestions: number;
  hintsUsed: number;
  /** Words from responses that didn't fit (for future weak-word review) */
  incorrectVocabularyIds: string[];
}

export interface MissionProgress {
  completions: number;
  bestAccuracy: number; // 0..1
  firstCompletedAt: string;
  lastCompletedAt: string;
}

/** World practice, tracked separately from formal lesson results */
export interface WorldProgress {
  missions: Record<string, MissionProgress>;
  /** Most recent attempts, newest first */
  attempts: MissionAttempt[];
  /** Word id → number of times it was part of a wrong response in World */
  weakWords: Record<string, number>;
}

export const EMPTY_WORLD: WorldProgress = { missions: {}, attempts: [], weakWords: {} };

/** XP for finishing a mission the first time (replays give none, so it can't be farmed) */
export const MISSION_FIRST_COMPLETION_XP = 10;

/**
 * Storage boundary. Today: LocalStore (on-device). Later: an ApiStore that
 * calls a backend with the signed-in user's token. The UI only talks to this.
 */
export interface DataStore {
  getSettings(userId: string): Promise<Settings>;
  saveSettings(userId: string, settings: Settings): Promise<void>;
  getProgress(userId: string): Promise<Progress>;
  recordAttempt(userId: string, attempt: LessonAttempt): Promise<Progress>;
  resetProgress(userId: string): Promise<Progress>;
  addXp(userId: string, xp: number): Promise<Progress>;
  /** Puts words on the mistakes review list (e.g. after a wrong answer in World) */
  markForReview(userId: string, wordIds: string[]): Promise<Progress>;
  getWorld(userId: string): Promise<WorldProgress>;
  /** Saves an attempt; `firstCompletion` is true the first time a mission is finished */
  recordMissionAttempt(userId: string, attempt: MissionAttempt): Promise<{ world: WorldProgress; firstCompletion: boolean }>;
}
