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
      greeting: { target: 'こんにちは！さくらです。', roman: 'konnichiwa! sakura desu.', english: 'Hello! I’m Sakura.' },
      about: 'Sakura runs the café near your flat. She’ll teach you how to say hello, thank you and sorry.',
    },
    lessons: [
      {
        id: 'u1-l1',
        exchanges: [{ situation: 'You’re leaving Sakura’s café.', line: 's-bye', reply: 'sayounara', wrong: ['ohayou', 'konnichiwa'] }],
        icon: '👋',
        title: 'Hello',
        newWords: ['konnichiwa', 'ohayou', 'sayounara'],
        sentences: ['s-morning-hello', 's-hello-bye'],
      },
      {
        id: 'u1-l2',
        exchanges: [
          { situation: 'Sakura gives you a birthday present.', reply: 'arigatou', wrong: ['douitashimashite', 'sayounara'] },
          { situation: 'You want to get the waiter’s attention.', reply: 'sumimasen', wrong: ['arigatou', 'douitashimashite'] },
        ],
        icon: '🙏',
        title: 'Thank you',
        newWords: ['arigatou', 'sumimasen', 'douitashimashite'],
        sentences: ['s-thanks-welcome', 's-sumimasen-thanks'],
      },
      {
        id: 'u1-l3',
        exchanges: [{ situation: 'Sakura offers you more tea, but you’ve had enough.', reply: 's-no-thanks', wrong: ['s-yes-please', 's-yes-thanks'] }],
        icon: '👍',
        title: 'Yes and no',
        newWords: ['hai', 'iie', 'onegaishimasu', 'kekkou'],
        sentences: ['s-yes-please', 's-yes-thanks', 's-no-thanks'],
      },
      {
        id: 'u1-l4',
        exchanges: [{ situation: 'You bump into Sakura and spill her tea.', reply: 'gomennasai', wrong: ['arigatou', 'daijoubu'] }],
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
            options: ['To thank Sakura for going to some trouble', 'To say sorry for being late', 'To say goodbye'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u2',
    color: '#3F6FBF',
    title: 'Me and you',
    description: 'Say who you are and ask names',
    host: {
      id: 'kit',
      greeting: { target: 'こんにちは！たくみです。', roman: 'konnichiwa! takumi desu.', english: 'Hello! I’m Takumi.' },
      about: 'Takumi is your new colleague. He’ll help you say who you are and ask people’s names.',
    },
    lessons: [
      {
        id: 'u2-l1',
        exchanges: [{ line: 's-watashi-shinjin', reply: 's-watashi-mo', wrong: ['s-yes-please', 's-hello-bye'] }],
        icon: '🧑',
        title: 'I’m new here',
        newWords: ['watashi', 'wa', 'desu', 'shinjin', 'mo'],
        sentences: ['s-watashi-shinjin', 's-watashi-mo', 's-shinjin-desu'],
      },
      {
        id: 'u2-l2',
        exchanges: [{ line: 's-onamae-nan', reply: 's-watashi-ken', wrong: ['s-watashi-shinjin', 's-no-thanks'] }],
        icon: '🪪',
        title: 'What’s your name?',
        newWords: ['onamae', 'nan', 'ka', 'ken'],
        sentences: ['s-onamae-nan', 's-ken-desu', 's-watashi-ken'],
      },
      {
        id: 'u2-l3',
        exchanges: [{ situation: 'Takumi is with two friends, and you’d like to know their names.', reply: 's-karera-onamae', wrong: ['s-kanojo-onamae', 's-onamae-nan'] }],
        icon: '👥',
        title: 'He, she, we and they',
        newWords: ['kare', 'kanojo', 'no', 'watashitachi', 'karera'],
        sentences: ['s-kare-mo', 's-kanojo-onamae', 's-watashitachi-shinjin', 's-karera-onamae'],
      },
      {
        id: 'u2-l4',
        icon: '🤝',
        title: 'Review: meeting someone',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'You (A) meet a new colleague (B)',
          cast: { A: 'you', B: 'kit' },
          lines: [
            { speaker: 'A', sentence: 's-hello' },
            { speaker: 'B', sentence: 's-onamae-nan' },
            { speaker: 'A', sentence: 's-watashi-ken' },
            { speaker: 'B', sentence: 's-kanojo-onamae' },
          ],
          question: { prompt: 'What name do you give Takumi?', options: ['Ken', 'You never say', 'Hello'], answerIndex: 0 },
        },
      },
    ],
  },
  {
    id: 'u3',
    color: '#335CA3',
    title: 'Numbers',
    description: 'Count to ten, say how many and how old',
    host: {
      id: 'leungje',
      greeting: { target: 'こんにちは！佐藤です。', roman: 'konnichiwa! satō desu.', english: 'Hello! I’m Satō.' },
      about: 'Satō-san finds everyone a table at the restaurant. She’ll teach you to count, and to say how many and how old.',
    },
    lessons: [
      { id: 'u3-l1', icon: '1️⃣', title: 'One to four', newWords: ['ichi', 'ni', 'san', 'yon'], sentences: ['s-count-123', 's-count-1234'] },
      { id: 'u3-l2', icon: '5️⃣', title: 'Five to seven', newWords: ['go', 'roku', 'nana'], sentences: ['s-count-567', 's-count-4567'] },
      { id: 'u3-l3', icon: '🔟', title: 'Eight to ten', newWords: ['hachi', 'kyuu', 'juu'], sentences: ['s-count-8910', 's-count-1098'] },
      {
        id: 'u3-l4',
        exchanges: [{ situation: 'There are three of you at the door.', line: 's-nanmeisama', reply: 's-watashitachi-sannin', wrong: ['s-futari-desu', 's-hitori-desu'] }],
        icon: '👨‍👩‍👧',
        title: 'How many people?',
        newWords: ['hitori', 'futari', 'sannin', 'nanmeisama'],
        sentences: ['s-hitori-desu', 's-futari-desu', 's-nanmeisama', 's-watashitachi-sannin'],
      },
      {
        id: 'u3-l5',
        exchanges: [{ situation: 'You’re nineteen.', line: 's-oikutsu', reply: 's-watashi-19', wrong: ['s-kare-17', 's-hyakusai'] }],
        icon: '🎂',
        title: 'How old are you?',
        newWords: ['oikutsu', 'sai', 'hyaku'],
        sentences: ['s-oikutsu', 's-watashi-19', 's-kare-17', 's-hyakusai'],
      },
      {
        id: 'u3-l6',
        icon: '🍽️',
        title: 'Review: a table for…',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'The restaurant host (A) greets your group (B) at the door',
          cast: { A: 'leungje', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nanmeisama' },
            { speaker: 'B', sentence: 's-watashitachi-sannin' },
            { speaker: 'A', sentence: 's-arigatou' },
          ],
          question: { prompt: 'How many people are in the group?', options: ['Three', 'Two', 'Ten'], answerIndex: 0 },
        },
      },
    ],
  },
];

export const SECTIONS: Section[] = [
  { id: 's1', color: '#3F6FBF', title: 'First words', targetTitle: 'はじめのことば', icon: '🌱', description: 'Hello, me and you, numbers', unitIds: ['u1', 'u2', 'u3'] },
];
