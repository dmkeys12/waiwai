import { Section, Unit } from '@/content/types';

/**
 * The Japanese course: the same units, hosts and lesson ids as the Cantonese one where they match, so lessons
 * borrow its icons until they have their own. DRAFT: needs checking (Tiffany, then a native speaker).
 */
export const COURSE: Unit[] = [
  {
    id: 'u1',
    color: '#5387D6',
    title: 'Greetings',
    description: 'Say hello, thank people and say sorry',
    host: {
      id: 'ling',
      greeting: { target: 'こんにちは！リンです。', roman: 'konnichiwa! rin desu.', english: 'Hello! I’m Ling.' },
      about: 'Ling runs the café near your flat. She’ll teach you how to say hello, thank you and sorry.',
    },
    lessons: [
      {
        id: 'u1-l1',
        exchanges: [{ situation: 'You’re leaving Ling’s café.', line: 's-bye', reply: 'sayounara', wrong: ['ohayou', 'konnichiwa'] }],
        icon: '👋',
        title: 'Hello',
        newWords: ['konnichiwa', 'ohayou', 'sayounara'],
        sentences: ['s-morning-hello', 's-hello-bye'],
      },
      {
        id: 'u1-l2',
        exchanges: [
          { situation: 'Ling gives you a birthday present.', reply: 'arigatou', wrong: ['douitashimashite', 'sayounara'] },
          { situation: 'You want to get the waiter’s attention.', reply: 'sumimasen', wrong: ['arigatou', 'douitashimashite'] },
        ],
        icon: '🙏',
        title: 'Thank you',
        newWords: ['arigatou', 'sumimasen', 'douitashimashite'],
        sentences: ['s-thanks-welcome', 's-sumimasen-thanks'],
      },
      {
        id: 'u1-l3',
        exchanges: [{ situation: 'Ling offers you more tea, but you’ve had enough.', reply: 's-no-thanks', wrong: ['s-yes-please', 's-yes-thanks'] }],
        icon: '👍',
        title: 'Yes and no',
        newWords: ['hai', 'iie', 'onegaishimasu', 'kekkou'],
        sentences: ['s-yes-please', 's-yes-thanks', 's-no-thanks'],
      },
      {
        id: 'u1-l4',
        exchanges: [{ situation: 'You bump into Ling and spill her tea.', reply: 'gomennasai', wrong: ['arigatou', 'daijoubu'] }],
        icon: '🙇',
        title: 'Sorry!',
        newWords: ['gomennasai', 'daijoubu', 'kinishinaide'],
        sentences: ['s-sorry-ok', 's-ok-dontworry'],
      },
      {
        id: 'u1-l5',
        icon: '☕',
        title: 'Review: at the café',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'The café owner (A) brings a customer (B) a drink',
          cast: { A: 'ling', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-morning' },
            { speaker: 'B', sentence: 's-sumimasen-thanks' },
            { speaker: 'A', sentence: 's-welcome' },
            { speaker: 'B', sentence: 's-bye' },
          ],
          question: {
            prompt: 'Why does the customer start with すみません?',
            options: ['To thank Ling for going to some trouble', 'To say sorry for being late', 'To say goodbye'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
];

export const SECTIONS: Section[] = [
  { id: 's1', color: '#3F6FBF', title: 'First words', targetTitle: 'はじめのことば', icon: '🌱', description: 'Hello, thank you and sorry', unitIds: ['u1'] },
];
