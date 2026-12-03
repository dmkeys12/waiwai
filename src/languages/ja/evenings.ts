import type { Evening } from '@/features/world/data/evening';

/**
 * Conversations set by day that are a little different in the evening: from about six, Japanese says
 * こんばんは “good evening”, and おはようございます is only for the morning. Replies are found by id,
 * and keep whatever isn't given.
 * DRAFT: for Tiffany and a native speaker to check.
 */
const konbanwa = { target: 'こんばんは！', roman: 'konbanwa!', english: 'Good evening!', wordIds: [] };

export const EVENINGS: Record<string, Evening> = {
  'ja-cafe-hello': {
    description: 'Pop into Sakura’s café one evening: say good evening, thank her for the water, say sorry for a spill, and leave the Japanese way.',
    nodes: {
      greet: {
        choices: {
          'greet-hello': konbanwa,
          'greet-irasshaimase': { feedback: 'いらっしゃいませ is what staff say to customers. You don’t say it back: it’s evening, so say こんばんは.' },
          'greet-sumimasen': { feedback: 'すみません is how you call staff over, or say sorry. She’s just welcomed you: say こんばんは.' },
        },
      },
      leave: {
        choices: {
          'leave-hello': { ...konbanwa, feedback: 'こんばんは is for arriving! When you leave a café, say ごちそうさまでした: thanks for the food and drink.' },
        },
      },
    },
  },
  'ja-cafe-coffee': {
    description: 'Say good evening to Sakura, order a coffee, tell her how good her cake is, and pay.',
    nodes: {
      greet: {
        line: { target: 'こんばんは！', roman: 'konbanwa!', english: 'Good evening!' },
        choices: {
          'greet-ohayou': {
            isAppropriate: false,
            nextNodeId: undefined,
            feedback: 'おはようございます is only for the morning, and it’s dark out! In the evening, say こんばんは.',
          },
          'greet-konnichiwa': konbanwa,
          'greet-bye': { feedback: 'さようなら is “goodbye”, but you’ve only just come in! Say good evening back: こんばんは.' },
          'greet-sorry': { feedback: 'ごめんなさい is “sorry”. Nothing has gone wrong! She said good evening.' },
        },
      },
      served: { narration: 'Sakura brings your coffee, and the last slice of today’s cake. “The last one, just for you!” she smiles.' },
    },
  },
  'ja-market-apples': {
    title: 'Closing-Time Apples',
    description: 'It’s nearly closing time, and Nakamura-san is selling off her apples cheap. Ask the price, buy a few, and say whether you need a bag.',
    nodes: {
      greet: {
        choices: {
          'greet-hello': konbanwa,
          'greet-bye': { feedback: 'You’ve only just arrived! Say good evening: こんばんは.' },
        },
      },
      apples: { narration: 'It’s nearly closing time, and the last few apples sit in a basket at the front. You point at them.' },
      price: { line: { target: 'もう夜ですから、安いですよ！一つ百円です。', roman: 'mō yoru desu kara, yasui desu yo! hitotsu hyaku en desu.', english: 'It’s evening, so they’re cheap! A hundred yen each.' } },
    },
  },
  'ja-park-shogi': {
    description: 'Under the park lamps one evening, sit down with Yamada-san: tell him your name and age, count the pieces, and play a game of shogi.',
    nodes: {
      greet: {
        line: { target: 'こんばんは！', roman: 'konbanwa!', english: 'Good evening!' },
        choices: {
          'greet-hello': konbanwa,
          'greet-bye': { feedback: 'You’ve only just sat down! Say good evening: こんばんは.' },
          'greet-sorry': { feedback: 'Nothing’s gone wrong! He said good evening.' },
        },
      },
      game: { narration: 'You play your first game of shogi under the lamplight. Yamada-san wins in a few minutes, laughing kindly, and sets the pieces up again.' },
    },
  },
};
