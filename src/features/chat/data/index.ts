import { lang, liveList } from '@/languages';
import type { ChatDifficulty, Conversation, ConversationPreview } from '../types';

/** Playable conversations in the language being learned, in the order Learn unlocks them (from its pack) */
export const CONVERSATIONS: Conversation[] = liveList(() => lang().content.conversations);

/** Planned conversations, listed as "coming soon" until their dialogue is written */
export const PREVIEWS: ConversationPreview[] = liveList(() => lang().content.previews);

export const DIFFICULTIES: { id: ChatDifficulty; label: string; color: string }[] = [
  // from the unit palette in src/languages/<id>/course.ts
  { id: 'beginner_plus', label: 'Beginner+', color: '#159F92' },
  { id: 'intermediate', label: 'Intermediate', color: '#5387D6' },
  { id: 'advanced', label: 'Advanced', color: '#9971D3' },
];

export function getConversation(id: string): Conversation | undefined {
  return CONVERSATIONS.find((c) => c.id === id);
}

/** Conversations that open once this Learn unit is finished */
export function conversationsForUnit(unitId: string): Conversation[] {
  return CONVERSATIONS.filter((c) => c.requiredUnitId === unitId);
}
