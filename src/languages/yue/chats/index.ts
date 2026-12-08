import type { Conversation, ConversationPreview } from '@/features/chat/types';
import { meetingSomeoneNew } from './meetingSomeoneNew';
import { weekendPlans } from './weekendPlans';
import { whatsForDinner } from './whatsForDinner';
import { howWasYourDay } from './howWasYourDay';
import { catchingUp } from './catchingUp';
import { grandmasCall } from './grandmasCall';
import { runningLate } from './runningLate';
import { whereDoYouLive } from './whereDoYouLive';
import { hotpotInvite } from './hotpotInvite';
import { familyPhotos } from './familyPhotos';
import { newNeighbour } from './newNeighbour';
import { ladiesMarket } from './ladiesMarket';
import { taxiHere } from './taxiHere';
import { youOk } from './youOk';
import { goodMorning } from './goodMorning';
import { wrongName } from './wrongName';
import { lunchRun } from './lunchRun';
import { tableBooking } from './tableBooking';
import { typhoonDay } from './typhoonDay';
import { offSick } from './offSick';
import { weekendFun } from './weekendFun';
import { whatTimeTomorrow } from './whatTimeTomorrow';
import { birthdayPresent } from './birthdayPresent';

/** Playable conversations, in the order Learn unlocks them */
export const CONVERSATIONS: Conversation[] = [
  goodMorning,
  wrongName,
  hotpotInvite,
  lunchRun,
  tableBooking,
  familyPhotos,
  newNeighbour,
  meetingSomeoneNew,
  grandmasCall,
  ladiesMarket,
  taxiHere,
  youOk,
  typhoonDay,
  offSick,
  weekendFun,
  weekendPlans,
  runningLate,
  whatsForDinner,
  howWasYourDay,
  catchingUp,
  whatTimeTomorrow,
  whereDoYouLive,
  birthdayPresent,
];

/** Planned conversations, listed as "coming soon" until their dialogue is written */
export const PREVIEWS: ConversationPreview[] = [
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
