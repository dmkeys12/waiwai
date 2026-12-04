/**
 * WaiWai Chat: longer, branching conversations in a messaging layout.
 * Conversations are pure data; the engine (engine/) plays them and the screens draw them.
 * Nothing here imports app code, so scripts/check-chat.js can compile and test it on its own.
 */

/** A line of Cantonese with its Jyutping and English (same shape as World lines) */
export interface ChatLine {
  /** Traditional characters, Hong Kong style */
  target: string;
  /** Jyutping with tone numbers, e.g. "nei5 hou2" */
  roman: string;
  /** Natural English meaning */
  english: string;
}

export type ChatDifficulty = 'beginner_plus' | 'intermediate' | 'advanced';

export interface ChatReply extends ChatLine {
  id: string;
  /** What the reply does, e.g. 'suggest_dim_sum' (also the hook for future free-text matching) */
  intent: string;
  /** Fits the conversation. Several replies on one node can be valid. */
  valid: boolean;
  /** Where a valid reply leads */
  nextNodeId?: string;
  /** Why an invalid reply doesn't fit (required for invalid replies) */
  feedback?: string;
  /** Optional short praise or note shown after a valid reply */
  note?: string;
}

/**
 * - message: the character says something and the learner replies (valid and invalid replies can mix)
 * - branch: every reply is valid; each one can lead somewhere different. Never marked wrong.
 * - assessment: tests understanding; at least one reply doesn't fit and explains why
 * - completion: the character's last words, then the conversation ends
 * A node without replies just continues to `nextNodeId` (for several bubbles in a row).
 */
export type ChatNodeType = 'message' | 'branch' | 'assessment' | 'completion';

export interface ChatNode {
  id: string;
  type: ChatNodeType;
  /** What the character sends, one bubble per line */
  messages: ChatLine[];
  replies?: ChatReply[];
  /** Next node for nodes with no replies */
  nextNodeId?: string;
}

export interface Conversation {
  id: string;
  /**
   * 'call': a phone call. It rings first, you answer by saying 喂, and it's audio-first: you hear each line
   * (words hidden until you ask) and reply by speaking. Missing means a text-message chat.
   */
  kind?: 'chat' | 'call';
  title: string;
  /** One line for the card, e.g. "Chat with Kit about what to do on Saturday." */
  description: string;
  /** Scene-setting text on the intro screen */
  scenario: string;
  difficulty: ChatDifficulty;
  /** A World character id (src/features/world/data/world.ts) */
  characterId: string;
  estimatedMinutes: number;
  /** Bump when the dialogue changes; saved transcripts keep the version they were played on */
  contentVersion: number;
  learningObjectives: string[];
  /** Short phrases worth remembering, shown on the intro and results screens */
  keyPhrases: ChatLine[];
  /** Finish every lesson in this Learn unit to unlock (none = always open) */
  requiredUnitId?: string;
  startNodeId: string;
  nodes: Record<string, ChatNode>;
  /** Stays 'draft' until a native speaker has checked the Cantonese */
  review: 'draft' | 'checked';
}

/** Listed on the Chat screen but not playable yet */
export interface ConversationPreview {
  id: string;
  title: string;
  description: string;
  difficulty: ChatDifficulty;
  characterId?: string;
  learningObjectives: string[];
  comingSoon: true;
}

/**
 * How a conversation is played: Guided (all shown) and Challenge (characters only, hints) were the two ways
 * before medals; with medals there are World's four: Reading Practice ('guided'), Reading Test ('practice'),
 * Speaking Practice and Speaking Test (see engine/medals.ts).
 */
export type ChatMode = 'guided' | 'challenge' | 'practice' | 'speakPractice' | 'speak';

/** One bubble in the conversation as it was actually played */
export interface ChatTurn {
  seq: number;
  nodeId: string;
  speaker: 'them' | 'me';
  line: ChatLine;
  /** The learner's reply id */
  replyId?: string;
  /** Wrong replies tried before this one (learner turns on graded nodes) */
  wrongTries?: number;
  /** Hints revealed for this bubble (Challenge) */
  hinted?: boolean;
}

export type ChatStatus = 'awaiting' | 'completed';

/** A conversation being played. Saved after every step so it can be resumed. */
export interface ChatSession {
  conversationId: string;
  mode: ChatMode;
  contentVersion: number;
  nodeId: string;
  status: ChatStatus;
  turns: ChatTurn[];
  /** Wrong replies already tried on the current node */
  wrongOnNode: string[];
  /** Graded questions answered, and how many were right first time */
  graded: number;
  firstTry: number;
  hintsUsed: number;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
}

/** How a refresh went: right enough with no hints, right enough with hints, or not yet */
export type RefreshResult = 'strong' | 'hints' | 'practice';

/**
 * Conversation Refresh: a passed Challenge (or call) comes back for a short review now and then.
 * Dates are the learner's local calendar dates (YYYY-MM-DD), so "due today" follows their day.
 */
export interface ChatReviewState {
  /** Step on the schedule (REFRESH.intervalDays), 0 after the first pass */
  stage: number;
  /** Local date the next refresh is due */
  nextDue: string;
  lastResult?: RefreshResult;
  /** When the last refresh (scheduled or early) was finished */
  lastReviewedAt?: string;
  /** Local date of the last scheduled refresh, for the daily limit */
  lastScheduledOn?: string;
  /** Scheduled refreshes finished */
  reviews: number;
  /** Questions answered wrongly last time, asked first next time */
  missed: string[];
  /** Questions asked in the last two refreshes, so the next one picks others */
  recent: string[];
  /** The refresh that was saved last, so saving the same one twice changes nothing */
  lastRefreshId?: string;
}
