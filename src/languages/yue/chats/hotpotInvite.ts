import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const hotpotInvite: Conversation = {
  id: 'hotpot-invite',
  title: 'Hotpot Tonight',
  description: 'Ah Kei invites you to hotpot.',
  scenario:
    'You met Ah Kei at a friend’s birthday last week. She’s having hotpot (打邊爐) with friends tonight and wants to know if you’ll come, how many of you there’ll be, and your number.',
  difficulty: 'beginner_plus',
  characterId: 'ahkei',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how old you are', 'Say how many people', 'Give your phone number'],
  keyPhrases: [
    { target: '我二十歲。', roman: 'ngo5 ji6 sap6 seoi3.', english: 'I’m twenty.' },
    { target: '我哋兩個人。', roman: 'ngo5 dei6 loeng5 go3 jan4.', english: 'There are two of us.' },
    { target: '九一二三，四五六七。', roman: 'gau2 jat1 ji6 saam1, sei3 ng5 luk6 cat1.', english: '9123 4567.' },
  ],
  requiredUnitId: 'u3',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'message',
      messages: [{ target: '你好呀！我係阿琪。', roman: 'nei5 hou2 aa3! ngo5 hai6 aa3 kei4.', english: 'Hi! It’s Ah Kei.' }],
      replies: [
        { id: 'hello', target: '阿琪，你好！', roman: 'aa3 kei4, nei5 hou2!', english: 'Hi, Ah Kei!', intent: 'greet', valid: true, nextNodeId: 'age' },
        { id: 'name', target: '你好！我叫{name}。', roman: 'nei5 hou2! ngo5 giu3 {name}.', english: 'Hi! I’m {name}.', intent: 'greet_name', valid: true, nextNodeId: 'age' },
        {
          id: 'count',
          target: '一，二，三！',
          roman: 'jat1, ji6, saam1!',
          english: 'One, two, three!',
          intent: 'off_topic',
          valid: false,
          feedback: 'Counting comes later! She’s just said hello: 阿琪，你好！',
        },
      ],
    },
    age: {
      id: 'age',
      type: 'assessment',
      messages: [
        { target: '我琴日唔記得問你……', roman: 'ngo5 kam4 jat6 m4 gei3 dak1 man6 nei5……', english: 'I forgot to ask you yesterday…' },
        { target: '你幾多歲呀？', roman: 'nei5 gei2 do1 seoi3 aa3?', english: 'How old are you?' },
      ],
      replies: [
        { id: 'twenty', target: '我二十歲。', roman: 'ngo5 ji6 sap6 seoi3.', english: 'I’m twenty.', intent: 'say_age', valid: true, nextNodeId: 'hotpot' },
        { id: 'eighteen', target: '我十八歲。', roman: 'ngo5 sap6 baat3 seoi3.', english: 'I’m eighteen.', intent: 'say_age', valid: true, nextNodeId: 'hotpot' },
        {
          id: 'people',
          target: '我哋三個人。',
          roman: 'ngo5 dei6 saam1 go3 jan4.',
          english: 'There are three of us.',
          intent: 'wrong_count',
          valid: false,
          feedback: '幾多歲 asks your age (歲 is “years old”). Say 我…歲, like 我二十歲.',
        },
      ],
    },
    hotpot: {
      id: 'hotpot',
      type: 'message',
      messages: [
        { target: '哦！我二十五歲。', roman: 'o6! ngo5 ji6 sap6 ng5 seoi3.', english: 'Oh! I’m twenty-five.' },
        { target: '我哋今晚打邊爐，你嚟唔嚟呀？', roman: 'ngo5 dei6 gam1 maan5 daa2 bin1 lou4, nei5 lei4 m4 lei4 aa3?', english: 'We’re having hotpot tonight. Are you coming?' },
      ],
      replies: [
        { id: 'yes', target: '好呀！', roman: 'hou2 aa3!', english: 'Sure!', intent: 'accept', valid: true, nextNodeId: 'people', note: '打邊爐 (hotpot) is a favourite Hong Kong night out with friends, especially when it’s cold.' },
        { id: 'thanks', target: '嚟呀，多謝！', roman: 'lei4 aa3, do1 ze6!', english: 'I’ll come, thanks!', intent: 'accept', valid: true, nextNodeId: 'people' },
        {
          id: 'age-again',
          target: '我二十歲。',
          roman: 'ngo5 ji6 sap6 seoi3.',
          english: 'I’m twenty.',
          intent: 'off_topic',
          valid: false,
          feedback: 'You’ve told her your age. 嚟唔嚟 asks if you’re coming: say 好呀！',
        },
      ],
    },
    people: {
      id: 'people',
      type: 'assessment',
      messages: [
        { target: '我哋而家四個人。', roman: 'ngo5 dei6 ji4 gaa1 sei3 go3 jan4.', english: 'There are four of us so far.' },
        { target: '你哋幾多個人呀？', roman: 'nei5 dei6 gei2 do1 go3 jan4 aa3?', english: 'How many of you are there?' },
      ],
      replies: [
        { id: 'two', target: '我哋兩個人。', roman: 'ngo5 dei6 loeng5 go3 jan4.', english: 'There are two of us.', intent: 'say_people', valid: true, nextNodeId: 'six', note: 'Two people is 兩個人, not 二個人: before a counter like 個, two is 兩.' },
        { id: 'one', target: '得我一個人。', roman: 'dak1 ngo5 jat1 go3 jan4.', english: 'Just me.', intent: 'say_people', valid: true, nextNodeId: 'five' },
        {
          id: 'age',
          target: '佢十八歲。',
          roman: 'keoi5 sap6 baat3 seoi3.',
          english: 'He’s eighteen.',
          intent: 'wrong_count',
          valid: false,
          feedback: '幾多個人 asks how many people. Say 我哋兩個人 or 得我一個人.',
        },
      ],
    },
    six: {
      id: 'six',
      type: 'message',
      messages: [{ target: '好！即係六個人！', roman: 'hou2! zik1 hai6 luk6 go3 jan4!', english: 'Great! So that’s six of us!' }],
      nextNodeId: 'number',
    },
    five: {
      id: 'five',
      type: 'message',
      messages: [{ target: '好！即係五個人！', roman: 'hou2! zik1 hai6 ng5 go3 jan4!', english: 'Great! So that’s five of us!' }],
      nextNodeId: 'number',
    },
    number: {
      id: 'number',
      type: 'assessment',
      messages: [{ target: '你個電話號碼係幾多號呀？', roman: 'nei5 go3 din6 waa2 hou6 maa5 hai6 gei2 do1 hou6 aa3?', english: 'What’s your phone number?' }],
      replies: [
        {
          id: 'number',
          target: '九一二三，四五六七。',
          roman: 'gau2 jat1 ji6 saam1, sei3 ng5 luk6 cat1.',
          english: '9123 4567.',
          intent: 'give_number',
          valid: true,
          nextNodeId: 'end',
          note: 'Hong Kong phone numbers have eight digits, read out one by one in two groups of four.',
        },
        {
          id: 'hundred',
          target: '一百！',
          roman: 'jat1 baak3!',
          english: 'One hundred!',
          intent: 'wrong_number',
          valid: false,
          feedback: 'Phone numbers are read digit by digit: 九一二三，四五六七.',
        },
        {
          id: 'people-again',
          target: '我哋兩個人。',
          roman: 'ngo5 dei6 loeng5 go3 jan4.',
          english: 'There are two of us.',
          intent: 'off_topic',
          valid: false,
          feedback: 'She asked your phone number (電話號碼). Read out the digits one by one.',
        },
      ],
    },
    end: {
      id: 'end',
      type: 'branch',
      messages: [{ target: '多謝！今晚見！', roman: 'do1 ze6! gam1 maan5 gin3!', english: 'Thanks! See you tonight!' }],
      replies: [
        { id: 'see-you', target: '今晚見！', roman: 'gam1 maan5 gin3!', english: 'See you tonight!', intent: 'goodbye', valid: true, nextNodeId: 'bye' },
        { id: 'bye', target: '好呀，拜拜！', roman: 'hou2 aa3, baai1 baai3!', english: 'Great, bye!', intent: 'goodbye', valid: true, nextNodeId: 'bye' },
      ],
    },
    bye: {
      id: 'bye',
      type: 'completion',
      messages: [{ target: '拜拜！', roman: 'baai1 baai3!', english: 'Bye!' }],
    },
  },
};
