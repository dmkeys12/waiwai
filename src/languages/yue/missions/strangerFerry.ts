import { WorldMission } from '@/features/world/types';

/**
 * Out on the island: a woman asks you when the next ferry leaves, and where you're off to. Played with whichever
 * woman you stopped on the pavement. Uses Units 6, 7, 9 and 17 (下一班, 幾點, 分鐘, 行山).
 * No recommended lesson: it's found on the street, not suggested after a lesson.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const strangerFerry: WorldMission = {
  id: 'street-next-ferry',
  title: 'When’s the Next Ferry?',
  locationId: 'pavement-island',
  description: 'Someone on the island asks you when the next ferry leaves.',
  difficulty: 'Beginner',
  requiredVocabularyIds: ['mhoujisi', 'haaNext', 'dim', 'bun', 'zung', 'fanzung', 'haangsaan', 'ukkei', 'baaibaai'],
  startNodeId: 'ask',
  completionMessage: 'Great! You helped a stranger catch the ferry, in Cantonese.',
  review: 'draft',
  nodes: {
    ask: {
      id: 'ask',
      speakerId: 'stranger-f',
      expression: 'confused',
      line: { target: '唔好意思，下一班船幾點呀？', roman: 'm4 hou2 ji3 si1, haa6 jat1 baan1 syun4 gei2 dim2 aa3?', english: 'Excuse me, what time is the next ferry?' },
      choices: [
        {
          id: 'ask-time',
          target: '四點半。',
          roman: 'sei3 dim2 bun3.',
          english: 'Half past four.',
          isAppropriate: true,
          nextNodeId: 'wait',
          wordIds: ['sei', 'dim', 'bun'],
        },
        {
          id: 'ask-next',
          target: '下一班船四點半。',
          roman: 'haa6 jat1 baan1 syun4 sei3 dim2 bun3.',
          english: 'The next ferry is at half past four.',
          isAppropriate: true,
          nextNodeId: 'wait',
          wordIds: ['haaNext', 'jat', 'sei', 'dim', 'bun'],
        },
        {
          id: 'ask-people',
          target: '四個人。',
          roman: 'sei3 go3 jan4.',
          english: 'Four people.',
          isAppropriate: false,
          feedback: 'That’s how many people, like when you book a table! She asked the time of the next ferry. Try 四點半。 (Half past four.)',
          wordIds: ['sei', 'go', 'jan'],
        },
      ],
    },
    wait: {
      id: 'wait',
      speakerId: 'stranger-f',
      expression: 'neutral',
      line: { target: '四點半？咁仲有幾耐呀？', roman: 'sei3 dim2 bun3? gam2 zung6 jau5 gei2 noi6 aa3?', english: 'Half past four? So how long is there to go?' },
      choices: [
        {
          id: 'wait-ten',
          target: '仲有十分鐘。',
          roman: 'zung6 jau5 sap6 fan1 zung1.',
          english: 'Ten more minutes.',
          isAppropriate: true,
          nextNodeId: 'going',
          wordIds: ['zung', 'jau', 'sap', 'fanzung'],
        },
        {
          id: 'wait-short',
          target: '十分鐘。',
          roman: 'sap6 fan1 zung1.',
          english: 'Ten minutes.',
          isAppropriate: true,
          nextNodeId: 'going',
          wordIds: ['sap', 'fanzung'],
        },
        {
          id: 'wait-price',
          target: '十蚊。',
          roman: 'sap6 man1.',
          english: 'Ten dollars.',
          isAppropriate: false,
          feedback: 'That’s a price! She asked how long there is to go. Try 仲有十分鐘。 (Ten more minutes.)',
          wordIds: ['sap', 'man'],
        },
      ],
    },
    going: {
      id: 'going',
      speakerId: 'stranger-f',
      expression: 'happy',
      line: { target: '好，唔該晒！你都去搭船呀？', roman: 'hou2, m4 goi1 saai3! nei5 dou1 heoi3 daap3 syun4 aa3?', english: 'Great, thanks so much! Are you getting the ferry too?' },
      choices: [
        {
          id: 'going-hike',
          target: '唔係，我去行山。',
          roman: 'm4 hai6, ngo5 heoi3 haang4 saan1.',
          english: 'No, I’m going hiking.',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['mhai', 'ngo', 'heoi', 'haangsaan'],
        },
        {
          id: 'going-home',
          target: '係呀，我返屋企。',
          roman: 'hai6 aa3, ngo5 faan1 uk1 kei2.',
          english: 'Yes, I’m going home.',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['hai', 'ngo', 'faan1', 'ukkei'],
        },
        {
          id: 'going-eat',
          target: '我鍾意食飯。',
          roman: 'ngo5 zung1 ji3 sik6 faan6.',
          english: 'I like eating.',
          isAppropriate: false,
          feedback: 'She asked if you’re getting the ferry too. Try 係呀，我返屋企。 (Yes, I’m going home.) or 唔係，我去行山。',
          wordIds: ['ngo', 'zungji', 'sik', 'faan'],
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
