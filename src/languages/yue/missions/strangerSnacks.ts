import { WorldMission } from '@/features/world/types';

/**
 * Out on the street in Mong Kok: a woman tells you to try the fish balls at the stall, and asks if you eat spicy
 * food. Played with whichever woman you stopped on the pavement. Uses Units 2, 7 and 16 (試吓, 好食, 辣, 中意).
 * No recommended lesson: it's found on the street, not suggested after a lesson.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const strangerSnacks: WorldMission = {
  id: 'street-try-the-snacks',
  title: 'Try the Fish Balls',
  locationId: 'pavement-mongkok',
  description: 'Someone on the street tells you which snack to try.',
  difficulty: 'Beginner',
  requiredVocabularyIds: ['si', 'haaBit', 'housik', 'zanhai', 'laat', 'zungji', 'siusiu', 'doze', 'baaibaai'],
  startNodeId: 'tip',
  completionMessage: 'Yum! You got a snack tip from a stranger, in Cantonese.',
  review: 'draft',
  nodes: {
    tip: {
      id: 'tip',
      speakerId: 'stranger-f',
      expression: 'happy',
      line: { target: '呢度啲魚蛋好好食㗎！你試吓啦！', roman: 'ni1 dou6 di1 jyu4 daan2 hou2 hou2 sik6 gaa3! nei5 si3 haa5 laa1!', english: 'The fish balls here are really tasty! Give them a try!' },
      choices: [
        {
          id: 'tip-really',
          target: '真係？我試吓！',
          roman: 'zan1 hai6? ngo5 si3 haa5!',
          english: 'Really? I’ll try them!',
          isAppropriate: true,
          nextNodeId: 'spicy',
          wordIds: ['zanhai', 'ngo', 'si', 'haaBit'],
        },
        {
          id: 'tip-thanks',
          target: '好呀，多謝！',
          roman: 'hou2 aa3, do1 ze6!',
          english: 'OK, thank you!',
          isAppropriate: true,
          nextNodeId: 'spicy',
          wordIds: ['hou', 'doze'],
        },
        {
          id: 'tip-upstairs',
          target: '我住喺樓上。',
          roman: 'ngo5 zyu6 hai2 lau4 soeng6.',
          english: 'I live upstairs.',
          isAppropriate: false,
          feedback: 'She’s telling you about a snack! Try 真係？我試吓！ (Really? I’ll try them!)',
          wordIds: ['ngo', 'zyu', 'hai2', 'lausoeng'],
        },
      ],
    },
    spicy: {
      id: 'spicy',
      speakerId: 'stranger-f',
      expression: 'neutral',
      line: { target: '你中唔中意食辣呀？', roman: 'nei5 zung1 m4 zung1 ji3 sik6 laat6 aa3?', english: 'Do you like spicy food?' },
      choices: [
        {
          id: 'spicy-yes',
          target: '中意，我好中意食辣。',
          roman: 'zung1 ji3, ngo5 hou2 zung1 ji3 sik6 laat6.',
          english: 'Yes, I love spicy food.',
          isAppropriate: true,
          nextNodeId: 'enjoy',
          wordIds: ['zungji', 'ngo', 'hou', 'sik', 'laat'],
        },
        {
          id: 'spicy-little',
          target: '少少啦。',
          roman: 'siu2 siu2 laa1.',
          english: 'A little.',
          isAppropriate: true,
          nextNodeId: 'enjoy',
          wordIds: ['siusiu', 'laa'],
        },
        {
          id: 'spicy-weekend',
          target: '我週末去行山。',
          roman: 'ngo5 zau1 mut6 heoi3 haang4 saan1.',
          english: 'I go hiking at the weekend.',
          isAppropriate: false,
          feedback: 'She asked if you like spicy food. Try 少少啦。 (A little.) or 中意，我好中意食辣。',
          wordIds: ['ngo', 'zaumut', 'heoi', 'haangsaan'],
        },
      ],
    },
    enjoy: {
      id: 'enjoy',
      speakerId: 'stranger-f',
      expression: 'happy',
      line: { target: '咁你一定要試吓呀！拜拜！', roman: 'gam2 nei5 jat1 ding6 jiu3 si3 haa5 aa3! baai1 baai3!', english: 'Then you have to try them! Bye!' },
      choices: [
        {
          id: 'enjoy-thanks',
          target: '多謝！拜拜！',
          roman: 'do1 ze6! baai1 baai3!',
          english: 'Thank you! Bye!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['doze', 'baaibaai'],
        },
        {
          id: 'enjoy-bye',
          target: '拜拜！',
          roman: 'baai1 baai3!',
          english: 'Bye!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['baaibaai'],
        },
        {
          id: 'enjoy-bill',
          target: '唔該，埋單！',
          roman: 'm4 goi1, maai4 daan1!',
          english: 'The bill, please!',
          isAppropriate: false,
          feedback: 'That’s for paying in a restaurant! She’s saying goodbye: say 拜拜！ (or 多謝！拜拜！)',
          wordIds: ['mgoi', 'maaidaan'],
        },
      ],
    },
    bye: {
      id: 'bye',
      speakerId: 'stranger-f',
      expression: 'waving',
      line: { target: '拜拜！', roman: 'baai1 baai3!', english: 'Bye!' },
      isTerminal: true,
    },
  },
};
