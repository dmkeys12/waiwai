import { DialogueChoice, DialogueNode, WorldMission } from '../types';
import { missionsAt, MISSIONS } from './missions';

/**
 * Conversations set by day that make just as much sense in the evening: only what's here is different then (a greeting,
 * mostly: there's no everyday "good evening", so it's 你好). Replies are found by id, and keep whatever isn't given.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
interface Evening {
  title?: string;
  description?: string;
  completionMessage?: string;
  nodes: Record<string, Omit<Partial<DialogueNode>, 'choices'> & { choices?: Record<string, Partial<DialogueChoice>> }>;
}

const EVENING: Record<string, Evening> = {
  'cafe-say-hello': {
    nodes: {
      greet: {
        line: { cantonese: '你好！', jyutping: 'nei5 hou2!', english: 'Hello!' },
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
      greet: { line: { cantonese: '你好！你要咩呀？', jyutping: 'nei5 hou2! nei5 jiu3 me1 aa3?', english: 'Hello! What would you like?' } },
      bill: { narration: 'You’ve finished eating. Catch Ling’s attention and ask for the bill.' },
      leave: { choices: { 'leave-zousan': { feedback: '早晨 is “good morning”, and it’s evening! Say goodbye.' } } },
    },
  },
  'market-buy-fruit': {
    nodes: { greet: { line: { cantonese: '你好！要啲咩呀？', jyutping: 'nei5 hou2! jiu3 di1 me1 aa3?', english: 'Hello! What would you like?' } } },
  },
  'park-game-of-chess': {
    nodes: {
      greet: {
        line: { cantonese: '你好！坐啦，坐啦！', jyutping: 'nei5 hou2! co5 laa1, co5 laa1!', english: 'Hello! Sit down, sit down!' },
        choices: {
          'greet-zousan': { cantonese: '你好，陳伯！', jyutping: 'nei5 hou2, can4 baak3!', english: 'Hello, Chan Baak!', wordIds: ['neihou'] },
          'greet-bye': { feedback: 'He’s just invited you to sit down! Say hello (你好) or thank him (唔該).' },
        },
      },
    },
  },
};

const made = new Map<string, WorldMission>();

/** A conversation as it is now: in the evening, some are a little different. The others set by day stay as they are. */
export function forTime(m: WorldMission, night: boolean): WorldMission {
  const e = night ? EVENING[m.id] : undefined;
  if (!e) return m;
  let v = made.get(m.id);
  if (!v) {
    const { nodes, ...words } = e;
    const all = { ...m.nodes };
    for (const [id, { choices, ...change }] of Object.entries(nodes)) {
      const node = all[id];
      all[id] = { ...node, ...change, choices: node.choices?.map((c) => ({ ...c, ...choices?.[c.id] })) };
    }
    v = { ...m, ...words, nodes: all, daytime: false };
    made.set(m.id, v);
  }
  return v;
}

export const missionsNow = (locationId: string, night: boolean) => missionsAt(locationId).map((m) => forTime(m, night));

/** Every evening version, for checking and recording them */
export const EVENINGS: WorldMission[] = MISSIONS.filter((m) => EVENING[m.id]).map((m) => forTime(m, true));
