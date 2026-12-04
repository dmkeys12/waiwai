import type { Conversation } from '@/features/chat/types';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const ladiesMarket: Conversation = {
  id: 'ladies-market',
  kind: 'call',
  title: 'At the Market',
  description: 'Ah Man calls from the Ladies’ Market.',
  scenario:
    'Your phone is ringing: it’s your friend Ah Man, shopping at the Ladies’ Market (女人街) in Mong Kok. She’s found some bargains and wants to get you something. Answer with 喂, listen carefully, and reply out loud.',
  difficulty: 'beginner_plus',
  characterId: 'ahman',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say which colour you want', 'Say how many you’ll buy', 'Thank someone for a favour'],
  keyPhrases: [
    { target: '我要黑色。', roman: 'ngo5 jiu3 hak1 sik1.', english: 'I’d like black.' },
    { target: '好平呀！', roman: 'hou2 peng4 aa3!', english: 'That’s cheap!' },
    { target: '唔該晒！', roman: 'm4 goi1 saai3!', english: 'Thanks so much! (for a favour)' },
  ],
  requiredUnitId: 'u8',
  startNodeId: 'hi',
  review: 'draft',
  nodes: {
    hi: {
      id: 'hi',
      type: 'message',
      messages: [{ target: '喂？{name}呀？我係阿敏！', roman: 'wai2? {name} aa4? ngo5 hai6 aa3 man5!', english: 'Hello? {name}? It’s Ah Man!' }],
      replies: [
        { id: 'hello', target: '阿敏！你好！', roman: 'aa3 man5! nei5 hou2!', english: 'Ah Man! Hi!', intent: 'greet', valid: true, nextNodeId: 'market' },
        { id: 'yes', target: '係呀！咩事呀？', roman: 'hai6 aa3! me1 si6 aa3?', english: 'Yes! What’s up?', intent: 'greet', valid: true, nextNodeId: 'market' },
        {
          id: 'bye',
          target: '拜拜！',
          roman: 'baai1 baai3!',
          english: 'Bye!',
          intent: 'hang_up',
          valid: false,
          feedback: 'Don’t hang up on her! Say hello: 阿敏！你好！',
        },
      ],
    },
    market: {
      id: 'market',
      type: 'assessment',
      messages: [
        { target: '我喺女人街買衫呀！', roman: 'ngo5 hai2 neoi5 jan2 gaai1 maai5 saam1 aa3!', english: 'I’m at the Ladies’ Market buying clothes!' },
        { target: '你要唔要件衫呀？', roman: 'nei5 jiu3 m4 jiu3 gin6 saam1 aa3?', english: 'Do you want a top?' },
      ],
      replies: [
        { id: 'yes', target: '要呀，唔該！', roman: 'jiu3 aa3, m4 goi1!', english: 'Yes, please!', intent: 'accept', valid: true, nextNodeId: 'colour', note: 'Answer 要唔要 (“want or not”) with 要 (yes) or 唔要 (no).' },
        { id: 'nice', target: '好呀！好靚㗎？', roman: 'hou2 aa3! hou2 leng3 gaa3?', english: 'Sure! Are they nice?', intent: 'accept', valid: true, nextNodeId: 'colour' },
        {
          id: 'home',
          target: '我喺屋企。',
          roman: 'ngo5 hai2 uk1 kei2.',
          english: 'I’m at home.',
          intent: 'off_topic',
          valid: false,
          feedback: 'She asked if you want a top (要唔要件衫). Say 要呀，唔該！',
        },
      ],
    },
    colour: {
      id: 'colour',
      type: 'assessment',
      messages: [{ target: '你要咩色呀？紅色定黑色？', roman: 'nei5 jiu3 me1 sik1 aa3? hung4 sik1 ding6 hak1 sik1?', english: 'Which colour? Red or black?' }],
      replies: [
        { id: 'black', target: '我要黑色。', roman: 'ngo5 jiu3 hak1 sik1.', english: 'I’d like black.', intent: 'pick_colour', valid: true, nextNodeId: 'price' },
        { id: 'red', target: '紅色，唔該。', roman: 'hung4 sik1, m4 goi1.', english: 'Red, please.', intent: 'pick_colour', valid: true, nextNodeId: 'price' },
        {
          id: 'small',
          target: '好細呀。',
          roman: 'hou2 sai3 aa3.',
          english: 'It’s really small.',
          intent: 'off_topic',
          valid: false,
          feedback: '咩色 asks which colour. Pick one: 我要黑色 or 紅色，唔該.',
        },
      ],
    },
    price: {
      id: 'price',
      type: 'assessment',
      messages: [{ target: '一件五十蚊，兩件八十蚊！', roman: 'jat1 gin6 ng5 sap6 man1, loeng5 gin6 baat3 sap6 man1!', english: 'Fifty dollars for one, or two for eighty!' }],
      replies: [
        { id: 'two', target: '好平呀！我要兩件。', roman: 'hou2 peng4 aa3! ngo5 jiu3 loeng5 gin6.', english: 'That’s cheap! I’ll have two.', intent: 'say_count', valid: true, nextNodeId: 'pay', note: '件 is the counter for tops and other clothes.' },
        { id: 'one', target: '我要一件得喇。', roman: 'ngo5 jiu3 jat1 gin6 dak1 laa3.', english: 'Just one is fine.', intent: 'say_count', valid: true, nextNodeId: 'pay' },
        {
          id: 'likes-red',
          target: '佢中意紅色。',
          roman: 'keoi5 zung1 ji3 hung4 sik1.',
          english: 'He likes red.',
          intent: 'off_topic',
          valid: false,
          feedback: 'She told you the prices. Say how many you want: 我要兩件 or 我要一件得喇.',
        },
      ],
    },
    pay: {
      id: 'pay',
      type: 'assessment',
      messages: [
        { target: '呢度唔收卡㗎，淨係收現金。', roman: 'ni1 dou6 m4 sau1 kaat1 gaa3, zing6 hai6 sau1 jin6 gam1.', english: 'They don’t take cards here, only cash.' },
        { target: '我幫你俾住先，好唔好？', roman: 'ngo5 bong1 nei5 bei2 zyu6 sin1, hou2 m4 hou2?', english: 'I’ll pay for now, OK?' },
      ],
      replies: [
        { id: 'thanks', target: '好呀，唔該晒！', roman: 'hou2 aa3, m4 goi1 saai3!', english: 'OK, thanks so much!', intent: 'thank_favour', valid: true, nextNodeId: 'end', note: '唔該晒: thanks so much, for a favour.' },
        { id: 'cash', target: '多謝！我聽日俾現金你。', roman: 'do1 ze6! ngo5 ting1 jat6 bei2 jin6 gam1 nei5.', english: 'Thank you! I’ll give you the cash tomorrow.', intent: 'thank_favour', valid: true, nextNodeId: 'end' },
        {
          id: 'octopus',
          target: '我用八達通。',
          roman: 'ngo5 jung6 baat3 daat6 tung1.',
          english: 'I’ll use my Octopus card.',
          intent: 'wrong_payment',
          valid: false,
          feedback: 'Market stalls like these usually take cash only, not Octopus, and you’re not even there! Thank her: 唔該晒！',
        },
      ],
    },
    end: {
      id: 'end',
      type: 'completion',
      messages: [{ target: '唔使客氣！聽日俾你！拜拜！', roman: 'm4 sai2 haak3 hei3! ting1 jat6 bei2 nei5! baai1 baai3!', english: 'No problem! I’ll give it to you tomorrow. Bye!' }],
    },
  },
};
