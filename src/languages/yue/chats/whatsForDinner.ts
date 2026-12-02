import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const whatsForDinner: Conversation = {
  id: 'whats-for-dinner',
  title: 'What’s for Dinner?',
  description: 'Pick dinner with Ah Yan.',
  scenario:
    'It’s a chilly evening and your neighbour Ah Yan has just finished work. She messages to see if you want to grab dinner. Food, spice and drinks are all your choice.',
  difficulty: 'beginner_plus',
  characterId: 'ahyan',
  estimatedMinutes: 4,
  contentVersion: 1,
  learningObjectives: ['Answer “have you eaten?”', 'Say what you’d like to eat', 'Talk about spicy food', 'Respond when someone pays'],
  keyPhrases: [
    { target: '你食咗飯未呀？', roman: 'nei5 sik6 zo2 faan6 mei6 aa3?', english: 'Have you eaten yet?' },
    { target: '你想食咩呀？', roman: 'nei5 soeng2 sik6 me1 aa3?', english: 'What do you fancy eating?' },
    { target: '食唔食得辣？', roman: 'sik6 m4 sik6 dak1 laat6?', english: 'Can you eat spicy food?' },
    { target: '呢餐我請！', roman: 'ni1 caan1 ngo5 ceng2!', english: 'This meal’s on me!' },
  ],
  requiredUnitId: 'u4',
  startNodeId: 'eaten',
  review: 'draft',
  nodes: {
    eaten: {
      id: 'eaten',
      type: 'message',
      messages: [{ target: '你食咗飯未呀？', roman: 'nei5 sik6 zo2 faan6 mei6 aa3?', english: 'Have you eaten yet?' }],
      replies: [
        {
          id: 'not-yet',
          target: '未呀，好肚餓呀！',
          roman: 'mei6 aa3, hou2 tou5 ngo6 aa3!',
          english: 'Not yet, I’m starving!',
          intent: 'not_eaten',
          valid: true,
          nextNodeId: 'together',
        },
        {
          id: 'have-eaten',
          target: '食咗喇。',
          roman: 'sik6 zo2 laa3.',
          english: 'I’ve eaten already.',
          intent: 'eaten',
          valid: true,
          nextNodeId: 'keep-me-company',
        },
        {
          id: 'milk-tea',
          target: '我好鍾意飲奶茶。',
          roman: 'ngo5 hou2 zung1 ji3 jam2 naai5 caa4.',
          english: 'I really like milk tea.',
          intent: 'off_topic',
          valid: false,
          feedback: 'She asked if you’ve eaten yet (食咗飯未). Answer 未 (not yet) or 食咗 (I have).',
        },
      ],
    },
    together: {
      id: 'together',
      type: 'message',
      messages: [
        { target: '我都未食！', roman: 'ngo5 dou1 mei6 sik6!', english: 'Me neither!' },
        { target: '一齊去食飯好唔好？', roman: 'jat1 cai4 heoi3 sik6 faan6 hou2 m4 hou2?', english: 'Shall we go and eat together?' },
      ],
      replies: [
        { id: 'yes', target: '好呀！', roman: 'hou2 aa3!', english: 'Yes, let’s!', intent: 'accept', valid: true, nextNodeId: 'what' },
        { id: 'good-idea', target: '好主意！', roman: 'hou2 zyu2 ji3!', english: 'Good idea!', intent: 'accept', valid: true, nextNodeId: 'what' },
        {
          id: 'name',
          target: '我叫阿明。',
          roman: 'ngo5 giu3 aa3 ming4.',
          english: 'I’m Ah Ming.',
          intent: 'give_name',
          valid: false,
          feedback: 'She already knows you! 好唔好 (“good or not good?”) wants a yes or no: 好呀！',
        },
      ],
    },
    'keep-me-company': {
      id: 'keep-me-company',
      type: 'message',
      messages: [
        { target: '唔緊要，陪我食少少啦！', roman: 'm4 gan2 jiu3, pui4 ngo5 sik6 siu2 siu2 laa1!', english: 'Never mind, come and have a little with me!' },
      ],
      nextNodeId: 'what',
    },
    what: {
      id: 'what',
      type: 'branch',
      messages: [{ target: '你想食咩呀？', roman: 'nei5 soeng2 sik6 me1 aa3?', english: 'What do you fancy?' }],
      replies: [
        { id: 'noodles', target: '我想食麵。', roman: 'ngo5 soeng2 sik6 min6.', english: 'I fancy noodles.', intent: 'want_noodles', valid: true, nextNodeId: 'noodles' },
        { id: 'hotpot', target: '我想打邊爐。', roman: 'ngo5 soeng2 daa2 bin1 lou4.', english: 'I fancy hotpot.', intent: 'want_hotpot', valid: true, nextNodeId: 'hotpot' },
        { id: 'you-decide', target: '你話事啦。', roman: 'nei5 waa6 si6 laa1.', english: 'You decide.', intent: 'let_them_choose', valid: true, nextNodeId: 'she-chooses' },
      ],
    },
    noodles: {
      id: 'noodles',
      type: 'message',
      messages: [
        {
          target: '樓下有間雲吞麵好出名㗎！',
          roman: 'lau4 haa6 jau5 gaan1 wan4 tan1 min6 hou2 ceot1 meng2 gaa3!',
          english: 'There’s a famous wonton noodle shop downstairs!',
        },
      ],
      nextNodeId: 'spicy',
    },
    hotpot: {
      id: 'hotpot',
      type: 'message',
      messages: [
        { target: '好呀！今日咁凍，啱晒打邊爐！', roman: 'hou2 aa3! gam1 jat6 gam3 dung3, ngaam1 saai3 daa2 bin1 lou4!', english: 'Yes! It’s so cold today, perfect for hotpot!' },
      ],
      nextNodeId: 'spicy',
    },
    'she-chooses': {
      id: 'she-chooses',
      type: 'message',
      messages: [
        { target: '咁去打邊爐啦！今日好凍。', roman: 'gam2 heoi3 daa2 bin1 lou4 laa1! gam1 jat6 hou2 dung3.', english: 'Let’s have hotpot then! It’s cold today.' },
      ],
      nextNodeId: 'spicy',
    },
    spicy: {
      id: 'spicy',
      type: 'assessment',
      messages: [{ target: '你食唔食得辣㗎？', roman: 'nei5 sik6 m4 sik6 dak1 laat6 gaa3?', english: 'Can you handle spicy food?' }],
      replies: [
        {
          id: 'love-spicy',
          target: '食得，我好鍾意食辣！',
          roman: 'sik6 dak1, ngo5 hou2 zung1 ji3 sik6 laat6!',
          english: 'I can, I love spicy food!',
          intent: 'likes_spicy',
          valid: true,
          nextNodeId: 'spicy-yes',
        },
        {
          id: 'no-spicy',
          target: '食唔得，唔好太辣呀。',
          roman: 'sik6 m4 dak1, m4 hou2 taai3 laat6 aa3.',
          english: 'I can’t. Nothing too spicy, please.',
          intent: 'no_spicy',
          valid: true,
          nextNodeId: 'spicy-no',
        },
        {
          id: 'cold',
          target: '我好凍。',
          roman: 'ngo5 hou2 dung3.',
          english: 'I’m cold.',
          intent: 'off_topic',
          valid: false,
          feedback: '辣 means spicy. 食唔食得辣 asks whether you can eat spicy food: answer 食得 (I can) or 食唔得 (I can’t).',
        },
      ],
    },
    'spicy-yes': {
      id: 'spicy-yes',
      type: 'message',
      messages: [{ target: '正！我都係！', roman: 'zeng3! ngo5 dou1 hai6!', english: 'Great! Me too!' }],
      nextNodeId: 'drink',
    },
    'spicy-no': {
      id: 'spicy-no',
      type: 'message',
      messages: [
        { target: '冇問題，我哋叫唔辣嘅。', roman: 'mou5 man6 tai4, ngo5 dei6 giu3 m4 laat6 ge3.', english: 'No problem, we’ll order the non-spicy one.' },
      ],
      nextNodeId: 'drink',
    },
    drink: {
      id: 'drink',
      type: 'branch',
      messages: [{ target: '你想飲咩呀？', roman: 'nei5 soeng2 jam2 me1 aa3?', english: 'What would you like to drink?' }],
      replies: [
        { id: 'lemon-tea', target: '凍檸茶！', roman: 'dung3 ning4 caa4!', english: 'Iced lemon tea!', intent: 'drink_lemon_tea', valid: true, nextNodeId: 'pay' },
        { id: 'milk-tea', target: '熱奶茶。', roman: 'jit6 naai5 caa4.', english: 'Hot milk tea.', intent: 'drink_milk_tea', valid: true, nextNodeId: 'pay' },
        { id: 'water', target: '水就得喇。', roman: 'seoi2 zau6 dak1 laa3.', english: 'Just water’s fine.', intent: 'drink_water', valid: true, nextNodeId: 'pay' },
      ],
    },
    pay: {
      id: 'pay',
      type: 'assessment',
      messages: [{ target: '呢餐我請！', roman: 'ni1 caan1 ngo5 ceng2!', english: 'This meal’s on me!' }],
      replies: [
        {
          id: 'thank-you',
          target: '咁唔好意思㗎，多謝你！',
          roman: 'gam2 m4 hou2 ji3 si1 gaa3, do1 ze6 nei5!',
          english: 'Oh, that’s so kind, thank you!',
          intent: 'thank_treat',
          valid: true,
          nextNodeId: 'end-treat',
          note: '唔好意思 here means “I feel bad letting you”: a polite way to accept a treat.',
        },
        {
          id: 'split',
          target: '唔使喇，我哋夾錢啦。',
          roman: 'm4 sai2 laa3, ngo5 dei6 gaap3 cin2 laa1.',
          english: 'No need, let’s split it.',
          intent: 'split_bill',
          valid: true,
          nextNodeId: 'end-split',
        },
        {
          id: 'how-much',
          target: '幾多錢呀？',
          roman: 'gei2 do1 cin2 aa3?',
          english: 'How much is it?',
          intent: 'ask_price',
          valid: false,
          feedback: '我請 means “my treat”: she’s offering to pay. Thank her, or offer to split the bill.',
        },
      ],
    },
    'end-treat': {
      id: 'end-treat',
      type: 'completion',
      messages: [
        { target: '唔使客氣！行啦，我好肚餓呀！', roman: 'm4 sai2 haak3 hei3! haang4 laa1, ngo5 hou2 tou5 ngo6 aa3!', english: 'You’re welcome! Let’s go, I’m starving!' },
      ],
    },
    'end-split': {
      id: 'end-split',
      type: 'completion',
      messages: [{ target: '好啦，聽你講！行啦！', roman: 'hou2 laa1, teng1 nei5 gong2! haang4 laa1!', english: 'OK, have it your way! Let’s go!' }],
    },
  },
};
