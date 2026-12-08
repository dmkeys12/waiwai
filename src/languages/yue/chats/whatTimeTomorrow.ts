import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const whatTimeTomorrow: Conversation = {
  id: 'what-time-tomorrow',
  title: 'What Time Tomorrow?',
  description: 'Ah Fung wants breakfast before work.',
  scenario: 'Ah Fung wants to have breakfast with you tomorrow before work. Find a time that suits you both.',
  difficulty: 'beginner_plus',
  characterId: 'ahfung',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say when you get up', 'Say what you do first, then next', 'Agree a time'],
  keyPhrases: [
    line('我七點起身。', 'ngo5 cat1 dim2 hei2 san1.', 'I get up at seven.'),
    line('我先沖涼，再飲咖啡。', 'ngo5 sin1 cung1 loeng4, zoi3 jam2 gaa3 fe1.', 'First I shower, then I have a coffee.'),
    line('七點三個字', 'cat1 dim2 saam1 go3 zi6', 'quarter past seven'),
  ],
  requiredUnitId: 'u16',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('{name}！聽日一齊食早餐，好唔好？', '{name}! ting1 jat6 jat1 cai4 sik6 zou2 caan1, hou2 m4 hou2?', '{name}! Breakfast together tomorrow?')], [
      yes('sure', 'accept', ['好呀！', 'hou2 aa3!', 'Sure!'], 'getup'),
      yes('when', 'ask_time', ['好呀，幾點呀？', 'hou2 aa3, gei2 dim2 aa3?', 'Sure, what time?'], 'getup'),
      no('last-night', 'wrong_time', ['我琴晚食咗麵。', 'ngo5 kam4 maan5 sik6 zo2 min6.', 'I had noodles last night.'], 'That’s about last night! He asked about breakfast tomorrow (聽日). Say 好呀！'),
    ]),
    node('getup', 'assessment', [line('你通常幾點起身呀？', 'nei5 tung1 soeng4 gei2 dim2 hei2 san1 aa3?', 'What time do you usually get up?')], [
      yes('seven', 'say_time', ['我七點起身。', 'ngo5 cat1 dim2 hei2 san1.', 'I get up at seven.'], 'morning'),
      yes('six-thirty', 'say_time', ['我通常六點半起身。', 'ngo5 tung1 soeng4 luk6 dim2 bun3 hei2 san1.', 'I usually get up at half past six.'], 'early'),
      no('bed', 'wrong_verb', ['我夜晚十二點瞓覺。', 'ngo5 je6 maan5 sap6 ji6 dim2 fan3 gaau3.', 'I go to bed at twelve at night.'], 'That’s when you go to bed (瞓覺)! He asked when you get up (起身).'),
    ]),
    node('early', 'message', [line('你好早呀！', 'nei5 hou2 zou2 aa3!', 'You’re up early!')], 'morning'),
    node('morning', 'assessment', [line('你朝早做咩嘢呀？', 'nei5 ziu1 zou2 zou6 me1 je5 aa3?', 'What do you do in the morning?')], [
      yes('coffee', 'say_routine', ['我先沖涼，再飲咖啡。', 'ngo5 sin1 cung1 loeng4, zoi3 jam2 gaa3 fe1.', 'First I shower, then I have a coffee.'], 'work', '先…再… is “first…, then…”.'),
      yes('mtr', 'say_routine', ['我先沖涼，再搭地鐵返工。', 'ngo5 sin1 cung1 loeng4, zoi3 daap3 dei6 tit3 faan1 gung1.', 'First I shower, then I take the MTR to work.'], 'work', '先…再… is “first…, then…”.'),
      no('after-work', 'wrong_time', ['我放工就返屋企。', 'ngo5 fong3 gung1 zau6 faan1 uk1 kei2.', 'After work I go straight home.'], 'That’s after work (放工)! He asked about your morning (朝早). Try 我先沖涼，再飲咖啡.'),
    ]),
    node('work', 'assessment', [line('你幾點返工呀？', 'nei5 gei2 dim2 faan1 gung1 aa3?', 'What time do you start work?')], [
      yes('nine', 'say_time', ['我九點返工。', 'ngo5 gau2 dim2 faan1 gung1.', 'I start at nine.'], 'meet'),
      yes('half-nine', 'say_time', ['九點半。', 'gau2 dim2 bun3.', 'Half past nine.'], 'meet'),
      no('now', 'wrong_time', ['而家三點十分。', 'ji4 gaa1 saam1 dim2 sap6 fan1.', 'It’s ten past three.'], 'That’s the time now! He asked what time you start work (幾點返工).'),
    ]),
    node(
      'meet',
      'assessment',
      [line('我哋七點三個字喺地鐵站等，得唔得呀？', 'ngo5 dei6 cat1 dim2 saam1 go3 zi6 hai2 dei6 tit3 zaam6 dang2, dak1 m4 dak1 aa3?', 'Shall we meet at the MTR station at quarter past seven?')],
      [
        yes('ok', 'agree', ['得！七點三個字見！', 'dak1! cat1 dim2 saam1 go3 zi6 gin3!', 'OK! See you at quarter past seven!'], 'bye', '字 is five minutes on the clock, so 三個字 is fifteen minutes past.'),
        yes('later', 'change_time', ['改七點半，得唔得呀？', 'goi2 cat1 dim2 bun3, dak1 m4 dak1 aa3?', 'Can we make it half past seven?'], 'later'),
        no('late', 'off_topic', ['對唔住，我遲咗。', 'deoi3 m4 zyu6, ngo5 ci4 zo2.', 'Sorry, I’m late.'], 'You can’t be late yet, it’s tomorrow! Say 得！七點三個字見！'),
      ],
    ),
    node('later', 'message', [line('冇問題，七點半。', 'mou5 man6 tai4, cat1 dim2 bun3.', 'No problem, half past seven.')], 'bye'),
    node('bye', 'completion', [line('好！聽日見！唔好遲呀！', 'hou2! ting1 jat6 gin3! m4 hou2 ci4 aa3!', 'Great! See you tomorrow! Don’t be late!')]),
  ),
};
