import { Pattern } from '@/content/types';

/**
 * Sentence patterns: once a lesson has taught every part of a frame, its end shows the frame in coloured parts, then
 * drills that change one part at a time. Drills use only words taught by the pattern's lesson.
 */
export const PATTERNS: Pattern[] = [
  {
    id: 'pat-jiu',
    lessonId: 'u4-l3',
    title: 'I’d like + how many + thing',
    slots: [
      { role: 'who', label: 'who', target: '我' },
      { role: 'doing', label: 'would like', target: '要' },
      { role: 'count', label: 'how many', target: '一個' },
      { role: 'thing', label: 'thing', target: '菠蘿包' },
    ],
    example: 's-jiu-bolobaau',
    drills: ['p-ngo-jiu-jat-go-daantaat', 'p-ngo-jiu-loeng-go-bolobaau', 'p-keoi-jiu-jat-go-bolobaau', 's-jiu-naaicaa'],
    note: 'Swap one part at a time: 佢 for 我, 兩 for 一, 杯 (cups) for 個, any food or drink for 菠蘿包.',
  },
  {
    id: 'pat-zungji',
    lessonId: 'u4-l4',
    title: 'I like + thing',
    slots: [
      { role: 'who', label: 'who', target: '我' },
      { role: 'doing', label: 'like', target: '中意' },
      { role: 'thing', label: 'thing', target: '奶茶' },
    ],
    example: 's-zungji-naaicaa',
    drills: ['p-ngo-zungji-daantaat', 'p-keoi-zungji-naaicaa', 'p-ngo-m-zungji-naaicaa'],
    note: 'Put 唔 just before 中意 for “don’t like”: 我唔中意奶茶.',
  },
  {
    id: 'pat-jau',
    lessonId: 'u5-l3',
    title: 'I have + how many + who',
    slots: [
      { role: 'who', label: 'who', target: '我' },
      { role: 'doing', label: 'have', target: '有' },
      { role: 'count', label: 'how many', target: '兩個' },
      { role: 'thing', label: 'family', target: '姐姐' },
    ],
    example: 's-ngo-jau-loeng-zeze',
    drills: ['p-ngo-jau-jat-go-zeze', 'p-ngo-jau-loeng-go-muimui', 'p-keoi-jau-loeng-go-zeze', 'p-ngo-mou-zeze'],
    note: '冇 (don’t have) takes 有’s place, with no number: 我冇姐姐.',
  },
  {
    id: 'pat-bindou',
    lessonId: 'u6-l2',
    title: 'Where is + thing?',
    slots: [
      { role: 'thing', label: 'thing', target: '洗手間' },
      { role: 'doing', label: 'is at', target: '喺' },
      { label: 'where?', target: '邊度' },
      { label: 'friendly', target: '呀' },
    ],
    example: 's-saisaugaan-bindou',
    drills: ['p-maamaa-hai-bindou', 'p-keoi-hai-bindou', 's-nei-hai-bindou', 'p-saisaugaan-hai-godou'],
    note: 'Answer with the same frame: swap 邊度 (where?) for 呢度 (here) or 嗰度 (over there).',
  },
  {
    id: 'pat-heoi',
    lessonId: 'u9-l2',
    title: 'I go to + place',
    slots: [
      { role: 'who', label: 'who', target: '我' },
      { role: 'doing', label: 'go', target: '去' },
      { role: 'thing', label: 'place', target: '機場' },
    ],
    example: 's-ngo-heoi-geicoeng',
    drills: ['p-keoi-heoi-geicoeng', 'p-ngo-tingjat-heoi-geicoeng', 'p-ngo-heoi-baasi-zaam'],
    note: 'When (聽日, 而家) goes before 去: 我聽日去機場.',
  },
  {
    id: 'pat-daap',
    lessonId: 'u9-l4',
    title: 'I take + transport + to + place',
    slots: [
      { role: 'who', label: 'who', target: '我' },
      { role: 'doing', label: 'take', target: '搭' },
      { role: 'thing', label: 'how', target: '地鐵' },
      { role: 'doing', label: 'go', target: '去' },
      { role: 'thing', label: 'place', target: '機場' },
    ],
    example: 'p-ngo-daap-deitit-heoi-geicoeng',
    drills: ['p-ngo-daap-baasi-heoi-geicoeng', 'p-keoi-daap-diksi-heoi-geicoeng', 'p-ngo-daap-deitit-faan-ukkei'],
    note: 'How you go comes first, then where: 搭巴士去機場. Going home is 返屋企.',
  },
];
