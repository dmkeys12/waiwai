import type { Conversation } from '../types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const grandmasCall: Conversation = {
  id: 'grandmas-call',
  kind: 'call',
  title: 'Grandma’s Calling',
  description: 'Grandma rings to check you’re eating, and to ask you over on Sunday.',
  scenario:
    'Your phone is ringing: it’s Grandma. She wants to know you’re looking after yourself, and she’s cooking on Sunday. Answer with 喂, listen carefully, and reply out loud.',
  difficulty: 'beginner_plus',
  characterId: 'grandma',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Answer the phone with 喂', 'Say whether you’ve eaten', 'Accept an invitation', 'Say what time you’ll come'],
  keyPhrases: [
    { cantonese: '喂？', jyutping: 'wai2?', english: 'Hello? (on the phone)' },
    { cantonese: '食咗喇。', jyutping: 'sik6 zo2 laa3.', english: 'I have (eaten).' },
    { cantonese: '六點。', jyutping: 'luk6 dim2.', english: 'Six o’clock.' },
  ],
  requiredUnitId: 'u7',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'message',
      messages: [{ cantonese: '喂，乖孫呀？我係嫲嫲呀！', jyutping: 'wai3, gwaai1 syun1 aa4? ngo5 hai6 maa4 maa4 aa3!', english: 'Hello, sweetheart? It’s Grandma!' }],
      replies: [
        { id: 'hello', cantonese: '嫲嫲！你好！', jyutping: 'maa4 maa4! nei5 hou2!', english: 'Grandma! Hello!', intent: 'greet', valid: true, nextNodeId: 'eaten' },
        {
          id: 'howareyou',
          cantonese: '係呀，你好嗎？',
          jyutping: 'hai6 aa3, nei5 hou2 maa3?',
          english: 'Yes! How are you?',
          intent: 'greet_ask',
          valid: true,
          nextNodeId: 'fine',
        },
        {
          id: 'bye',
          cantonese: '拜拜！',
          jyutping: 'baai1 baai3!',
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
      messages: [{ cantonese: '我好好，多謝！', jyutping: 'ngo5 hou2 hou2, do1 ze6!', english: 'I’m very well, thank you!' }],
      nextNodeId: 'eaten',
    },
    eaten: {
      id: 'eaten',
      type: 'assessment',
      messages: [{ cantonese: '你食咗飯未呀？', jyutping: 'nei5 sik6 zo2 faan6 mei6 aa3?', english: 'Have you eaten yet?' }],
      replies: [
        { id: 'yes', cantonese: '食咗喇。', jyutping: 'sik6 zo2 laa3.', english: 'Yes, I have.', intent: 'have_eaten', valid: true, nextNodeId: 'sunday' },
        { id: 'notyet', cantonese: '未呀，一陣食。', jyutping: 'mei6 aa3, jat1 zan6 sik6.', english: 'Not yet, I’ll eat soon.', intent: 'not_eaten', valid: true, nextNodeId: 'scold' },
        {
          id: 'sunday',
          cantonese: '星期日。',
          jyutping: 'sing1 kei4 jat6.',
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
      messages: [{ cantonese: '咁夜都未食？要食飯呀！', jyutping: 'gam3 je6 dou1 mei6 sik6? jiu3 sik6 faan6 aa3!', english: 'This late and you haven’t eaten? You must eat!' }],
      nextNodeId: 'sunday',
    },
    sunday: {
      id: 'sunday',
      type: 'branch',
      messages: [{ cantonese: '星期日返嚟食飯，好唔好？', jyutping: 'sing1 kei4 jat6 faan1 lei4 sik6 faan6, hou2 m4 hou2?', english: 'Come over for dinner on Sunday, OK?' }],
      replies: [
        { id: 'sure', cantonese: '好呀！', jyutping: 'hou2 aa3!', english: 'Sure!', intent: 'accept', valid: true, nextNodeId: 'time' },
        { id: 'thanks', cantonese: '好呀，多謝嫲嫲！', jyutping: 'hou2 aa3, do1 ze6 maa4 maa4!', english: 'Lovely, thank you, Grandma!', intent: 'accept_thanks', valid: true, nextNodeId: 'time' },
      ],
    },
    time: {
      id: 'time',
      type: 'assessment',
      messages: [{ cantonese: '你幾點嚟呀？', jyutping: 'nei5 gei2 dim2 lei4 aa3?', english: 'What time will you come?' }],
      replies: [
        { id: 'six', cantonese: '六點。', jyutping: 'luk6 dim2.', english: 'Six o’clock.', intent: 'say_time', valid: true, nextNodeId: 'soup' },
        { id: 'sevenhalf', cantonese: '七點半。', jyutping: 'cat1 dim2 bun3.', english: 'Half past seven.', intent: 'say_time', valid: true, nextNodeId: 'soup' },
        {
          id: 'yesterday',
          cantonese: '琴日。',
          jyutping: 'kam4 jat6.',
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
      messages: [{ cantonese: '好！嫲嫲煲你最鍾意嘅湯。', jyutping: 'hou2! maa4 maa4 bou1 nei5 zeoi3 zung1 ji3 ge3 tong1.', english: 'Lovely! Grandma will make your favourite soup.' }],
      replies: [
        { id: 'thanks', cantonese: '多謝嫲嫲！', jyutping: 'do1 ze6 maa4 maa4!', english: 'Thank you, Grandma!', intent: 'thank', valid: true, nextNodeId: 'end' },
        { id: 'great', cantonese: '好正呀！', jyutping: 'hou2 zeng3 aa3!', english: 'Brilliant!', intent: 'excited', valid: true, nextNodeId: 'end' },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ cantonese: '星期日見！拜拜！', jyutping: 'sing1 kei4 jat6 gin3! baai1 baai3!', english: 'See you on Sunday! Bye!' }],
    },
  },
};
