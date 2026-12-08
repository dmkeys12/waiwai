import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const lunchRun: Conversation = {
  id: 'lunch-run',
  title: 'Lunch Run',
  description: 'Kit’s at the cha chaan teng.',
  scenario: 'You’re stuck at your desk. Kit’s getting lunch at the cha chaan teng (茶餐廳): does he get you anything?',
  difficulty: 'beginner_plus',
  characterId: 'kit',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say yes please and no thanks', 'Order food and say how many', 'Thank someone for a treat'],
  keyPhrases: [
    line('要呀，唔該！', 'jiu3 aa3, m4 goi1!', 'Yes, please!'),
    line('兩個，唔該。', 'loeng5 go3, m4 goi1.', 'Two, please.'),
    line('奶茶，唔該。', 'naai5 caa4, m4 goi1.', 'A milk tea, please.'),
  ],
  requiredUnitId: 'u4',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('{name}，你要唔要食飯呀？', '{name}, nei5 jiu3 m4 jiu3 sik6 faan6 aa3?', '{name}, want anything for lunch?')], [
      yes('please', 'accept', ['要呀，唔該！', 'jiu3 aa3, m4 goi1!', 'Yes, please!'], 'menu', 'Answer 要唔要 (“want or not”) with 要 (yes) or 唔要 (no).'),
      yes('no', 'decline', ['唔要，唔該。', 'm4 jiu3, m4 goi1.', 'No, thanks.'], 'drink'),
      no('name', 'off_topic', ['我叫{name}。', 'ngo5 giu3 {name}.', 'I’m {name}.'], 'He knows who you are! He’s asking if you want lunch (要唔要): 要呀，唔該 or 唔要，唔該.'),
    ]),
    node('menu', 'branch', [line('麵定菠蘿包呀？', 'min6 ding6 bo1 lo4 baau1 aa3?', 'Noodles or a pineapple bun?')], [
      yes('noodles', 'order_noodles', ['我要麵，唔該。', 'ngo5 jiu3 min6, m4 goi1.', 'Noodles, please.'], 'noodles'),
      yes('bun', 'order_bun', ['我要菠蘿包。', 'ngo5 jiu3 bo1 lo4 baau1.', 'A pineapple bun.'], 'howmany', 'A pineapple bun has no pineapple: it’s named after its crackly golden top.'),
    ]),
    node('howmany', 'assessment', [line('要幾多個呀？', 'jiu3 gei2 do1 go3 aa3?', 'How many?')], [
      yes('two', 'say_count', ['兩個，唔該。', 'loeng5 go3, m4 goi1.', 'Two, please.'], 'drink', 'Before a counter like 個, two is 兩, not 二.'),
      yes('one', 'say_count', ['一個，唔該。', 'jat1 go3, m4 goi1.', 'One, please.'], 'drink'),
      no('ji', 'wrong_two', ['二個，唔該。', 'ji6 go3, m4 goi1.', 'Two, please.'], 'Close! Before 個, two is 兩: 兩個，唔該.'),
    ]),
    node('noodles', 'message', [line('好呀！麵好好食！', 'hou2 aa3! min6 hou2 hou2 sik6!', 'Good choice! The noodles are really tasty!')], 'drink'),
    node('drink', 'assessment', [line('飲咩呀？奶茶定咖啡？', 'jam2 me1 aa3? naai5 caa4 ding6 gaa3 fe1?', 'What to drink? Milk tea or coffee?')], [
      yes('milk-tea', 'order_drink', ['奶茶，唔該。', 'naai5 caa4, m4 goi1.', 'A milk tea, please.'], 'treat'),
      yes('coffee', 'order_drink', ['我要咖啡。', 'ngo5 jiu3 gaa3 fe1.', 'I’ll have a coffee.'], 'treat'),
      no('like', 'off_topic', ['你中意咖啡呀？', 'nei5 zung1 ji3 gaa3 fe1 aa4?', 'You like coffee?'], 'That asks if he likes coffee. He’s asking what you want: 奶茶，唔該.'),
    ]),
    node('treat', 'assessment', [line('攞走，冇問題。今日我請！', 'lo2 zau2, mou5 man6 tai4. gam1 jat6 ngo5 ceng2!', 'Takeaway, no problem. It’s my treat today!')], [
      yes('thanks', 'thank_treat', ['多謝！', 'do1 ze6!', 'Thank you!'], 'end', 'A treat is like a gift, so it’s 多謝.'),
      yes('thanks-you', 'thank_treat', ['多謝你！', 'do1 ze6 nei5!', 'Thank you!'], 'end'),
      no('bill', 'ask_bill', ['唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!'], 'He’s paying, so there’s no bill for you! Thank him: 多謝！'),
    ]),
    node('end', 'completion', [line('唔使客氣！', 'm4 sai2 haak3 hei3!', 'You’re welcome!')]),
  ),
};
