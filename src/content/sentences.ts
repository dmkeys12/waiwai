import { Sentence } from './types';

/**
 * Sentences. Each one may only use words the learner has already met
 * (the engine checks this in development and warns in the console).
 * DRAFT: needs native-speaker review.
 */
export const SENTENCES: Sentence[] = [
  // Unit 1
  { id: 's-morning-hello', tokens: ['zousan', '！', 'neihou', '！'], english: 'Good morning! Hello!' },
  { id: 's-hello-bye', tokens: ['neihou', '！', 'baaibaai', '！'], english: 'Hello! Bye!' },
  { id: 's-mgoi-welcome', tokens: ['mgoi', '！', 'msaihaakhei', '。'], english: "Thanks! You're welcome." },
  { id: 's-doze-bye', tokens: ['doze', '！', 'baaibaai', '！'], english: 'Thank you! Bye!' },
  { id: 's-yes-thanks', tokens: ['hai', '，', 'doze', '！'], english: 'Yes, thank you!' },
  { id: 's-ok-thanks', tokens: ['hou', '，', 'mgoi', '！'], english: 'OK, thanks!' },
  { id: 's-no-thanks', tokens: ['mhai', '，', 'mgoi', '。'], english: 'No, thanks.' },
  { id: 's-sorry-noproblem', tokens: ['deoimzyu', '！', 'moumantai', '。'], english: 'Sorry! No problem.' },
  { id: 's-welcome', tokens: ['msaihaakhei', '。'], english: "You're welcome." },
  { id: 's-bye', tokens: ['baaibaai', '！'], english: 'Bye!' },
  { id: 's-mousi', tokens: ['mousi', '，', 'mgoi', '。'], english: "I'm OK, thanks." },

  // Unit 2
  { id: 's-ngo-hai', tokens: ['ngo', 'hai', '。'], english: 'I am. (Yes, I am.)' },
  { id: 's-ngo-dou-hai', tokens: ['ngo', 'dou', 'hai', '！'], english: 'Me too!' },
  { id: 's-keoi-dou-hai', tokens: ['keoi', 'dou', 'hai', '。'], english: 'He/She is too.' },
  { id: 's-nei-meng', tokens: ['nei', 'giu', 'me', 'meng', 'aa', '？'], english: "What's your name?" },
  { id: 's-keoi-meng', tokens: ['keoi', 'giu', 'me', 'meng', 'aa', '？'], english: "What's his/her name?" },
  { id: 's-ngo-giu-aaming', tokens: ['ngo', 'giu', 'aaming', '。'], english: "I'm called Ah Ming." },
  { id: 's-neidei-hou', tokens: ['neidei', 'hou', '！'], english: 'Hello, everyone!' },
  { id: 's-ngodei-dou-hai', tokens: ['ngodei', 'dou', 'hai', '。'], english: 'We are too.' },
  { id: 's-keoidei-meng', tokens: ['keoidei', 'giu', 'me', 'meng', 'aa', '？'], english: 'What are their names?' },

  // Unit 3 · Numbers
  { id: 's-count-123', tokens: ['jat', '，', 'ji', '，', 'saam', '！'], english: 'One, two, three!' },
  { id: 's-count-1234', tokens: ['jat', '，', 'ji', '，', 'saam', '，', 'sei', '。'], english: 'One, two, three, four.' },
  { id: 's-count-567', tokens: ['ng', '，', 'luk', '，', 'cat', '！'], english: 'Five, six, seven!' },
  { id: 's-count-4567', tokens: ['sei', '，', 'ng', '，', 'luk', '，', 'cat', '。'], english: 'Four, five, six, seven.' },
  { id: 's-count-8910', tokens: ['baat', '，', 'gau', '，', 'sap', '！'], english: 'Eight, nine, ten!' },
  { id: 's-count-1098', tokens: ['sap', '，', 'gau', '，', 'baat', '。'], english: 'Ten, nine, eight.' },
  { id: 's-loeng-go-jan', tokens: ['loeng', 'go', 'jan', '。'], english: 'Two people.' },
  { id: 's-geido-jan', tokens: ['geido', 'go', 'jan', 'aa', '？'], english: 'How many people?', note: 'Restaurant staff ask this when you walk in.' },
  { id: 's-ngodei-saam-jan', tokens: ['ngodei', 'saam', 'go', 'jan', '。'], english: 'There are three of us.' },
  { id: 's-keoidei-loeng-jan', tokens: ['keoidei', 'loeng', 'go', 'jan', '。'], english: 'There are two of them.' },
  { id: 's-nei-geido-seoi', tokens: ['nei', 'geido', 'seoi', 'aa', '？'], english: 'How old are you?' },
  { id: 's-ngo-jisap-seoi', tokens: ['ngo', 'ji', 'sap', 'seoi', '。'], english: 'I’m twenty.' },
  { id: 's-keoi-sapbaat-seoi', tokens: ['keoi', 'sap', 'baat', 'seoi', '。'], english: 'He/She is eighteen.' },
  { id: 's-jat-baak', tokens: ['jat', 'baak', '！'], english: 'One hundred!' },
  { id: 's-ok-saam-jan', tokens: ['hou', '，', 'saam', 'go', 'jan', '。'], english: 'OK, three people.' },

  // Unit 4 · Food and drink
  { id: 's-ngo-sik-faan', tokens: ['ngo', 'sik', 'faan', '。'], english: 'I’m having a meal.' },
  { id: 's-ngo-jam-seoi', tokens: ['ngo', 'jam', 'seoi2', '。'], english: 'I’m drinking water.' },
  { id: 's-nei-jam-caa', tokens: ['nei', 'jam', 'caa', 'aa', '？'], english: 'Are you having tea?' },
  { id: 's-jiu-naaicaa', tokens: ['ngo', 'jiu', 'jat', 'bui', 'naaicaa', '。'], english: 'I’d like a cup of milk tea.' },
  { id: 's-loeng-bui-gaafe', tokens: ['loeng', 'bui', 'gaafe', '，', 'mgoi', '。'], english: 'Two coffees, please.' },
  { id: 's-nei-jiu-me', tokens: ['nei', 'jiu', 'me', 'aa', '？'], english: 'What would you like?' },
  { id: 's-jiu-bolobaau', tokens: ['ngo', 'jiu', 'jat', 'go', 'bolobaau', '。'], english: 'I’d like a pineapple bun.' },
  { id: 's-loeng-go-daantaat', tokens: ['loeng', 'go', 'daantaat', '，', 'mgoi', '。'], english: 'Two egg tarts, please.' },
  { id: 's-keoi-sik-min', tokens: ['keoi', 'sik', 'min', '。'], english: 'He/She is eating noodles.' },
  { id: 's-zungji-naaicaa', tokens: ['ngo', 'zungji', 'naaicaa', '。'], english: 'I like milk tea.' },
  { id: 's-housik', tokens: ['housik', '！'], english: 'Tasty!' },
  { id: 's-m-zungji-gaafe', tokens: ['ngo', 'm', 'zungji', 'gaafe', '。'], english: 'I don’t like coffee.' },
  { id: 's-daantaat-hou-housik', tokens: ['daantaat', 'hou', 'housik', '！'], english: 'The egg tarts are really tasty!', note: 'Before a describing word, 好 means “very”: 好好食 (very tasty).' },
  { id: 's-haidou-ding-lozau', tokens: ['haidou', 'sik', 'ding', 'lozau', 'aa', '？'], english: 'Eat here or take away?' },
  { id: 's-lozau-mgoi', tokens: ['lozau', '，', 'mgoi', '。'], english: 'Take away, please.' },
  { id: 's-mgoi-maaidaan', tokens: ['mgoi', '，', 'maaidaan', '！'], english: 'Excuse me, the bill please!' },

  // Unit 5 · Family and home
  { id: 's-keoi-hai-ngo-maamaa', tokens: ['keoi', 'hai', 'ngo', 'maamaa', '。'], english: 'She’s my mum.', note: 'No word for “my” is needed with family: 我媽媽 is “my mum”.' },
  { id: 's-ngo-baabaa-giu-aaming', tokens: ['ngo', 'baabaa', 'giu', 'aaming', '。'], english: 'My dad is called Ah Ming.' },
  { id: 's-keoidei-hai-ngo-gaajan', tokens: ['keoidei', 'hai', 'ngo', 'gaajan', '。'], english: 'They’re my family.' },
  { id: 's-keoi-hai-ngo-gogo', tokens: ['keoi', 'hai', 'ngo', 'gogo', '。'], english: 'He’s my older brother.' },
  { id: 's-keoi-hai-ngo-muimui', tokens: ['keoi', 'hai', 'ngo', 'muimui', '。'], english: 'She’s my younger sister.' },
  { id: 's-nei-zeze-meng', tokens: ['nei', 'zeze', 'giu', 'me', 'meng', 'aa', '？'], english: 'What’s your older sister’s name?' },
  { id: 's-ngo-jau-loeng-zeze', tokens: ['ngo', 'jau', 'loeng', 'go', 'zeze', '。'], english: 'I have two older sisters.' },
  { id: 's-keoi-mou-daidai', tokens: ['keoi', 'mou', 'daidai', '。'], english: 'He/She doesn’t have a younger brother.' },
  { id: 's-keoi-jau-jat-go-zai', tokens: ['keoi', 'jau', 'jat', 'go', 'zai', '。'], english: 'He/She has a son.' },
  { id: 's-ngo-jau-loeng-go-neoi', tokens: ['ngo', 'jau', 'loeng', 'go', 'neoi', '。'], english: 'I have two daughters.' },
  { id: 's-ngo-hai-ukkei', tokens: ['ngo', 'hai2', 'ukkei', '。'], english: 'I’m at home.' },
  { id: 's-ngo-faan-ukkei', tokens: ['ngo', 'faan1', 'ukkei', '。'], english: 'I’m going home.' },
  { id: 's-maamaa-hai-ukkei', tokens: ['ngo', 'maamaa', 'hai2', 'ukkei', '。'], english: 'My mum is at home.' },
  { id: 's-keoi-hai-nei-maamaa', tokens: ['keoi', 'hai', 'nei', 'maamaa', 'aa', '？'], english: 'Is she your mum?' },
  { id: 's-mhai-keoi-hai-zeze', tokens: ['mhai', '，', 'keoi', 'hai', 'ngo', 'zeze', '。'], english: 'No, she’s my older sister.' },
  { id: 's-nei-jau-geido-zeze', tokens: ['nei', 'jau', 'geido', 'go', 'zeze', 'aa', '？'], english: 'How many older sisters do you have?' },

  // Unit 6 · Asking questions
  { id: 's-keoi-hai-bingo', tokens: ['keoi', 'hai', 'bingo', 'aa', '？'], english: 'Who is he/she?' },
  { id: 's-nigo-hai-meje', tokens: ['nigo', 'hai', 'meje', 'aa', '？'], english: 'What’s this?' },
  { id: 's-gogo-hai-bolobaau', tokens: ['gogoThat', 'hai', 'bolobaau', '。'], english: 'That’s a pineapple bun.' },
  { id: 's-nigo-hai-naaicaa', tokens: ['nigo', 'hai', 'naaicaa', '。'], english: 'This is milk tea.' },
  { id: 's-nei-hai-bindou', tokens: ['nei', 'hai2', 'bindou', 'aa', '？'], english: 'Where are you?' },
  { id: 's-ngo-hai-nidou', tokens: ['ngo', 'hai2', 'nidou', '。'], english: 'I’m here.' },
  { id: 's-saisaugaan-bindou', tokens: ['saisaugaan', 'hai2', 'bindou', 'aa', '？'], english: 'Where’s the toilet?' },
  { id: 's-hai-godou', tokens: ['hai2', 'godou', '。'], english: 'Over there.' },
  { id: 's-nei-geisi-heoi', tokens: ['nei', 'geisi', 'heoi', 'aa', '？'], english: 'When are you going?' },
  { id: 's-ngo-jigaa-heoi', tokens: ['ngo', 'jigaa', 'heoi', '。'], english: 'I’m going now.' },
  { id: 's-keoi-geisi-lai', tokens: ['keoi', 'geisi', 'lai', 'aa', '？'], english: 'When is he/she coming?' },
  { id: 's-lai-ngo-ukkei', tokens: ['lai', 'ngo', 'ukkei', 'aa', '！'], english: 'Come over to my place!' },
  { id: 's-dimgaai-aa', tokens: ['dimgaai', 'aa', '？'], english: 'Why?' },
  { id: 's-nei-dimgaai-heoi', tokens: ['nei', 'dimgaai', 'heoi', 'aa', '？'], english: 'Why are you going?' },
  { id: 's-sik-m-sik-gwongdungwaa', tokens: ['nei', 'sik1', 'm', 'sik1', 'gong', 'gwongdungwaa', 'aa', '？'], english: 'Can you speak Cantonese?', note: '識唔識…？ is a yes/no question, literally “can, not can?”. Answer 識 (yes) or 唔識 (no).' },
  { id: 's-ngo-sik-siusiu', tokens: ['ngo', 'sik1', 'gong', 'siusiu', 'gwongdungwaa', '。'], english: 'I can speak a little Cantonese.' },
  { id: 's-mgoi-saisaugaan', tokens: ['mgoi', '，', 'saisaugaan', 'hai2', 'bindou', 'aa', '？'], english: 'Excuse me, where’s the toilet?' },
];
