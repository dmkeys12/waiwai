import type { ChatDifficulty, Conversation, ConversationPreview } from '../types';
import { meetingSomeoneNew } from './meetingSomeoneNew';
import { weekendPlans } from './weekendPlans';
import { whatsForDinner } from './whatsForDinner';

/** Playable conversations, in the order they're suggested */
export const CONVERSATIONS: Conversation[] = [meetingSomeoneNew, whatsForDinner, weekendPlans];

/** Planned conversations, listed as "coming soon" until their dialogue is written */
export const PREVIEWS: ConversationPreview[] = [
  {
    id: 'how-was-your-day',
    title: 'How Was Your Day?',
    description: 'Tell Ah Yan what you got up to today.',
    difficulty: 'beginner_plus',
    characterId: 'ahyan',
    learningObjectives: ['Describe daily activities', 'Talk about the past', 'Ask follow-up questions'],
    comingSoon: true,
  },
  {
    id: 'catching-up',
    title: 'Catching Up With a Friend',
    description: 'Ling hasn’t seen you for months. Fill her in.',
    difficulty: 'intermediate',
    characterId: 'ling',
    learningObjectives: ['Describe recent experiences', 'Discuss work and hobbies', 'Ask more detailed questions'],
    comingSoon: true,
  },
  {
    id: 'hk-trip',
    title: 'Planning a Hong Kong Trip',
    description: 'Ho Saang has tips for your visitors from abroad.',
    difficulty: 'intermediate',
    characterId: 'hosaang',
    learningObjectives: ['Discuss travel plans', 'Make recommendations', 'Compare places'],
    comingSoon: true,
  },
  {
    id: 'meeting-the-parents',
    title: 'Meeting the Parents',
    description: 'Make a good first impression on your partner’s parents.',
    difficulty: 'intermediate',
    learningObjectives: ['Introduce yourself politely', 'Talk about work and family', 'Answer personal questions'],
    comingSoon: true,
  },
  {
    id: 'finding-an-apartment',
    title: 'Finding an Apartment',
    description: 'Ask an agent about rent, size and viewings.',
    difficulty: 'intermediate',
    learningObjectives: ['Discuss rent', 'Ask about the flat', 'Arrange a viewing'],
    comingSoon: true,
  },
  {
    id: 'job-interview',
    title: 'A Job Interview',
    description: 'Talk about your experience, strengths and goals.',
    difficulty: 'advanced',
    learningObjectives: ['Describe your experience', 'Explain decisions', 'Discuss strengths and goals'],
    comingSoon: true,
  },
  {
    id: 'difficult-conversation',
    title: 'A Difficult Conversation',
    description: 'Clear up a misunderstanding with Kit.',
    difficulty: 'advanced',
    characterId: 'kit',
    learningObjectives: ['Express concerns', 'Disagree politely', 'Talk about feelings'],
    comingSoon: true,
  },
  {
    id: 'debating',
    title: 'Debating an Opinion',
    description: 'Chan Baak has strong views. Hold your own.',
    difficulty: 'advanced',
    characterId: 'chanbaak',
    learningObjectives: ['Give nuanced opinions', 'Support an argument', 'Respond to disagreement'],
    comingSoon: true,
  },
  {
    id: 'funny-story',
    title: 'Telling a Funny Story',
    description: 'Tell Jan Je about the day everything went wrong.',
    difficulty: 'advanced',
    characterId: 'janje',
    learningObjectives: ['Tell events in order', 'Use colloquial expressions', 'React to humour'],
    comingSoon: true,
  },
];

export const DIFFICULTIES: { id: ChatDifficulty; label: string; color: string }[] = [
  // from the unit palette in src/content/course.ts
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
