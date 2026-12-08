import type { Conversation } from '@/features/chat/types';
import { line, no, node, nodes, yes } from './build';

// DRAFT: all Cantonese here needs checking by a native speaker (Tiffany) before release.
export const typhoonDay: Conversation = {
  id: 'typhoon-day',
  kind: 'call',
  title: 'Typhoon Day',
  description: 'Mei Je calls: Typhoon Signal 8 is up.',
  scenario: 'You were going hiking with Mei Je today, but Typhoon Signal 8 is up. She’s calling.',
  difficulty: 'beginner_plus',
  characterId: 'meije',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Talk about the weather', 'Say there’s no work today', 'Remember the umbrella'],
  keyPhrases: [
    line('今日打風。', 'gam1 jat6 daa2 fung1.', 'There’s a typhoon today.'),
    line('今日唔使返工！', 'gam1 jat6 m4 sai2 faan1 gung1!', 'No work today!'),
    line('記得帶遮呀！', 'gei3 dak1 daai3 ze1 aa3!', 'Remember to bring an umbrella!'),
  ],
  requiredUnitId: 'u11',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('喂？{name}呀？我係美姐呀。', 'wai2? {name} aa4? ngo5 hai6 mei5 ze1 aa3.', 'Hello? {name}? It’s Mei Je.')], [
      yes('hello', 'greet', ['美姐，你好！', 'mei5 ze1, nei5 hou2!', 'Mei Je, hi!'], 'typhoon'),
      yes('yes', 'greet', ['係呀！你好！', 'hai6 aa3! nei5 hou2!', 'Yes! Hi!'], 'typhoon'),
      no('bye', 'hang_up', ['拜拜！', 'baai1 baai3!', 'Bye!'], 'Don’t hang up on her! Say hello: 美姐，你好！'),
    ]),
    node(
      'typhoon',
      'assessment',
      [
        line('今日打風呀！風好大。', 'gam1 jat6 daa2 fung1 aa3! fung1 hou2 daai6.', 'There’s a typhoon today! The wind’s really strong.'),
        line('你喺邊度呀？', 'nei5 hai2 bin1 dou6 aa3?', 'Where are you?'),
      ],
      [
        yes('home', 'say_where', ['我喺屋企。', 'ngo5 hai2 uk1 kei2.', 'I’m at home.'], 'work'),
        yes('home-no-work', 'say_where', ['我喺屋企，今日唔使返工！', 'ngo5 hai2 uk1 kei2, gam1 jat6 m4 sai2 faan1 gung1!', 'I’m at home. No work today!'], 'tomorrow', 'When Typhoon Signal 8 is up, most offices and schools in Hong Kong close.'),
        no('sunny', 'wrong_weather', ['今日好天。', 'gam1 jat6 hou2 tin1.', 'It’s sunny today.'], 'It’s a typhoon, not sunny (好天)! She asked where you are: 我喺屋企.'),
      ],
    ),
    node('work', 'assessment', [line('好！你今日使唔使返工呀？', 'hou2! nei5 gam1 jat6 sai2 m4 sai2 faan1 gung1 aa3?', 'Good! Do you have to work today?')], [
      yes('no-work', 'say_no_work', ['唔使！今日唔使返工！', 'm4 sai2! gam1 jat6 m4 sai2 faan1 gung1!', 'No! No work today!'], 'tomorrow', 'When Typhoon Signal 8 is up, most offices and schools in Hong Kong close.'),
      yes('at-home', 'say_no_work', ['唔使呀，我喺屋企。', 'm4 sai2 aa3, ngo5 hai2 uk1 kei2.', 'No, I’m at home.'], 'tomorrow'),
      no('thirsty', 'off_topic', ['我好頸渴。', 'ngo5 hou2 geng2 hot3.', 'I’m really thirsty.'], 'She asked if you have to work today (使唔使返工). With a typhoon, the answer’s 唔使！'),
    ]),
    node('tomorrow', 'branch', [line('今日唔去，聽日去，好唔好？', 'gam1 jat6 m4 heoi3, ting1 jat6 heoi3, hou2 m4 hou2?', 'Not today, then. Let’s go tomorrow, OK?')], [
      yes('weather', 'ask_weather', ['好呀！聽日天氣點呀？', 'hou2 aa3! ting1 jat6 tin1 hei3 dim2 aa3?', 'Sure! What’s the weather tomorrow?'], 'forecast'),
      yes('rain', 'ask_weather', ['冇問題！聽日會唔會落雨呀？', 'mou5 man6 tai4! ting1 jat6 wui5 m4 wui5 lok6 jyu5 aa3?', 'No problem! Will it rain tomorrow?'], 'forecast'),
    ]),
    node(
      'forecast',
      'assessment',
      [line('聽日會落雨。', 'ting1 jat6 wui5 lok6 jyu5.', 'It will rain tomorrow.'), line('記得帶遮呀！', 'gei3 dak1 daai3 ze1 aa3!', 'Remember to bring an umbrella!')],
      [
        yes('bring', 'agree', ['好，我帶遮。', 'hou2, ngo5 daai3 ze1.', 'OK, I’ll bring an umbrella.'], 'bye'),
        yes('none', 'no_umbrella', ['我冇遮呀！', 'ngo5 mou5 ze1 aa3!', 'I don’t have an umbrella!'], 'lend'),
        no('soaked', 'off_topic', ['我好濕呀！', 'ngo5 hou2 sap1 aa3!', 'I’m soaked!'], 'You’re at home, so you’re not wet yet! She said bring an umbrella (帶遮): 好，我帶遮.'),
      ],
    ),
    node('lend', 'message', [line('我有兩把遮，冇問題！', 'ngo5 jau5 loeng5 baa2 ze1, mou5 man6 tai4!', 'I’ve got two umbrellas, no problem!')], 'bye'),
    node('bye', 'completion', [line('好，聽日見！拜拜！', 'hou2, ting1 jat6 gin3! baai1 baai3!', 'OK, see you tomorrow! Bye!')]),
  ),
};
