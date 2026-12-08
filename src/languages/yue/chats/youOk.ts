import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const youOk: Conversation = {
  id: 'you-ok',
  title: 'You OK?',
  description: 'Ling checks how you’re feeling.',
  scenario: 'Ling from the café saw you this morning. You looked tired, so she’s messaging to check on you.',
  difficulty: 'beginner_plus',
  characterId: 'ling',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how you feel', 'Say you’re hungry or thirsty', 'Say you’re unwell'],
  keyPhrases: [
    line('我好攰。', 'ngo5 hou2 gui6.', 'I’m really tired.'),
    line('麻麻哋。', 'maa4 maa2 dei2.', 'So-so.'),
    line('我肚餓。', 'ngo5 tou5 ngo6.', 'I’m hungry.'),
  ],
  requiredUnitId: 'u10',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('早晨{name}！你點呀？', 'zou2 san4 {name}! nei5 dim2 aa3?', 'Morning, {name}! How are you?')], [
      yes('tired', 'say_feeling', ['麻麻哋，我好攰。', 'maa4 maa2 dei2, ngo5 hou2 gui6.', 'So-so. I’m really tired.'], 'tired'),
      yes('unwell', 'say_unwell', ['我唔舒服，我頭痛。', 'ngo5 m4 syu1 fuk6, ngo5 tau4 tung3.', 'I don’t feel well. I’ve got a headache.'], 'unwell'),
      no('angry', 'off_topic', ['佢好嬲。', 'keoi5 hou2 nau1.', 'He’s really angry.'], 'She asked how you are (你點呀), not about someone else. Try 麻麻哋，我好攰.'),
    ]),
    node('tired', 'assessment', [line('你好攰呀？你食咗飯未呀？', 'nei5 hou2 gui6 aa4? nei5 sik6 zo2 faan6 mei6 aa3?', 'You’re tired? Have you eaten yet?')], [
      yes('not-yet', 'say_hungry', ['未呀，我肚餓。', 'mei6 aa3, ngo5 tou5 ngo6.', 'Not yet, I’m hungry.'], 'cafe', '食咗飯未呀 (eaten yet?) is a friendly way to check on someone in Hong Kong.'),
      yes('eaten', 'say_eaten', ['食咗，多謝。', 'sik6 zo2, do1 ze6.', 'I have, thanks.'], 'cafe'),
      no('time', 'off_topic', ['我七點去。', 'ngo5 cat1 dim2 heoi3.', 'I’m going at seven.'], 'She asked if you’ve eaten yet (食咗飯未). Answer 未呀 (not yet) or 食咗 (I have).'),
    ]),
    node('unwell', 'assessment', [line('哎呀！你要唔要去睇醫生呀？', 'aai1 aa3! nei5 jiu3 m4 jiu3 heoi3 tai2 ji1 sang1 aa3?', 'Oh no! Do you need to see a doctor?')], [
      yes('fine', 'reassure', ['冇事，多謝。', 'mou5 si6, do1 ze6.', 'I’m OK, thanks.'], 'cafe'),
      yes('doctor', 'see_doctor', ['要，我聽日去睇醫生。', 'jiu3, ngo5 ting1 jat6 heoi3 tai2 ji1 sang1.', 'Yes, I’ll see a doctor tomorrow.'], 'cafe'),
      no('milk-tea', 'off_topic', ['我要凍奶茶。', 'ngo5 jiu3 dung3 naai5 caa4.', 'I’d like an iced milk tea.'], 'Not yet! She asked if you need a doctor (要唔要去睇醫生). Say 冇事，多謝 or 要，我聽日去睇醫生.'),
    ]),
    node(
      'cafe',
      'assessment',
      [
        line('今日好熱。', 'gam1 jat6 hou2 jit6.', 'It’s really hot today.'),
        line('你要唔要飲嘢呀？我喺咖啡店。', 'nei5 jiu3 m4 jiu3 jam2 je5 aa3? ngo5 hai2 gaa3 fe1 dim3.', 'Want a drink? I’m at the café.'),
      ],
      [
        yes('thirsty', 'accept', ['要呀！我好頸渴。', 'jiu3 aa3! ngo5 hou2 geng2 hot3.', 'Yes! I’m really thirsty.'], 'order'),
        yes('iced-tea', 'order_drink', ['我要凍奶茶，唔該。', 'ngo5 jiu3 dung3 naai5 caa4, m4 goi1.', 'An iced milk tea, please.'], 'order', '凍 means cold or iced: 凍奶茶 is a Hong Kong summer classic.'),
        no('cold', 'wrong_word', ['今日好凍。', 'gam1 jat6 hou2 dung3.', 'It’s really cold today.'], 'She just said it’s hot (熱)! 凍 is cold. Answer her offer: 要呀！我好頸渴.'),
      ],
    ),
    node('order', 'message', [line('好呀！我喺度等你！', 'hou2 aa3! ngo5 hai2 dou6 dang2 nei5!', 'Great! I’ll wait for you here!')], 'now'),
    node('now', 'branch', [line('而家你點呀？', 'ji4 gaa1 nei5 dim2 aa3?', 'How are you now?')], [
      yes('happy', 'say_feeling', ['我好開心！多謝你！', 'ngo5 hou2 hoi1 sam1! do1 ze6 nei5!', 'I’m really happy! Thank you!'], 'bye'),
      yes('good', 'say_feeling', ['幾好，多謝。', 'gei2 hou2, do1 ze6.', 'Pretty good, thanks.'], 'bye'),
    ]),
    node('bye', 'completion', [line('咁就好！一陣見！', 'gam2 zau6 hou2! jat1 zan6 gin3!', 'Good! See you soon!')]),
  ),
};
