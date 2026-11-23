import { Unit } from './types';

/**
 * The course map. Lessons unlock in the order they appear here.
 * Pace rule of thumb: 3-5 new words per lesson, and sentences only
 * use words introduced in this or earlier lessons.
 *
 * Each unit has its own pastel banner `color`. Spare colours from the same palette,
 * in order, for Units 11-15: #BA69A1, #54A9D1, #C87B60, #A18BD5, #41A67C.
 */
export const COURSE: Unit[] = [
  {
    id: 'u1',
    color: '#159F92',
    title: 'Greetings',
    description: 'Say hello, thank people and say sorry',
    lessons: [
      { id: 'u1-l1', icon: '👋', title: 'Hello', newWords: ['neihou', 'zousan', 'baaibaai'], sentences: ['s-morning-hello', 's-hello-bye'] },
      {
        id: 'u1-l2',

        icon: '🙏',
        title: 'Two kinds of thanks',
        newWords: ['doze', 'mgoi', 'msaihaakhei'],
        sentences: ['s-mgoi-welcome', 's-doze-bye'],
      },
      {
        id: 'u1-l3',

        icon: '👍',
        title: 'Yes and no',
        newWords: ['hai', 'mhai', 'hou', 'mhou'],
        sentences: ['s-yes-thanks', 's-ok-thanks', 's-no-thanks'],
      },
      {
        id: 'u1-l4',

        icon: '🙇',
        title: 'Sorry!',
        newWords: ['deoimzyu', 'moumantai', 'mousi'],
        sentences: ['s-sorry-noproblem', 's-mousi'],
      },
      {
        id: 'u1-l5',

        icon: '☕',
        title: 'Review: at the café',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A waiter (A) brings a customer (B) a drink',
          lines: [
            { speaker: 'A', sentence: 's-morning-hello' },
            { speaker: 'B', sentence: 's-ok-thanks' },
            { speaker: 'A', sentence: 's-welcome' },
            { speaker: 'B', sentence: 's-bye' },
          ],
          question: {
            prompt: 'Why does the customer say 唔該 and not 多謝?',
            options: [
              'The waiter is doing a service',
              'The waiter gave them a gift',
              'They are saying sorry',
            ],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u2',
    color: '#5387D6',
    title: 'Me and you',
    description: 'Talk about yourself and ask names',
    lessons: [
      {
        id: 'u2-l1',

        icon: '🧑',
        title: 'I, you, he and she',
        newWords: ['ngo', 'nei', 'keoi', 'dou'],
        sentences: ['s-ngo-hai', 's-ngo-dou-hai', 's-keoi-dou-hai'],
      },
      {
        id: 'u2-l2',

        icon: '🪪',
        title: "What's your name?",
        newWords: ['giu', 'me', 'meng', 'aa', 'aaming'],
        sentences: ['s-nei-meng', 's-ngo-giu-aaming', 's-keoi-meng'],
      },
      {
        id: 'u2-l3',

        icon: '👥',
        title: 'We and they',
        newWords: ['ngodei', 'neidei', 'keoidei'],
        sentences: ['s-neidei-hou', 's-ngodei-dou-hai', 's-keoidei-meng'],
      },
      {
        id: 'u2-l4',

        icon: '🤝',
        title: 'Review: meeting someone',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Meeting a new friend',
          lines: [
            { speaker: 'A', sentence: 's-neidei-hou' },
            { speaker: 'B', sentence: 's-nei-meng' },
            { speaker: 'A', sentence: 's-ngo-giu-aaming' },
            { speaker: 'B', sentence: 's-keoi-meng' },
          ],
          question: {
            prompt: 'What is person A called?',
            options: ['Ah Ming', 'They never say', 'Hello'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u3',
    color: '#9971D3',
    title: 'Numbers',
    description: 'Count to ten, say how many and how old',
    lessons: [
      { id: 'u3-l1', icon: '1️⃣', title: 'One to four', newWords: ['jat', 'ji', 'saam', 'sei'], sentences: ['s-count-123', 's-count-1234'] },
      { id: 'u3-l2', icon: '5️⃣', title: 'Five to seven', newWords: ['ng', 'luk', 'cat'], sentences: ['s-count-567', 's-count-4567'] },
      { id: 'u3-l3', icon: '🔟', title: 'Eight to ten', newWords: ['baat', 'gau', 'sap'], sentences: ['s-count-8910', 's-count-1098'] },
      {
        id: 'u3-l4',

        icon: '👨‍👩‍👧',
        title: 'How many people?',
        newWords: ['loeng', 'go', 'jan', 'geido'],
        sentences: ['s-loeng-go-jan', 's-geido-jan', 's-ngodei-saam-jan', 's-keoidei-loeng-jan'],
      },
      {
        id: 'u3-l5',

        icon: '🎂',
        title: 'How old are you?',
        newWords: ['seoi', 'ling', 'baak'],
        sentences: ['s-nei-geido-seoi', 's-ngo-jisap-seoi', 's-keoi-sapbaat-seoi', 's-jat-baak'],
      },
      {
        id: 'u3-l6',

        icon: '🍽️',
        title: 'Review: a table for…',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A waiter (A) greets a group (B) at the door',
          lines: [
            { speaker: 'A', sentence: 's-geido-jan' },
            { speaker: 'B', sentence: 's-ngodei-saam-jan' },
            { speaker: 'A', sentence: 's-ok-saam-jan' },
          ],
          question: {
            prompt: 'How many people are in the group?',
            options: ['Three', 'Two', 'Ten'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u4',
    color: '#DE9650',
    title: 'Food and drink',
    description: 'Eat, drink and order at a cha chaan teng',
    lessons: [
      {
        id: 'u4-l1',

        icon: '🍴',
        title: 'Eat and drink',
        newWords: ['sik', 'jam', 'caa', 'seoi2', 'faan'],
        sentences: ['s-ngo-sik-faan', 's-ngo-jam-seoi', 's-nei-jam-caa'],
      },
      {
        id: 'u4-l2',

        icon: '🧋',
        title: 'Milk tea and coffee',
        newWords: ['naaicaa', 'gaafe', 'bui', 'jiu'],
        sentences: ['s-jiu-naaicaa', 's-loeng-bui-gaafe', 's-nei-jiu-me'],
      },
      {
        id: 'u4-l3',

        icon: '🍜',
        title: 'Buns and noodles',
        newWords: ['min', 'baau', 'daantaat', 'bolobaau'],
        sentences: ['s-jiu-bolobaau', 's-loeng-go-daantaat', 's-keoi-sik-min'],
      },
      {
        id: 'u4-l4',

        icon: '😋',
        title: 'I like it!',
        newWords: ['zungji', 'housik', 'm'],
        sentences: ['s-zungji-naaicaa', 's-housik', 's-m-zungji-gaafe', 's-daantaat-hou-housik'],
      },
      {
        id: 'u4-l5',

        icon: '🥡',
        title: 'Eat here or take away?',
        newWords: ['haidou', 'lozau', 'ding', 'maaidaan'],
        sentences: ['s-haidou-ding-lozau', 's-lozau-mgoi', 's-mgoi-maaidaan'],
      },
      {
        id: 'u4-l6',

        icon: '🧾',
        title: 'Review: ordering',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A waiter (A) takes an order from a customer (B)',
          lines: [
            { speaker: 'A', sentence: 's-nei-jiu-me' },
            { speaker: 'B', sentence: 's-jiu-naaicaa' },
            { speaker: 'A', sentence: 's-haidou-ding-lozau' },
            { speaker: 'B', sentence: 's-lozau-mgoi' },
          ],
          question: {
            prompt: 'Is the customer eating in or taking away?',
            options: ['Taking away', 'Eating in', 'They don’t say'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u5',
    color: '#CE718E',
    title: 'Family and home',
    description: 'Mum, dad, brothers, sisters and home',
    lessons: [
      {
        id: 'u5-l1',

        icon: '👪',
        title: 'Mum and dad',
        newWords: ['maamaa', 'baabaa', 'gaajan'],
        sentences: ['s-keoi-hai-ngo-maamaa', 's-ngo-baabaa-giu-aaming', 's-keoidei-hai-ngo-gaajan'],
      },
      {
        id: 'u5-l2',

        icon: '👫',
        title: 'Brothers and sisters',
        newWords: ['gogo', 'zeze', 'daidai', 'muimui'],
        sentences: ['s-keoi-hai-ngo-gogo', 's-keoi-hai-ngo-muimui', 's-nei-zeze-meng'],
      },
      {
        id: 'u5-l3',

        icon: '🎒',
        title: 'I have…',
        newWords: ['jau', 'mou', 'zai', 'neoi'],
        sentences: ['s-ngo-jau-loeng-zeze', 's-keoi-mou-daidai', 's-keoi-jau-jat-go-zai', 's-ngo-jau-loeng-go-neoi'],
      },
      {
        id: 'u5-l4',

        icon: '🏠',
        title: 'At home',
        newWords: ['ukkei', 'hai2', 'faan1'],
        sentences: ['s-ngo-hai-ukkei', 's-ngo-faan-ukkei', 's-maamaa-hai-ukkei'],
      },
      {
        id: 'u5-l5',

        icon: '📷',
        title: 'Review: a family photo',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A friend (A) looks at a family photo with B',
          lines: [
            { speaker: 'A', sentence: 's-keoi-hai-nei-maamaa' },
            { speaker: 'B', sentence: 's-mhai-keoi-hai-zeze' },
            { speaker: 'A', sentence: 's-nei-jau-geido-zeze' },
            { speaker: 'B', sentence: 's-ngo-jau-loeng-zeze' },
          ],
          question: {
            prompt: 'Who is the woman in the photo?',
            options: ['B’s older sister', 'B’s mum', 'B’s daughter'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u6',
    color: '#3CABA5',
    title: 'Asking questions',
    description: 'Who, what, where, when and why',
    lessons: [
      {
        id: 'u6-l1',

        icon: '❓',
        title: 'Who and what?',
        newWords: ['bingo', 'meje', 'nigo', 'gogoThat'],
        sentences: ['s-keoi-hai-bingo', 's-nigo-hai-meje', 's-gogo-hai-bolobaau', 's-nigo-hai-naaicaa'],
      },
      {
        id: 'u6-l2',

        icon: '📍',
        title: 'Where?',
        newWords: ['bindou', 'nidou', 'godou', 'saisaugaan'],
        sentences: ['s-nei-hai-bindou', 's-ngo-hai-nidou', 's-saisaugaan-bindou', 's-hai-godou'],
      },
      {
        id: 'u6-l3',

        icon: '⏰',
        title: 'When?',
        newWords: ['geisi', 'jigaa', 'heoi', 'lai'],
        sentences: ['s-nei-geisi-heoi', 's-ngo-jigaa-heoi', 's-keoi-geisi-lai', 's-lai-ngo-ukkei'],
      },
      {
        id: 'u6-l4',

        icon: '🤔',
        title: 'Why? Can you…?',
        newWords: ['dimgaai', 'sik1', 'gong', 'gwongdungwaa', 'siusiu'],
        sentences: ['s-dimgaai-aa', 's-nei-dimgaai-heoi', 's-sik-m-sik-gwongdungwaa', 's-ngo-sik-siusiu'],
      },
      {
        id: 'u6-l5',

        icon: '🙋',
        title: 'Review: excuse me…',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A visitor (A) asks a shopkeeper (B) for help',
          lines: [
            { speaker: 'A', sentence: 's-mgoi-saisaugaan' },
            { speaker: 'B', sentence: 's-hai-godou' },
            { speaker: 'A', sentence: 's-ok-thanks' },
            { speaker: 'B', sentence: 's-sik-m-sik-gwongdungwaa' },
            { speaker: 'A', sentence: 's-ngo-sik-siusiu' },
          ],
          question: {
            prompt: 'Where is the toilet?',
            options: ['Over there', 'Right here', 'At home'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u7',
    color: '#E57570',
    title: 'Days and time',
    description: 'Today, tomorrow, days of the week and the time',
    lessons: [
      {
        id: 'u7-l1',

        icon: '📅',
        title: 'Today and tomorrow',
        newWords: ['gamjat', 'tingjat', 'kamjat', 'gin'],
        sentences: ['s-tingjat-gin', 's-ngo-gamjat-heoi', 's-keoi-kamjat-lai'],
      },
      {
        id: 'u7-l2',

        icon: '🗓️',
        title: 'Days of the week',
        newWords: ['singkei', 'jatDay', 'gei'],
        sentences: ['s-gamjat-singkei-gei', 's-gamjat-singkei-jat', 's-tingjat-singkei-jatDay', 's-kamjat-singkei-ng'],
      },
      {
        id: 'u7-l3',

        icon: '🕒',
        title: 'What time is it?',
        newWords: ['dimzung', 'dim', 'bun'],
        sentences: ['s-jigaa-gei-dimzung', 's-jigaa-saam-dimzung', 's-jigaa-baat-dim-bun', 's-ngo-cat-dimzung-heoi'],
      },
      {
        id: 'u7-l4',

        icon: '🍚',
        title: 'Have you eaten yet?',
        newWords: ['zo', 'mei', 'zou', 'je', 'wui'],
        sentences: ['s-sik-zo-faan-mei', 's-ngo-sik-zo-faan', 's-mei-aa', 's-tingjat-wui-zouje'],
      },
      {
        id: 'u7-l5',

        icon: '🚶',
        title: 'Review: bumping into a friend',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Two friends (A and B) meet in the street',
          lines: [
            { speaker: 'A', sentence: 's-sik-zo-faan-mei' },
            { speaker: 'B', sentence: 's-ngo-sik-zo-faan' },
            { speaker: 'A', sentence: 's-tingjat-gin' },
            { speaker: 'B', sentence: 's-bye' },
          ],
          question: {
            prompt: 'Has B eaten yet?',
            options: ['Yes', 'Not yet', 'They don’t say'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u8',
    color: '#7479CE',
    title: 'Shopping',
    description: 'Prices, colours and paying',
    lessons: [
      {
        id: 'u8-l1',

        icon: '💲',
        title: 'How much is it?',
        newWords: ['cin', 'man', 'maai5', 'maai6'],
        sentences: ['s-geido-cin', 's-sap-man', 's-ngo-maai-jat-go', 's-nidou-maai-meje'],
      },
      {
        id: 'u8-l2',

        icon: '🏷️',
        title: 'Cheap or expensive?',
        newWords: ['gwai', 'peng', 'daai', 'sai', 'leng'],
        sentences: ['s-hou-gwai-aa', 's-nigo-hou-peng', 's-jiu-daai-bui', 's-nigo-hou-sai', 's-hou-leng-aa'],
      },
      {
        id: 'u8-l3',

        icon: '👕',
        title: 'Clothes and colours',
        newWords: ['saamCloth', 'ginItem', 'ni', 'hungsik', 'haksik'],
        sentences: ['s-ni-gin-saam-geido-cin', 's-ngo-jiu-haksik', 's-keoi-zungji-hungsik', 's-ni-gin-saam-hou-leng'],
      },
      {
        id: 'u8-l4',

        icon: '💳',
        title: 'Paying',
        newWords: ['sau', 'kaat', 'jingam', 'baatdaattung', 'jung'],
        sentences: ['s-sau-m-sau-kaat', 's-ngo-jung-jingam', 's-ngo-jung-baatdaattung'],
      },
      {
        id: 'u8-l5',

        icon: '🍊',
        title: 'Review: at a market stall',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A shopper (A) and a stallholder (B)',
          lines: [
            { speaker: 'A', sentence: 's-nigo-geido-cin' },
            { speaker: 'B', sentence: 's-jisap-man' },
            { speaker: 'A', sentence: 's-hou-gwai-aa' },
            { speaker: 'B', sentence: 's-sapng-man' },
            { speaker: 'A', sentence: 's-hou-ngo-maai' },
          ],
          question: {
            prompt: 'How much does the shopper pay in the end?',
            options: ['$15', '$20', '$10'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u9',
    color: '#D6A344',
    title: 'Getting around',
    description: 'Transport, directions, near and far',
    lessons: [
      {
        id: 'u9-l1',

        icon: '🚇',
        title: 'MTR, bus and taxi',
        newWords: ['deitit', 'baasi', 'diksi', 'daap'],
        sentences: ['s-ngo-daap-deitit', 's-nei-daap-baasi', 's-ngodei-daap-diksi-heoi'],
      },
      {
        id: 'u9-l2',

        icon: '✈️',
        title: 'Stations and the airport',
        newWords: ['zaam', 'geicoeng', 'haanglou'],
        sentences: ['s-deitit-zaam-bindou', 's-baasi-zaam-hai-godou', 's-ngo-haanglou-heoi', 's-ngo-heoi-geicoeng'],
      },
      {
        id: 'u9-l3',

        icon: '↔️',
        title: 'Left and right',
        newWords: ['zoLeft', 'jauRight', 'zikhang', 'zyun'],
        sentences: ['s-zyun-zo', 's-zyun-jau', 's-zikhang-zyun-jau'],
      },
      {
        id: 'u9-l4',

        icon: '📏',
        title: 'Near or far?',
        newWords: ['kan', 'jyun', 'douArrive', 'ting'],
        sentences: ['s-hou-kan', 's-jyun-m-jyun', 's-hai-nidou-ting', 's-ngo-dou-zo'],
      },
      {
        id: 'u9-l5',

        icon: '🗺️',
        title: 'Review: asking the way',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A tourist (A) asks a passer-by (B) for directions',
          lines: [
            { speaker: 'A', sentence: 's-mgoi-deitit-zaam' },
            { speaker: 'B', sentence: 's-zikhang-zyun-zo' },
            { speaker: 'A', sentence: 's-jyun-m-jyun' },
            { speaker: 'B', sentence: 's-m-jyun-hou-kan' },
            { speaker: 'A', sentence: 's-ok-thanks' },
          ],
          question: {
            prompt: 'Which way should the tourist turn?',
            options: ['Left', 'Right', 'No need to turn'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u10',
    color: '#74A879',
    title: 'Feelings',
    description: 'Happy, tired, hungry, unwell, and how are you?',
    lessons: [
      {
        id: 'u10-l1',

        icon: '😊',
        title: 'Happy, tired, hungry',
        newWords: ['hoisam', 'gui', 'tou', 'ngoHungry'],
        sentences: ['s-ngo-hou-hoisam', 's-ngo-hou-gui', 's-tou-m-tou-ngo', 's-ngo-tou-ngo'],
      },
      {
        id: 'u10-l2',

        icon: '🌡️',
        title: 'Hot and cold',
        newWords: ['jit', 'dung', 'genghot'],
        sentences: ['s-gamjat-hou-jit', 's-gamjat-hou-dung', 's-jiu-dung-naaicaa', 's-ngo-hou-genghot'],
      },
      {
        id: 'u10-l3',

        icon: '🤒',
        title: 'Not feeling well',
        newWords: ['syufuk', 'tautung', 'jisang', 'tai'],
        sentences: ['s-ngo-m-syufuk', 's-ngo-tautung', 's-ngo-heoi-tai-jisang'],
      },
      {
        id: 'u10-l4',

        icon: '💬',
        title: 'How are you?',
        newWords: ['dimHow', 'maamaadei', 'geng', 'nau'],
        sentences: ['s-nei-dim-aa', 's-gei-hou-doze', 's-maamaadei', 's-keoi-hou-nau', 's-ngo-hou-geng'],
      },
      {
        id: 'u10-l5',

        icon: '🍱',
        title: 'Review: lunchtime',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Two colleagues (A and B) at lunchtime',
          lines: [
            { speaker: 'A', sentence: 's-nei-dim-aa' },
            { speaker: 'B', sentence: 's-maamaadei-hou-gui' },
            { speaker: 'A', sentence: 's-tou-m-tou-ngo' },
            { speaker: 'B', sentence: 's-ngo-tou-ngo' },
            { speaker: 'A', sentence: 's-ngodei-heoi-sik-faan' },
          ],
          question: {
            prompt: 'What do they decide to do?',
            options: ['Go and eat', 'Go home', 'See a doctor'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
];
