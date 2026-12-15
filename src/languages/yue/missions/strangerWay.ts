import { WorldMission } from '@/features/world/types';

/**
 * Out on the street: you stop a man in the Neighbourhood to ask the way to the MTR station. Played with whichever
 * man you stopped on the pavement. Uses Units 6 and 9 (喺邊度, 遠, 近), and the two kinds of thanks from Unit 1.
 * No recommended lesson: it's found on the street, not suggested after a lesson.
 * DRAFT: all Cantonese here needs native-speaker review.
 */
export const strangerWay: WorldMission = {
  id: 'street-way-to-mtr',
  title: 'The Way to the MTR',
  locationId: 'pavement-neighbourhood',
  description: 'Stop someone on the street and ask the way to the MTR station.',
  difficulty: 'Beginner',
  requiredVocabularyIds: ['mhoujisi', 'deitit', 'zaam', 'bindou', 'jyun', 'kan', 'fanzung', 'mgoi', 'saai', 'msaihaakhei'],
  startNodeId: 'stop',
  completionMessage: 'Great! You asked a stranger the way, in Cantonese.',
  review: 'draft',
  nodes: {
    stop: {
      id: 'stop',
      speakerId: 'stranger-m',
      expression: 'neutral',
      line: { target: '係？有咩事呀？', roman: 'hai6? jau5 me1 si6 aa3?', english: 'Yes? Can I help?' },
      choices: [
        {
          id: 'stop-sorry',
          target: '唔好意思，地鐵站喺邊度呀？',
          roman: 'm4 hou2 ji3 si1, dei6 tit3 zaam6 hai2 bin1 dou6 aa3?',
          english: 'Excuse me, where’s the MTR station?',
          isAppropriate: true,
          nextNodeId: 'there',
          wordIds: ['mhoujisi', 'deitit', 'zaam', 'hai2', 'bindou'],
        },
        {
          id: 'stop-mgoi',
          target: '唔該，地鐵站喺邊度呀？',
          roman: 'm4 goi1, dei6 tit3 zaam6 hai2 bin1 dou6 aa3?',
          english: 'Excuse me, where’s the MTR station?',
          isAppropriate: true,
          nextNodeId: 'there',
          wordIds: ['mgoi', 'deitit', 'zaam', 'hai2', 'bindou'],
        },
        {
          id: 'stop-price',
          target: '呢個幾多錢呀？',
          roman: 'ni1 go3 gei2 do1 cin2 aa3?',
          english: 'How much is this?',
          isAppropriate: false,
          feedback: 'He isn’t selling anything! Ask where the station is: 地鐵站喺邊度呀？',
          wordIds: ['nigo', 'geido', 'cin'],
        },
      ],
    },
    there: {
      id: 'there',
      speakerId: 'stranger-m',
      expression: 'pointing',
      line: { target: '地鐵站？喺嗰度。', roman: 'dei6 tit3 zaam6? hai2 go2 dou6.', english: 'The MTR station? It’s over there.' },
      choices: [
        {
          id: 'there-far',
          target: '遠唔遠呀？',
          roman: 'jyun5 m4 jyun5 aa3?',
          english: 'Is it far?',
          isAppropriate: true,
          nextNodeId: 'near',
          wordIds: ['jyun', 'm'],
        },
        {
          id: 'there-near',
          target: '近唔近呀？',
          roman: 'kan5 m4 kan5 aa3?',
          english: 'Is it close?',
          isAppropriate: true,
          nextNodeId: 'near',
          wordIds: ['kan', 'm'],
        },
        {
          id: 'there-toilet',
          target: '洗手間喺邊度呀？',
          roman: 'sai2 sau2 gaan1 hai2 bin1 dou6 aa3?',
          english: 'Where’s the toilet?',
          isAppropriate: false,
          feedback: 'You wanted the station, not the toilet! Ask if it’s far: 遠唔遠呀？ (Is it far?)',
          wordIds: ['saisaugaan', 'hai2', 'bindou'],
        },
      ],
    },
    near: {
      id: 'near',
      speakerId: 'stranger-m',
      expression: 'happy',
      line: { target: '唔遠，好近㗎，五分鐘。', roman: 'm4 jyun5, hou2 kan5 gaa3, ng5 fan1 zung1.', english: 'Not far, it’s really close. Five minutes.' },
      choices: [
        {
          id: 'near-thanks',
          target: '唔該晒！',
          roman: 'm4 goi1 saai3!',
          english: 'Thanks so much!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['mgoi', 'saai'],
        },
        {
          id: 'near-mgoi',
          target: '唔該！',
          roman: 'm4 goi1!',
          english: 'Thanks!',
          isAppropriate: true,
          nextNodeId: 'bye',
          wordIds: ['mgoi'],
        },
        {
          id: 'near-doze',
          target: '多謝晒！',
          roman: 'do1 ze6 saai3!',
          english: 'Thank you so much! (for a gift)',
          isAppropriate: false,
          feedback: '多謝 is for gifts and compliments. When someone helps you, like giving directions, say 唔該晒！',
          wordIds: ['doze', 'saai'],
        },
      ],
    },
    bye: {
      id: 'bye',
      speakerId: 'stranger-m',
      expression: 'waving',
      line: { target: '唔使客氣！拜拜！', roman: 'm4 sai2 haak3 hei3! baai1 baai3!', english: 'You’re welcome! Bye!' },
      isTerminal: true,
    },
  },
};
