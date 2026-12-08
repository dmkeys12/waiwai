import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const goodMorning: Conversation = {
  id: 'good-morning',
  title: 'Good Morning!',
  description: 'Ling from the café says hello.',
  scenario: 'You helped Ling carry boxes into her café yesterday. This morning she’s sent you a message.',
  difficulty: 'beginner_plus',
  characterId: 'ling',
  estimatedMinutes: 2,
  contentVersion: 1,
  learningObjectives: ['Say good morning', 'Say you’re welcome', 'Thank someone for a gift'],
  keyPhrases: [
    line('早晨！', 'zou2 san4!', 'Good morning!'),
    line('唔使客氣！', 'm4 sai2 haak3 hei3!', 'You’re welcome!'),
    line('多謝！', 'do1 ze6!', 'Thank you! (for a gift)'),
  ],
  requiredUnitId: 'u1',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('早晨！', 'zou2 san4!', 'Good morning!'), line('係我，阿玲！', 'hai6 ngo5, aa3 ling4!', 'It’s me, Ling!')], [
      yes('morning', 'greet', ['早晨！', 'zou2 san4!', 'Good morning!'], 'thanks', '早晨 is “good morning”, for the morning only.'),
      yes('hello', 'greet', ['阿玲，你好！', 'aa3 ling4, nei5 hou2!', 'Hi, Ling!'], 'thanks'),
      no('bye', 'leave', ['拜拜！', 'baai1 baai3!', 'Bye!'], 'She’s only just said hello! Say 早晨 back.'),
    ]),
    node('thanks', 'assessment', [line('唔該！', 'm4 goi1!', 'Thanks (for your help yesterday)!')], [
      yes('welcome', 'reply_thanks', ['唔使客氣！', 'm4 sai2 haak3 hei3!', 'You’re welcome!'], 'sorry'),
      yes('no-problem', 'reply_thanks', ['冇問題！', 'mou5 man6 tai4!', 'No problem!'], 'sorry'),
      no('sorry', 'apologise', ['對唔住！', 'deoi3 m4 zyu6!', 'Sorry!'], 'She’s thanking you, so there’s nothing to be sorry for! Say 唔使客氣 (you’re welcome).'),
    ]),
    node('sorry', 'assessment', [line('對唔住，琴日好忙！', 'deoi3 m4 zyu6, kam4 jat6 hou2 mong4!', 'Sorry it was so busy yesterday!')], [
      yes('its-ok', 'accept_apology', ['冇事！', 'mou5 si6!', 'It’s OK!'], 'gift'),
      yes('no-problem', 'accept_apology', ['冇問題！', 'mou5 man6 tai4!', 'No problem!'], 'gift'),
      no('mgoi', 'wrong_thanks', ['唔該！', 'm4 goi1!', 'Thanks!'], 'She said sorry (對唔住), so tell her it’s fine: 冇事 or 冇問題.'),
    ]),
    node('gift', 'assessment', [line('聽日送個蛋撻俾你！', 'ting1 jat6 sung3 go3 daan6 taat1 bei2 nei5!', 'Tomorrow there’s a free egg tart for you!')], [
      yes('thank-you', 'thank_gift', ['多謝！', 'do1 ze6!', 'Thank you!'], 'bye', '多謝 is the thank-you for a gift. 唔該 is for a favour or a service.'),
      yes('ok-thanks', 'thank_gift', ['好，多謝！', 'hou2, do1 ze6!', 'OK, thank you!'], 'bye'),
      no('m-goi', 'wrong_thanks', ['唔該！', 'm4 goi1!', 'Thanks!'], 'Close! 唔該 is for a favour or a service. For a gift, say 多謝！'),
    ]),
    node('bye', 'branch', [line('拜拜！', 'baai1 baai3!', 'Bye!')], [
      yes('bye', 'leave', ['拜拜！', 'baai1 baai3!', 'Bye!'], 'end'),
      yes('ok-bye', 'leave', ['好，拜拜！', 'hou2, baai1 baai3!', 'OK, bye!'], 'end'),
    ]),
    node('end', 'completion', [line('聽日見！', 'ting1 jat6 gin3!', 'See you tomorrow!')]),
  ),
};
