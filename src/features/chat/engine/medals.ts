import type { ChatMode, ChatSession } from '../types';

/**
 * Chat's medals, the same as World's: the Reading Test ('practice') wins silver and the Speaking Test ('speak')
 * gold. Help in a test (a hint, the words shown, hearing an answer, tapping instead of speaking) makes the
 * play-through count as that test's practice instead, which wins no medal.
 *
 * Medals are kept as the best result in the test's mode, so a record without one (everything from before) has none.
 */
export type ChatMedal = 'silver' | 'gold';

/** The four ways to play, from most help to least (Challenge was the Reading Test before medals) */
export const CHAT_MODES = ['guided', 'practice', 'speakPractice', 'speak'] as const;

export const CHAT_MODE_NAMES: Record<ChatMode, string> = {
  guided: 'Reading Practice',
  challenge: 'Challenge',
  practice: 'Reading Test',
  speakPractice: 'Speaking Practice',
  speak: 'Speaking Test',
};

/** Replies are said out loud */
export const isSpeaking = (mode: ChatMode) => mode === 'speak' || mode === 'speakPractice';
/** Everything shown, nothing to reveal */
export const isPractice = (mode: ChatMode) => mode === 'guided' || mode === 'speakPractice';
/** A test, with words hidden until you ask (asking is a hint) */
export const isTest = (mode: ChatMode) => !isPractice(mode);

/** How a finished play-through counts: a test with help counts as its practice */
export function playedAs(s: Pick<ChatSession, 'mode' | 'hintsUsed'>): ChatMode {
  if (s.hintsUsed > 0 && s.mode === 'practice') return 'guided';
  if (s.hintsUsed > 0 && s.mode === 'speak') return 'speakPractice';
  return s.mode;
}

export function chatMedals(record: { best: Partial<Record<ChatMode, unknown>> } | undefined): Record<ChatMedal, boolean> {
  return { silver: !!record?.best.practice, gold: !!record?.best.speak };
}

/** The next medal to go for, silver first, or undefined once both are won */
export function nextChatMedal(record: { best: Partial<Record<ChatMode, unknown>> } | undefined): ChatMedal | undefined {
  const m = chatMedals(record);
  return !m.silver ? 'silver' : !m.gold ? 'gold' : undefined;
}

/** The four ways to play with medals (Challenge is from before them) */
export type ChatPlayMode = Exclude<ChatMode, 'challenge'>;

export const MEDAL_TEST: Record<ChatMedal, ChatPlayMode> = { silver: 'practice', gold: 'speak' };

/** The way to play to suggest: the one that wins the next medal once you've played it, Reading Practice before */
export function chatStartMode(record: { best: Partial<Record<ChatMode, unknown>> } | undefined): ChatPlayMode {
  if (!record) return 'guided';
  const medal = nextChatMedal(record);
  return medal ? MEDAL_TEST[medal] : 'speak';
}
