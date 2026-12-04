import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const taxiHere: Conversation = {
  id: 'taxi-here',
  kind: 'call',
  title: 'Your Taxi’s Here',
  description: 'The taxi driver can’t find you.',
  scenario:
    'You’ve booked a taxi, and now your phone is ringing: it’s the driver, Lai Sifu, and he can’t see you. Answer with 喂, tell him where you are, and follow his directions. Listen carefully and reply out loud.',
  difficulty: 'beginner_plus',
  characterId: 'laisifu',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say where you are', 'Ask if it’s far', 'Follow directions', 'Say where you’re going'],
  keyPhrases: [
    { target: '我喺地鐵站。', roman: 'ngo5 hai2 dei6 tit3 zaam6.', english: 'I’m at the MTR station.' },
    { target: '遠唔遠呀？', roman: 'jyun5 m4 jyun5 aa3?', english: 'Is it far?' },
    { target: '我去機場，唔該。', roman: 'ngo5 heoi3 gei1 coeng4, m4 goi1.', english: 'To the airport, please.' },
  ],
  requiredUnitId: 'u9',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'assessment',
      messages: [
        { target: '喂？我係的士司機呀。', roman: 'wai2? ngo5 hai6 dik1 si2 si1 gei1 aa3.', english: 'Hello? It’s your taxi driver.' },
        { target: '你喺邊度呀？', roman: 'nei5 hai2 bin1 dou6 aa3?', english: 'Where are you?' },
      ],
      replies: [
        { id: 'mtr', target: '我喺地鐵站。', roman: 'ngo5 hai2 dei6 tit3 zaam6.', english: 'I’m at the MTR station.', intent: 'say_where', valid: true, nextNodeId: 'seven' },
        { id: 'bus', target: '我喺巴士站。', roman: 'ngo5 hai2 baa1 si2 zaam6.', english: 'I’m at the bus stop.', intent: 'say_where', valid: true, nextNodeId: 'seven' },
        {
          id: 'taxi',
          target: '我搭的士。',
          roman: 'ngo5 daap3 dik1 si2.',
          english: 'I’m taking a taxi.',
          intent: 'off_topic',
          valid: false,
          feedback: 'He knows that, he’s your driver! 喺邊度 asks where you are: 我喺地鐵站.',
        },
      ],
    },
    seven: {
      id: 'seven',
      type: 'assessment',
      messages: [
        { target: '我喺七仔門口。', roman: 'ngo5 hai2 cat1 zai2 mun4 hau2.', english: 'I’m outside the 7-Eleven.' },
        { target: '你過嚟啦！', roman: 'nei5 gwo3 lei4 laa1!', english: 'Come over!' },
      ],
      replies: [
        { id: 'far', target: '遠唔遠呀？', roman: 'jyun5 m4 jyun5 aa3?', english: 'Is it far?', intent: 'ask_far', valid: true, nextNodeId: 'way', note: 'Everyone in Hong Kong calls 7-Eleven 七仔, “little seven”.' },
        { id: 'ok-far', target: '好，遠唔遠呀？', roman: 'hou2, jyun5 m4 jyun5 aa3?', english: 'OK, is it far?', intent: 'ask_far', valid: true, nextNodeId: 'way' },
        {
          id: 'arrived',
          target: '我到咗。',
          roman: 'ngo5 dou3 zo2.',
          english: 'I’m here.',
          intent: 'not_yet',
          valid: false,
          feedback: 'You’re not there yet! Ask if it’s far: 遠唔遠呀？',
        },
      ],
    },
    way: {
      id: 'way',
      type: 'assessment',
      messages: [{ target: '好近！直行，轉左。', roman: 'hou2 kan5! zik6 haang4, zyun3 zo2.', english: 'It’s really close! Go straight on, then turn left.' }],
      replies: [
        { id: 'walk', target: '好，我行路過嚟。', roman: 'hou2, ngo5 haang4 lou6 gwo3 lei4.', english: 'OK, I’ll walk over.', intent: 'follow', valid: true, nextNodeId: 'see' },
        { id: 'repeat', target: '直行，轉左。唔該！', roman: 'zik6 haang4, zyun3 zo2. m4 goi1!', english: 'Straight on, then left. Thanks!', intent: 'follow', valid: true, nextNodeId: 'see' },
        {
          id: 'right',
          target: '直行，轉右。',
          roman: 'zik6 haang4, zyun3 jau6.',
          english: 'Straight on, then right.',
          intent: 'misheard',
          valid: false,
          feedback: 'Listen again: he said 轉左 (turn left), not 轉右.',
        },
      ],
    },
    see: {
      id: 'see',
      type: 'assessment',
      messages: [{ target: '見到你喇！你去邊度呀？', roman: 'gin3 dou2 nei5 laa3! nei5 heoi3 bin1 dou6 aa3?', english: 'I can see you! Where are you going?' }],
      replies: [
        { id: 'airport', target: '我去機場，唔該。', roman: 'ngo5 heoi3 gei1 coeng4, m4 goi1.', english: 'To the airport, please.', intent: 'say_destination', valid: true, nextNodeId: 'end' },
        { id: 'tst', target: '去尖沙咀，唔該。', roman: 'heoi3 zim1 saa1 zeoi2, m4 goi1.', english: 'Tsim Sha Tsui, please.', intent: 'say_destination', valid: true, nextNodeId: 'end' },
        {
          id: 'here',
          target: '我喺地鐵站。',
          roman: 'ngo5 hai2 dei6 tit3 zaam6.',
          english: 'I’m at the MTR station.',
          intent: 'off_topic',
          valid: false,
          feedback: 'That’s where you are. 去邊度 asks where you’re going: 我去機場，唔該.',
        },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ target: '好，上車啦！', roman: 'hou2, soeng5 ce1 laa1!', english: 'OK, hop in!' }],
    },
  },
};
