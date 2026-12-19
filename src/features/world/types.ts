/**
 * WaiWai World: data model for locations, characters and scripted missions.
 * Missions are pure data; the dialogue engine and screens read them.
 */

import type { VoiceGender } from '@/audio/speech';

/**
 * How a character looks. 'neutral' is calm and attentive; 'waving' is for hellos and goodbyes;
 * 'pointing' is for giving directions (characters without that picture fall back to happy).
 */
export type Expression = 'neutral' | 'happy' | 'confused' | 'waving' | 'pointing';

/** A line of Cantonese with its Jyutping and English */
export interface Line {
  target: string;
  roman: string;
  english: string;
}

export interface DialogueChoice extends Line {
  id: string;
  /** Whether this response fits the situation */
  isAppropriate: boolean;
  /** Where the conversation goes after this choice (appropriate choices only) */
  nextNodeId?: string;
  /** Explanation shown for an inappropriate choice */
  feedback?: string;
  /** Word-bank ids used in this response, for per-word stats */
  wordIds?: string[];
}

export interface DialogueNode {
  id: string;
  /** A character id, or 'narrator' for scene-setting text */
  speakerId: string;
  /** What the character says (characters only) */
  line?: Line;
  /** Scene description in English (narrator only) */
  narration?: string;
  expression?: Expression;
  /** The learner's possible responses */
  choices?: DialogueChoice[];
  /** Next node when there are no choices */
  nextNodeId?: string;
  isTerminal?: boolean;
}

export interface WorldMission {
  id: string;
  title: string;
  locationId: string;
  description: string;
  difficulty: 'Absolute beginner' | 'Beginner' | 'Elementary';
  /** Learn lesson that prepares for this mission */
  recommendedLessonId?: string;
  /** Word-bank ids the mission relies on (used for readiness) */
  requiredVocabularyIds: string[];
  startNodeId: string;
  nodes: Record<string, DialogueNode>;
  completionMessage: string;
  /** Set by day (it says good morning, or is about lunch…), so it's shown by day whatever the time is */
  daytime?: boolean;
  /** A different picture of the place for this mission (a key in data/scenes.ts), e.g. Grandma’s table set for mahjong */
  scene?: string;
  /** Mission content stays 'draft' until a native speaker has checked it */
  review: 'draft' | 'checked';
}

export interface Character {
  id: string;
  name: string;
  targetName: string;
  role: string;
  /** For screen readers, e.g. "Ling the café owner" */
  description: string;
  /** Which kind of text-to-speech voice they speak with */
  voice: VoiceGender;
}

export interface WorldLocation {
  id: string;
  name: string;
  targetName: string;
  /** Small emoji used in Learn when pointing to this place, e.g. ☕ */
  icon?: string;
  available: boolean;
  /** Shown when tapping a location that isn't built yet */
  comingSoon: string;
  /** The character you talk to here (available places only) */
  characterId?: string;
  /** Scene-setting text on the place's screen */
  intro?: string;
  /** Heading on the mission list, e.g. "Welcome to the café! 歡迎！" */
  welcome?: string;
  /** What its sign says, if not its names (one line each) */
  sign?: [string, string];
}
