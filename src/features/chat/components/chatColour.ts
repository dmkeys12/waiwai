import { sectionOfUnit } from '@/content';
import type { Conversation } from '../types';

/** A conversation takes the colour of the Learn section that unlocks it (the app's teal if it's always open) */
export function chatColour(conv: Conversation, fallback: string): string {
  return (conv.requiredUnitId && sectionOfUnit(conv.requiredUnitId)?.color) || fallback;
}
