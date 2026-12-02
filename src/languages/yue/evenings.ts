import type { Evening } from '@/features/world/data/evening';

/**
 * Conversations set by day that are a little different in the evening (a greeting, mostly: there's no
 * everyday "good evening" in Cantonese, so it's 你好). Replies are found by id, and keep whatever isn't given.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const EVENINGS: Record<string, Evening> = {
  'cafe-say-hello': {
    nodes: {
      greet: {
        line: { target: '你好！', roman: 'nei5 hou2!', english: 'Hello!' },
        choices: {
          'greet-zousan': { isAppropriate: false, nextNodeId: undefined, feedback: '早晨 is only for the morning, and it’s dark out! Any other time, say 你好.' },
          'greet-sorry': { feedback: '對唔住 means “sorry”. Nothing has gone wrong yet! She said hello.' },
        },
      },
      leave: { choices: { 'leave-zousan': { feedback: '早晨 is “good morning”, and it’s evening! It’s time to say goodbye.' } } },
    },
  },
  'cafe-order-breakfast': {
    title: 'A Bite to Eat',
    completionMessage: 'Great job! You ordered at a café in Cantonese.',
    nodes: {
      greet: { line: { target: '你好！你要咩呀？', roman: 'nei5 hou2! nei5 jiu3 me1 aa3?', english: 'Hello! What would you like?' } },
      bill: { narration: 'You’ve finished eating. Catch Ling’s attention and ask for the bill.' },
      leave: { choices: { 'leave-zousan': { feedback: '早晨 is “good morning”, and it’s evening! Say goodbye.' } } },
    },
  },
  'market-buy-fruit': {
    nodes: { greet: { line: { target: '你好！要啲咩呀？', roman: 'nei5 hou2! jiu3 di1 me1 aa3?', english: 'Hello! What would you like?' } } },
  },
  'park-game-of-chess': {
    nodes: {
      greet: {
        line: { target: '你好！坐啦，坐啦！', roman: 'nei5 hou2! co5 laa1, co5 laa1!', english: 'Hello! Sit down, sit down!' },
        choices: {
          'greet-zousan': { target: '你好，陳伯！', roman: 'nei5 hou2, can4 baak3!', english: 'Hello, Chan Baak!', wordIds: ['neihou'] },
          'greet-bye': { feedback: 'He’s just invited you to sit down! Say hello (你好) or thank him (唔該).' },
        },
      },
    },
  },
};
