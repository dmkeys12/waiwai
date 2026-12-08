import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const wrongName: Conversation = {
  id: 'wrong-name',
  title: 'Wrong Name!',
  description: 'Kit thinks you’re someone else.',
  scenario: 'It’s your first day at the office. Kit, at the next desk, sends you a message.',
  difficulty: 'beginner_plus',
  characterId: 'kit',
  estimatedMinutes: 2,
  contentVersion: 1,
  learningObjectives: ['Say your name', 'Say yes and no', 'Answer “sorry”'],
  keyPhrases: [
    line('我叫{name}。', 'ngo5 giu3 {name}.', 'I’m {name}.'),
    line('唔係。', 'm4 hai6.', 'No (it isn’t).'),
    line('冇問題！', 'mou5 man6 tai4!', 'No problem!'),
  ],
  requiredUnitId: 'u2',
  startNodeId: 'guess',
  review: 'draft',
  nodes: nodes(
    node('guess', 'assessment', [line('你好！', 'nei5 hou2!', 'Hi!'), line('你係唔係阿芳呀？', 'nei5 hai6 m4 hai6 aa3 fong1 aa3?', 'Are you Fong?')], [
      yes('no-name', 'give_name', ['唔係，我叫{name}。', 'm4 hai6, ngo5 giu3 {name}.', 'No, I’m {name}.'], 'sorry', '係唔係 asks “is it or isn’t it?”. Answer 係 (yes) or 唔係 (no).'),
      yes('sorry-name', 'give_name', ['對唔住，我唔係阿芳。我叫{name}。', 'deoi3 m4 zyu6, ngo5 m4 hai6 aa3 fong1. ngo5 giu3 {name}.', 'Sorry, I’m not Fong. I’m {name}.'], 'sorry'),
      no('yes', 'agree', ['係呀！', 'hai6 aa3!', 'Yes!'], 'You’re not Fong! Say 唔係 (no), then 我叫… with your name.'),
    ]),
    node('sorry', 'assessment', [line('哦，對唔住！', 'o6, deoi3 m4 zyu6!', 'Oh, sorry!'), line('我叫阿傑。', 'ngo5 giu3 aa3 git6.', 'I’m Kit.')], [
      yes('no-problem', 'accept_apology', ['冇問題！', 'mou5 man6 tai4!', 'No problem!'], 'who'),
      yes('its-ok', 'accept_apology', ['冇事！阿傑，你好！', 'mou5 si6! aa3 git6, nei5 hou2!', 'It’s OK! Hi, Kit!'], 'who'),
      no('thanks', 'wrong_thanks', ['多謝！', 'do1 ze6!', 'Thank you!'], 'He said sorry, not thank you. Say 冇問題 or 冇事 (it’s OK).'),
    ]),
    node('who', 'assessment', [line('佢係阿芳！', 'keoi5 hai6 aa3 fong1!', 'She’s Fong!')], [
      yes('ok', 'acknowledge', ['多謝你！', 'do1 ze6 nei5!', 'Thank you!'], 'bye'),
      yes('ok-mgoi', 'acknowledge', ['好，唔該！', 'hou2, m4 goi1!', 'OK, thanks!'], 'bye'),
      no('not-me', 'confused', ['我唔係阿芳！', 'ngo5 m4 hai6 aa3 fong1!', 'I’m not Fong!'], 'He knows that now! He’s telling you who Fong is: 佢係阿芳 (she’s Fong).'),
    ]),
    node('bye', 'branch', [line('好！拜拜！', 'hou2! baai1 baai3!', 'OK! Bye!')], [
      yes('bye', 'leave', ['拜拜！', 'baai1 baai3!', 'Bye!'], 'end'),
      yes('bye-kit', 'leave', ['阿傑，拜拜！', 'aa3 git6, baai1 baai3!', 'Bye, Kit!'], 'end'),
    ]),
    node('end', 'completion', [line('{name}，拜拜！', '{name}, baai1 baai3!', 'Bye, {name}!')]),
  ),
};
