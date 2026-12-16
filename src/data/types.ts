import type { SpeakingLevel } from '@/audio/speechMatch';
import type { AboutYou } from '@/content/aboutYou';
import type { LanguageId } from '@/languages';
import type { ChatMode, ChatReviewState, ChatSession } from '@/features/chat/types';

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
  showRoman: boolean;
  /** Colour the parts of a sentence: the doing word stands out (missing on older saves: on) */
  colourParts?: boolean;
  /** Parts of a sentence left uncoloured while colouring is on ('doing', 'who', 'count', 'thing') */
  plainParts?: string[];
  /** In a lesson's practice steps, colour only the action and the part being practised (off: every part, as everywhere else) */
  fadeColours?: boolean;
  autoPlayAudio: boolean;
  /** Chimes for right and wrong answers, the chat ping, the cat's meow (and a little vibration on phones) */
  soundEffects: boolean;
  /** 1.0 = normal speed */
  speechRate: number;
  /** How closely your spoken answers must match (World Speak mode and Chat calls) */
  speakingLevel: SpeakingLevel;
  /** Device/browser voice identifier; null = pick the best Cantonese voice automatically */
  voiceId: string | null;
  /** Voice for male characters (e.g. Kit); null = a male voice if there is one, else a deeper main voice */
  maleVoiceId: string | null;
  /** Tester mode: every lesson playable regardless of progress */
  unlockAll: boolean;
  /** Tester mode: units whose lessons are all playable */
  unlockedUnits: string[];
  /** Optional details for practising your own introduction (blank = the app's defaults). Stays on the device. */
  aboutYou: AboutYou;
  /** Milestones already celebrated (firsts, section badges, can-dos). Missing on older saves: everything reached so far counts as celebrated. */
  celebrated?: string[];
  /** The last finished lesson WaiWai has already praised (its finishedAt), so she says it once */
  catPraised?: string;
  /** The first-run welcome has been seen (or skipped) */
  onboarded?: boolean;
  /** Why they're learning, from the welcome (WaiWai mentions it now and then) */
  learningGoal?: LearningGoal;
}

export type LearningGoal = 'travel' | 'family' | 'work' | 'living' | 'fun';

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  showCharacters: true,
  showRoman: true,
  autoPlayAudio: true,
  soundEffects: true,
  speechRate: 0.85,
  speakingLevel: 'relaxed',
  voiceId: null,
  maleVoiceId: null,
  unlockAll: true,
  unlockedUnits: [],
  aboutYou: { name: '', countryId: null, placeId: null, jobId: null },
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
  /** How many different days it was done on (left out in progress from before this was counted) */
  days?: number;
  /** The last of them, as a local date */
  lastDay?: string;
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
  /** Separate days it was answered right (Learn, World or Chat), for My Words. Missing on older saves. */
  rightDays?: number;
  /** Local date (YYYY-MM-DD) it was last answered right */
  lastRightDate?: string;
  /** Separate sessions (a lesson, mission or chat) it was answered right in. Missing on older saves. */
  rightSessions?: number;
}

export interface Progress {
  xp: number;
  streak: { current: number; longest: number; lastActiveDate: string | null }; // local YYYY-MM-DD
  lessons: Record<string, LessonProgress>;
  words: Record<string, WordStat>;
  /** Most recent attempts, newest first (capped locally; a server would keep them all) */
  recentAttempts: LessonAttempt[];
  /** Lessons left part-way through, by lesson id, so they pick up where you left off */
  sessions?: Record<string, LessonSession>;
}

/**
 * A lesson left part-way through: the exact questions it was asking (shuffled options and any
 * questions being asked again included), where you'd got to, and the score so far.
 */
export interface LessonSession {
  lessonId: string;
  /** Changes when the lesson's words or sentences change; a save for an older version is dropped */
  contentKey: string;
  startedAt: string;
  savedAt: string;
  /** The lesson's exercises (built by the lesson engine; kept as data here) */
  queue: unknown[];
  /** The next question to show */
  index: number;
  firstTry: { correct: number; graded: number };
  /** Ids of the questions being asked a second time */
  retried: string[];
  wordResults: Record<string, WordResult>;
  streak: number;
}

export const EMPTY_PROGRESS: Progress = {
  xp: 0,
  streak: { current: 0, longest: 0, lastActiveDate: null },
  lessons: {},
  words: {},
  recentAttempts: [],
};

/**
 * The four ways to play a World conversation, from most help to least: Guided (English shown), Practice
 * (English hidden), Speak practice (say it, with the words shown) and Speak (say it from the English).
 */
export type MissionMode = 'guided' | 'practice' | 'speakPractice' | 'speak';
export const MISSION_MODES: MissionMode[] = ['guided', 'practice', 'speakPractice', 'speak'];

/** One play-through of a World mission. Maps to a row in mission_attempts. */
export interface MissionAttempt {
  missionId: string;
  /** How it was played: the most help used, if the mode was changed part-way (missing on older saves) */
  mode?: MissionMode;
  startedAt: string;
  completedAt?: string;
  completed: boolean;
  firstAttemptCorrect: number;
  totalQuestions: number;
  hintsUsed: number;
  /** Words from responses that didn't fit (for future weak-word review) */
  incorrectVocabularyIds: string[];
  /** Words from the replies that fitted (counted as right answers in My Words) */
  correctVocabularyIds?: string[];
}

/** Finishing a mission in one mode. When it was last done is kept so a skill can be practised again once it's been a while. */
export interface MissionModeProgress {
  completions: number;
  bestAccuracy: number; // 0..1
  firstCompletedAt: string;
  lastCompletedAt: string;
}

export interface MissionProgress {
  completions: number;
  bestAccuracy: number; // 0..1
  firstCompletedAt: string;
  lastCompletedAt: string;
  /** By mode (missing on saves from before modes were recorded: see missionModesDone) */
  modes?: Partial<Record<MissionMode, MissionModeProgress>>;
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

/** Best result in one Chat mode */
export interface ChatModeBest {
  stars: 1 | 2 | 3;
  accuracy: number; // 0..1
  hintsUsed: number;
  completedAt: string;
}

/** A learner's record for one Chat conversation. Maps to a row in chat_progress. */
export interface ChatConversationProgress {
  completions: number;
  best: Partial<Record<ChatMode, ChatModeBest>>;
  firstCompletedAt: string;
  lastCompletedAt: string;
  /** The latest finished play-through, bubble by bubble as it happened (routes differ between plays) */
  lastTranscript: ChatSession;
  /** Conversation Refresh schedule, from the first Challenge (or call) passed. Missing on older saves. */
  review?: ChatReviewState;
}

export interface ChatProgress {
  conversations: Record<string, ChatConversationProgress>;
  /** Unfinished conversations, so they can be continued later (one per conversation) */
  sessions: Record<string, ChatSession>;
}

export const EMPTY_CHAT: ChatProgress = { conversations: {}, sessions: {} };

/** What finishing a conversation changed */
export interface ChatCompletionResult {
  chat: ChatProgress;
  /** First time this mode was finished (XP is only given then) */
  firstInMode: boolean;
  /** First Challenge finished without any hints */
  firstNoHints: boolean;
  /** Beat the previous best stars in this mode */
  newBest: boolean;
  /** How it counted: a test with help counts as its practice (see features/chat/engine/medals.ts) */
  played: ChatMode;
  /** A medal won for the first time */
  newMedal?: 'silver' | 'gold';
}

/**
 * Storage boundary. Today: LocalStore (on-device). Later: an ApiStore that
 * calls a backend with the signed-in user's token. The UI only talks to this.
 */
export interface DataStore {
  /** The language being learned. Everything else below is kept separately for each language. */
  getLanguage(userId: string): Promise<LanguageId>;
  saveLanguage(userId: string, language: LanguageId): Promise<void>;
  getSettings(userId: string): Promise<Settings>;
  saveSettings(userId: string, settings: Settings): Promise<void>;
  getProgress(userId: string): Promise<Progress>;
  recordAttempt(userId: string, attempt: LessonAttempt): Promise<Progress>;
  resetProgress(userId: string): Promise<Progress>;
  addXp(userId: string, xp: number): Promise<Progress>;
  /** Puts words on the mistakes review list (e.g. after a wrong answer in World) */
  markForReview(userId: string, wordIds: string[]): Promise<Progress>;
  /** Counts right answers to words outside Learn (World replies, Chat replies) */
  recordWordsRight(userId: string, wordIds: string[]): Promise<Progress>;
  /** Saves (or with null, removes) a lesson left part-way through */
  saveLessonSession(userId: string, lessonId: string, session: LessonSession | null): Promise<Progress>;
  getWorld(userId: string): Promise<WorldProgress>;
  /** Saves an attempt; `firstCompletion` is true the first time a mission is finished */
  recordMissionAttempt(userId: string, attempt: MissionAttempt): Promise<{ world: WorldProgress; firstCompletion: boolean }>;
  getChat(userId: string): Promise<ChatProgress>;
  /** Saves (or with null, removes) the unfinished session for a conversation */
  saveChatSession(userId: string, conversationId: string, session: ChatSession | null): Promise<ChatProgress>;
  /** Saves a finished conversation and clears its unfinished session */
  recordChatCompletion(userId: string, session: ChatSession, stars: 1 | 2 | 3, accuracy: number): Promise<ChatCompletionResult>;
  /** Saves a conversation's refresh schedule after a Conversation Refresh */
  saveChatReview(userId: string, conversationId: string, review: ChatReviewState): Promise<ChatProgress>;
}
