import { Section, Unit } from '@/content/types';

/**
 * The course map. Lessons unlock in the order they appear here.
 * Pace rule of thumb: 3-5 new words per lesson, and sentences only
 * use words introduced in this or earlier lessons.
 *
 * Each section has one colour family, and its units take light, medium and dark shades of it
 * (light first), so you can see which section you're in. Section colours are on SECTIONS below.
 *   s1 blue #5387D6 #3F6FBF #335CA3, s2 burnt orange #D9723A #C2541B #A04414,
 *   s3 purple #9071D3 #7759BE #6247A6, s4 green #5E9663 #4C8251 #3E6E43,
 *   s5 rose #C9637F #B04F6B #943F59, s6 deep gold #BD871C #9A6B00 #7D5700,
 *   s7 brick red #D0605A #B84A45 #9C3B37 #83302D (four units), s8 plum #C27AB8 #A85E9E #8E4A85,
 *   s9 leaf green #7A9C2C #5E7D1A #4C6615 #3C5111 (four units).
 * (No teal units: teal is the app's own colour, used for the title and START.)
 */
export const COURSE: Unit[] = [
  {
    id: 'u1',
    color: '#5387D6',
    title: 'Greetings',
    description: 'Say hello, thank people and say sorry',
    host: {
      id: 'ling',
      greeting: { target: '你好！我係阿玲。', roman: 'nei5 hou2! ngo5 hai6 aa3 ling4.', english: 'Hello! I’m Ling.' },
      about: 'Ling runs the café near your flat. She’ll teach you how to say hello, thank you and sorry.',
    },
    lessons: [
      { id: 'u1-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re leaving Ling’s café.', line: 's-bye', reply: 'baaibaai', wrong: ['zousan', 'neihou'] }], icon: '👋', title: 'Hello', newWords: ['neihou', 'zousan', 'baaibaai'], sentences: ['s-morning-hello', 's-hello-bye'] },
      {
        id: 'u1-l2',
        // DRAFT: for Tiffany to check
        exchanges: [
          { situation: 'Ling brings you your coffee.', reply: 'mgoi', wrong: ['doze', 'baaibaai'] },
          { situation: 'Ling gives you a birthday present.', reply: 'doze', wrong: ['mgoi', 'zousan'] },
        ],

        icon: '🙏',
        title: 'Two kinds of thanks',
        newWords: ['doze', 'mgoi', 'msaihaakhei'],
        sentences: ['s-mgoi-welcome', 's-doze-bye'],
      },
      {
        id: 'u1-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ling offers you more tea, but you’ve had enough.', reply: 's-no-thanks', wrong: ['s-yes-thanks', 's-ok-thanks'] }],

        icon: '👍',
        title: 'Yes and no',
        newWords: ['hai', 'mhai', 'hou', 'mhou', 'msai'],
        sentences: ['s-yes-thanks', 's-ok-thanks', 's-no-thanks'],
      },
      {
        id: 'u1-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You bump into Ling and spill her tea.', reply: 'deoimzyu', wrong: ['doze', 'moumantai'] }],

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
          title: 'The café owner (A) brings a customer (B) a drink',
          cast: { A: 'ling', B: 'you' },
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
    host: {
      id: 'kit',
      greeting: { target: '你好！我係阿傑。', roman: 'nei5 hou2! ngo5 hai6 aa3 git6.', english: 'Hello! I’m Kit.' },
      about: 'Kit is your new colleague. He’ll help you introduce yourself and ask people’s names.',
    },
    lessons: [
      {
        id: 'u2-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Kit says he’s new here. So are you.', reply: 's-ngo-dou-hai', wrong: ['s-keoi-dou-hai', 's-ngo-hai'] }],

        icon: '🧑',
        title: 'I, you, he and she',
        newWords: ['ngo', 'nei', 'keoi', 'dou'],
        sentences: ['s-ngo-hai', 's-ngo-dou-hai', 's-keoi-dou-hai'],
      },
      {
        id: 'u2-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ line: 's-nei-meng', reply: 's-ngo-giu-aaming', wrong: ['s-keoi-meng', 's-ngo-dou-hai'] }],

        icon: '🪪',
        title: "What's your name?",
        newWords: ['giu', 'me', 'meng', 'aa', 'aaming'],
        sentences: ['s-nei-meng', 's-ngo-giu-aaming', 's-keoi-meng'],
      },
      {
        id: 'u2-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Kit is with two friends, and you’d like to know their names.', reply: 's-keoidei-meng', wrong: ['s-keoi-meng', 's-nei-meng'] }],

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
          title: 'You (A) meet a new colleague (B)',
          cast: { A: 'you', B: 'kit' },
          lines: [
            { speaker: 'A', sentence: 's-neidei-hou' },
            { speaker: 'B', sentence: 's-nei-meng' },
            { speaker: 'A', sentence: 's-ngo-giu-aaming' },
            { speaker: 'B', sentence: 's-keoi-meng' },
          ],
          question: {
            prompt: 'What name do you give Kit?',
            options: ['Ah Ming', 'You never say', 'Hello'],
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
    host: {
      id: 'leungje',
      greeting: { target: '你好！我係梁姐。', roman: 'nei5 hou2! ngo5 hai6 loeng4 ze1.', english: 'Hello! I’m Leung Je.' },
      about: 'Leung Je finds everyone a table at the dim sum restaurant. She’ll teach you to count, and to say how many and how old.',
    },
    lessons: [
      { id: 'u3-l1', icon: '1️⃣', title: 'One to four', newWords: ['jat', 'ji', 'saam', 'sei'], sentences: ['s-count-123', 's-count-1234'] },
      { id: 'u3-l2', icon: '5️⃣', title: 'Five to seven', newWords: ['ng', 'luk', 'cat'], sentences: ['s-count-567', 's-count-4567'] },
      { id: 'u3-l3', icon: '🔟', title: 'Eight to ten', newWords: ['baat', 'gau', 'sap'], sentences: ['s-count-8910', 's-count-1098'] },
      {
        id: 'u3-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'There are three of you at the door.', line: 's-geido-jan', reply: 's-ngodei-saam-jan', wrong: ['s-keoidei-loeng-jan', 's-loeng-go-jan'] }],

        icon: '👨‍👩‍👧',
        title: 'How many people?',
        newWords: ['loeng', 'go', 'jan', 'geido'],
        sentences: ['s-loeng-go-jan', 's-geido-jan', 's-ngodei-saam-jan', 's-keoidei-loeng-jan'],
      },
      {
        id: 'u3-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re twenty.', line: 's-nei-geido-seoi', reply: 's-ngo-jisap-seoi', wrong: ['s-keoi-sapbaat-seoi', 's-jat-baak'] }],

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
          title: 'The hostess (A) greets your group (B) at the door',
          cast: { A: 'leungje', B: 'you' },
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
    color: '#D9723A',
    title: 'Food and drink',
    description: 'Eat, drink and order at a cha chaan teng',
    host: {
      id: 'fongje',
      greeting: { target: '你好！我係芳姐。', roman: 'nei5 hou2! ngo5 hai6 fong1 ze1.', english: 'Hello! I’m Fong Je.' },
      about: 'Fong Je runs a busy snack stall. She’ll teach you to order food and drinks, and say what you like.',
    },
    lessons: [
      {
        id: 'u4-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re drinking water, not tea.', line: 's-nei-jam-caa', reply: 's-ngo-jam-seoi', wrong: ['s-ngo-sik-faan', 's-ngo-dou-hai'] }],

        icon: '🍴',
        title: 'Eat and drink',
        newWords: ['sik', 'jam', 'caa', 'seoi2', 'faan'],
        sentences: ['s-ngo-sik-faan', 's-ngo-jam-seoi', 's-nei-jam-caa'],
      },
      {
        id: 'u4-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You fancy a milk tea.', line: 's-nei-jiu-me', reply: 's-jiu-naaicaa', wrong: ['s-loeng-bui-gaafe', 's-ngo-jam-seoi'] }],

        icon: '🧋',
        title: 'Milk tea and coffee',
        newWords: ['naaicaa', 'gaafe', 'bui', 'jiu'],
        sentences: ['s-jiu-naaicaa', 's-loeng-bui-gaafe', 's-nei-jiu-me'],
      },
      {
        id: 'u4-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Fong Je has fresh pineapple buns, and you’d like one.', reply: 's-jiu-bolobaau', wrong: ['s-keoi-sik-min', 's-loeng-go-daantaat'] }],

        icon: '🍜',
        title: 'Buns and noodles',
        newWords: ['min', 'baau', 'daantaat', 'bolobaau'],
        sentences: ['s-jiu-bolobaau', 's-loeng-go-daantaat', 's-keoi-sik-min'],
      },
      {
        id: 'u4-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Fong Je asks what you think of her egg tarts. You love them.', reply: 's-daantaat-hou-housik', wrong: ['s-m-zungji-gaafe', 's-keoi-sik-min'] }],

        icon: '😋',
        title: 'I like it!',
        newWords: ['zungji', 'housik', 'm'],
        sentences: ['s-zungji-naaicaa', 's-housik', 's-m-zungji-gaafe', 's-daantaat-hou-housik'],
      },
      {
        id: 'u4-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re in a hurry.', line: 's-haidou-ding-lozau', reply: 's-lozau-mgoi', wrong: ['s-mgoi-maaidaan', 's-jiu-bolobaau'] }],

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
          title: 'Fong Je (A) takes your order (B) at her snack stall',
          cast: { A: 'fongje', B: 'you' },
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
    color: '#C2541B',
    title: 'Family and home',
    description: 'Mum, dad, brothers, sisters and home',
    host: {
      id: 'grandma',
      greeting: { target: '乖孫，你好！', roman: 'gwaai1 syun1, nei5 hou2!', english: 'Hello, sweetheart!' },
      about: 'Grandma loves showing you the family photo album. She’ll teach you to talk about your family and your home.',
    },
    lessons: [
      {
        id: 'u5-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Grandma points at your mum in a photo and asks who she is.', reply: 's-keoi-hai-ngo-maamaa', wrong: ['s-ngo-baabaa-giu-aaming', 's-keoidei-hai-ngo-gaajan'] }],

        icon: '👪',
        title: 'Mum and dad',
        newWords: ['maamaa', 'baabaa', 'gaajan'],
        sentences: ['s-keoi-hai-ngo-maamaa', 's-ngo-baabaa-giu-aaming', 's-keoidei-hai-ngo-gaajan'],
      },
      {
        id: 'u5-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Grandma asks about the girl in your photo: your little sister.', reply: 's-keoi-hai-ngo-muimui', wrong: ['s-keoi-hai-ngo-gogo', 's-keoi-hai-ngo-maamaa'] }],

        icon: '👫',
        title: 'Brothers and sisters',
        newWords: ['gogo', 'zeze', 'daidai', 'muimui'],
        sentences: ['s-keoi-hai-ngo-gogo', 's-keoi-hai-ngo-muimui', 's-nei-zeze-meng'],
      },
      {
        id: 'u5-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Grandma asks how many daughters you have. You have two.', reply: 's-ngo-jau-loeng-go-neoi', wrong: ['s-ngo-jau-loeng-zeze', 's-keoi-jau-jat-go-zai'] }],

        icon: '🎒',
        title: 'I have…',
        newWords: ['jau', 'mou', 'zai', 'neoi'],
        sentences: ['s-ngo-jau-loeng-zeze', 's-keoi-mou-daidai', 's-keoi-jau-jat-go-zai', 's-ngo-jau-loeng-go-neoi'],
      },
      {
        id: 'u5-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Grandma phones to see where you are. You’re at home.', reply: 's-ngo-hai-ukkei', wrong: ['s-ngo-faan-ukkei', 's-maamaa-hai-ukkei'] }],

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
          title: 'You (A) look at an old family photo with Grandma (B)',
          cast: { A: 'you', B: 'grandma' },
          lines: [
            { speaker: 'A', sentence: 's-keoi-hai-nei-maamaa' },
            { speaker: 'B', sentence: 's-mhai-keoi-hai-zeze' },
            { speaker: 'A', sentence: 's-nei-jau-geido-zeze' },
            { speaker: 'B', sentence: 's-ngo-jau-loeng-zeze' },
          ],
          question: {
            prompt: 'Who is the woman in the photo?',
            options: ['Grandma’s older sister', 'Grandma’s mum', 'Grandma’s daughter'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u6',
    color: '#A04414',
    title: 'Asking questions',
    description: 'Who, what, where, when and why',
    host: {
      id: 'janje',
      greeting: { target: '你好！我係珍姐。', roman: 'nei5 hou2! ngo5 hai6 zan1 ze1.', english: 'Hello! I’m Jan Je.' },
      about: 'Jan Je runs the fruit stall at the market. She’ll teach you to ask who, what, where, when and why.',
    },
    lessons: [
      {
        id: 'u6-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You point at a fruit you’ve never seen before.', reply: 's-nigo-hai-meje', wrong: ['s-keoi-hai-bingo', 's-nigo-hai-naaicaa'] }],

        icon: '❓',
        title: 'Who and what?',
        newWords: ['bingo', 'meje', 'nigo', 'gogoThat'],
        sentences: ['s-keoi-hai-bingo', 's-nigo-hai-meje', 's-gogo-hai-bolobaau', 's-nigo-hai-naaicaa'],
      },
      {
        id: 'u6-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You need the toilet.', reply: 's-saisaugaan-bindou', wrong: ['s-nei-hai-bindou', 's-hai-godou'] }],

        icon: '📍',
        title: 'Where?',
        newWords: ['bindou', 'nidou', 'godou', 'saisaugaan'],
        sentences: ['s-nei-hai-bindou', 's-ngo-hai-nidou', 's-saisaugaan-bindou', 's-hai-godou'],
      },
      {
        id: 'u6-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re leaving right now.', line: 's-nei-geisi-heoi', reply: 's-ngo-jigaa-heoi', wrong: ['s-keoi-geisi-lai', 's-lai-ngo-ukkei'] }],

        icon: '⏰',
        title: 'When?',
        newWords: ['geisi', 'jigaa', 'heoi', 'lai'],
        sentences: ['s-nei-geisi-heoi', 's-ngo-jigaa-heoi', 's-keoi-geisi-lai', 's-lai-ngo-ukkei'],
      },
      {
        id: 'u6-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ line: 's-sik-m-sik-gwongdungwaa', reply: 's-ngo-sik-siusiu', wrong: ['s-dimgaai-aa', 's-ngo-jigaa-heoi'] }],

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
          title: 'You (A) ask Jan Je (B) for help at the market',
          cast: { A: 'you', B: 'janje' },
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
    host: {
      id: 'chanbaak',
      greeting: { target: '你好！我係陳伯。', roman: 'nei5 hou2! ngo5 hai6 can4 baak3.', english: 'Hello! I’m Chan Baak.' },
      about: 'Chan Baak plays chess in the park every morning. He’ll teach you about days and times, and asking if someone has eaten.',
    },
    lessons: [
      {
        id: 'u7-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Chan Baak is heading home. You’ll see him tomorrow.', reply: 's-tingjat-gin', wrong: ['s-keoi-kamjat-lai', 's-ngo-gamjat-heoi'] }],

        icon: '📅',
        title: 'Today and tomorrow',
        newWords: ['gamjat', 'tingjat', 'kamjat', 'gin'],
        sentences: ['s-tingjat-gin', 's-ngo-gamjat-heoi', 's-keoi-kamjat-lai'],
      },
      {
        id: 'u7-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s Monday.', line: 's-gamjat-singkei-gei', reply: 's-gamjat-singkei-jat', wrong: ['s-tingjat-singkei-jatDay', 's-kamjat-singkei-ng'] }],

        icon: '🗓️',
        title: 'Days of the week',
        newWords: ['singkei', 'jatDay', 'gei'],
        sentences: ['s-gamjat-singkei-gei', 's-gamjat-singkei-jat', 's-tingjat-singkei-jatDay', 's-kamjat-singkei-ng'],
      },
      {
        id: 'u7-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your watch says three o’clock.', line: 's-jigaa-gei-dimzung', reply: 's-jigaa-saam-dimzung', wrong: ['s-jigaa-baat-dim-bun', 's-ngo-cat-dimzung-heoi'] }],

        icon: '🕒',
        title: 'What time is it?',
        newWords: ['dimzung', 'dim', 'bun'],
        sentences: ['s-jigaa-gei-dimzung', 's-jigaa-saam-dimzung', 's-jigaa-baat-dim-bun', 's-ngo-cat-dimzung-heoi'],
      },
      {
        id: 'u7-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You haven’t eaten yet.', line: 's-sik-zo-faan-mei', reply: 's-mei-aa', wrong: ['s-ngo-sik-zo-faan', 's-tingjat-wui-zouje'] }],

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
          title: 'Chan Baak (A) bumps into you (B) in the park',
          cast: { A: 'chanbaak', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-sik-zo-faan-mei' },
            { speaker: 'B', sentence: 's-ngo-sik-zo-faan' },
            { speaker: 'A', sentence: 's-tingjat-gin' },
            { speaker: 'B', sentence: 's-bye' },
          ],
          question: {
            prompt: 'Have you eaten yet?',
            options: ['Yes', 'Not yet', 'You don’t say'],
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
    host: {
      id: 'ahsi',
      greeting: { target: '你好！我係阿詩。', roman: 'nei5 hou2! ngo5 hai6 aa3 si1.', english: 'Hello! I’m Ah Si.' },
      about: 'Ah Si works in a clothes shop. She’ll teach you to ask prices, talk about colours and pay.',
    },
    lessons: [
      {
        id: 'u8-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You like a top and want to know the price.', reply: 's-geido-cin', wrong: ['s-sap-man', 's-nidou-maai-meje'] }],

        icon: '💲',
        title: 'How much is it?',
        newWords: ['cin', 'man', 'maai5', 'maai6'],
        sentences: ['s-geido-cin', 's-sap-man', 's-ngo-maai-jat-go', 's-nidou-maai-meje'],
      },
      {
        id: 'u8-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Si says the top is $800.', reply: 's-hou-gwai-aa', wrong: ['s-nigo-hou-peng', 's-nigo-hou-sai'] }],

        icon: '🏷️',
        title: 'Cheap or expensive?',
        newWords: ['gwai', 'peng', 'daai', 'sai', 'leng'],
        sentences: ['s-hou-gwai-aa', 's-nigo-hou-peng', 's-jiu-daai-bui', 's-nigo-hou-sai', 's-hou-leng-aa'],
      },
      {
        id: 'u8-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Si asks which colour you want. You want black.', reply: 's-ngo-jiu-haksik', wrong: ['s-keoi-zungji-hungsik', 's-ni-gin-saam-hou-leng'] }],

        icon: '👕',
        title: 'Clothes and colours',
        newWords: ['saamCloth', 'ginItem', 'ni', 'hungsik', 'haksik'],
        sentences: ['s-ni-gin-saam-geido-cin', 's-ngo-jiu-haksik', 's-keoi-zungji-hungsik', 's-ni-gin-saam-hou-leng'],
      },
      {
        id: 'u8-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You have no cash, only a card.', reply: 's-sau-m-sau-kaat', wrong: ['s-ngo-jung-jingam', 's-ngo-maai-jat-go'] }],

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
          title: 'You (A) haggle with Ah Si (B) over a top',
          cast: { A: 'you', B: 'ahsi' },
          lines: [
            { speaker: 'A', sentence: 's-nigo-geido-cin' },
            { speaker: 'B', sentence: 's-jisap-man' },
            { speaker: 'A', sentence: 's-hou-gwai-aa' },
            { speaker: 'B', sentence: 's-sapng-man' },
            { speaker: 'A', sentence: 's-hou-ngo-maai' },
          ],
          question: {
            prompt: 'How much do you pay in the end?',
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
    host: {
      id: 'hosaang',
      greeting: { target: '你好！我係何生。', roman: 'nei5 hou2! ngo5 hai6 ho4 saang1.', english: 'Hello! I’m Ho Saang.' },
      about: 'Ho Saang works at the MTR station. He’ll teach you to get around by MTR, bus and taxi, and ask the way.',
    },
    lessons: [
      {
        id: 'u9-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ho Saang asks how you get to work. You take the MTR.', reply: 's-ngo-daap-deitit', wrong: ['s-nei-daap-baasi', 's-ngodei-daap-diksi-heoi'] }],

        icon: '🚇',
        title: 'MTR, bus and taxi',
        newWords: ['deitit', 'baasi', 'diksi', 'daap'],
        sentences: ['s-ngo-daap-deitit', 's-nei-daap-baasi', 's-ngodei-daap-diksi-heoi'],
      },
      {
        id: 'u9-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re looking for the MTR station.', reply: 's-deitit-zaam-bindou', wrong: ['s-baasi-zaam-hai-godou', 's-ngo-heoi-geicoeng'] }],

        icon: '✈️',
        title: 'Stations and the airport',
        newWords: ['zaam', 'geicoeng', 'haanglou'],
        sentences: ['s-deitit-zaam-bindou', 's-baasi-zaam-hai-godou', 's-ngo-haanglou-heoi', 's-ngo-heoi-geicoeng'],
      },
      {
        id: 'u9-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re in a taxi and need to go left.', reply: 's-zyun-zo', wrong: ['s-zyun-jau', 's-zikhang-zyun-jau'] }],

        icon: '↔️',
        title: 'Left and right',
        newWords: ['zoLeft', 'jauRight', 'zikhang', 'zyun'],
        sentences: ['s-zyun-zo', 's-zyun-jau', 's-zikhang-zyun-jau'],
      },
      {
        id: 'u9-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your taxi pulls up outside your building.', reply: 's-hai-nidou-ting', wrong: ['s-jyun-m-jyun', 's-hou-kan'] }],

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
          title: 'You (A) ask Ho Saang (B) the way',
          cast: { A: 'you', B: 'hosaang' },
          lines: [
            { speaker: 'A', sentence: 's-mgoi-deitit-zaam' },
            { speaker: 'B', sentence: 's-zikhang-zyun-zo' },
            { speaker: 'A', sentence: 's-jyun-m-jyun' },
            { speaker: 'B', sentence: 's-m-jyun-hou-kan' },
            { speaker: 'A', sentence: 's-ok-thanks' },
          ],
          question: {
            prompt: 'Which way should you turn?',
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
    host: {
      id: 'ahman',
      greeting: { target: '你好！我係阿敏。', roman: 'nei5 hou2! ngo5 hai6 aa3 man5.', english: 'Hello! I’m Ah Man.' },
      about: 'Ah Man is a hairdresser who loves a chat. She’ll teach you to say how you feel.',
    },
    lessons: [
      {
        id: 'u10-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You skipped lunch.', line: 's-tou-m-tou-ngo', reply: 's-ngo-tou-ngo', wrong: ['s-ngo-hou-hoisam', 's-ngo-hou-gui'] }],

        icon: '😊',
        title: 'Happy, tired, hungry',
        newWords: ['hoisam', 'gui', 'tou', 'ngoHungry'],
        sentences: ['s-ngo-hou-hoisam', 's-ngo-hou-gui', 's-tou-m-tou-ngo', 's-ngo-tou-ngo'],
      },
      {
        id: 'u10-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s 35°C, and Ah Man asks what you’d like to drink.', reply: 's-jiu-dung-naaicaa', wrong: ['s-gamjat-hou-dung', 's-ngo-hou-hoisam'] }],

        icon: '🌡️',
        title: 'Hot and cold',
        newWords: ['jit', 'dung', 'genghot'],
        sentences: ['s-gamjat-hou-jit', 's-gamjat-hou-dung', 's-jiu-dung-naaicaa', 's-ngo-hou-genghot'],
      },
      {
        id: 'u10-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You feel ill and your head hurts.', reply: 's-ngo-tautung', wrong: ['s-ngo-hou-genghot', 's-gamjat-hou-jit'] }],

        icon: '🤒',
        title: 'Not feeling well',
        newWords: ['syufuk', 'tautung', 'jisang', 'tai'],
        sentences: ['s-ngo-m-syufuk', 's-ngo-tautung', 's-ngo-heoi-tai-jisang'],
      },
      {
        id: 'u10-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re doing pretty well.', line: 's-nei-dim-aa', reply: 's-gei-hou-doze', wrong: ['s-keoi-hou-nau', 's-ngo-hou-geng'] }],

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
          title: 'Ah Man (A) and you (B) at lunchtime',
          cast: { A: 'ahman', B: 'you' },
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
    host: {
      id: 'meije',
      greeting: { target: '你好！我係美姐。', roman: 'nei5 hou2! ngo5 hai6 mei5 ze1.', english: 'Hello! I’m Mei Je.' },
      about: 'Mei Je goes hiking whatever the weather. She’ll teach you to talk about sun, rain and typhoons.',
    },
    lessons: [
      {
        id: 'u11-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You left your umbrella at home.', line: 's-nei-jau-mou-ze', reply: 's-ngo-mou-ze', wrong: ['s-gamjat-houtin', 's-tingjat-lokjyu'] }],

        icon: '🌦️',
        title: 'Sunny or rainy?',
        newWords: ['tinhei', 'houtin', 'lokjyu', 'ze'],
        sentences: ['s-gamjat-tinhei-houhou', 's-gamjat-houtin', 's-tingjat-lokjyu', 's-nei-jau-mou-ze'],
      },
      {
        id: 'u11-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Mei Je is heading out, and rain is on the way.', reply: 's-geidak-daai-ze', wrong: ['s-ngo-hou-sap', 's-ngo-mou-daai-ze'] }],

        icon: '☂️',
        title: 'Bring an umbrella',
        newWords: ['daai3', 'geidak', 'sapWet'],
        sentences: ['s-geidak-daai-ze', 's-tingjat-wui-lokjyu', 's-ngo-mou-daai-ze', 's-ngo-hou-sap'],
      },
      {
        id: 'u11-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'A typhoon has closed your office.', reply: 's-gamjat-msai-faangung', wrong: ['s-gamjat-houtin', 's-ngo-mou-daai-ze'] }],

        icon: '🌀',
        title: 'Typhoon day',
        newWords: ['daafung', 'fung', 'gung'],
        sentences: ['s-gamjat-daafung', 's-fung-hou-daai', 's-gamjat-msai-faangung', 's-ngo-hai-ukkei'],
      },
      {
        id: 'u11-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s a warm day.', line: 's-tinhei-dim', reply: 's-gamjat-hou-nyun', wrong: ['s-dungtin-dung', 's-gamjat-daafung'] }],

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
          title: 'You (A) and Mei Je (B) plan a hike',
          cast: { A: 'you', B: 'meije' },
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
    host: {
      id: 'wongsaang',
      greeting: { target: '你好！我係黃生。', roman: 'nei5 hou2! ngo5 hai6 wong4 saang1.', english: 'Hello! I’m Wong Saang.' },
      about: 'Wong Saang is the pharmacist. He’ll teach you to say what hurts and get the right medicine.',
    },
    lessons: [
      {
        id: 'u12-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your foot hurts.', line: 's-bindou-tung', reply: 's-ngo-goek-tung', wrong: ['s-ngo-sau-tung', 's-ngo-ngaan-gui'] }],

        icon: '🖐️',
        title: 'Where does it hurt?',
        newWords: ['ngaan', 'sauHand', 'goek', 'tungPain'],
        sentences: ['s-ngo-sau-tung', 's-ngo-goek-tung', 's-ngo-ngaan-gui', 's-bindou-tung'],
      },
      {
        id: 'u12-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'No fever, just a runny nose.', line: 's-nei-jau-mou-faatsiu', reply: 's-ngo-laubeiseoi', wrong: ['s-ngo-hou-kat', 's-ngo-goek-tung'] }],

        icon: '🤧',
        title: 'A cold',
        newWords: ['gammou', 'faatsiu', 'kat', 'laubeiseoi'],
        sentences: ['s-ngo-gammou-zo', 's-nei-jau-mou-faatsiu', 's-ngo-hou-kat', 's-ngo-laubeiseoi'],
      },
      {
        id: 'u12-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’ve got a cold and want something for it.', reply: 's-jau-mou-gammou-joek', wrong: ['s-joekfong-hai-bindou', 's-muijat-sik-saam-ci'] }],

        icon: '💊',
        title: 'At the pharmacy',
        newWords: ['joekMed', 'joekfong', 'muijat', 'ci'],
        sentences: ['s-jau-mou-gammou-joek', 's-muijat-sik-saam-ci', 's-joekfong-hai-bindou', 's-sik-zo-joek-mei'],
      },
      {
        id: 'u12-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your friend is ill in bed.', reply: 's-faai-di-hou-faan', wrong: ['s-ngo-gamjat-hou-faan-di', 's-ngo-tautung'] }],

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
          title: 'Wong Saang (A) checks on you (B) at the pharmacy',
          cast: { A: 'wongsaang', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-dim-aa' },
            { speaker: 'B', sentence: 's-ngo-gammou-faatsiu' },
            { speaker: 'A', sentence: 's-nei-jiu-jausik' },
            { speaker: 'B', sentence: 's-ok-thanks' },
            { speaker: 'A', sentence: 's-faai-di-hou-faan' },
          ],
          question: {
            prompt: 'What’s wrong with you?',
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
    host: {
      id: 'ahching',
      greeting: { target: '你好！我係阿晴。', roman: 'nei5 hou2! ngo5 hai6 aa3 cing4.', english: 'Hello! I’m Ah Ching.' },
      about: 'Ah Ching works at the beach kiosk. She’ll teach you to talk about your hobbies and what you’re good at.',
    },
    lessons: [
      {
        id: 'u13-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You love hiking.', line: 's-nei-zungji-zou-meje', reply: 's-ngo-zungji-haangsaan', wrong: ['s-keoi-zungji-tekbo', 's-ngo-zungji-tai-hei'] }],

        icon: '⚽',
        title: 'Free time',
        newWords: ['tekbo', 'tenggo', 'hei', 'haangsaan'],
        sentences: ['s-ngo-zungji-tai-hei', 's-nei-zungji-zou-meje', 's-ngo-zungji-haangsaan', 's-keoi-zungji-tekbo'],
      },
      {
        id: 'u13-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You go running every day.', line: 's-nei-zungji-m-zungji-wandung', reply: 's-ngo-zungji-zou-wandung', wrong: ['s-ngo-zungji-tenggo', 's-ngo-zeoi-zungji-jamngok'] }],

        icon: '🎵',
        title: 'Your favourite',
        newWords: ['wandung', 'jamngok', 'zeoi'],
        sentences: ['s-ngo-zungji-tenggo', 's-ngo-zeoi-zungji-jamngok', 's-ngo-zungji-zou-wandung', 's-nei-zungji-m-zungji-wandung'],
      },
      {
        id: 'u13-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Ching is a brilliant dancer.', reply: 's-nei-hou-lek', wrong: ['s-ngo-m-sik-coenggo', 's-ngo-hok-gwongdungwaa'] }],

        icon: '💃',
        title: 'Good at it',
        newWords: ['lek', 'tiumou', 'coenggo', 'hok'],
        sentences: ['s-nei-hou-lek', 's-ngo-sik-tiumou', 's-ngo-m-sik-coenggo', 's-ngo-hok-gwongdungwaa'],
      },
      {
        id: 'u13-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'At weekends you play football with friends.', line: 's-nei-zaumut-zou-meje', reply: 's-ngo-tung-pangjau-tekbo', wrong: ['s-ngo-zungji-tai-hei', 's-ngo-zungji-tenggo'] }],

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
          title: 'Ah Ching (A) chats with you (B) at the beach kiosk',
          cast: { A: 'ahching', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-zaumut-zou-meje' },
            { speaker: 'B', sentence: 's-ngo-zungji-haangsaan' },
            { speaker: 'A', sentence: 's-ngo-dou-hai' },
            { speaker: 'B', sentence: 's-ngo-sengjat-tung-pangjau-haangsaan' },
          ],
          question: {
            prompt: 'What do you like doing?',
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
    host: {
      id: 'ahfung',
      greeting: { target: '你好！我係阿峰。', roman: 'nei5 hou2! ngo5 hai6 aa3 fung1.', english: 'Hello! I’m Ah Fung.' },
      about: 'Ah Fung sells phones and is always making plans. He’ll teach you to arrange to meet, and say sorry when you can’t.',
    },
    lessons: [
      {
        id: 'u14-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re free tomorrow.', line: 's-nei-tingjat-dak-m-dak-haan', reply: 's-ngo-dak-haan', wrong: ['s-ngo-m-dak-haan', 's-jatcai-heoi-sik-faan-laa'] }],

        icon: '📆',
        title: 'Are you free?',
        newWords: ['dak', 'haan', 'jatcai', 'laa'],
        sentences: ['s-nei-tingjat-dak-m-dak-haan', 's-ngo-dak-haan', 's-ngo-m-dak-haan', 's-jatcai-heoi-sik-faan-laa'],
      },
      {
        id: 'u14-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Seven o’clock at the MTR station suits you.', line: 's-ngodei-joek-gei-dimzung', reply: 's-cat-dim-deitit-zaam-dang', wrong: ['s-ngo-dang-nei', 's-hai-munhau-gin'] }],

        icon: '📍',
        title: 'When and where?',
        newWords: ['joekMeet', 'dang', 'munhau'],
        sentences: ['s-ngodei-joek-gei-dimzung', 's-cat-dim-deitit-zaam-dang', 's-hai-munhau-gin', 's-ngo-dang-nei'],
      },
      {
        id: 'u14-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re busy tonight.', line: 's-jatcai-heoi-sik-faan-laa', reply: 's-deoimzyu-m-dak-haan', wrong: ['s-ngo-dak-haan', 's-ngo-dang-nei'] }],

        icon: '🙏',
        title: 'Sorry, I can’t',
        newWords: ['haaci', 'honang', 'goi', 'ganjiu'],
        sentences: ['s-deoimzyu-m-dak-haan', 's-m-ganjiu-haaci-laa', 's-goi-tingjat-dak-m-dak', 's-ngo-honang-m-dak-haan'],
      },
      {
        id: 'u14-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You have to go, but you’ll see Ah Fung later.', reply: 's-jatzan-gin', wrong: ['s-ngo-man-keoi', 's-daa-dinwaa-bei-maamaa'] }],

        icon: '📱',
        title: 'On the phone',
        newWords: ['dinwaa', 'daa', 'jatzan', 'manAsk', 'bei'],
        sentences: ['s-ngo-jatzan-daa-bei-nei', 's-jatzan-gin', 's-ngo-man-keoi', 's-daa-dinwaa-bei-maamaa'],
      },
      {
        id: 'u14-l6',
        // DRAFT: for Tiffany to check. Leads into the Mahjong Night mission at Grandma’s.
        exchanges: [{ situation: 'Grandma wants to know if you can play mahjong. You can!', line: 's-nei-sik-m-sik-daa-maajoek', reply: 's-ngo-sik-daa-maajoek', wrong: ['s-ngo-syu-zo', 's-baabaa-jeng-zo'] }],

        icon: '🀄',
        title: 'Mahjong night',
        newWords: ['maajoek', 'pung', 'sikwu', 'jeng', 'syuLose'],
        sentences: ['s-ngodei-jatcai-daa-maajoek-laa', 's-nei-sik-m-sik-daa-maajoek', 's-ngo-sik-daa-maajoek', 's-pung-ngo-jiu', 's-ngo-sikwu', 's-baabaa-jeng-zo', 's-ngo-syu-zo'],
      },
      {
        id: 'u14-l5',

        icon: '🍽️',
        title: 'Review: dinner on Saturday',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Ah Fung (A) makes weekend plans with you (B)',
          cast: { A: 'ahfung', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-singkei-luk-dak-m-dak-haan' },
            { speaker: 'B', sentence: 's-ngo-dak-haan' },
            { speaker: 'A', sentence: 's-jatcai-heoi-sik-faan-laa' },
            { speaker: 'B', sentence: 's-ngodei-joek-gei-dimzung' },
            { speaker: 'A', sentence: 's-cat-dim-deitit-zaam-dang' },
            { speaker: 'B', sentence: 's-hou-singkei-luk-gin' },
          ],
          question: {
            prompt: 'When and where are you meeting?',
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
    host: {
      id: 'cheungsaang',
      greeting: { target: '你好！我係張生。', roman: 'nei5 hou2! ngo5 hai6 zoeng1 saang1.', english: 'Hello! I’m Cheung Saang.' },
      about: 'Cheung Saang sells tickets at the ferry pier. He’ll teach you to talk about what you did and where you’ve been.',
    },
    lessons: [
      {
        id: 'u15-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Last night you had noodles.', line: 's-nei-kamjat-zou-zo-meje', reply: 's-ngo-kammaan-sik-zo-min', wrong: ['s-soeng-go-singkei-geicoeng', 's-ngo-kammaan-sap-dim-fangaau'] }],

        icon: '🌙',
        title: 'Last night',
        newWords: ['kammaan', 'soeng', 'fangaau'],
        sentences: ['s-ngo-kammaan-sik-zo-min', 's-nei-kamjat-zou-zo-meje', 's-ngo-kammaan-sap-dim-fangaau', 's-soeng-go-singkei-geicoeng'],
      },
      {
        id: 'u15-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’ve never been to Japan.', line: 's-nei-heoi-gwo-jatbun-mei', reply: 's-ngo-mei-heoi-gwo', wrong: ['s-ngo-heoi-gwo-loeng-ci', 's-ngo-sik-gwo-daantaat'] }],

        icon: '🌏',
        title: 'Have you ever…?',
        newWords: ['gwo', 'jatbun', 'jinggwok'],
        sentences: ['s-nei-heoi-gwo-jatbun-mei', 's-ngo-heoi-gwo-loeng-ci', 's-ngo-mei-heoi-gwo', 's-ngo-sik-gwo-daantaat', 's-nei-heoi-gwo-jinggwok-mei'],
      },
      {
        id: 'u15-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You haven’t had lunch yet.', line: 's-nei-sik-zo-aanzau-mei', reply: 's-mei-aa-tou-ngo', wrong: ['s-ngo-jiging-sik-zo-zoucaan', 's-keoi-jiging-faan-zo-ukkei'] }],

        icon: '✅',
        title: 'Already, not yet',
        newWords: ['jiging', 'zoucaan', 'aanzau'],
        sentences: ['s-ngo-jiging-sik-zo-zoucaan', 's-nei-sik-zo-aanzau-mei', 's-mei-aa-tou-ngo', 's-keoi-jiging-faan-zo-ukkei'],
      },
      {
        id: 'u15-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your trip to the island was great.', line: 's-nei-gokdak-dim', reply: 's-hou-houwaan', wrong: ['s-jau-di-mouliu', 's-ngo-gokdak-hou-housik'] }],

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
          title: 'Cheung Saang (A) asks about your weekend (B) at the pier',
          cast: { A: 'cheungsaang', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-zaumut-zou-zo-meje' },
            { speaker: 'B', sentence: 's-ngo-heoi-zo-haangsaan' },
            { speaker: 'A', sentence: 's-nei-gokdak-dim' },
            { speaker: 'B', sentence: 's-hou-houwaan' },
            { speaker: 'A', sentence: 's-ngo-mei-heoi-gwo' },
          ],
          question: {
            prompt: 'What did you do at the weekend?',
            options: ['Went hiking', 'Watched a film', 'Stayed at home'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u16',
    color: '#BD871C',
    title: 'My day',
    description: 'Your routine, telling the time, first this then that',
    host: {
      id: 'laisifu',
      greeting: { target: '你好！我係黎師傅。', roman: 'nei5 hou2! ngo5 hai6 lai4 si1 fu2.', english: 'Hello! I’m Lai Sifu.' },
      about: 'Lai Sifu drives a taxi from early till late. He’ll teach you to talk about your day and tell the time.',
    },
    lessons: [
      {
        id: 'u16-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You finish work at six.', line: 's-nei-gei-dim-fonggung', reply: 's-ngo-luk-dim-fonggung', wrong: ['s-ngo-cat-dim-heisan', 's-ngo-jemaan-sap-ji-dim-fangaau'] }],

        icon: '⏰',
        title: 'Morning and night',
        newWords: ['heisan', 'fonggung', 'ziuzou', 'jemaan'],
        sentences: ['s-ngo-cat-dim-heisan', 's-ngo-ziuzou-jam-gaafe', 's-nei-gei-dim-fonggung', 's-ngo-jemaan-sap-ji-dim-fangaau'],
      },
      {
        id: 'u16-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You arrive twenty minutes late.', reply: 's-deoimzyu-ngo-ci-zo', wrong: ['s-nei-hou-zou', 's-jigaa-saam-dim-sap-fan'] }],

        icon: '🕒',
        title: 'Telling the time',
        newWords: ['fanMin', 'ziClock', 'zouEarly', 'ciLate'],
        sentences: ['s-jigaa-saam-dim-sap-fan', 's-jigaa-cat-dim-saam-go-zi', 's-nei-hou-zou', 's-deoimzyu-ngo-ci-zo'],
      },
      {
        id: 'u16-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You and Lai Sifu start talking at once. Let him go first.', reply: 's-nei-sin-gong', wrong: ['s-tingjat-zoi-gin', 's-fonggung-zau-faan-ukkei'] }],

        icon: '🚿',
        title: 'First this, then that',
        newWords: ['sinFirst', 'zoi', 'zau', 'cungloeng'],
        sentences: ['s-sin-cungloeng-zoi-zoucaan', 's-fonggung-zau-faan-ukkei', 's-nei-sin-gong', 's-tingjat-zoi-gin'],
      },
      {
        id: 'u16-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You get up at seven.', line: 's-nei-muijat-gei-dim-heisan', reply: 's-ngo-cat-dim-heisan', wrong: ['s-ngo-jemaan-tai-syu', 's-tungsoeng-daap-deitit-faangung'] }],

        icon: '🔁',
        title: 'Usually, sometimes',
        newWords: ['jausi', 'tungsoeng', 'syu'],
        sentences: ['s-tungsoeng-daap-deitit-faangung', 's-jausi-haanglou-faan-ukkei', 's-ngo-jemaan-tai-syu', 's-nei-muijat-gei-dim-heisan'],
      },
      {
        id: 'u16-l5',

        icon: '🗓️',
        title: 'Review: a busy day',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'You (A) chat with Lai Sifu (B) in his taxi',
          cast: { A: 'you', B: 'laisifu' },
          lines: [
            { speaker: 'A', sentence: 's-nei-muijat-gei-dim-heisan' },
            { speaker: 'B', sentence: 's-ngo-cat-dim-heisan' },
            { speaker: 'A', sentence: 's-nei-gei-dim-fonggung' },
            { speaker: 'B', sentence: 's-ngo-luk-dim-fonggung' },
            { speaker: 'A', sentence: 's-fonggung-zau-faan-ukkei' },
          ],
          question: {
            prompt: 'What time does Lai Sifu get up?',
            options: ['Seven o’clock', 'Six o’clock', 'Ten o’clock'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u17',
    color: '#9A6B00',
    title: 'Home',
    description: 'Where you live, your rooms and your neighbours',
    host: {
      id: 'ahyan',
      greeting: { target: '你好！我係阿欣。', roman: 'nei5 hou2! ngo5 hai6 aa3 jan1.', english: 'Hello! I’m Ah Yan.' },
      about: 'Ah Yan is your neighbour. She’ll teach you to talk about where you live and your home.',
    },
    lessons: [
      {
        id: 'u17-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You live on the eighth floor of Ah Yan’s building.', line: 's-nei-zyu-hai-bindou', reply: 's-ngo-zyu-baat-lau', wrong: ['s-nei-jau-mou-deizi', 's-ngo-hai-nidou'] }],

        icon: '🏢',
        title: 'Where do you live?',
        newWords: ['zyu', 'lau', 'deizi'],
        sentences: ['s-nei-zyu-hai-bindou', 's-ngo-zyu-hai-hoenggong', 's-ngo-zyu-baat-lau', 's-nei-jau-mou-deizi'],
      },
      {
        id: 'u17-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Yan shows you round her flat. It’s lovely.', reply: 's-nei-ge-ukkei-hou-leng', wrong: ['s-nigo-hai-ngo-ge-fong', 's-cyufong-hai-godou'] }],

        icon: '🛋️',
        title: 'My room, your home',
        newWords: ['ge', 'fong', 'cyufong', 'haakteng'],
        sentences: ['s-nigo-hai-ngo-ge-fong', 's-nei-ge-ukkei-hou-leng', 's-cyufong-hai-godou', 's-maamaa-hai-haakteng'],
      },
      {
        id: 'u17-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Yan thinks your flat must be big. It isn’t.', reply: 's-ngo-ge-ukkei-hou-sai', wrong: ['s-ni-gaan-fong-gonzeng', 's-nei-ge-dinwaa-hou-san'] }],

        icon: '🧹',
        title: 'New, old and clean',
        newWords: ['gaan', 'sanNew', 'gauOld', 'gonzeng', 'zaak'],
        sentences: ['s-ngo-ge-ukkei-hou-sai', 's-ni-gaan-fong-gonzeng', 's-cyufong-hou-zaak', 's-nei-ge-dinwaa-hou-san', 's-keoi-ge-saam-hou-gau'],
      },
      {
        id: 'u17-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'The flat upstairs is having a loud party.', reply: 's-lausoeng-hou-cou', wrong: ['s-ngo-hai-lauhaa-dang-nei', 's-keoi-hai-ngo-ge-leongeoi'] }],

        icon: '🚪',
        title: 'Neighbours',
        newWords: ['gaaklei', 'leongeoi', 'lausoeng', 'lauhaa', 'cou'],
        sentences: ['s-keoi-hai-ngo-ge-leongeoi', 's-ngo-zyu-hai-keoi-gaaklei', 's-lausoeng-hou-cou', 's-ngo-hai-lauhaa-dang-nei'],
      },
      {
        id: 'u17-l5',

        icon: '🔑',
        title: 'Review: a new flat',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Ah Yan (A) visits you (B) in your new flat',
          cast: { A: 'ahyan', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-zyu-hai-bindou' },
            { speaker: 'B', sentence: 's-ngo-zyu-baat-lau' },
            { speaker: 'A', sentence: 's-nei-ge-ukkei-hou-leng' },
            { speaker: 'B', sentence: 's-ngo-ge-ukkei-hou-sai' },
            { speaker: 'A', sentence: 's-nei-ge-cyufong-gonzeng' },
          ],
          question: {
            prompt: 'Which floor do you live on?',
            options: ['The eighth floor', 'The second floor', 'The tenth floor'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u18',
    color: '#7D5700',
    title: 'Wants',
    description: 'What you’d like, too much, and describing people',
    host: {
      id: 'ahkei',
      greeting: { target: '你好！我係阿琪。', roman: 'nei5 hou2! ngo5 hai6 aa3 kei4.', english: 'Hello! I’m Ah Kei.' },
      about: 'Ah Kei sells cinema tickets and loves shopping. She’ll teach you to say what you’d like, and describe people.',
    },
    lessons: [
      {
        id: 'u18-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’ve always wanted to visit Japan.', line: 's-nei-soeng-heoi-bindou', reply: 's-ngo-zanhai-soeng-heoi-jatbun', wrong: ['s-ngo-soeng-jam-gaafe', 's-ngo-soeng-si-ni-gin-saam'] }],

        icon: '🙋',
        title: 'I’d like…',
        newWords: ['soengWant', 'si', 'zanhai'],
        sentences: ['s-ngo-soeng-jam-gaafe', 's-nei-soeng-heoi-bindou', 's-ngo-soeng-si-ni-gin-saam', 's-ngo-zanhai-soeng-heoi-jatbun'],
      },
      {
        id: 'u18-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'A tiny top costs $2,000.', reply: 's-taai-gwai', wrong: ['s-ni-gin-saam-gam-leng', 's-hoenggong-jan-hou-do'] }],

        icon: '😮',
        title: 'Too much!',
        newWords: ['taai', 'gam', 'do', 'siuFew'],
        sentences: ['s-taai-gwai', 's-ni-gin-saam-gam-leng', 's-hoenggong-jan-hou-do', 's-ngo-cin-hou-siu'],
      },
      {
        id: 'u18-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Kei holds the door open for you.', reply: 's-mgoi-saai', wrong: ['s-ngo-zau-laa-baaibaai', 's-taai-gwai-laa'] }],

        icon: '💬',
        title: 'Endings: 喇 and 㗎',
        newWords: ['laaNow', 'gaa', 'saai', 'zauLeave'],
        sentences: ['s-taai-gwai-laa', 's-hou-housik-gaa', 's-ngo-zau-laa-baaibaai', 's-mgoi-saai'],
      },
      {
        id: 'u18-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You meet Ah Kei’s mum. She looks very young.', reply: 's-nei-hou-hausaang', wrong: ['s-keoi-hou-gou', 's-gogo-hou-ai'] }],

        icon: '🧑',
        title: 'Describing people',
        newWords: ['gou', 'ai', 'hausaang', 'lou', 'taufaat'],
        sentences: ['s-keoi-hou-gou', 's-gogo-hou-ai', 's-nei-hou-hausaang', 's-keoi-taufaat-hou-leng', 's-keoi-m-lou-hausaang'],
      },
      {
        id: 'u18-l5',

        icon: '🛍️',
        title: 'Review: shopping with a friend',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Ah Kei (A) goes clothes shopping with you (B)',
          cast: { A: 'ahkei', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-soeng-maai-meje' },
            { speaker: 'B', sentence: 's-ngo-soeng-si-ni-gin-saam' },
            { speaker: 'A', sentence: 's-ni-gin-saam-gam-leng' },
            { speaker: 'B', sentence: 's-taai-gwai-laa' },
            { speaker: 'A', sentence: 's-m-ganjiu-haaci-laa' },
          ],
          question: {
            prompt: 'Why don’t you buy the top?',
            options: ['It’s too expensive', 'It’s too small', 'You don’t like it'],
            answerIndex: 0,
          },
        },
      },
    ],
  },

  // ════ A2.1 · s7 Getting things done (DRAFT: for Tiffany to review, see docs/a2-content-outline.md) ════
  {
    id: 'u19',
    color: '#D0605A',
    title: 'Say that again?',
    description: 'When you don’t understand, can’t hear, or need to read a sign',
    host: {
      id: 'hosaang',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Ho Saang from the MTR station is back. He’ll help you when you don’t understand, and with reading signs.',
    },
    lessons: [
      {
        id: 'u19-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ho Saang speaks too fast, and you don’t understand.', reply: 's-mhoujisi-ngo-teng-m-ming', wrong: ['s-ngo-ming-laa', 's-nei-ming-m-ming'] }],
        icon: '🤔',
        title: 'I don’t understand',
        newWords: ['teng', 'ming', 'mhoujisi'],
        sentences: ['s-ngo-teng-m-ming', 's-nei-ming-m-ming', 's-mhoujisi-ngo-teng-m-ming', 's-ngo-ming-laa'],
      },
      {
        id: 'u19-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You didn’t catch what Ho Saang said.', reply: 's-mgoi-gong-do-ci', wrong: ['s-keoi-gong-je-hou-saiseng', 's-ngo-ming-laa'] }],
        icon: '🐢',
        title: 'Again, slower',
        newWords: ['maan', 'daaiseng', 'saiseng'],
        sentences: ['s-mgoi-nei-gong-maan-di', 's-mgoi-gong-do-ci', 's-nei-zoi-gong-jat-ci-laa', 's-mgoi-daaiseng-di', 's-keoi-gong-je-hou-saiseng'],
      },
      {
        id: 'u19-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'There’s a word on a sign you don’t know.', reply: 's-nigo-hai-me-jisi', wrong: ['s-nei-sik-m-sik-gong-jingman', 's-ngo-ming-laa'] }],
        icon: '💭',
        title: 'What does it mean?',
        newWords: ['jisi', 'jingman', 'giuzou'],
        sentences: ['s-nigo-hai-me-jisi', 's-nigo-gwongdungwaa-dim-gong', 's-nigo-jingman-giuzou-me', 's-nei-sik-m-sik-gong-jingman'],
      },
      {
        id: 'u19-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'The station is so noisy you can’t hear Ho Saang.', reply: 's-ngo-teng-m-dou', wrong: ['s-wan-dou-laa', 's-ngo-tai-m-cingco'] }],
        icon: '👂',
        title: 'Can’t hear, can’t find',
        newWords: ['douResult', 'wan', 'cingco'],
        sentences: ['s-ngo-teng-m-dou', 's-nei-teng-m-teng-dou', 's-ngo-wan-m-dou-saisaugaan', 's-ngo-tai-m-cingco', 's-wan-dou-laa'],
      },
      {
        id: 'u19-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You want to leave the station.', reply: 's-ceothau-hai-bindou', wrong: ['s-japhau-hai-nidou', 's-siusam-aa'] }],
        icon: '🚪',
        title: 'Reading signs',
        newWords: ['ceothau', 'japhau', 'gamzi', 'kapjin', 'siusam'],
        sentences: ['s-ceothau-hai-bindou', 's-japhau-hai-nidou', 's-gamzi-kapjin', 's-siusam-aa'],
      },
      {
        id: 'u19-l6',
        icon: '🚇',
        title: 'Review: on the MTR platform',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A visitor (A) asks a station worker (B) the way',
          cast: { A: 'you', B: 'hosaang' },
          lines: [
            { speaker: 'A', sentence: 's-mhoujisi-ceothau-hai-bindou' },
            { speaker: 'B', sentence: 's-zikhang-zyunzo' },
            { speaker: 'A', sentence: 's-ngo-teng-m-dou-mgoi-gong-do-ci' },
            { speaker: 'B', sentence: 's-zikhang-zyunzo-ceothau-godou' },
            { speaker: 'A', sentence: 's-ming-laa-mgoi-saai' },
          ],
          question: {
            prompt: 'Why does A ask B to say it again?',
            options: ['A couldn’t hear', 'A doesn’t know the word for exit', 'B spoke in English'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u20',
    color: '#B84A45',
    title: 'Right now',
    description: 'What you’re doing, where you are, and what’s about to happen',
    host: {
      id: 'ling',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Ling from the café is back. She’ll teach you to say what you’re doing right now.',
    },
    lessons: [
      {
        id: 'u20-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re in the middle of eating.', line: 's-nei-zou-gan-meje', reply: 's-ngo-sik-gan-faan', wrong: ['s-maamaa-zyu-gan-faan', 's-keoidei-haidou-kinggai'] }],
        icon: '🍳',
        title: 'What are you doing?',
        newWords: ['ganDoing', 'zyuCook', 'kinggai'],
        sentences: ['s-nei-zou-gan-meje', 's-ngo-sik-gan-faan', 's-maamaa-zyu-gan-faan', 's-keoidei-haidou-kinggai', 's-ngo-gong-gan-dinwaa'],
      },
      {
        id: 'u20-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ling calls while you’re on the bus.', reply: 's-ngo-hai-baasi-dou', wrong: ['s-ngo-faan-gan-ukkei', 's-ngo-hai-gaai-jatzan-faanlai'] }],
        icon: '🚌',
        title: 'I’m on my way',
        newWords: ['douPlace', 'sakce', 'gaai'],
        sentences: ['s-ngo-hai-baasi-dou', 's-ngo-lai-gan-laa', 's-ngo-faan-gan-ukkei', 's-hou-sakce-aa', 's-ngo-hai-gaai-jatzan-faanlai'],
      },
      {
        id: 'u20-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re two minutes away.', line: 's-nei-geisi-dou-aa', reply: 's-ngo-zaufaai-dou-laa', wrong: ['s-ngo-ngaamngaam-ceotmun', 's-zaufaai-lokjyu-laa'] }],
        icon: '⏱️',
        title: 'Just now, nearly there',
        newWords: ['ngaamngaam', 'zaufaai', 'ceotmun'],
        sentences: ['s-ngo-ngaamngaam-dou', 's-ngo-zaufaai-dou-laa', 's-ngo-ngaamngaam-ceotmun', 's-zaufaai-lokjyu-laa'],
      },
      {
        id: 'u20-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s 33°C, and Ling is about to switch off the air-con.', reply: 's-hoi-zyu-laanghei-laa', wrong: ['s-ngo-daai-zyu-ze', 's-keoi-daai-zyu-ngaangeng'] }],
        icon: '👓',
        title: 'Wearing, switched on',
        newWords: ['zyuOngoing', 'daaiWear', 'ngaangeng', 'hoi', 'laanghei'],
        sentences: ['s-keoi-daai-zyu-ngaangeng', 's-laanghei-hoi-zyu', 's-hoi-zyu-laanghei-laa', 's-ngo-daai-zyu-ze'],
      },
      {
        id: 'u20-l5',
        icon: '📞',
        title: 'Review: where are you?',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A friend (A) calls B, who is running late',
          cast: { A: 'ling', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-zou-gan-meje' },
            { speaker: 'B', sentence: 's-ngo-hai-baasi-dou-sakce' },
            { speaker: 'A', sentence: 's-nei-geisi-dou-aa' },
            { speaker: 'B', sentence: 's-ngo-zaufaai-dou-laa' },
            { speaker: 'A', sentence: 's-hou-ngo-hai-munhau-dang-nei' },
          ],
          question: {
            prompt: 'Why is B late?',
            options: ['There’s a traffic jam', 'B has just left the house', 'B is cooking'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u21',
    color: '#9C3B37',
    title: 'Comparing',
    description: 'Cheaper, bigger, better than, the same, and this or that',
    host: {
      id: 'ahfung',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Ah Fung from the phone shop is back. He’ll teach you to compare things and choose.',
    },
    lessons: [
      {
        id: 'u21-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'The phone Ah Fung shows you costs too much.', reply: 's-jau-mou-peng-di-gaa', wrong: ['s-jau-mou-daai-di-maa', 's-ni-gin-taai-coeng'] }],
        icon: '📏',
        title: 'Cheaper, bigger',
        newWords: ['coeng', 'dyun', 'maa'],
        sentences: ['s-jau-mou-peng-di-gaa', 's-jau-mou-daai-di-maa', 's-ni-gin-taai-coeng', 's-jau-mou-dyun-di-ge'],
      },
      {
        id: 'u21-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re taller than Ah Fung.', reply: 's-ngo-bei-nei-gou', wrong: ['s-gamjat-bei-kamjat-jit', 's-go-gin-bei-ni-gin-houtai'] }],
        icon: '⚖️',
        title: 'More… than',
        newWords: ['beiThan', 'goThat', 'houtai'],
        sentences: ['s-ni-gin-bei-go-gin-peng', 's-ngo-bei-nei-gou', 's-gamjat-bei-kamjat-jit', 's-go-gin-bei-ni-gin-houtai'],
      },
      {
        id: 'u21-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Fung wants a taxi, but the MTR is quicker.', reply: 's-daap-deitit-hougwo-daap-diksi', wrong: ['s-ngo-mou-nei-gam-gou', 's-gamjat-bei-kamjat-jit'] }],
        icon: '🚇',
        title: 'Not as… as',
        newWords: ['hougwo', 'fongbin'],
        sentences: ['s-ngo-mou-nei-gam-gou', 's-baasi-mou-deitit-gam-faai', 's-daap-deitit-hougwo-daap-diksi', 's-deitit-hou-fongbin'],
      },
      {
        id: 'u21-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'The two phones look and cost about the same.', reply: 's-loeng-bou-saugei-caamdo', wrong: ['s-ni-bou-saugei-zeoi-peng', 's-ngo-tung-nei-jatjoeng'] }],
        icon: '📱',
        title: 'The same, the best',
        newWords: ['jatjoeng', 'caamdo', 'bou', 'saugei'],
        sentences: ['s-loeng-bou-saugei-caamdo', 's-ni-bou-saugei-zeoi-peng', 's-ngo-tung-nei-jatjoeng', 's-loeng-bou-jatjoeng-gwai'],
      },
      {
        id: 'u21-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You want the white one.', line: 's-haksik-dinghai-baaksik', reply: 's-ngo-gaan-baaksik', wrong: ['s-ceoibin-laa', 's-nei-gaan-bingo-aa'] }],
        icon: '🤷',
        title: 'This or that?',
        newWords: ['dinghai', 'gaanChoose', 'baaksik', 'ceoibin'],
        sentences: ['s-nei-jiu-daai-dinghai-sai', 's-haksik-dinghai-baaksik', 's-nei-gaan-bingo-aa', 's-ceoibin-laa', 's-ngo-gaan-baaksik'],
      },
      {
        id: 'u21-l6',
        icon: '🛒',
        title: 'Review: choosing a phone',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A customer (A) and a salesman (B) in a phone shop',
          cast: { A: 'you', B: 'ahfung' },
          lines: [
            { speaker: 'A', sentence: 's-jau-mou-peng-di-gaa' },
            { speaker: 'B', sentence: 's-ni-bou-bei-go-bou-peng' },
            { speaker: 'A', sentence: 's-hou-ngo-jiu-ni-bou' },
            { speaker: 'B', sentence: 's-nei-jiu-haksik-dinghai-baaksik' },
            { speaker: 'A', sentence: 's-ngo-gaan-baaksik' },
          ],
          question: {
            prompt: 'Which phone does the customer take?',
            options: ['The cheaper one, in white', 'The dearer one, in black', 'They don’t buy one'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u22',
    color: '#83302D',
    title: 'Money and errands',
    description: 'Big numbers, discounts, asking if you can, and swapping things',
    host: {
      id: 'ahsi',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Ah Si from the clothes shop is back. She’ll teach you big numbers, discounts, swaps and refunds.',
    },
    lessons: [
      {
        id: 'u22-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Si says the jacket is $1,500. Too much!', reply: 's-hou-gwai-aa', wrong: ['s-saam-go-bun', 's-loeng-maan-man'] }],
        icon: '💰',
        title: 'Hundreds and thousands',
        newWords: ['cinK', 'maanK', 'gaacin'],
        sentences: ['s-jat-cin-ng-baak-man', 's-loeng-maan-man', 's-saam-go-bun', 's-nidou-di-gaacin-hou-peng'],
      },
      {
        id: 'u22-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your Octopus card is nearly empty.', reply: 's-ngo-soeng-zangzik-baatdaattung', wrong: ['s-cyunbou-baat-zit', 's-ni-gin-bungaa'] }],
        icon: '🏷️',
        title: 'Sales and Octopus',
        newWords: ['zit', 'bungaa', 'zangzik', 'cyunbou'],
        sentences: ['s-cyunbou-baat-zit', 's-ni-gin-bungaa', 's-ngo-soeng-zangzik-baatdaattung', 's-zangzik-jat-baak-man'],
      },
      {
        id: 'u22-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’d like to try the top on.', reply: 's-homhoji-si-haa', wrong: ['s-nidou-m-hoji-jingsoeng', 's-tingjat-wui-lokjyu-a2'] }],
        icon: '📸',
        title: 'Can I…?',
        newWords: ['hoji', 'homhoji', 'haaBit', 'jingsoeng'],
        sentences: ['s-homhoji-si-haa', 's-nidou-hoji-jingsoeng', 's-nidou-m-hoji-jingsoeng', 's-tingjat-wui-lokjyu-a2'],
      },
      {
        id: 'u22-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You kept the receipt, and you’d like your money back.', line: 's-nei-jau-mou-saugeoi', reply: 's-jau-homhoji-teoicin', wrong: ['s-mou-saugeoi-m-hoji-teoicin', 's-ni-gin-bungaa'] }],
        icon: '🔄',
        title: 'Swaps and refunds',
        newWords: ['wun', 'teoicin', 'saugeoi'],
        sentences: ['s-homhoji-wun-gin-daai-di-ge', 's-homhoji-teoicin', 's-nei-jau-mou-saugeoi', 's-mou-saugeoi-m-hoji-teoicin'],
      },
      {
        id: 'u22-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You want to post a parcel home to the UK.', reply: 's-ngo-soeng-gei-baaugwo-heoi-jinggwok', wrong: ['s-homhoji-bong-ngo-jingsoeng', 's-ngo-bong-nei-laa'] }],
        icon: '📮',
        title: 'Post office and helping',
        newWords: ['geiSend', 'jaugok', 'baaugwo', 'bong'],
        sentences: ['s-ngo-soeng-gei-baaugwo-heoi-jinggwok', 's-jaugok-hai-bindou', 's-homhoji-bong-ngo-jingsoeng', 's-ngo-bong-nei-laa'],
      },
      {
        id: 'u22-l6',
        icon: '👕',
        title: 'Review: taking a top back',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'A customer (A) brings a top back to a shop assistant (B)',
          cast: { A: 'you', B: 'ahsi' },
          lines: [
            { speaker: 'A', sentence: 's-mhoujisi-homhoji-wun' },
            { speaker: 'B', sentence: 's-nei-jau-mou-saugeoi' },
            { speaker: 'A', sentence: 's-jau-homhoji-teoicin' },
            { speaker: 'B', sentence: 's-m-hoji-teoicin-hoji-wun' },
            { speaker: 'A', sentence: 's-ok-thanks' },
          ],
          question: {
            prompt: 'What can the customer do?',
            options: ['Swap it for a bigger one', 'Get their money back', 'Nothing, without a receipt'],
            answerIndex: 0,
          },
        },
      },
    ],
  },

  // ════ A2.1 · s8 Travel and s9 Real conversations (DRAFT: for Tiffany to review, see docs/a2-content-outline.md) ════
  {
    id: 'u23',
    color: '#C27AB8',
    title: 'Planning a trip',
    description: 'Dates, booking, and how long you’re going for',
    host: {
      id: 'cheungsaang',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Cheung Saang from the ferry pier is back. He’ll teach you dates, booking tickets and planning a trip.',
    },
    lessons: [
      {
        id: 'u23-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s 10 March.', line: 's-gamjat-geido-hou', reply: 's-saam-jyut-sap-hou', wrong: ['s-cat-jyut-ji-sap-hou', 's-ngo-haa-go-jyut-heoi-jatbun'] }],
        icon: '📅',
        title: 'Months and dates',
        newWords: ['jyut', 'houDate', 'nin', 'haaNext'],
        sentences: ['s-saam-jyut-sap-hou', 's-gamjat-geido-hou', 's-ngo-haa-go-jyut-heoi-jatbun', 's-ngo-soeng-nin-heoi-zo-jinggwok'],
      },
      {
        id: 'u23-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You haven’t booked anywhere to stay yet.', line: 's-nei-deng-zo-zaudim-mei', reply: 's-mei-aa', wrong: ['s-ngo-deng-zo-loeng-zoeng-geipiu', 's-geipiu-hou-gwai'] }],
        icon: '✈️',
        title: 'Booking',
        newWords: ['deng', 'geipiu', 'zaudim', 'zoeng'],
        sentences: ['s-ngo-soeng-deng-zaudim', 's-ngo-deng-zo-loeng-zoeng-geipiu', 's-nei-deng-zo-zaudim-mei', 's-geipiu-hou-gwai'],
      },
      {
        id: 'u23-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re coming back the same day.', line: 's-daancing-dinghai-loiwui', reply: 's-jat-zoeng-loiwui', wrong: ['s-ngo-heoi-loeng-go-laibaai', 's-nei-heoi-geinoi'] }],
        icon: '🎟️',
        title: 'One way or return?',
        newWords: ['daancing', 'loiwui', 'geinoi', 'laibaai'],
        sentences: ['s-daancing-dinghai-loiwui', 's-jat-zoeng-loiwui', 's-nei-heoi-geinoi', 's-ngo-heoi-loeng-go-laibaai'],
      },
      {
        id: 'u23-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Cheung Saang flies tomorrow. Remind him about his passport.', reply: 's-geidak-daai-wuziu', wrong: ['s-ngodei-tingjat-ceotfaat', 's-ngo-soeng-heoi-leoihang'] }],
        icon: '🧳',
        title: 'Setting off',
        newWords: ['ceotfaat', 'leoihang', 'wuziu'],
        sentences: ['s-nei-geisi-ceotfaat', 's-ngodei-tingjat-ceotfaat', 's-ngo-soeng-heoi-leoihang', 's-ngo-haa-go-laibaai-faanlai', 's-geidak-daai-wuziu'],
      },
      {
        id: 'u23-l5',
        icon: '⛴️',
        title: 'Review: a ticket to the island',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Cheung Saang (A) sells you (B) a ferry ticket',
          cast: { A: 'cheungsaang', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-soeng-heoi-bindou' },
            { speaker: 'B', sentence: 's-jat-zoeng-loiwui' },
            { speaker: 'A', sentence: 's-nei-geisi-faanlai' },
            { speaker: 'B', sentence: 's-ngo-haa-go-laibaai-faanlai' },
            { speaker: 'A', sentence: 's-sap-man' },
          ],
          question: {
            prompt: 'When are you coming back?',
            options: ['Next week', 'Tomorrow', 'Next month'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u24',
    color: '#A85E9E',
    title: 'At the hotel',
    description: 'Rooms, what’s included, and sorting out problems',
    host: {
      id: 'leibaak',
      greeting: { target: '你好！我係李伯。', roman: 'nei5 hou2! ngo5 hai6 lei5 baak3.', english: 'Hello! I’m Lei Baak.' },
      about: 'Lei Baak rents out bikes and rooms on the island. He’ll teach you to check in, ask what’s included and sort out problems.',
    },
    lessons: [
      {
        id: 'u24-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re staying two nights.', line: 's-nei-zyu-gei-maan', reply: 's-ngo-zyu-loeng-maan', wrong: ['s-loeng-zoeng-cong', 's-ngo-deng-zo-fong'] }],
        icon: '🔑',
        title: 'Checking in',
        newWords: ['somsi', 'maanNight', 'cong'],
        sentences: ['s-ngo-deng-zo-fong', 's-nei-zyu-gei-maan', 's-ngo-zyu-loeng-maan', 's-nigo-hai-nei-ge-somsi', 's-loeng-zoeng-cong'],
      },
      {
        id: 'u24-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You want to know if breakfast is included.', reply: 's-jau-mou-zoucaan-gaa', wrong: ['s-jau-mou-mougan', 's-fong-jau-mou-coeng'] }],
        icon: '🛁',
        title: 'Is there…?',
        newWords: ['mougan', 'jitseoi', 'coengWindow'],
        sentences: ['s-jau-mou-zoucaan-gaa', 's-jau-mou-mougan', 's-fong-jau-mou-coeng', 's-mou-jitseoi'],
      },
      {
        id: 'u24-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You press the switch, but the light won’t come on.', reply: 's-dang-waai-zo', wrong: ['s-laanghei-waai-zo', 's-mun-hoi-m-dou'] }],
        icon: '💡',
        title: 'Something’s wrong',
        newWords: ['waai', 'dangLight', 'munDoor'],
        sentences: ['s-laanghei-waai-zo', 's-dang-waai-zo', 's-mun-hoi-m-dou', 's-lausoeng-taai-cou-laa'],
      },
      {
        id: 'u24-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your room is too noisy, and you want another one.', reply: 's-homhoji-wun-fong', wrong: ['s-homhoji-bong-ngo-zing-laanghei', 's-sifu-jatzan-lai'] }],
        icon: '🔧',
        title: 'Could I change rooms?',
        newWords: ['zing', 'sifu'],
        sentences: ['s-homhoji-wun-fong', 's-homhoji-bong-ngo-zing-laanghei', 's-sifu-jatzan-lai', 's-moumantai-ngo-dang'],
      },
      {
        id: 'u24-l5',
        icon: '🏨',
        title: 'Review: a broken air-con',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'You (A) tell Lei Baak (B) about a problem with your room',
          cast: { A: 'you', B: 'leibaak' },
          lines: [
            { speaker: 'A', sentence: 's-laanghei-waai-zo' },
            { speaker: 'B', sentence: 's-deoimzyu-ngo-jatzan-zing' },
            { speaker: 'A', sentence: 's-homhoji-wun-fong' },
            { speaker: 'B', sentence: 's-hou-nei-zyu-baat-lau-laa' },
            { speaker: 'A', sentence: 's-mgoi-saai' },
          ],
          question: {
            prompt: 'What does Lei Baak do in the end?',
            options: ['Gives you another room', 'Fixes the air-con', 'Gives you a refund'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u25',
    color: '#8E4A85',
    title: 'Finding your way',
    description: 'Detailed directions, up and down, and how long it takes',
    host: {
      id: 'laisifu',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Lai Sifu the taxi driver is back. He knows every street, and he’ll teach you to find your way.',
    },
    lessons: [
      {
        id: 'u25-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'The place is on the other side of the road.', reply: 's-gwo-maalou-jinhau-zikhang', wrong: ['s-hai-loukau-zyun-zo', 's-zikhang-jinhau-zyun-jau'] }],
        icon: '🚸',
        title: 'Cross the road',
        newWords: ['gwoCross', 'maalou', 'loukau', 'jinhau'],
        sentences: ['s-gwo-maalou-jinhau-zikhang', 's-hai-loukau-zyun-zo', 's-zikhang-jinhau-zyun-jau', 's-siusam-gwo-maalou'],
      },
      {
        id: 'u25-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You need the MTR, and wonder if there’s one close by.', reply: 's-fugan-jau-mou-deitit-zaam', wrong: ['s-jaugok-hai-fugan', 's-ngo-dai-jat-ci-lai-hoenggong'] }],
        icon: '📍',
        title: 'The second junction',
        newWords: ['dai', 'fugan'],
        sentences: ['s-hai-dai-ji-go-loukau-zyun-jau', 's-fugan-jau-mou-deitit-zaam', 's-jaugok-hai-fugan', 's-ngo-dai-jat-ci-lai-hoenggong'],
      },
      {
        id: 'u25-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'A friend knocks at your door.', reply: 's-jap-lai-laa', wrong: ['s-ngo-ceot-heoi-jatzan', 's-ngo-lok-heoi-dang-nei'] }],
        icon: '🛗',
        title: 'Up, down, in, out',
        newWords: ['soengUp', 'lok', 'jap', 'ceot'],
        sentences: ['s-nei-soeng-lai-laa', 's-ngo-lok-heoi-dang-nei', 's-jap-lai-laa', 's-ngo-ceot-heoi-jatzan', 's-keoi-faan-lai-zo'],
      },
      {
        id: 'u25-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s a ten-minute walk.', line: 's-jiu-geinoi', reply: 's-haanglou-jiu-sap-fanzung', wrong: ['s-daap-deitit-jiu-jat-go-zungtau', 's-hou-kan-ng-fanzung-zau-dou'] }],
        icon: '⏱️',
        title: 'How long does it take?',
        newWords: ['fanzung', 'zungtau'],
        sentences: ['s-jiu-geinoi', 's-haanglou-jiu-sap-fanzung', 's-daap-deitit-jiu-jat-go-zungtau', 's-hou-kan-ng-fanzung-zau-dou'],
      },
      {
        id: 'u25-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You have no idea where you are.', reply: 's-ngo-dongsatlou-aa', wrong: ['s-jaugok-hai-fugan', 's-ngo-dai-jat-ci-lai-hoenggong'] }],
        icon: '🗺️',
        title: 'I’m lost',
        newWords: ['dongsatlou', 'deitou'],
        sentences: ['s-ngo-dongsatlou-aa', 's-nidou-hai-bindou', 's-homhoji-daai-ngo-heoi', 's-nei-jau-mou-deitou'],
      },
      {
        id: 'u25-l6',
        icon: '🚕',
        title: 'Review: the way to the MTR',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'You (A) ask Lai Sifu (B) the way to the MTR',
          cast: { A: 'you', B: 'laisifu' },
          lines: [
            { speaker: 'A', sentence: 's-mhoujisi-ngo-dongsatlou' },
            { speaker: 'B', sentence: 's-nei-soeng-heoi-bindou' },
            { speaker: 'A', sentence: 's-fugan-jau-mou-deitit-zaam' },
            { speaker: 'B', sentence: 's-gwo-maalou-jinhau-zikhang' },
            { speaker: 'A', sentence: 's-jiu-geinoi' },
            { speaker: 'B', sentence: 's-haanglou-jiu-sap-fanzung' },
          ],
          question: {
            prompt: 'How long is the walk to the MTR?',
            options: ['Ten minutes', 'Five minutes', 'An hour'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u26',
    color: '#7A9C2C',
    title: 'Because and so',
    description: 'Giving reasons: because, so, but, and, or',
    host: {
      id: 'kit',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Kit from the office is back. He’ll teach you to give reasons and link your ideas together.',
    },
    lessons: [
      {
        id: 'u26-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re exhausted.', line: 's-nei-dimgaai-m-heoi', reply: 's-janwai-ngo-hou-gui', wrong: ['s-janwai-ngo-hou-mong', 's-gamjat-hou-sanfu'] }],
        icon: '🤔',
        title: 'Because…',
        newWords: ['janwai', 'mong', 'sanfu'],
        sentences: ['s-nei-dimgaai-m-heoi', 's-janwai-ngo-hou-gui', 's-janwai-ngo-hou-mong', 's-gamjat-hou-sanfu'],
      },
      {
        id: 'u26-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re late because of the traffic.', reply: 's-janwai-sakce-soji-ngo-cidou', wrong: ['s-janwai-lokjyu-soji-ngo-m-heoi', 's-ngo-tou-ngo-soji-heoi-sik-faan'] }],
        icon: '➡️',
        title: '…so…',
        newWords: ['soji', 'cidou'],
        sentences: ['s-janwai-lokjyu-soji-ngo-m-heoi', 's-janwai-sakce-soji-ngo-cidou', 's-ngo-tou-ngo-soji-heoi-sik-faan'],
      },
      {
        id: 'u26-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Kit invites you out, but you’re busy.', reply: 's-ngo-soeng-heoi-daanhai-m-dakhaan', wrong: ['s-hou-housik-batgwo-hou-gwai', 's-gwongdungwaa-hou-naan-daanhai-houwaan'] }],
        icon: '⚖️',
        title: 'But',
        newWords: ['daanhai', 'batgwo', 'naan'],
        sentences: ['s-hou-housik-batgwo-hou-gwai', 's-ngo-soeng-heoi-daanhai-m-dakhaan', 's-gwongdungwaa-hou-naan-daanhai-houwaan'],
      },
      {
        id: 'u26-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’re ordering a milk tea, and a pineapple bun too.', reply: 's-ngo-jiu-naaicaa-tungmaai-bolobaau', wrong: ['s-nei-hoji-daap-baasi-waakze-diksi', 's-tingjat-waakze-haujat'] }],
        icon: '➕',
        title: 'And, or',
        newWords: ['tungmaai', 'waakze', 'haujat'],
        sentences: ['s-nei-hoji-daap-baasi-waakze-diksi', 's-ngo-jiu-naaicaa-tungmaai-bolobaau', 's-tingjat-waakze-haujat'],
      },
      {
        id: 'u26-l5',
        icon: '🗣️',
        title: 'Review: why Cantonese?',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Kit (A) asks why you’re (B) learning Cantonese',
          cast: { A: 'kit', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-dimgaai-hok-gwongdungwaa' },
            { speaker: 'B', sentence: 's-janwai-ngo-zyu-hai-hoenggong' },
            { speaker: 'A', sentence: 's-gwongdungwaa-naan-m-naan' },
            { speaker: 'B', sentence: 's-gwongdungwaa-hou-naan-daanhai-houwaan' },
            { speaker: 'A', sentence: 's-nei-hou-lek' },
          ],
          question: {
            prompt: 'Why are you learning Cantonese?',
            options: ['You live in Hong Kong', 'For work', 'Your family speaks it'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u27',
    color: '#5E7D1A',
    title: 'What do you think?',
    description: 'Opinions, tastes, what people are like',
    host: {
      id: 'ahkeung',
      greeting: { target: '你好！我係阿強。', roman: 'nei5 hou2! ngo5 hai6 aa3 koeng4.', english: 'Hello! I’m Ah Keung.' },
      about: 'Ah Keung waits tables at the seafood restaurant, and has an opinion on everything. He’ll teach you to say what you think.',
    },
    lessons: [
      {
        id: 'u27-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'The film was OK, nothing special.', line: 's-nei-gokdak-dim', reply: 's-jatbun-laa', wrong: ['s-nigo-baau-hou-dakji', 's-hou-houwaan'] }],
        icon: '🎬',
        title: 'Good, boring, so-so',
        newWords: ['munBored', 'dakji', 'geiQuite', 'jatbunAvg'],
        sentences: ['s-ngo-gokdak-hei-hou-mun', 's-gei-hou-aa', 's-nigo-baau-hou-dakji', 's-jatbun-laa'],
      },
      {
        id: 'u27-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You want an iced lemon tea, less sweet, no ice.', reply: 's-dung-ningcaa-siu-tim-zaubing', wrong: ['s-taai-haam-laa', 's-nei-sik-m-sik-dak-laat'] }],
        icon: '🌶️',
        title: 'Sweet, salty, spicy',
        newWords: ['tim', 'haam', 'laat', 'zaubing', 'ningcaa'],
        sentences: ['s-dung-ningcaa-siu-tim-zaubing', 's-taai-haam-laa', 's-nei-sik-m-sik-dak-laat', 's-ngo-m-zungji-sik-tim-je'],
      },
      {
        id: 'u27-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Keung’s friend makes everyone laugh, and always remembers the little things.', reply: 's-keoi-jau-saisam-jau-gaausiu', wrong: ['s-ngo-gogo-hou-laan', 's-jau-peng-jau-housik'] }],
        icon: '😄',
        title: 'What are they like?',
        newWords: ['houjan', 'saisam', 'laan', 'gaausiu', 'jauAlso'],
        sentences: ['s-keoi-hai-go-houjan', 's-keoi-jau-saisam-jau-gaausiu', 's-ngo-gogo-hou-laan', 's-jau-peng-jau-housik'],
      },
      {
        id: 'u27-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You love the top you bought yesterday.', reply: 's-ngo-kamjat-maai-ge-saam', wrong: ['s-maamaa-zyu-ge-faan', 's-nei-zoek-gan-ge-saam'] }],
        icon: '👚',
        title: 'The one I bought',
        newWords: ['zoek'],
        sentences: ['s-ngo-kamjat-maai-ge-saam', 's-nei-zoek-gan-ge-saam', 's-maamaa-zyu-ge-faan'],
      },
      {
        id: 'u27-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Dark clouds are rolling in.', reply: 's-houci-jiu-lokjyu', wrong: ['s-keoi-houci-hou-gui', 's-houci-hou-housik'] }],
        icon: '☁️',
        title: 'It seems…',
        newWords: ['houci'],
        sentences: ['s-houci-jiu-lokjyu', 's-keoi-houci-hou-gui', 's-houci-hou-housik'],
      },
      {
        id: 'u27-l6',
        icon: '🦞',
        title: 'Review: dinner with Ah Keung',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Ah Keung (A) serves you (B) at the seafood restaurant',
          cast: { A: 'ahkeung', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-nei-gokdak-dim' },
            { speaker: 'B', sentence: 's-hou-housik-batgwo-taai-laat' },
            { speaker: 'A', sentence: 's-nei-soeng-jam-meje' },
            { speaker: 'B', sentence: 's-dung-ningcaa-siu-tim-zaubing' },
            { speaker: 'A', sentence: 's-hou-jatzan-lai' },
          ],
          question: {
            prompt: 'What did you think of the food?',
            options: ['Tasty, but too spicy', 'Too salty', 'Boring'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u28',
    color: '#4C6615',
    title: 'Sounding natural',
    description: 'Suggestions, guesses, reactions, and the little words in between',
    host: {
      id: 'ahman',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Ah Man from the salon is back, with all the gossip. She’ll teach you the little words that make Cantonese sound natural.',
    },
    lessons: [
      {
        id: 'u28-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'You’d love to.', line: 's-batjyu-heoi-jamcaa-aa', reply: 's-hou-aa', wrong: ['s-batjyu-tingjat-heoi-laa', 's-mgoi-saai'] }],
        icon: '🥟',
        title: 'How about…?',
        newWords: ['batjyu', 'aaSoft'],
        sentences: ['s-batjyu-heoi-jamcaa-aa', 's-hou-aa', 's-batjyu-tingjat-heoi-laa', 's-batjyu-jatcai-heoi-tai-hei-aa'],
      },
      {
        id: 'u28-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your friend is late. You guess he hasn’t arrived yet.', reply: 's-keoi-mei-dou-gwaa', wrong: ['s-tingjat-wui-lokjyu-gwaa', 's-hou-aa'] }],
        icon: '🤷',
        title: 'I guess…',
        newWords: ['gwaa'],
        sentences: ['s-keoi-mei-dou-gwaa', 's-tingjat-wui-lokjyu-gwaa', 's-m-hai-gwaa'],
      },
      {
        id: 'u28-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Man explains something, and now it makes sense.', reply: 's-jyunloi-hai-gam-wo', wrong: ['s-gam-zau-heoi-lo', 's-batjyu-heoi-jamcaa-aa'] }],
        icon: '💡',
        title: 'Oh, I see!',
        newWords: ['wo', 'lo', 'jyunloi', 'gamLikeThat'],
        sentences: ['s-jyunloi-hai-gam-wo', 's-jyunloi-keoi-hai-nei-gogo-wo', 's-gam-zau-heoi-lo', 's-hai-lo'],
      },
      {
        id: 'u28-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s 3pm, and your friend says they haven’t had lunch.', reply: 's-nei-zung-mei-sik-faan', wrong: ['s-ngo-dou-soeng-heoi', 's-keoi-zung-hai-ukkei'] }],
        icon: '⏳',
        title: 'Still, too',
        newWords: ['zung'],
        sentences: ['s-nei-zung-mei-sik-faan', 's-keoi-zung-hai-ukkei', 's-ngo-dou-soeng-heoi'],
      },
      {
        id: 'u28-l5',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Ah Man tells you something you can’t believe.', reply: 's-m-hai-maa', wrong: ['s-hai-lo', 's-zikhai-nei-m-heoi'] }],
        icon: '😮',
        title: 'No way!',
        newWords: ['maaSurely', 'zikhai', 'haimai'],
        sentences: ['s-m-hai-maa', 's-zanhai-aa', 's-nei-haimai-hoenggong-jan', 's-zikhai-nei-m-heoi'],
      },
      {
        id: 'u28-l6',
        icon: '💇',
        title: 'Review: gossip at the salon',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'Ah Man (A) tells you (B) about her neighbour',
          cast: { A: 'ahman', B: 'you' },
          lines: [
            { speaker: 'A', sentence: 's-keoi-hai-ngo-ge-leongeoi' },
            { speaker: 'B', sentence: 's-zanhai-aa' },
            { speaker: 'A', sentence: 's-keoi-gamjat-hou-nau-wo' },
            { speaker: 'B', sentence: 's-m-hai-maa' },
            { speaker: 'A', sentence: 's-hai-lo' },
          ],
          question: {
            prompt: 'How is Ah Man’s neighbour feeling today?',
            options: ['Angry', 'Happy', 'Tired'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
  {
    id: 'u29',
    color: '#3C5111',
    title: 'Celebrations',
    description: 'Birthdays, New Year, Mid-Autumn and good wishes',
    host: {
      id: 'grandma',
      greeting: { target: '你好！又見面喇！', roman: 'nei5 hou2! jau6 gin3 min6 laa3!', english: 'Hello! We meet again!' },
      about: 'Grandma is back, and it’s nearly New Year. She’ll teach you birthday wishes, festival greetings and red packets.',
    },
    lessons: [
      {
        id: 'u29-l1',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s your friend’s birthday.', reply: 's-zuk-nei-saangjat-faailok', wrong: ['s-nei-geisi-saangjat', 's-ngo-saangjat-hai-saam-jyut'] }],
        icon: '🎂',
        title: 'Happy birthday',
        newWords: ['zuk', 'saangjat', 'faailok', 'laimat'],
        sentences: ['s-zuk-nei-saangjat-faailok', 's-nigo-laimat-bei-nei', 's-nei-geisi-saangjat', 's-ngo-saangjat-hai-saam-jyut'],
      },
      {
        id: 'u29-l2',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s the first day of Chinese New Year, and you arrive at Grandma’s.', reply: 's-gunghei-faatcoi', wrong: ['s-ngo-jau-hou-do-laisi', 's-zuk-nei-saangjat-faailok'] }],
        icon: '🧧',
        title: 'Chinese New Year',
        newWords: ['sannin', 'gungheifaatcoi', 'laisi', 'baainin'],
        sentences: ['s-sannin-faailok', 's-gunghei-faatcoi', 's-ngo-heoi-maamaa-ukkei-baainin', 's-ngo-jau-hou-do-laisi'],
      },
      {
        id: 'u29-l3',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'It’s the Mid-Autumn Festival.', reply: 's-zungcauzit-faailok', wrong: ['s-sannin-faailok', 's-tingjat-fonggaa'] }],
        icon: '🥮',
        title: 'Mid-Autumn',
        newWords: ['zungcauzit', 'jyutbeng', 'fonggaa'],
        sentences: ['s-zungcauzit-faailok', 's-nei-zungji-m-zungji-sik-jyutbeng', 's-tingjat-fonggaa', 's-jyutbeng-hou-tim'],
      },
      {
        id: 'u29-l4',
        // DRAFT: for Tiffany to check
        exchanges: [{ situation: 'Your friend flies home tomorrow.', reply: 's-jatlouseonfung', wrong: ['s-gunghei-saai', 's-gaajau-aa'] }],
        icon: '🍀',
        title: 'Good wishes',
        newWords: ['gunghei', 'jatlouseonfung', 'santaiginhong', 'gaajau'],
        sentences: ['s-gunghei-saai', 's-jatlouseonfung', 's-zuk-nei-santaiginhong', 's-gaajau-aa'],
      },
      {
        id: 'u29-l5',
        icon: '🏮',
        title: 'Review: New Year at Grandma’s',
        newWords: [],
        sentences: [],
        isReview: true,
        dialogue: {
          title: 'You (A) visit Grandma (B) at New Year',
          cast: { A: 'you', B: 'grandma' },
          lines: [
            { speaker: 'A', sentence: 's-gunghei-faatcoi' },
            { speaker: 'B', sentence: 's-sannin-faailok' },
            { speaker: 'A', sentence: 's-zuk-nei-santaiginhong' },
            { speaker: 'B', sentence: 's-nigo-laisi-bei-nei' },
            { speaker: 'A', sentence: 's-doze-saai' },
          ],
          question: {
            prompt: 'What does Grandma give you?',
            options: ['A red packet', 'A mooncake', 'A birthday present'],
            answerIndex: 0,
          },
        },
      },
    ],
  },
];

/** The course in stages. Add new units to the last section, or start a new one every three or so units. */
export const SECTIONS: Section[] = [
  { id: 's1', color: '#3F6FBF', title: 'First words', targetTitle: '第一步', icon: '🌱', description: 'Hello, me and you, numbers', unitIds: ['u1', 'u2', 'u3'] },
  { id: 's2', color: '#C2541B', title: 'Everyday life', targetTitle: '日常生活', icon: '🍜', description: 'Food, family and asking questions', unitIds: ['u4', 'u5', 'u6'] },
  { id: 's3', color: '#7759BE', title: 'Out and about', targetTitle: '出街', icon: '🚇', description: 'Time, shopping and getting around', unitIds: ['u7', 'u8', 'u9'] },
  { id: 's4', color: '#4C8251', title: 'Settling in', targetTitle: '適應生活', icon: '🏠', description: 'Feelings, weather and health', unitIds: ['u10', 'u11', 'u12'] },
  { id: 's5', color: '#B04F6B', title: 'Friends and free time', targetTitle: '朋友同興趣', icon: '🎉', description: 'Hobbies, making plans and what you did', unitIds: ['u13', 'u14', 'u15'] },
  { id: 's6', color: '#9A6B00', title: 'Day to day', targetTitle: '我嘅生活', icon: '☀️', description: 'Your day, your home and what you want', unitIds: ['u16', 'u17', 'u18'] },
  // A2.1 (DRAFT)
  { id: 's7', color: '#B84A45', title: 'Getting things done', targetTitle: '搞掂佢', icon: '🧾', description: 'Say that again, right now, comparing and errands', unitIds: ['u19', 'u20', 'u21', 'u22'] },
  { id: 's8', color: '#A85E9E', title: 'Travel', targetTitle: '去旅行', icon: '✈️', description: 'Planning a trip, hotels and finding your way', unitIds: ['u23', 'u24', 'u25'] },
  { id: 's9', color: '#5E7D1A', title: 'Real conversations', targetTitle: '傾偈', icon: '💬', description: 'Reasons, opinions, sounding natural and celebrations', unitIds: ['u26', 'u27', 'u28', 'u29'] },
];
