import { Pattern } from '@/content/types';

/**
 * Sentence patterns: once a lesson has taught every part of a frame, its end shows the frame in coloured parts, then
 * drills that change one part at a time. Drills use only words taught by the pattern's lesson.
 */
export const PATTERNS: Pattern[] = [
  {
    id: 'pat-kudasai',
    lessonId: 'u4-l3',
    title: 'Thing + how many + please',
    slots: [
      { role: 'thing', label: 'thing', target: 'おにぎり' },
      { label: 'marks it', target: 'を' },
      { role: 'count', label: 'how many', target: '一つ' },
      { role: 'doing', label: 'please give', target: 'ください' },
    ],
    example: 's-onigiri-hitotsu',
    drills: ['p-pan-hitotsu', 's-onigiri-futatsu', 'p-keeki-futatsu', 'p-raamen-hitotsu'],
    note: 'Swap one part at a time: any food or drink, then 一つ, 二つ, 三つ before ください.',
  },
  {
    id: 'pat-suki',
    lessonId: 'u4-l4',
    title: 'I like + thing',
    slots: [
      { role: 'thing', label: 'thing', target: 'コーヒー' },
      { label: 'marks it', target: 'が' },
      { role: 'doing', label: 'like', target: '好き' },
      { label: 'is', target: 'です' },
    ],
    example: 's-koohii-suki',
    drills: ['p-raamen-suki', 'p-watashi-keeki-suki', 'p-ocha-suki-ka'],
    note: 'Add か to ask: お茶が好きですか？ 私は at the start says “as for me”.',
  },
  {
    id: 'pat-imasu',
    lessonId: 'u5-l3',
    title: 'Family + how many + have',
    slots: [
      { role: 'thing', label: 'family', target: '姉' },
      { label: 'marks it', target: 'が' },
      { role: 'count', label: 'how many', target: '二人' },
      { role: 'doing', label: 'have', target: 'います' },
    ],
    example: 's-ane-futari',
    drills: ['p-ani-hitori', 'p-imouto-futari', 's-kodomo-futari', 'p-otouto-imasen'],
    note: 'いません says you don’t have any, with は instead of が: 弟はいません.',
  },
  {
    id: 'pat-doko',
    lessonId: 'u6-l2',
    title: 'Where is + thing?',
    slots: [
      { role: 'thing', label: 'thing', target: 'トイレ' },
      { label: 'as for', target: 'は' },
      { label: 'where?', target: 'どこ' },
      { label: 'is', target: 'です' },
      { label: 'question', target: 'か' },
    ],
    example: 's-toire-doko',
    drills: ['s-haha-doko', 'p-chichi-doko', 'p-ken-doko', 'p-toire-asoko'],
    note: 'Answer with the same frame: swap どこ for ここ, そこ or あそこ, and drop か.',
  },
  {
    id: 'pat-ni-ikimasu',
    lessonId: 'u9-l2',
    title: 'Place + to + go',
    slots: [
      { role: 'thing', label: 'place', target: '空港' },
      { label: 'to', target: 'に' },
      { role: 'doing', label: 'go', target: '行きます' },
    ],
    example: 'p-kuukou-ni-ikimasu',
    drills: ['p-eki-ni-ikimasu', 'p-ima-kuukou-ni-ikimasu', 'p-kuukou-ni-ikimasu-ka', 's-ie-ni-kaerimasu'],
    note: 'When (今) goes first. Going home is 家に帰ります.',
  },
  {
    id: 'pat-de-ikimasu',
    lessonId: 'u9-l4',
    title: 'Transport + by + go',
    slots: [
      { role: 'thing', label: 'how', target: '電車' },
      { label: 'by', target: 'で' },
      { role: 'doing', label: 'go', target: '行きます' },
    ],
    example: 's-densha-ikimasu',
    drills: ['p-basu-de-ikimasu', 's-takushii-kaerimasu', 'p-densha-de-kuukou', 'p-chikatetsu-kimasu-ka'],
    note: 'で says how you go: 電車で, バスで, タクシーで. Add where with に: 電車で空港に行きます.',
  },
];
