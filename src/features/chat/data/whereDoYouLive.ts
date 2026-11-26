import type { Conversation } from '../types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const whereDoYouLive: Conversation = {
  id: 'where-do-you-live',
  title: 'Where Do You Live?',
  description: 'Kit is flat hunting and wants to know about your place.',
  scenario:
    'Kit, your colleague, is looking for a new flat and messages to ask about where you live: the area, your floor, the neighbours. Tell him about your home, and maybe invite him round.',
  difficulty: 'beginner_plus',
  characterId: 'kit',
  estimatedMinutes: 4,
  contentVersion: 1,
  learningObjectives: ['Say where you live', 'Describe your flat', 'Talk about your neighbours', 'Invite someone round'],
  keyPhrases: [
    { cantonese: '我住喺香港。', jyutping: 'ngo5 zyu6 hai2 hoeng1 gong2.', english: 'I live in Hong Kong.' },
    { cantonese: '我住八樓。', jyutping: 'ngo5 zyu6 baat3 lau2.', english: 'I live on the eighth floor.' },
    { cantonese: '樓上好嘈！', jyutping: 'lau4 soeng6 hou2 cou4!', english: 'It’s really noisy upstairs!' },
  ],
  requiredUnitId: 'u17',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'message',
      messages: [
        { cantonese: '喂！我想搬屋。', jyutping: 'wai3! ngo5 soeng2 bun1 uk1.', english: 'Hey! I want to move flat.' },
        { cantonese: '你住喺邊度㗎？', jyutping: 'nei5 zyu6 hai2 bin1 dou6 gaa3?', english: 'Where do you live?' },
      ],
      replies: [
        { id: 'place', cantonese: '我住喺{place}。', jyutping: 'ngo5 zyu6 hai2 {place}.', english: 'I live in {place}.', intent: 'say_place', valid: true, nextNodeId: 'like' },
        { id: 'near', cantonese: '我住喺地鐵站隔籬。', jyutping: 'ngo5 zyu6 hai2 dei6 tit3 zaam6 gaak3 lei4.', english: 'I live next to the MTR station.', intent: 'say_place', valid: true, nextNodeId: 'like' },
        {
          id: 'job',
          cantonese: '我做{job}。',
          jyutping: 'ngo5 zou6 {job}.',
          english: 'I’m {job}.',
          intent: 'off_topic',
          valid: false,
          feedback: 'He asked where you live (住喺邊度). Say 我住喺… (I live in…).',
        },
      ],
    },
    like: {
      id: 'like',
      type: 'branch',
      messages: [{ cantonese: '你間屋大唔大㗎？', jyutping: 'nei5 gaan1 uk1 daai6 m4 daai6 gaa3?', english: 'Is your flat big?' }],
      replies: [
        { id: 'small', cantonese: '好細，廚房好窄。', jyutping: 'hou2 sai3, cyu4 fong2 hou2 zaak3.', english: 'Really small, the kitchen’s cramped.', intent: 'small_flat', valid: true, nextNodeId: 'floor' },
        { id: 'ok', cantonese: '幾大，有兩間房。', jyutping: 'gei2 daai6, jau5 loeng5 gaan1 fong2.', english: 'Quite big, it has two bedrooms.', intent: 'big_flat', valid: true, nextNodeId: 'floor' },
      ],
    },
    floor: {
      id: 'floor',
      type: 'assessment',
      messages: [{ cantonese: '你住幾樓呀？', jyutping: 'nei5 zyu6 gei2 lau2 aa3?', english: 'Which floor do you live on?' }],
      replies: [
        { id: 'eight', cantonese: '我住八樓。', jyutping: 'ngo5 zyu6 baat3 lau2.', english: 'I live on the eighth floor.', intent: 'say_floor', valid: true, nextNodeId: 'neighbours' },
        { id: 'twenty', cantonese: '二十樓，好高㗎！', jyutping: 'ji6 sap6 lau2, hou2 gou1 gaa3!', english: 'The twentieth, it’s really high up!', intent: 'say_floor', valid: true, nextNodeId: 'neighbours' },
        {
          id: 'time',
          cantonese: '八點。',
          jyutping: 'baat3 dim2.',
          english: 'Eight o’clock.',
          intent: 'wrong_question',
          valid: false,
          feedback: '點 is o’clock. He asked which floor (幾樓), so say 八樓 (the eighth floor).',
        },
      ],
    },
    neighbours: {
      id: 'neighbours',
      type: 'branch',
      messages: [{ cantonese: '啲鄰居好唔好呀？', jyutping: 'di1 leon4 geoi1 hou2 m4 hou2 aa3?', english: 'Are the neighbours nice?' }],
      replies: [
        { id: 'nice', cantonese: '好好，隔籬個婆婆好好人。', jyutping: 'hou2 hou2, gaak3 lei4 go3 po4 po2 hou2 hou2 jan4.', english: 'Very nice, the old lady next door is lovely.', intent: 'nice_neighbours', valid: true, nextNodeId: 'visit' },
        { id: 'noisy', cantonese: '麻麻哋，樓上好嘈！', jyutping: 'maa4 maa4 dei2, lau4 soeng6 hou2 cou4!', english: 'So-so, it’s really noisy upstairs!', intent: 'noisy_neighbours', valid: true, nextNodeId: 'noisy' },
      ],
    },
    noisy: {
      id: 'noisy',
      type: 'message',
      messages: [{ cantonese: '哈哈，香港啲樓都係咁㗎。', jyutping: 'haa1 haa1, hoeng1 gong2 di1 lau4 dou1 hai6 gam2 gaa3.', english: 'Haha, Hong Kong flats are all like that.' }],
      nextNodeId: 'visit',
    },
    visit: {
      id: 'visit',
      type: 'assessment',
      messages: [{ cantonese: '我可唔可以嚟睇吓你間屋呀？', jyutping: 'ngo5 ho2 m4 ho2 ji5 lai4 tai2 haa5 nei5 gaan1 uk1 aa3?', english: 'Could I come and see your flat?' }],
      replies: [
        { id: 'sure', cantonese: '好呀，星期六嚟啦！', jyutping: 'hou2 aa3, sing1 kei4 luk6 lai4 laa1!', english: 'Sure, come on Saturday!', intent: 'invite', valid: true, nextNodeId: 'end' },
        { id: 'downstairs', cantonese: '得，我喺樓下等你。', jyutping: 'dak1, ngo5 hai2 lau4 haa6 dang2 nei5.', english: 'OK, I’ll wait for you downstairs.', intent: 'invite', valid: true, nextNodeId: 'end' },
        {
          id: 'leave',
          cantonese: '我走喇，拜拜！',
          jyutping: 'ngo5 zau2 laa3, baai1 baai3!',
          english: 'I’m off now, bye!',
          intent: 'leave',
          valid: false,
          feedback: 'He asked if he can come and see your flat. Say yes: 好呀，星期六嚟啦!',
        },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ cantonese: '正！唔該晒！到時見！', jyutping: 'zeng3! m4 goi1 saai3! dou3 si4 gin3!', english: 'Great! Thanks so much! See you then!' }],
    },
  },
};
