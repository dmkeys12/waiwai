import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const familyPhotos: Conversation = {
  id: 'family-photos',
  title: 'Family Photos',
  description: 'Ah Si shows you her family.',
  scenario: 'Ah Si, your language-swap friend, has just sent you a photo of her family from a dinner at home. She wants to hear about yours too.',
  difficulty: 'beginner_plus',
  characterId: 'ahsi',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Talk about brothers and sisters', 'Say how many people are in your family', 'Say who someone is'],
  keyPhrases: [
    { target: '我有兩個姐姐。', roman: 'ngo5 jau5 loeng5 go3 ze4 ze1.', english: 'I have two older sisters.' },
    { target: '我冇兄弟姊妹。', roman: 'ngo5 mou5 hing1 dai6 zi2 mui6.', english: 'I don’t have any brothers or sisters.' },
    { target: '我屋企有四個人。', roman: 'ngo5 uk1 kei2 jau5 sei3 go3 jan4.', english: 'There are four of us in my family.' },
  ],
  requiredUnitId: 'u5',
  startNodeId: 'photo',
  review: 'draft',
  nodes: {
    photo: {
      id: 'photo',
      type: 'message',
      messages: [
        { target: '睇吓！呢張係我屋企人嘅相。', roman: 'tai2 haa5! ni1 zoeng1 hai6 ngo5 uk1 kei2 jan4 ge3 soeng2.', english: 'Look! This is a photo of my family.' },
        { target: '佢係我媽媽，佢係我爸爸。', roman: 'keoi5 hai6 ngo5 maa4 maa1, keoi5 hai6 ngo5 baa4 baa1.', english: 'This is my mum, and this is my dad.' },
      ],
      replies: [
        { id: 'nice', target: '好靚相呀！', roman: 'hou2 leng3 soeng2 aa3!', english: 'What a lovely photo!', intent: 'compliment', valid: true, nextNodeId: 'siblings' },
        { id: 'mum', target: '你媽媽好靚呀！', roman: 'nei5 maa4 maa1 hou2 leng3 aa3!', english: 'Your mum is so pretty!', intent: 'compliment', valid: true, nextNodeId: 'siblings' },
        {
          id: 'home',
          target: '我返屋企。',
          roman: 'ngo5 faan1 uk1 kei2.',
          english: 'I’m going home.',
          intent: 'off_topic',
          valid: false,
          feedback: 'She’s sharing a family photo! Say something nice about it: 好靚相呀！',
        },
      ],
    },
    siblings: {
      id: 'siblings',
      type: 'assessment',
      messages: [
        { target: '我有一個哥哥同一個妹妹。', roman: 'ngo5 jau5 jat1 go3 go4 go1 tung4 jat1 go3 mui4 mui2.', english: 'I have an older brother and a younger sister.' },
        { target: '你有冇兄弟姊妹呀？', roman: 'nei5 jau5 mou5 hing1 dai6 zi2 mui6 aa3?', english: 'Do you have any brothers or sisters?' },
      ],
      replies: [
        { id: 'sisters', target: '我有兩個姐姐。', roman: 'ngo5 jau5 loeng5 go3 ze4 ze1.', english: 'I have two older sisters.', intent: 'have_siblings', valid: true, nextNodeId: 'names' },
        { id: 'none', target: '冇呀，我冇兄弟姊妹。', roman: 'mou5 aa3, ngo5 mou5 hing1 dai6 zi2 mui6.', english: 'No, I don’t have any brothers or sisters.', intent: 'no_siblings', valid: true, nextNodeId: 'only' },
        {
          id: 'mum',
          target: '佢係我媽媽。',
          roman: 'keoi5 hai6 ngo5 maa4 maa1.',
          english: 'She’s my mum.',
          intent: 'off_topic',
          valid: false,
          feedback: '有冇兄弟姊妹 asks if you have brothers or sisters. Answer with 我有… or 我冇….',
        },
      ],
    },
    names: {
      id: 'names',
      type: 'assessment',
      messages: [{ target: '兩個姐姐！佢哋叫咩名呀？', roman: 'loeng5 go3 ze4 ze1! keoi5 dei6 giu3 me1 meng2 aa3?', english: 'Two big sisters! What are their names?' }],
      replies: [
        { id: 'names', target: '佢哋叫阿玲同阿欣。', roman: 'keoi5 dei6 giu3 aa3 ling4 tung4 aa3 jan1.', english: 'They’re called Ah Ling and Ah Yan.', intent: 'give_names', valid: true, nextNodeId: 'family' },
        {
          id: 'ages',
          target: '佢哋二十歲。',
          roman: 'keoi5 dei6 ji6 sap6 seoi3.',
          english: 'They’re twenty.',
          intent: 'off_topic',
          valid: false,
          feedback: '叫咩名 asks their names, not their ages. Say 佢哋叫….',
        },
      ],
    },
    only: {
      id: 'only',
      type: 'message',
      messages: [{ target: '哦，得你一個！', roman: 'o6, dak1 nei5 jat1 go3!', english: 'Oh, just you!' }],
      nextNodeId: 'family',
    },
    family: {
      id: 'family',
      type: 'assessment',
      messages: [{ target: '你屋企有幾多個人呀？', roman: 'nei5 uk1 kei2 jau5 gei2 do1 go3 jan4 aa3?', english: 'How many people are there in your family?' }],
      replies: [
        { id: 'four', target: '我屋企有四個人。', roman: 'ngo5 uk1 kei2 jau5 sei3 go3 jan4.', english: 'There are four of us in my family.', intent: 'say_family', valid: true, nextNodeId: 'live' },
        { id: 'three', target: '三個人：爸爸、媽媽同我。', roman: 'saam1 go3 jan4: baa4 baa1, maa4 maa1 tung4 ngo5.', english: 'Three: my dad, my mum and me.', intent: 'say_family', valid: true, nextNodeId: 'live' },
        {
          id: 'at-home',
          target: '我喺屋企。',
          roman: 'ngo5 hai2 uk1 kei2.',
          english: 'I’m at home.',
          intent: 'off_topic',
          valid: false,
          feedback: '我喺屋企 means “I’m at home”. 屋企 also means “family”: she asked how many people (幾多個人) are in yours.',
        },
      ],
    },
    live: {
      id: 'live',
      type: 'branch',
      messages: [
        { target: '我同爸爸媽媽一齊住。', roman: 'ngo5 tung4 baa4 baa1 maa4 maa1 jat1 cai4 zyu6.', english: 'I live with my mum and dad.' },
        { target: '香港好多人都係咁。', roman: 'hoeng1 gong2 hou2 do1 jan4 dou1 hai6 gam2.', english: 'Lots of people in Hong Kong do.' },
      ],
      replies: [
        {
          id: 'really',
          target: '真係㗎？',
          roman: 'zan1 hai6 gaa3?',
          english: 'Really?',
          intent: 'react',
          valid: true,
          nextNodeId: 'end',
          note: 'Flats in Hong Kong are expensive, so many people live with their parents until they marry.',
        },
        { id: 'nice', target: '好好呀！', roman: 'hou2 hou2 aa3!', english: 'That’s nice!', intent: 'react', valid: true, nextNodeId: 'end' },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ target: '下次介紹我媽媽俾你識！拜拜！', roman: 'haa6 ci3 gaai3 siu6 ngo5 maa4 maa1 bei2 nei5 sik1! baai1 baai3!', english: 'Next time I’ll introduce you to my mum! Bye!' }],
    },
  },
};
