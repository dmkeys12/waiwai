import { WorldMission } from '@/features/world/types';

/**
 * Out on the street, Across the harbour: a man runs up with a phone you dropped. Played with whichever man you
 * stopped on the pavement. Uses Units 1, 12 and 15 (係唔係, 嘅, 手機, 小心).
 * No recommended lesson: it's found on the street, not suggested after a lesson.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const strangerPhone: WorldMission = {
  id: 'street-your-phone',
  title: 'Is This Your Phone?',
  locationId: 'pavement-town',
  description: 'Someone on the street has found a phone. Is it yours?',
  difficulty: 'Beginner',
  requiredVocabularyIds: ['mhoujisi', 'saugei', 'ge', 'mgoi', 'saai', 'siusam', 'deitit', 'zaam', 'baaibaai'],
  startNodeId: 'phone',
  completionMessage: 'Phew! You got your phone back, in Cantonese.',
  review: 'draft',
  nodes: {
    phone: {
      id: 'phone',
      speakerId: 'stranger-m',
      expression: 'neutral',
      line: { target: '唔好意思！呢部手機係唔係你嘅呀？', roman: 'm4 hou2 ji3 si1! ni1 bou6 sau2 gei1 hai6 m4 hai6 nei5 ge3 aa3?', english: 'Excuse me! Is this phone yours?' },
      choices: [
        {
          id: 'phone-yes',
          target: '係呀！唔該晒！',
          roman: 'hai6 aa3! m4 goi1 saai3!',
          english: 'Yes! Thanks so much!',
          isAppropriate: true,
          nextNodeId: 'careful',
          wordIds: ['hai', 'mgoi', 'saai'],
        },
        {
          id: 'phone-mine',
          target: '係，係我嘅！多謝你！',
          roman: 'hai6, hai6 ngo5 ge3! do1 ze6 nei5!',
          english: 'Yes, it’s mine! Thank you!',
          isAppropriate: true,
          nextNodeId: 'careful',
          wordIds: ['hai', 'ngo', 'ge', 'doze', 'nei'],
        },
        {
          id: 'phone-tea',
          target: '我要一杯奶茶。',
          roman: 'ngo5 jiu3 jat1 bui1 naai5 caa4.',
          english: 'I’d like a milk tea.',
          isAppropriate: false,
          feedback: 'He isn’t a waiter! He’s asking if the phone is yours: 係呀！唔該晒！ (Yes! Thanks so much!)',
          wordIds: ['ngo', 'jiu', 'jat', 'bui', 'naaicaa'],
        },
      ],
    },
    careful: {
      id: 'careful',
      speakerId: 'stranger-m',
      expression: 'happy',
      line: { target: '唔使客氣。小心啲呀！', roman: 'm4 sai2 haak3 hei3. siu2 sam1 di1 aa3!', english: 'You’re welcome. Be a bit more careful!' },
      choices: [
        {
          id: 'careful-will',
          target: '好，我會小心。',
          roman: 'hou2, ngo5 wui5 siu2 sam1.',
          english: 'OK, I’ll be careful.',
          isAppropriate: true,
          nextNodeId: 'where',
          wordIds: ['hou', 'ngo', 'wui', 'siusam'],
        },
        {
          id: 'careful-thanks',
          target: '多謝！我會小心啲。',
          roman: 'do1 ze6! ngo5 wui5 siu2 sam1 di1.',
          english: 'Thanks! I’ll be more careful.',
          isAppropriate: true,
          nextNodeId: 'where',
          wordIds: ['doze', 'ngo', 'wui', 'siusam', 'di'],
        },
        {
          id: 'careful-angry',
          target: '我好嬲！',
          roman: 'ngo5 hou2 nau1!',
          english: 'I’m so angry!',
          isAppropriate: false,
          feedback: 'He was being kind, so no need to be angry! Try 好，我會小心。 (OK, I’ll be careful.)',
          wordIds: ['ngo', 'hou', 'nau'],
        },
      ],
    },
    where: {
      id: 'where',
      speakerId: 'stranger-m',
      expression: 'neutral',
      line: { target: '你去搭地鐵呀？', roman: 'nei5 heoi3 daap3 dei6 tit3 aa3?', english: 'Are you off to get the MTR?' },
      choices: [
        {
          id: 'where-mtr',
          target: '係呀，我去地鐵站。',
          roman: 'hai6 aa3, ngo5 heoi3 dei6 tit3 zaam6.',
          english: 'Yes, I’m going to the MTR station.',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['hai', 'ngo', 'heoi', 'deitit', 'zaam'],
        },
        {
          id: 'where-home',
          target: '唔係，我返屋企。',
          roman: 'm4 hai6, ngo5 faan1 uk1 kei2.',
          english: 'No, I’m going home.',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['mhai', 'ngo', 'faan1', 'ukkei'],
        },
        {
          id: 'where-name',
          target: '我叫阿明。',
          roman: 'ngo5 giu3 aa3 ming4.',
          english: 'I’m called Ah Ming.',
          isAppropriate: false,
          feedback: 'He asked where you’re going, not your name. Try 係呀，我去地鐵站。 (Yes, I’m going to the MTR station.)',
          wordIds: ['ngo', 'giu', 'aaming'],
        },
      ],
    },
    bye: {
      id: 'bye',
      speakerId: 'stranger-m',
      expression: 'waving',
      line: { target: '好，拜拜！', roman: 'hou2, baai1 baai3!', english: 'OK, bye!' },
      isTerminal: true,
    },
  },
};
