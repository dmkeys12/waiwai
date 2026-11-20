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
];
