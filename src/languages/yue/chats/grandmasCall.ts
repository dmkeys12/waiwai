import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const grandmasCall: Conversation = {
  id: 'grandmas-call',
  kind: 'call',
  title: 'Grandma’s Calling',
  description: 'Grandma checks in on you.',
  scenario:
    'Your phone is ringing: it’s Grandma. She wants to know you’re looking after yourself, and she’s cooking on Sunday. Answer with 喂, listen carefully, and reply out loud.',
  difficulty: 'beginner_plus',
  characterId: 'grandma',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Answer the phone with 喂', 'Say whether you’ve eaten', 'Accept an invitation', 'Say what time you’ll come'],
  keyPhrases: [
    { target: '喂？', roman: 'wai2?', english: 'Hello? (on the phone)' },
    { target: '食咗喇。', roman: 'sik6 zo2 laa3.', english: 'I have (eaten).' },
    { target: '六點。', roman: 'luk6 dim2.', english: 'Six o’clock.' },
  ],
  requiredUnitId: 'u7',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'message',
      messages: [{ target: '喂，乖孫呀？我係嫲嫲呀！', roman: 'wai3, gwaai1 syun1 aa4? ngo5 hai6 maa4 maa4 aa3!', english: 'Hello, sweetheart? It’s Grandma!' }],
      replies: [
        { id: 'hello', target: '嫲嫲！你好！', roman: 'maa4 maa4! nei5 hou2!', english: 'Grandma! Hello!', intent: 'greet', valid: true, nextNodeId: 'eaten' },
        {
          id: 'howareyou',
          target: '係呀，你好嗎？',
          roman: 'hai6 aa3, nei5 hou2 maa3?',
          english: 'Yes! How are you?',
          intent: 'greet_ask',
          valid: true,
          nextNodeId: 'fine',
        },
        {
          id: 'bye',
          target: '拜拜！',
          roman: 'baai1 baai3!',
          english: 'Bye!',
          intent: 'hang_up',
          valid: false,
          feedback: 'Don’t hang up on Grandma! Say hello: 嫲嫲！你好！',
        },
      ],
    },
    fine: {
      id: 'fine',
      type: 'message',
      messages: [{ target: '我好好，多謝！', roman: 'ngo5 hou2 hou2, do1 ze6!', english: 'I’m very well, thank you!' }],
      nextNodeId: 'eaten',
    },
    eaten: {
      id: 'eaten',
      type: 'assessment',
      messages: [{ target: '你食咗飯未呀？', roman: 'nei5 sik6 zo2 faan6 mei6 aa3?', english: 'Have you eaten yet?' }],
      replies: [
        { id: 'yes', target: '食咗喇。', roman: 'sik6 zo2 laa3.', english: 'Yes, I have.', intent: 'have_eaten', valid: true, nextNodeId: 'sunday' },
        { id: 'notyet', target: '未呀，一陣食。', roman: 'mei6 aa3, jat1 zan6 sik6.', english: 'Not yet, I’ll eat soon.', intent: 'not_eaten', valid: true, nextNodeId: 'scold' },
        {
          id: 'sunday',
          target: '星期日。',
          roman: 'sing1 kei4 jat6.',
          english: 'Sunday.',
          intent: 'off_topic',
          valid: false,
          feedback: 'She asked if you’ve eaten yet (食咗飯未). Say 食咗喇 (yes) or 未呀 (not yet).',
        },
      ],
    },
    scold: {
      id: 'scold',
      type: 'message',
      messages: [{ target: '咁夜都未食？要食飯呀！', roman: 'gam3 je6 dou1 mei6 sik6? jiu3 sik6 faan6 aa3!', english: 'This late and you haven’t eaten? You must eat!' }],
      nextNodeId: 'sunday',
    },
    sunday: {
      id: 'sunday',
      type: 'branch',
      messages: [{ target: '星期日返嚟食飯，好唔好？', roman: 'sing1 kei4 jat6 faan1 lei4 sik6 faan6, hou2 m4 hou2?', english: 'Come over for dinner on Sunday, OK?' }],
      replies: [
        { id: 'sure', target: '好呀！', roman: 'hou2 aa3!', english: 'Sure!', intent: 'accept', valid: true, nextNodeId: 'time' },
        { id: 'thanks', target: '好呀，多謝嫲嫲！', roman: 'hou2 aa3, do1 ze6 maa4 maa4!', english: 'Lovely, thank you, Grandma!', intent: 'accept_thanks', valid: true, nextNodeId: 'time' },
      ],
    },
    time: {
      id: 'time',
      type: 'assessment',
      messages: [{ target: '你幾點嚟呀？', roman: 'nei5 gei2 dim2 lei4 aa3?', english: 'What time will you come?' }],
      replies: [
        { id: 'six', target: '六點。', roman: 'luk6 dim2.', english: 'Six o’clock.', intent: 'say_time', valid: true, nextNodeId: 'soup' },
        { id: 'sevenhalf', target: '七點半。', roman: 'cat1 dim2 bun3.', english: 'Half past seven.', intent: 'say_time', valid: true, nextNodeId: 'soup' },
        {
          id: 'yesterday',
          target: '琴日。',
          roman: 'kam4 jat6.',
          english: 'Yesterday.',
          intent: 'wrong_time',
          valid: false,
          feedback: '幾點 asks what time. Say a time, like 六點 (six o’clock).',
        },
      ],
    },
    soup: {
      id: 'soup',
      type: 'branch',
      messages: [{ target: '好！嫲嫲煲你最鍾意嘅湯。', roman: 'hou2! maa4 maa4 bou1 nei5 zeoi3 zung1 ji3 ge3 tong1.', english: 'Lovely! Grandma will make your favourite soup.' }],
      replies: [
        { id: 'thanks', target: '多謝嫲嫲！', roman: 'do1 ze6 maa4 maa4!', english: 'Thank you, Grandma!', intent: 'thank', valid: true, nextNodeId: 'end' },
        { id: 'great', target: '好正呀！', roman: 'hou2 zeng3 aa3!', english: 'Brilliant!', intent: 'excited', valid: true, nextNodeId: 'end' },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ target: '星期日見！拜拜！', roman: 'sing1 kei4 jat6 gin3! baai1 baai3!', english: 'See you on Sunday! Bye!' }],
    },
  },
};
