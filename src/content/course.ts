import { Section, Unit } from './types';

/**
 * The course map. Lessons unlock in the order they appear here.
 * Pace rule of thumb: 3-5 new words per lesson, and sentences only
 * use words introduced in this or earlier lessons.
 *
 * Each section has one colour family, and its units take light, medium and dark shades of it
 * (light first), so you can see which section you're in. Section colours are on SECTIONS below.
 *   s1 blue #5387D6 #3F6FBF #335CA3, s2 orange #D98646 #C46F33 #A95C28,
 *   s3 purple #9071D3 #7759BE #6247A6, s4 green #5E9663 #4C8251 #3E6E43,
 *   s5 rose #C9637F #B04F6B #943F59. Section 6 could be teal-free gold: #D6A344 #BE8A2E #A07322.
 * (No teal units: teal is the app's own colour, used for the title and START.)
 */
export const COURSE: Unit[] = [
  {
    id: 'u1',
    color: '#5387D6',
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
    color: '#3F6FBF',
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
    color: '#335CA3',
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
    color: '#D98646',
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
    color: '#C46F33',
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
    color: '#A95C28',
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
    color: '#9071D3',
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
    color: '#7759BE',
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
    color: '#6247A6',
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
    color: '#5E9663',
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
  {
    id: 'u11',
    color: '#4C8251',
    title: 'Weather',
    description: 'Sun, rain, typhoons and the seasons',
    lessons: [
      {
        id: 'u11-l1',

        icon: '🌦️',
        title: 'Sunny or rainy?',
        newWords: ['tinhei', 'houtin', 'lokjyu', 'ze'],
        sentences: ['s-gamjat-tinhei-houhou', 's-gamjat-houtin', 's-tingjat-lokjyu', 's-nei-jau-mou-ze'],
      },
      {
        id: 'u11-l2',

        icon: '☂️',
        title: 'Bring an umbrella',
        newWords: ['daai3', 'geidak', 'sapWet'],
        sentences: ['s-geidak-daai-ze', 's-tingjat-wui-lokjyu', 's-ngo-mou-daai-ze', 's-ngo-hou-sap'],
      },
      {
        id: 'u11-l3',

        icon: '🌀',
        title: 'Typhoon day',
        newWords: ['daafung', 'fung', 'msai', 'gung'],
        sentences: ['s-gamjat-daafung', 's-fung-hou-daai', 's-gamjat-msai-faangung', 's-ngo-hai-ukkei'],
      },
      {
        id: 'u11-l4',

        icon: '🗓️',
        title: 'Summer and winter',
        newWords: ['hoenggong', 'haatin', 'dungtin', 'nyun'],
        sentences: ['s-tinhei-dim', 's-hoenggong-haatin-jit', 's-dungtin-dung', 's-gamjat-hou-nyun'],
      },
      {
        id: 'u11-l5',

        icon: '🌧️',
        title: 'Review: a rainy day',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Two friends (A and B) making plans',
          lines: [
            { speaker: 'A', sentence: 's-tinhei-dim' },
            { speaker: 'B', sentence: 's-tingjat-wui-lokjyu' },
            { speaker: 'A', sentence: 's-geidak-daai-ze' },
            { speaker: 'B', sentence: 's-ngo-mou-ze' },
            { speaker: 'A', sentence: 's-ngo-dou-hai' },
          ],
          question: {
            prompt: 'What will the weather be like tomorrow?',
            options: ['Rainy', 'Sunny', 'Cold'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u12',
    color: '#3E6E43',
    title: 'Health',
    description: 'Aches, colds and the pharmacy',
    lessons: [
      {
        id: 'u12-l1',

        icon: '🖐️',
        title: 'Where does it hurt?',
        newWords: ['ngaan', 'sauHand', 'goek', 'tungPain'],
        sentences: ['s-ngo-sau-tung', 's-ngo-goek-tung', 's-ngo-ngaan-gui', 's-bindou-tung'],
      },
      {
        id: 'u12-l2',

        icon: '🤧',
        title: 'A cold',
        newWords: ['gammou', 'faatsiu', 'kat', 'laubeiseoi'],
        sentences: ['s-ngo-gammou-zo', 's-nei-jau-mou-faatsiu', 's-ngo-hou-kat', 's-ngo-laubeiseoi'],
      },
      {
        id: 'u12-l3',

        icon: '💊',
        title: 'At the pharmacy',
        newWords: ['joekMed', 'joekfong', 'muijat', 'ci'],
        sentences: ['s-jau-mou-gammou-joek', 's-muijat-sik-saam-ci', 's-joekfong-hai-bindou', 's-sik-zo-joek-mei'],
      },
      {
        id: 'u12-l4',

        icon: '🛌',
        title: 'Get well soon',
        newWords: ['jausik', 'faai', 'di'],
        sentences: ['s-nei-jiu-jausik', 's-faai-di-hou-faan', 's-ngo-gamjat-hou-faan-di'],
      },
      {
        id: 'u12-l5',

        icon: '🤒',
        title: 'Review: calling in sick',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A boss (A) and a worker (B) on the phone',
          lines: [
            { speaker: 'A', sentence: 's-nei-dim-aa' },
            { speaker: 'B', sentence: 's-ngo-gammou-faatsiu' },
            { speaker: 'A', sentence: 's-nei-jiu-jausik' },
            { speaker: 'B', sentence: 's-ok-thanks' },
            { speaker: 'A', sentence: 's-faai-di-hou-faan' },
          ],
          question: {
            prompt: 'What’s wrong with B?',
            options: ['A cold and a fever', 'A sore hand', 'Just tired'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u13',
    color: '#C9637F',
    title: 'Hobbies',
    description: 'What you like doing, and who with',
    lessons: [
      {
        id: 'u13-l1',

        icon: '⚽',
        title: 'Free time',
        newWords: ['tekbo', 'tenggo', 'hei', 'haangsaan'],
        sentences: ['s-ngo-zungji-tai-hei', 's-nei-zungji-zou-meje', 's-ngo-zungji-haangsaan', 's-keoi-zungji-tekbo'],
      },
      {
        id: 'u13-l2',

        icon: '🎵',
        title: 'Your favourite',
        newWords: ['wandung', 'jamngok', 'zeoi'],
        sentences: ['s-ngo-zungji-tenggo', 's-ngo-zeoi-zungji-jamngok', 's-ngo-zungji-zou-wandung', 's-nei-zungji-m-zungji-wandung'],
      },
      {
        id: 'u13-l3',

        icon: '💃',
        title: 'Good at it',
        newWords: ['lek', 'tiumou', 'coenggo', 'hok'],
        sentences: ['s-nei-hou-lek', 's-ngo-sik-tiumou', 's-ngo-m-sik-coenggo', 's-ngo-hok-gwongdungwaa'],
      },
      {
        id: 'u13-l4',

        icon: '🧑‍🤝‍🧑',
        title: 'At the weekend',
        newWords: ['zaumut', 'sengjat', 'pangjau', 'tungWith'],
        sentences: ['s-ngo-zaumut-sengjat-haangsaan', 's-ngo-tung-pangjau-tekbo', 's-nei-zaumut-zou-meje'],
      },
      {
        id: 'u13-l5',

        icon: '☕',
        title: 'Review: getting to know someone',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Two new colleagues (A and B) at coffee',
          lines: [
            { speaker: 'A', sentence: 's-nei-zaumut-zou-meje' },
            { speaker: 'B', sentence: 's-ngo-zungji-haangsaan' },
            { speaker: 'A', sentence: 's-ngo-dou-hai' },
            { speaker: 'B', sentence: 's-ngo-sengjat-tung-pangjau-haangsaan' },
          ],
          question: {
            prompt: 'What does B like doing?',
            options: ['Hiking', 'Football', 'Dancing'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u14',
    color: '#B04F6B',
    title: 'Making plans',
    description: 'Free time, meeting up and phone calls',
    lessons: [
      {
        id: 'u14-l1',

        icon: '📆',
        title: 'Are you free?',
        newWords: ['dak', 'haan', 'jatcai', 'laa'],
        sentences: ['s-nei-tingjat-dak-m-dak-haan', 's-ngo-dak-haan', 's-ngo-m-dak-haan', 's-jatcai-heoi-sik-faan-laa'],
      },
      {
        id: 'u14-l2',

        icon: '📍',
        title: 'When and where?',
        newWords: ['joekMeet', 'dang', 'munhau'],
        sentences: ['s-ngodei-joek-gei-dimzung', 's-cat-dim-deitit-zaam-dang', 's-hai-munhau-gin', 's-ngo-dang-nei'],
      },
      {
        id: 'u14-l3',

        icon: '🙏',
        title: 'Sorry, I can’t',
        newWords: ['haaci', 'honang', 'goi', 'ganjiu'],
        sentences: ['s-deoimzyu-m-dak-haan', 's-m-ganjiu-haaci-laa', 's-goi-tingjat-dak-m-dak', 's-ngo-honang-m-dak-haan'],
      },
      {
        id: 'u14-l4',

        icon: '📱',
        title: 'On the phone',
        newWords: ['dinwaa', 'daa', 'jatzan', 'manAsk', 'bei'],
        sentences: ['s-ngo-jatzan-daa-bei-nei', 's-jatzan-gin', 's-ngo-man-keoi', 's-daa-dinwaa-bei-maamaa'],
      },
      {
        id: 'u14-l5',

        icon: '🍽️',
        title: 'Review: dinner on Saturday',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Two friends (A and B) making plans',
          lines: [
            { speaker: 'A', sentence: 's-singkei-luk-dak-m-dak-haan' },
            { speaker: 'B', sentence: 's-ngo-dak-haan' },
            { speaker: 'A', sentence: 's-jatcai-heoi-sik-faan-laa' },
            { speaker: 'B', sentence: 's-ngodei-joek-gei-dimzung' },
            { speaker: 'A', sentence: 's-cat-dim-deitit-zaam-dang' },
            { speaker: 'B', sentence: 's-hou-singkei-luk-gin' },
          ],
          question: {
            prompt: 'When and where are they meeting?',
            options: ['Saturday at seven, at the MTR station', 'Tomorrow at seven, at the cinema', 'Saturday at six, at home'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u15',
    color: '#943F59',
    title: 'Looking back',
    description: 'Talking about the past with 咗 and 過',
    lessons: [
      {
        id: 'u15-l1',

        icon: '🌙',
        title: 'Last night',
        newWords: ['kammaan', 'soeng', 'fangaau'],
        sentences: ['s-ngo-kammaan-sik-zo-min', 's-nei-kamjat-zou-zo-meje', 's-ngo-kammaan-sap-dim-fangaau', 's-soeng-go-singkei-geicoeng'],
      },
      {
        id: 'u15-l2',

        icon: '🌏',
        title: 'Have you ever…?',
        newWords: ['gwo', 'jatbun', 'jinggwok'],
        sentences: ['s-nei-heoi-gwo-jatbun-mei', 's-ngo-heoi-gwo-loeng-ci', 's-ngo-mei-heoi-gwo', 's-ngo-sik-gwo-daantaat', 's-nei-heoi-gwo-jinggwok-mei'],
      },
      {
        id: 'u15-l3',

        icon: '✅',
        title: 'Already, not yet',
        newWords: ['jiging', 'zoucaan', 'aanzau'],
        sentences: ['s-ngo-jiging-sik-zo-zoucaan', 's-nei-sik-zo-aanzau-mei', 's-mei-aa-tou-ngo', 's-keoi-jiging-faan-zo-ukkei'],
      },
      {
        id: 'u15-l4',

        icon: '💬',
        title: 'How was it?',
        newWords: ['houwaan', 'mouliu', 'gokdak'],
        sentences: ['s-nei-gokdak-dim', 's-hou-houwaan', 's-jau-di-mouliu', 's-ngo-gokdak-hou-housik'],
      },
      {
        id: 'u15-l5',

        icon: '🏢',
        title: 'Review: Monday morning',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Two colleagues (A and B) on Monday morning',
          lines: [
            { speaker: 'A', sentence: 's-nei-zaumut-zou-zo-meje' },
            { speaker: 'B', sentence: 's-ngo-heoi-zo-haangsaan' },
            { speaker: 'A', sentence: 's-nei-gokdak-dim' },
            { speaker: 'B', sentence: 's-hou-houwaan' },
            { speaker: 'A', sentence: 's-ngo-mei-heoi-gwo' },
          ],
          question: {
            prompt: 'What did B do at the weekend?',
            options: ['Went hiking', 'Watched a film', 'Stayed at home'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
];

/** The course in stages. Add new units to the last section, or start a new one every three or so units. */
export const SECTIONS: Section[] = [
  { id: 's1', color: '#3F6FBF', title: 'First words', titleCantonese: '第一步', icon: '🌱', description: 'Hello, me and you, numbers', unitIds: ['u1', 'u2', 'u3'] },
  { id: 's2', color: '#C46F33', title: 'Everyday life', titleCantonese: '日常生活', icon: '🍜', description: 'Food, family and asking questions', unitIds: ['u4', 'u5', 'u6'] },
  { id: 's3', color: '#7759BE', title: 'Out and about', titleCantonese: '出街', icon: '🚇', description: 'Time, shopping and getting around', unitIds: ['u7', 'u8', 'u9'] },
  { id: 's4', color: '#4C8251', title: 'Settling in', titleCantonese: '適應生活', icon: '🏠', description: 'Feelings, weather and health', unitIds: ['u10', 'u11', 'u12'] },
  { id: 's5', color: '#B04F6B', title: 'Friends and free time', titleCantonese: '朋友同興趣', icon: '🎉', description: 'Hobbies, making plans and what you did', unitIds: ['u13', 'u14', 'u15'] },
];
