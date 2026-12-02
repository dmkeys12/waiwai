import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const runningLate: Conversation = {
  id: 'running-late',
  kind: 'call',
  title: 'Running Late',
  description: 'You’re late. Kit calls to find you.',
  scenario:
    'You were meant to meet Kit at seven to see a film, and you’re still on your way. Your phone rings: it’s Kit. Answer with 喂, say sorry, and tell him when you’ll get there.',
  difficulty: 'beginner_plus',
  characterId: 'kit',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Answer the phone with 喂', 'Say where you are', 'Apologise for being late', 'Say when you’ll arrive'],
  keyPhrases: [
    { target: '我喺地鐵站。', roman: 'ngo5 hai2 dei6 tit3 zaam6.', english: 'I’m at the MTR station.' },
    { target: '對唔住！', roman: 'deoi3 m4 zyu6!', english: 'Sorry!' },
    { target: '一陣見！', roman: 'jat1 zan6 gin3!', english: 'See you soon!' },
  ],
  requiredUnitId: 'u14',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'message',
      messages: [{ target: '喂，係我呀，阿傑。你喺邊呀？', roman: 'wai3, hai6 ngo5 aa3, aa3 git6. nei5 hai2 bin1 aa3?', english: 'Hey, it’s me, Kit. Where are you?' }],
      replies: [
        { id: 'mtr', target: '我喺地鐵站。', roman: 'ngo5 hai2 dei6 tit3 zaam6.', english: 'I’m at the MTR station.', intent: 'say_where', valid: true, nextNodeId: 'late' },
        { id: 'bus', target: '我喺巴士度。', roman: 'ngo5 hai2 baa1 si2 dou6.', english: 'I’m on the bus.', intent: 'say_where', valid: true, nextNodeId: 'late' },
        {
          id: 'happy',
          target: '我好開心。',
          roman: 'ngo5 hou2 hoi1 sam1.',
          english: 'I’m really happy.',
          intent: 'off_topic',
          valid: false,
          feedback: 'He asked where you are (你喺邊). Tell him: 我喺地鐵站 (I’m at the MTR station).',
        },
      ],
    },
    late: {
      id: 'late',
      type: 'assessment',
      messages: [{ target: '我哋約咗七點㗎，你遲到喇！', roman: 'ngo5 dei6 joek3 zo2 cat1 dim2 gaa3, nei5 ci4 dou3 laa3!', english: 'We said seven, you’re late!' }],
      replies: [
        { id: 'sorry', target: '對唔住！', roman: 'deoi3 m4 zyu6!', english: 'Sorry!', intent: 'apologise', valid: true, nextNodeId: 'when' },
        {
          id: 'busy',
          target: '對唔住，好多人呀。',
          roman: 'deoi3 m4 zyu6, hou2 do1 jan4 aa3.',
          english: 'Sorry, it’s really busy.',
          intent: 'apologise_reason',
          valid: true,
          nextNodeId: 'when',
        },
        {
          id: 'thanks',
          target: '唔該。',
          roman: 'm4 goi1.',
          english: 'Thanks.',
          intent: 'wrong_politeness',
          valid: false,
          feedback: '唔該 is thanks. You’re the one who’s late, so say sorry: 對唔住!',
        },
      ],
    },
    when: {
      id: 'when',
      type: 'assessment',
      messages: [{ target: '你幾時到呀？', roman: 'nei5 gei2 si4 dou3 aa3?', english: 'When will you get here?' }],
      replies: [
        { id: 'ten', target: '十分鐘。', roman: 'sap6 fan1 zung1.', english: 'Ten minutes.', intent: 'say_when', valid: true, nextNodeId: 'wait' },
        { id: 'half', target: '我七點半到。', roman: 'ngo5 cat1 dim2 bun3 dou3.', english: 'I’ll be there at half past seven.', intent: 'say_when', valid: true, nextNodeId: 'wait' },
        {
          id: 'yesterday',
          target: '我琴日到咗。',
          roman: 'ngo5 kam4 jat6 dou3 zo2.',
          english: 'I arrived yesterday.',
          intent: 'wrong_time',
          valid: false,
          feedback: '琴日 is yesterday. He asked when you’ll get there (幾時到): say 十分鐘 (ten minutes).',
        },
      ],
    },
    wait: {
      id: 'wait',
      type: 'branch',
      messages: [{ target: '好，我喺戲院門口等你。', roman: 'hou2, ngo5 hai2 hei3 jyun2 mun4 hau2 dang2 nei5.', english: 'OK, I’ll wait for you at the cinema entrance.' }],
      replies: [
        { id: 'soon', target: '好，一陣見！', roman: 'hou2, jat1 zan6 gin3!', english: 'OK, see you soon!', intent: 'goodbye', valid: true, nextNodeId: 'end' },
        { id: 'thanks', target: '唔該晒！', roman: 'm4 goi1 saai3!', english: 'Thanks so much!', intent: 'thank', valid: true, nextNodeId: 'end' },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ target: '快啲啦！拜拜！', roman: 'faai3 di1 laa1! baai1 baai3!', english: 'Hurry up! Bye!' }],
    },
  },
};
