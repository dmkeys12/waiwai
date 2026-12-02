import { lang } from '@/languages';
/**
 * Levels: the badges on Learn (A1.1, A1.2, …). Each groups a few sections; finishing its lessons
 * unlocks a checkpoint (a short exam over the level, mostly listening and speaking), and passing that
 * earns the badge. The labels follow the CEFR scale learners know (A1, A2, B1…), but they're
 * WaiWai's own guide, not an official assessment. The badges go from humble to precious (stone, wood,
 * amethyst, sapphire, gold, then jade, prized above gold in Hong Kong), and the plant on each one grows:
 * a seed, a sprout, a sapling, a bud, a flower, and a bauhinia, Hong Kong's flower, at the top.
 *
 * The path stops at B2 on purpose. An app can take you through A1-A2 and most of B1, but past that you
 * need long unscripted conversations and a lot of real listening, which an app can't give you or test.
 * So Journey ends with a "Beyond WaiWai" card pointing to the real world instead of C1 and C2 badges.
 *
 * Each level also lists "can-do" goals: real things you can do in Cantonese, ticked automatically
 * when you finish the World mission, Chat conversation or unit that proves it.
 */

export type CanDoCheck =
  | { mission: string }
  | { chat: string }
  /** any Chat conversation finished in Challenge mode (no Jyutping or English shown) */
  | { chatChallenge: true }
  | { unit: string };

export interface CanDo {
  text: string;
  check: CanDoCheck;
}

export interface Level {
  id: string;
  /** Short label on the badge, e.g. "A1.1" */
  label: string;
  name: string;
  /** One line about what this level covers */
  description: string;
  /** What the badge is made of, from humble to precious: its name */
  material: string;
  /** Badge colour */
  color: string;
  /** Learn sections in this level (empty: coming later) */
  sectionIds: string[];
  canDo: CanDo[];
}

/** Score needed on a level's checkpoint to earn its badge */
export const CHECKPOINT_PASS = 0.7;

export const LEVELS: Level[] = [
  {
    id: 'a1-1',
    material: 'Stone',
    label: 'A1.1',
    name: 'First steps',
    description: 'Greetings, introductions, numbers, food, family and getting around',
    color: '#A39A8A', // stone (a warm pebble grey, so it doesn't look locked)
    sectionIds: ['s1', 's2', 's3'],
    canDo: [
      { text: 'Greet people and say thank you', check: { mission: 'cafe-say-hello' } },
      { text: 'Introduce yourself and ask someone’s name', check: { chat: 'meeting-someone-new' } },
      { text: 'Order breakfast in a café', check: { mission: 'cafe-order-breakfast' } },
      { text: 'Count, and talk about ages and prices', check: { unit: 'u3' } },
      { text: 'Chat about dinner with a neighbour', check: { chat: 'whats-for-dinner' } },
      { text: 'Buy something and ask how much it is', check: { mission: 'clothes-new-tshirt' } },
      { text: 'Ask for directions on the MTR', check: { mission: 'mtr-getting-to-central' } },
      { text: 'Take a taxi and pay the fare', check: { mission: 'taxi-take-a-taxi' } },
    ],
  },
  {
    id: 'a1-2',
    material: 'Wood',
    label: 'A1.2',
    name: 'Getting by',
    description: 'Feelings, weather, health, hobbies, plans, the past, your day and your home',
    color: '#A17B54', // wood
    sectionIds: ['s4', 's5', 's6'],
    canDo: [
      { text: 'Say how you feel', check: { unit: 'u10' } },
      { text: 'Talk about the weather', check: { mission: 'hiking-rain-on-the-trail' } },
      { text: 'Get medicine at the pharmacy', check: { mission: 'pharmacy-bad-cold' } },
      { text: 'Talk about your hobbies', check: { mission: 'park-morning-exercise' } },
      { text: 'Sort out plans on the phone', check: { chat: 'running-late' } },
      { text: 'Say what you did at the weekend', check: { mission: 'salon-small-talk' } },
      { text: 'Talk about your day', check: { mission: 'cafe-morning-rush' } },
      { text: 'Describe your home', check: { mission: 'home-show-me-around' } },
      { text: 'Say what you’d like, and that it’s too expensive', check: { mission: 'electronics-too-expensive' } },
      { text: 'Describe the people in your family', check: { mission: 'family-photo-album' } },
      { text: 'Have a conversation without English hints', check: { chatChallenge: true } },
    ],
  },
  {
    id: 'a2-1',
    material: 'Amethyst',
    label: 'A2.1',
    name: 'Everyday conversations',
    description: 'Shopping, plans, travel and longer chats',
    color: '#9B7BC9', // amethyst
    // DRAFT (docs/a2-content-outline.md): the can-do goals are ticked by units for now, and move to World
    // missions and Chat conversations as those are made
    sectionIds: ['s7', 's8', 's9'],
    canDo: [
      { text: 'Ask someone to say it again, or more slowly', check: { unit: 'u19' } },
      { text: 'Say what you’re doing right now', check: { unit: 'u20' } },
      { text: 'Compare two things and choose one', check: { unit: 'u21' } },
      { text: 'Get a discount, and swap something in a shop', check: { unit: 'u22' } },
      { text: 'Book a trip and say when you’re going', check: { unit: 'u23' } },
      { text: 'Sort out a problem at a hotel', check: { unit: 'u24' } },
      { text: 'Follow and give detailed directions', check: { unit: 'u25' } },
      { text: 'Give a reason, and say “but” and “so”', check: { unit: 'u26' } },
      { text: 'Say what you think, and order a drink the Hong Kong way', check: { unit: 'u27' } },
      { text: 'React naturally: “really?”, “no way!”, “I guess…”', check: { unit: 'u28' } },
      { text: 'Wish someone well at New Year and on birthdays', check: { unit: 'u29' } },
      { text: 'Have a conversation without English hints', check: { chatChallenge: true } },
    ],
  },
  { id: 'a2-2', material: 'Sapphire', label: 'A2.2', name: 'Confident everyday', description: 'Work, home and telling stories', color: '#6599D3', sectionIds: [], canDo: [] }, // sapphire
  { id: 'b1', material: 'Gold', label: 'B1', name: 'Independent', description: 'Discuss experiences and opinions on your own', color: '#E5BC58', sectionIds: [], canDo: [] }, // gold
  { id: 'b2', material: 'Jade', label: 'B2', name: 'Upper intermediate', description: 'Handle complex topics and long conversations', color: '#8CE2BC', sectionIds: [], canDo: [] }, // jade, prized above gold in Hong Kong
];

/** The id of a level's checkpoint, stored like a lesson (its best score is its best accuracy) */
export const checkpointId = (levelId: string) => `exam-${levelId}`;

export function levelOfCheckpoint(lessonId: string): Level | undefined {
  return LEVELS.find((l) => checkpointId(l.id) === lessonId);
}

// ── Section skill challenges ─────────────────────────────────────────

/**
 * At the end of each section, three short optional tests: Listening, Speaking and Reading. They never
 * lock anything and never change a level badge (that's the level checkpoint's job). Passing Listening
 * and Speaking masters the section; Reading is a bonus, since WaiWai is about speaking Cantonese.
 */
export type Skill = 'listening' | 'speaking' | 'reading';
export const SKILLS: Skill[] = ['listening', 'speaking', 'reading'];

export const SKILL_INFO: Record<Skill, { label: string; icon: string; description: string; minutes: number }> = {
  listening: { label: 'Listening', icon: '🎧', get description() {
      return `Understand spoken ${lang().name}`;
    },
    minutes: 3,
  },
  speaking: { label: 'Speaking', icon: '🎤', get description() {
      return `Say it in ${lang().name}`;
    },
    minutes: 3,
  },
  reading: { label: 'Reading', icon: '📖', description: 'Read and build sentences', minutes: 3 },
};

/** Score needed to pass a skill challenge */
export const SKILL_PASS = 0.8;

/** A skill challenge's id, stored like a lesson (its best score is its best accuracy) */
export const skillChallengeId = (sectionId: string, skill: Skill) => `skill-${sectionId}-${skill}`;

export function parseSkillChallenge(lessonId: string): { sectionId: string; skill: Skill } | undefined {
  const m = /^skill-(.+)-(listening|speaking|reading)$/.exec(lessonId);
  return m ? { sectionId: m[1], skill: m[2] as Skill } : undefined;
}
