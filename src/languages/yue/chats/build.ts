import type { ChatLine, ChatNode, ChatReply } from '@/features/chat/types';

/** Short-hand for writing conversations (the same helpers the Japanese chats use) */
export const line = (target: string, roman: string, english: string): ChatLine => ({ target, roman, english });

/** A reply that fits, and where it leads */
export const yes = (id: string, intent: string, [target, roman, english]: [string, string, string], next: string, note?: string): ChatReply => ({
  id,
  target,
  roman,
  english,
  intent,
  valid: true,
  nextNodeId: next,
  ...(note && { note }),
});

/** A reply that doesn't fit, and why */
export const no = (id: string, intent: string, [target, roman, english]: [string, string, string], feedback: string): ChatReply => ({
  id,
  target,
  roman,
  english,
  intent,
  valid: false,
  feedback,
});

export const node = (id: string, type: ChatNode['type'], messages: ChatLine[], then?: string | ChatReply[]): ChatNode => ({
  id,
  type,
  messages,
  ...(typeof then === 'string' ? { nextNodeId: then } : then ? { replies: then } : {}),
});

export const nodes = (...list: ChatNode[]) => Object.fromEntries(list.map((n) => [n.id, n]));
