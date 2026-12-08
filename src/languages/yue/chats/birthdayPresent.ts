import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const birthdayPresent: Conversation = {
  id: 'birthday-present',
  kind: 'call',
  title: 'Birthday Present',
  description: 'Ah Kei calls from the shops for help with a gift.',
  scenario: 'It’s Kit’s birthday on Saturday. Ah Kei is at the shops choosing him a present, and she’s calling you for help.',
  difficulty: 'beginner_plus',
  characterId: 'ahkei',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say something is too expensive', 'Say what someone likes', 'Describe someone'],
  keyPhrases: [
    line('太貴喇！', 'taai3 gwai3 laa3!', 'That’s too expensive!'),
    line('佢好高。', 'keoi5 hou2 gou1.', 'He’s really tall.'),
    line('唔該晒！', 'm4 goi1 saai3!', 'Thanks so much!'),
  ],
  requiredUnitId: 'u18',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node(
      'hi',
      'message',
      [
        line('喂，{name}！我係阿琪呀。', 'wai2, {name}! ngo5 hai6 aa3 kei4 aa3.', 'Hello, {name}! It’s Ah Kei.'),
        line('星期六係阿傑生日，我想買嘢俾佢。', 'sing1 kei4 luk6 hai6 aa3 git6 saang1 jat6, ngo5 soeng2 maai5 je5 bei2 keoi5.', 'It’s Kit’s birthday on Saturday. I want to get him something.'),
      ],
      [
        yes('what', 'ask', ['好呀！你想買咩呀？', 'hou2 aa3! nei5 soeng2 maai5 me1 aa3?', 'Great! What do you want to get?'], 'top'),
        yes('wants', 'ask', ['係呀？佢想要咩呀？', 'hai6 aa4? keoi5 soeng2 jiu3 me1 aa3?', 'Oh yeah? What does he want?'], 'top'),
        no('leave', 'hang_up', ['我走喇，拜拜！', 'ngo5 zau2 laa3, baai1 baai3!', 'I’m off now, bye!'], 'She needs your help! Don’t go yet. Ask 你想買咩呀？'),
      ],
    ),
    node(
      'top',
      'assessment',
      [
        line('我想買件衫俾佢。', 'ngo5 soeng2 maai5 gin6 saam1 bei2 keoi5.', 'I’d like to get him a top.'),
        line('呢件衫咁靚！八百蚊。', 'ni1 gin6 saam1 gam3 leng3! baat3 baak3 man1.', 'This one’s so nice! Eight hundred dollars.'),
      ],
      [
        yes('too-much', 'too_expensive', ['太貴喇！', 'taai3 gwai3 laa3!', 'That’s too expensive!'], 'cheaper', '喇 shows something has changed: it’s now too much.'),
        yes('so-much', 'too_expensive', ['咁貴呀！', 'gam3 gwai3 aa3!', 'That much!'], 'cheaper'),
        no('too-cheap', 'wrong_word', ['太平喇！', 'taai3 peng4 laa3!', 'That’s too cheap!'], 'Eight hundred dollars for a top is a lot! You’d say 太貴喇！ (too expensive).'),
      ],
    ),
    node(
      'cheaper',
      'assessment',
      [
        line('呢件三百蚊，有紅色同黑色。', 'ni1 gin6 saam1 baak3 man1, jau5 hung4 sik1 tung4 hak1 sik1.', 'This one’s three hundred, in red and black.'),
        line('佢中意咩色呀？', 'keoi5 zung1 ji3 me1 sik1 aa3?', 'Which colour does he like?'),
      ],
      [
        yes('black', 'say_colour', ['佢中意黑色。', 'keoi5 zung1 ji3 hak1 sik1.', 'He likes black.'], 'size'),
        yes('red', 'say_colour', ['紅色！佢最中意紅色。', 'hung4 sik1! keoi5 zeoi3 zung1 ji3 hung4 sik1.', 'Red! It’s his favourite.'], 'size'),
        no('tall', 'off_topic', ['佢好高。', 'keoi5 hou2 gou1.', 'He’s really tall.'], 'Good to know, but she asked which colour he likes (咩色). Say 佢中意黑色.'),
      ],
    ),
    node('size', 'assessment', [line('佢高唔高呀？大件定細件呀？', 'keoi5 gou1 m4 gou1 aa3? daai6 gin6 ding6 sai3 gin6 aa3?', 'Is he tall? A big one or a small one?')], [
      yes('tall', 'describe', ['佢好高，要大件。', 'keoi5 hou2 gou1, jiu3 daai6 gin6.', 'He’s really tall, so a big one.'], 'buy'),
      yes('short', 'describe', ['佢唔高，要細件。', 'keoi5 m4 gou1, jiu3 sai3 gin6.', 'He’s not tall, so a small one.'], 'buy'),
      no('young', 'off_topic', ['佢好後生！', 'keoi5 hou2 hau6 saang1!', 'He’s so young!'], 'She asked how tall he is (高唔高), to pick the size. Say 佢好高 or 佢唔高.'),
    ]),
    node('buy', 'message', [line('好！我買呢件。', 'hou2! ngo5 maai5 ni1 gin6.', 'Right! I’ll buy this one.')], 'thanks'),
    node('thanks', 'branch', [line('唔該晒你呀！', 'm4 goi1 saai3 nei5 aa3!', 'Thanks so much!')], [
      yes('welcome', 'reply_thanks', ['唔使客氣！', 'm4 sai2 haak3 hei3!', 'You’re welcome!'], 'bye'),
      yes('happy', 'reply_thanks', ['冇問題！阿傑會好開心！', 'mou5 man6 tai4! aa3 git6 wui5 hou2 hoi1 sam1!', 'No problem! Kit will be really happy!'], 'bye'),
    ]),
    node('bye', 'completion', [line('好！我走喇，拜拜！', 'hou2! ngo5 zau2 laa3, baai1 baai3!', 'Right! I’m off now, bye!')]),
  ),
};
