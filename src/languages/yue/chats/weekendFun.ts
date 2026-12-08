import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const weekendFun: Conversation = {
  id: 'weekend-fun',
  title: 'What Do You Like Doing?',
  description: 'Ah Ching wants to know what you do for fun.',
  scenario: 'You met Ah Ching at the beach kiosk last week. She’s messaging to get to know you.',
  difficulty: 'beginner_plus',
  characterId: 'ahching',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say what you like doing', 'Say what you can and can’t do', 'Answer a compliment'],
  keyPhrases: [
    line('你週末做咩嘢呀？', 'nei5 zau1 mut6 zou6 me1 je5 aa3?', 'What do you do at weekends?'),
    line('我最中意音樂。', 'ngo5 zeoi3 zung1 ji3 jam1 ngok6.', 'Music is my favourite.'),
    line('我識跳舞。', 'ngo5 sik1 tiu3 mou5.', 'I can dance.'),
  ],
  requiredUnitId: 'u13',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node(
      'hi',
      'message',
      [line('{name}，你好！我係阿晴。', '{name}, nei5 hou2! ngo5 hai6 aa3 cing4.', 'Hi, {name}! It’s Ah Ching.'), line('你週末做咩嘢呀？', 'nei5 zau1 mut6 zou6 me1 je5 aa3?', 'What do you do at weekends?')],
      [
        yes('hike', 'say_hobby', ['我週末成日行山。', 'ngo5 zau1 mut6 seng4 jat6 haang4 saan1.', 'I often go hiking at weekends.'], 'hike'),
        yes('films', 'say_hobby', ['我中意睇戲。', 'ngo5 zung1 ji3 tai2 hei3.', 'I like watching films.'], 'films'),
        no('age', 'off_topic', ['我二十歲。', 'ngo5 ji6 sap6 seoi3.', 'I’m twenty.'], 'She asked what you do at weekends (週末做咩嘢). Say 我中意睇戲 or 我週末成日行山.'),
      ],
    ),
    node('hike', 'message', [line('我都中意行山！', 'ngo5 dou1 zung1 ji3 haang4 saan1!', 'I like hiking too!')], 'music'),
    node('films', 'message', [line('我都中意睇戲！', 'ngo5 dou1 zung1 ji3 tai2 hei3!', 'I like films too!')], 'music'),
    node('music', 'assessment', [line('你中意唔中意音樂呀？', 'nei5 zung1 ji3 m4 zung1 ji3 jam1 ngok6 aa3?', 'Do you like music?')], [
      yes('favourite', 'like_music', ['中意！我最中意音樂。', 'zung1 ji3! ngo5 zeoi3 zung1 ji3 jam1 ngok6.', 'Yes! Music is my favourite.'], 'sing'),
      yes('often', 'like_music', ['中意，我成日聽歌。', 'zung1 ji3, ngo5 seng4 jat6 teng1 go1.', 'Yes, I listen to music all the time.'], 'sing'),
      no('football', 'off_topic', ['佢中意踢波。', 'keoi5 zung1 ji3 tek3 bo1.', 'He likes playing football.'], 'She asked about you and music (音樂). Say 中意！我最中意音樂.'),
    ]),
    node('sing', 'assessment', [line('我識唱歌。你識唔識唱歌呀？', 'ngo5 sik1 coeng3 go1. nei5 sik1 m4 sik1 coeng3 go1 aa3?', 'I can sing. Can you?')], [
      yes('cant', 'say_ability', ['我唔識唱歌。', 'ngo5 m4 sik1 coeng3 go1.', 'I can’t sing.'], 'praise'),
      yes('dance', 'say_ability', ['識少少！我識跳舞。', 'sik1 siu2 siu2! ngo5 sik1 tiu3 mou5.', 'A little! And I can dance.'], 'praise'),
      no('clever', 'off_topic', ['你好叻呀！', 'nei5 hou2 lek1 aa3!', 'You’re so good at it!'], 'She hasn’t sung yet! She asked if you can sing (識唔識唱歌). Say 識 (I can) or 唔識 (I can’t).'),
    ]),
    node('praise', 'branch', [line('你講廣東話好叻呀！', 'nei5 gong2 gwong2 dung1 waa2 hou2 lek1 aa3!', 'Your Cantonese is so good!')], [
      yes('learning', 'answer_praise', ['多謝！我學廣東話。', 'do1 ze6! ngo5 hok6 gwong2 dung1 waa2.', 'Thanks! I’m learning Cantonese.'], 'invite'),
      yes('modest', 'answer_praise', ['冇呀，我識少少。', 'mou5 aa3, ngo5 sik1 siu2 siu2.', 'Not really, I know a little.'], 'invite', 'Brushing off praise like this sounds modest and natural.'),
    ]),
    node('invite', 'branch', [line('週末我同朋友行山。你嚟唔嚟呀？', 'zau1 mut6 ngo5 tung4 pang4 jau5 haang4 saan1. nei5 lei4 m4 lei4 aa3?', 'This weekend I’m hiking with friends. Want to come?')], [
      yes('come', 'accept', ['好呀！我嚟！', 'hou2 aa3! ngo5 lei4!', 'Sure! I’ll come!'], 'yes'),
      yes('work', 'decline', ['對唔住，我週末返工。', 'deoi3 m4 zyu6, ngo5 zau1 mut6 faan1 gung1.', 'Sorry, I’m working this weekend.'], 'no'),
    ]),
    node('yes', 'completion', [line('好！週末見！', 'hou2! zau1 mut6 gin3!', 'Great! See you at the weekend!')]),
    node('no', 'completion', [line('冇問題！我哋週末成日行山！', 'mou5 man6 tai4! ngo5 dei6 zau1 mut6 seng4 jat6 haang4 saan1!', 'No problem! We go hiking most weekends!')]),
  ),
};
