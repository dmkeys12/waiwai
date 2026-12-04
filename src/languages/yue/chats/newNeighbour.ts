import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const newNeighbour: Conversation = {
  id: 'new-neighbour',
  title: 'The New Neighbour',
  description: 'Wong Saang next door says hello.',
  scenario:
    'You’ve just moved into a flat. Wong Saang, the friendly older man next door, has left something at your door and sent you a message. Find out what it is, and tell him a bit about yourself.',
  difficulty: 'beginner_plus',
  characterId: 'wongsaang',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Ask what something is', 'Say whether you speak Cantonese', 'Ask when'],
  keyPhrases: [
    { target: '係咩嘢呀？', roman: 'hai6 me1 je5 aa3?', english: 'What is it?' },
    { target: '我識講少少廣東話。', roman: 'ngo5 sik1 gong2 siu2 siu2 gwong2 dung1 waa2.', english: 'I can speak a little Cantonese.' },
    { target: '幾時呀？', roman: 'gei2 si4 aa3?', english: 'When?' },
  ],
  requiredUnitId: 'u6',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'message',
      messages: [
        { target: '你好！我係王生，住喺隔籬。', roman: 'nei5 hou2! ngo5 hai6 wong4 saang1, zyu6 hai2 gaak3 lei4.', english: 'Hello! I’m Mr Wong, from next door.' },
        { target: '我放咗啲嘢喺你門口。', roman: 'ngo5 fong3 zo2 di1 je5 hai2 nei5 mun4 hau2.', english: 'I’ve left something at your door.' },
      ],
      replies: [
        { id: 'what', target: '多謝王生！係咩嘢呀？', roman: 'do1 ze6 wong4 saang1! hai6 me1 je5 aa3?', english: 'Thank you, Mr Wong! What is it?', intent: 'ask_what', valid: true, nextNodeId: 'bun' },
        { id: 'what-short', target: '係咩嘢呀？', roman: 'hai6 me1 je5 aa3?', english: 'What is it?', intent: 'ask_what', valid: true, nextNodeId: 'bun' },
        {
          id: 'age',
          target: '你幾多歲呀？',
          roman: 'nei5 gei2 do1 seoi3 aa3?',
          english: 'How old are you?',
          intent: 'rude',
          valid: false,
          feedback: 'Not the best first question for an older neighbour! Ask what he’s left: 係咩嘢呀？',
        },
      ],
    },
    bun: {
      id: 'bun',
      type: 'assessment',
      messages: [
        { target: '係菠蘿包，好好食㗎！', roman: 'hai6 bo1 lo4 baau1, hou2 hou2 sik6 gaa3!', english: 'Pineapple buns. They’re delicious!' },
        { target: '你係邊度人呀？', roman: 'nei5 hai6 bin1 dou6 jan4 aa3?', english: 'Where are you from?' },
      ],
      replies: [
        { id: 'country', target: '我係{country}人。', roman: 'ngo5 hai6 {country} jan4.', english: 'I’m from {country}.', intent: 'give_country', valid: true, nextNodeId: 'canto' },
        {
          id: 'here',
          target: '我喺呢度。',
          roman: 'ngo5 hai2 ni1 dou6.',
          english: 'I’m here.',
          intent: 'wrong_place',
          valid: false,
          feedback: '喺呢度 is “I’m here”. 邊度人 (“a person from where”) asks where you’re from: 我係…人.',
        },
      ],
    },
    canto: {
      id: 'canto',
      type: 'assessment',
      messages: [{ target: '你識唔識講廣東話呀？', roman: 'nei5 sik1 m4 sik1 gong2 gwong2 dung1 waa2 aa3?', english: 'Can you speak Cantonese?' }],
      replies: [
        { id: 'little', target: '我識講少少廣東話。', roman: 'ngo5 sik1 gong2 siu2 siu2 gwong2 dung1 waa2.', english: 'I can speak a little Cantonese.', intent: 'can_speak', valid: true, nextNodeId: 'why' },
        { id: 'short', target: '識少少！', roman: 'sik1 siu2 siu2!', english: 'A little!', intent: 'can_speak', valid: true, nextNodeId: 'why', note: 'Answer a 識唔識 question with 識 (yes) or 唔識 (no).' },
        {
          id: 'country',
          target: '我係{country}人。',
          roman: 'ngo5 hai6 {country} jan4.',
          english: 'I’m from {country}.',
          intent: 'off_topic',
          valid: false,
          feedback: 'You’ve said where you’re from. 識唔識講 asks if you can speak it: 我識講少少.',
        },
      ],
    },
    why: {
      id: 'why',
      type: 'branch',
      messages: [{ target: '好叻呀！點解學廣東話呀？', roman: 'hou2 lek1 aa3! dim2 gaai2 hok6 gwong2 dung1 waa2 aa3?', english: 'Well done! Why are you learning Cantonese?' }],
      replies: [
        { id: 'live', target: '因為我住喺香港。', roman: 'jan1 wai6 ngo5 zyu6 hai2 hoeng1 gong2.', english: 'Because I live in Hong Kong.', intent: 'reason', valid: true, nextNodeId: 'invite' },
        { id: 'love', target: '因為我好鍾意香港。', roman: 'jan1 wai6 ngo5 hou2 zung1 ji3 hoeng1 gong2.', english: 'Because I really love Hong Kong.', intent: 'reason', valid: true, nextNodeId: 'invite' },
      ],
    },
    invite: {
      id: 'invite',
      type: 'assessment',
      messages: [{ target: '得閒嚟我屋企飲茶呀！', roman: 'dak1 haan4 lei4 ngo5 uk1 kei2 jam2 caa4 aa3!', english: 'Come round for tea when you’re free!' }],
      replies: [
        { id: 'when', target: '好呀！幾時呀？', roman: 'hou2 aa3! gei2 si4 aa3?', english: 'I’d love to! When?', intent: 'ask_when', valid: true, nextNodeId: 'tomorrow' },
        { id: 'thanks', target: '多謝王生！幾時好呀？', roman: 'do1 ze6 wong4 saang1! gei2 si4 hou2 aa3?', english: 'Thank you, Mr Wong! When’s good?', intent: 'ask_when', valid: true, nextNodeId: 'tomorrow' },
        {
          id: 'toilet',
          target: '洗手間喺邊度呀？',
          roman: 'sai2 sau2 gaan1 hai2 bin1 dou6 aa3?',
          english: 'Where’s the toilet?',
          intent: 'off_topic',
          valid: false,
          feedback: 'Ha! That asks where the toilet is. Say yes and ask when: 好呀！幾時呀？',
        },
      ],
    },
    tomorrow: {
      id: 'tomorrow',
      type: 'branch',
      messages: [{ target: '聽日下晝，好唔好？', roman: 'ting1 jat6 haa6 zau3, hou2 m4 hou2?', english: 'Tomorrow afternoon, how’s that?' }],
      replies: [
        { id: 'see-you', target: '好呀，聽日見！', roman: 'hou2 aa3, ting1 jat6 gin3!', english: 'Great, see you tomorrow!', intent: 'accept', valid: true, nextNodeId: 'end' },
        { id: 'no-problem', target: '冇問題！', roman: 'mou5 man6 tai4!', english: 'No problem!', intent: 'accept', valid: true, nextNodeId: 'end' },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ target: '好！有咩事搵我啦。', roman: 'hou2! jau5 me1 si6 wan2 ngo5 laa1.', english: 'Lovely! Come and find me if you need anything.' }],
    },
  },
};
