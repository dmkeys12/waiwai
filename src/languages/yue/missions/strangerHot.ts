import { WorldMission } from '@/features/world/types';

/**
 * Out on the island: a man chats about the heat, and tells you to drink some water. Played with whichever man you
 * stopped on the pavement. Uses Units 8, 13 and 15 (熱, 真係, 咗, 未, 買).
 * No recommended lesson: it's found on the street, not suggested after a lesson.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const strangerHot: WorldMission = {
  id: 'street-hot-day',
  title: 'What a Hot Day',
  locationId: 'pavement-island',
  description: 'Someone on the island chats with you about the heat.',
  difficulty: 'Beginner',
  requiredVocabularyIds: ['gamjat', 'jit', 'haimai', 'zanhai', 'jam', 'seoi2', 'zo', 'mei', 'maai5', 'siusam', 'baaibaai'],
  startNodeId: 'hot',
  completionMessage: 'Nice! You made small talk with a stranger, in Cantonese.',
  review: 'draft',
  nodes: {
    hot: {
      id: 'hot',
      speakerId: 'stranger-m',
      expression: 'happy',
      line: { target: '今日好熱呀，係咪？', roman: 'gam1 jat6 hou2 jit6 aa3, hai6 mai6?', english: 'It’s so hot today, isn’t it?' },
      choices: [
        {
          id: 'hot-yes',
          target: '係呀，好熱！',
          roman: 'hai6 aa3, hou2 jit6!',
          english: 'Yes, it’s so hot!',
          isAppropriate: true,
          nextNodeId: 'water',
          wordIds: ['hai', 'hou', 'jit'],
        },
        {
          id: 'hot-really',
          target: '係呀，真係好熱！',
          roman: 'hai6 aa3, zan1 hai6 hou2 jit6!',
          english: 'Yes, it’s really hot!',
          isAppropriate: true,
          nextNodeId: 'water',
          wordIds: ['hai', 'zanhai', 'hou', 'jit'],
        },
        {
          id: 'hot-cold',
          target: '今日好凍。',
          roman: 'gam1 jat6 hou2 dung3.',
          english: 'It’s really cold today.',
          isAppropriate: false,
          feedback: 'Look at the sun! It’s a hot day. Agree with him: 係呀，好熱！ (Yes, it’s so hot!)',
          wordIds: ['gamjat', 'hou', 'dung'],
        },
      ],
    },
    water: {
      id: 'water',
      speakerId: 'stranger-m',
      expression: 'neutral',
      line: { target: '你飲咗水未呀？', roman: 'nei5 jam2 zo2 seoi2 mei6 aa3?', english: 'Have you had some water?' },
      choices: [
        {
          id: 'water-yes',
          target: '飲咗喇，多謝！',
          roman: 'jam2 zo2 laa3, do1 ze6!',
          english: 'Yes, I have, thanks!',
          isAppropriate: true,
          nextNodeId: 'careful',
          wordIds: ['jam', 'zo', 'laaNow', 'doze'],
        },
        {
          id: 'water-not-yet',
          target: '未呀，我而家去買水。',
          roman: 'mei6 aa3, ngo5 ji4 gaa1 heoi3 maai5 seoi2.',
          english: 'Not yet, I’m going to buy some now.',
          isAppropriate: true,
          nextNodeId: 'careful',
          wordIds: ['mei', 'ngo', 'jigaa', 'heoi', 'maai5', 'seoi2'],
        },
        {
          id: 'water-english',
          target: '我唔識講英文。',
          roman: 'ngo5 m4 sik1 gong2 jing1 man2.',
          english: 'I can’t speak English.',
          isAppropriate: false,
          feedback: 'He asked if you’ve had some water. Try 飲咗喇，多謝！ (Yes, I have, thanks!) or 未呀，我而家去買水。',
          wordIds: ['ngo', 'm', 'sik1', 'gong', 'jingman'],
        },
      ],
    },
    careful: {
      id: 'careful',
      speakerId: 'stranger-m',
      expression: 'happy',
      line: { target: '咁熱，要飲多啲水呀！', roman: 'gam3 jit6, jiu3 jam2 do1 di1 seoi2 aa3!', english: 'In this heat, you should drink more water!' },
      choices: [
        {
          id: 'careful-ok',
          target: '好，多謝！拜拜！',
          roman: 'hou2, do1 ze6! baai1 baai3!',
          english: 'OK, thanks! Bye!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['hou', 'doze', 'baaibaai'],
        },
        {
          id: 'careful-bye',
          target: '知道！拜拜！',
          roman: 'zi1 dou3! baai1 baai3!',
          english: 'Will do! Bye!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['baaibaai'],
        },
        {
          id: 'careful-tea',
          target: '我要一杯熱奶茶。',
          roman: 'ngo5 jiu3 jat1 bui1 jit6 naai5 caa4.',
          english: 'I’d like a hot milk tea.',
          isAppropriate: false,
          feedback: 'He isn’t a waiter, and a hot drink is the last thing you need! Try 好，多謝！拜拜！ (OK, thanks! Bye!)',
          wordIds: ['ngo', 'jiu', 'jat', 'bui', 'jit', 'naaicaa'],
        },
      ],
    },
    bye: {
      id: 'bye',
      speakerId: 'stranger-m',
      expression: 'waving',
      line: { target: '拜拜！', roman: 'baai1 baai3!', english: 'Bye!' },
      isTerminal: true,
    },
  },
};
