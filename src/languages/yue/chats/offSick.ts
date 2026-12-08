import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const offSick: Conversation = {
  id: 'off-sick',
  kind: 'call',
  title: 'Off Sick',
  description: 'Wong Saang calls. You’ve caught a cold.',
  scenario: 'You’ve caught a cold and stayed home. Your neighbour Wong Saang hasn’t seen you today, so he’s calling.',
  difficulty: 'beginner_plus',
  characterId: 'wongsaang',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say you’ve caught a cold', 'Describe how you feel', 'Talk about medicine and rest'],
  keyPhrases: [
    line('我感冒咗。', 'ngo5 gam2 mou6 zo2.', 'I’ve caught a cold.'),
    line('我好咳。', 'ngo5 hou2 kat1.', 'I’m coughing a lot.'),
    line('快啲好返！', 'faai3 di1 hou2 faan1!', 'Get well soon!'),
  ],
  requiredUnitId: 'u12',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node(
      'hi',
      'message',
      [line('喂，{name}？我係王生呀。', 'wai2, {name}? ngo5 hai6 wong4 saang1 aa3.', 'Hello, {name}? It’s Wong Saang.'), line('你今日點呀？', 'nei5 gam1 jat6 dim2 aa3?', 'How are you today?')],
      [
        yes('cold', 'say_ill', ['我唔舒服，我感冒咗。', 'ngo5 m4 syu1 fuk6, ngo5 gam2 mou6 zo2.', 'I don’t feel well. I’ve caught a cold.'], 'fever'),
        yes('so-so', 'say_ill', ['麻麻哋，我感冒咗。', 'maa4 maa2 dei2, ngo5 gam2 mou6 zo2.', 'So-so. I’ve caught a cold.'], 'fever'),
        no('happy', 'off_topic', ['我好開心！', 'ngo5 hou2 hoi1 sam1!', 'I’m really happy!'], 'Are you? You’re ill! Tell him: 我感冒咗 (I’ve caught a cold).'),
      ],
    ),
    node('fever', 'assessment', [line('你有冇發燒呀？', 'nei5 jau5 mou5 faat3 siu1 aa3?', 'Do you have a fever?')], [
      yes('no-fever', 'describe_symptoms', ['冇呀。我好咳，流鼻水。', 'mou5 aa3. ngo5 hou2 kat1, lau4 bei6 seoi2.', 'No. I’m coughing a lot and I’ve got a runny nose.'], 'medicine'),
      yes('fever', 'describe_symptoms', ['有呀，我頭痛。', 'jau5 aa3, ngo5 tau4 tung3.', 'Yes, and I’ve got a headache.'], 'medicine'),
      no('hand', 'off_topic', ['我手痛。', 'ngo5 sau2 tung3.', 'My hand hurts.'], 'He asked if you have a fever (發燒). Answer 有呀 (yes) or 冇呀 (no).'),
    ]),
    node('medicine', 'assessment', [line('你食咗藥未呀？', 'nei5 sik6 zo2 joek6 mei6 aa3?', 'Have you taken any medicine yet?')], [
      yes('none', 'no_medicine', ['未呀，我冇藥。', 'mei6 aa3, ngo5 mou5 joek6.', 'Not yet. I don’t have any.'], 'pharmacy'),
      yes('taken', 'took_medicine', ['食咗，每日食三次。', 'sik6 zo2, mui5 jat6 sik6 saam1 ci3.', 'Yes, three times a day.'], 'rest', 'In Cantonese you “eat” (食) medicine, even tablets you swallow with water.'),
      no('noodles', 'wrong_thing', ['我食咗麵。', 'ngo5 sik6 zo2 min6.', 'I had noodles.'], '食咗 is right, but he asked about medicine (藥), not food! Say 未呀，我冇藥.'),
    ]),
    node('pharmacy', 'branch', [line('我而家去藥房，買感冒藥。', 'ngo5 ji4 gaa1 heoi3 joek6 fong4, maai5 gam2 mou6 joek6.', 'I’m going to the pharmacy now to get some cold medicine.')], [
      yes('thanks', 'thank_favour', ['唔該你！', 'm4 goi1 nei5!', 'Thank you!'], 'rest', '唔該 is the thank-you for a favour, like this.'),
      yes('thanks-name', 'thank_favour', ['多謝你，王生！', 'do1 ze6 nei5, wong4 saang1!', 'Thank you, Wong Saang!'], 'rest'),
    ]),
    node(
      'rest',
      'assessment',
      [line('你要休息呀。', 'nei5 jiu3 jau1 sik1 aa3.', 'You need to rest.'), line('聽日返唔返工呀？', 'ting1 jat6 faan1 m4 faan1 gung1 aa3?', 'Are you going to work tomorrow?')],
      [
        yes('stay-home', 'say_rest', ['唔返，我喺屋企休息。', 'm4 faan1, ngo5 hai2 uk1 kei2 jau1 sik1.', 'No, I’ll rest at home.'], 'bye'),
        yes('go-back', 'say_rest', ['聽日返，我今日休息。', 'ting1 jat6 faan1, ngo5 gam1 jat6 jau1 sik1.', 'Yes. Today I’m resting.'], 'bye'),
        no('dim-sum', 'off_topic', ['我去飲茶。', 'ngo5 heoi3 jam2 caa4.', 'I’m going for dim sum.'], 'Not with a cold! He said rest (休息). Say 我喺屋企休息.'),
      ],
    ),
    node('bye', 'completion', [line('好！快啲好返呀！拜拜！', 'hou2! faai3 di1 hou2 faan1 aa3! baai1 baai3!', 'OK! Get well soon! Bye!')]),
  ),
};
