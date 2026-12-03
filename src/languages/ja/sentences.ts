import { Sentence } from '@/content/types';

/**
 * Japanese sentences. Each one may only use words the learner has already met.
 * DRAFT: needs checking (Tiffany, then a native speaker).
 */
export const SENTENCES: Sentence[] = [
  // Unit 1
  { id: 's-hello-bye', tokens: ['konnichiwa', '！', 'sayounara', '！'], english: 'Hello! Goodbye!' },
  { id: 's-morning-hello', tokens: ['ohayou', '！', 'konnichiwa', '！'], english: 'Good morning! Hello!' },
  { id: 's-morning', tokens: ['ohayou', '！'], english: 'Good morning!' },
  { id: 's-bye', tokens: ['sayounara', '！'], english: 'Goodbye!' },
  { id: 's-thanks-welcome', tokens: ['arigatou', '！', 'douitashimashite', '。'], english: 'Thank you! You’re welcome.' },
  { id: 's-sumimasen-thanks', tokens: ['sumimasen', '、', 'arigatou', '。'], english: 'Sorry for the trouble, thank you.' },
  { id: 's-welcome', tokens: ['douitashimashite', '。'], english: 'You’re welcome.' },
  { id: 's-yes-please', tokens: ['hai', '、', 'onegaishimasu', '。'], english: 'Yes, please.' },
  { id: 's-yes-thanks', tokens: ['hai', '、', 'arigatou', '！'], english: 'Yes, thank you!' },
  { id: 's-no-thanks', tokens: ['iie', '、', 'kekkou', '。'], english: 'No, thank you.' },
  { id: 's-sorry-ok', tokens: ['gomennasai', '！', 'daijoubu', '。'], english: 'Sorry! It’s OK.' },
  { id: 's-hello', tokens: ['konnichiwa', '！'], english: 'Hello!' },
  { id: 's-arigatou', tokens: ['arigatou', '。'], english: 'Thank you.' },
  { id: 's-ok-dontworry', tokens: ['daijoubu', '。', 'kinishinaide', '。'], english: 'It’s fine. Don’t worry about it.' },

  // Unit 2
  { id: 's-watashi-shinjin', tokens: ['watashi', 'wa', 'shinjin', 'desu', '。'], english: 'I’m new here.' },
  { id: 's-watashi-mo', tokens: ['watashi', 'mo', 'shinjin', 'desu', '。'], english: 'I’m new here too.' },
  { id: 's-shinjin-desu', tokens: ['shinjin', 'desu', '。'], english: 'I’m new.', note: 'Japanese often leaves out “I” when it’s clear who you mean.' },
  { id: 's-onamae-nan', tokens: ['onamae', 'wa', 'nan', 'desu', 'ka', '？'], english: 'What’s your name?' },
  { id: 's-ken-desu', tokens: ['ken', 'desu', '。'], english: 'I’m Ken.' },
  { id: 's-watashi-ken', tokens: ['watashi', 'wa', 'ken', 'desu', '。'], english: 'My name is Ken.' },
  { id: 's-kare-mo', tokens: ['kare', 'mo', 'shinjin', 'desu', '。'], english: 'He’s new too.' },
  { id: 's-kanojo-onamae', tokens: ['kanojo', 'no', 'onamae', 'wa', 'nan', 'desu', 'ka', '？'], english: 'What’s her name?' },
  { id: 's-watashitachi-shinjin', tokens: ['watashitachi', 'wa', 'shinjin', 'desu', '。'], english: 'We’re new here.' },
  { id: 's-karera-onamae', tokens: ['karera', 'no', 'onamae', 'wa', 'nan', 'desu', 'ka', '？'], english: 'What are their names?' },

  // Unit 3
  { id: 's-count-123', tokens: ['ichi', '、', 'ni', '、', 'san', '。'], english: 'One, two, three.' },
  { id: 's-count-1234', tokens: ['ichi', '、', 'ni', '、', 'san', '、', 'yon', '。'], english: 'One, two, three, four.' },
  { id: 's-count-567', tokens: ['go', '、', 'roku', '、', 'nana', '。'], english: 'Five, six, seven.' },
  { id: 's-count-4567', tokens: ['yon', '、', 'go', '、', 'roku', '、', 'nana', '。'], english: 'Four, five, six, seven.' },
  { id: 's-count-8910', tokens: ['hachi', '、', 'kyuu', '、', 'juu', '。'], english: 'Eight, nine, ten.' },
  { id: 's-count-1098', tokens: ['juu', '、', 'kyuu', '、', 'hachi', '。'], english: 'Ten, nine, eight.' },
  { id: 's-nanmeisama', tokens: ['nanmeisama', 'desu', 'ka', '？'], english: 'How many people?' },
  { id: 's-hitori-desu', tokens: ['hitori', 'desu', '。'], english: 'Just one.' },
  { id: 's-futari-desu', tokens: ['futari', 'desu', '。'], english: 'Two of us.' },
  { id: 's-watashitachi-sannin', tokens: ['watashitachi', 'wa', 'sannin', 'desu', '。'], english: 'There are three of us.' },
  { id: 's-oikutsu', tokens: ['oikutsu', 'desu', 'ka', '？'], english: 'How old are you?' },
  { id: 's-watashi-19', tokens: ['watashi', 'wa', 'juu', 'kyuu', 'sai', 'desu', '。'], english: 'I’m nineteen.' },
  { id: 's-kare-17', tokens: ['kare', 'wa', 'juu', 'nana', 'sai', 'desu', '。'], english: 'He’s seventeen.' },
  { id: 's-hyakusai', tokens: ['hyaku', 'sai', 'desu', '！'], english: 'I’m a hundred!' },

  // Unit 4
  { id: 's-gohan-tabemasu', tokens: ['gohan', 'o', 'tabemasu', '。'], english: 'I eat rice.' },
  { id: 's-mizu-nomimasu', tokens: ['mizu', 'o', 'nomimasu', '。'], english: 'I drink water.' },
  { id: 's-ocha-nomimasu-ka', tokens: ['ocha', 'o', 'nomimasu', 'ka', '？'], english: 'Do you drink green tea?' },
  { id: 's-iie-mizu', tokens: ['iie', '、', 'mizu', 'o', 'nomimasu', '。'], english: 'No, I drink water.' },
  { id: 's-gochuumon', tokens: ['gochuumon', 'wa', '？'], english: 'What would you like?', note: 'Literally “your order?”.' },
  { id: 's-koohii-kudasai', tokens: ['koohii', 'o', 'kudasai', '。'], english: 'A coffee, please.' },
  { id: 's-koohii-hitotsu', tokens: ['koohii', 'o', 'hitotsu', 'kudasai', '。'], english: 'One coffee, please.' },
  { id: 's-ocha-futatsu', tokens: ['ocha', 'o', 'futatsu', 'kudasai', '。'], english: 'Two green teas, please.' },
  { id: 's-raamen-tabemasu', tokens: ['raamen', 'o', 'tabemasu', '。'], english: 'I’m having ramen.' },
  { id: 's-pan-tabemasu-ka', tokens: ['pan', 'o', 'tabemasu', 'ka', '？'], english: 'Do you eat bread?' },
  { id: 's-onigiri-hitotsu', tokens: ['onigiri', 'o', 'hitotsu', 'kudasai', '。'], english: 'One rice ball, please.' },
  { id: 's-onigiri-futatsu', tokens: ['onigiri', 'o', 'futatsu', 'kudasai', '。'], english: 'Two rice balls, please.' },
  { id: 's-keeki-hitotsu', tokens: ['keeki', 'o', 'hitotsu', 'kudasai', '。'], english: 'One cake, please.' },
  { id: 's-koohii-suki', tokens: ['koohii', 'ga', 'suki', 'desu', '。'], english: 'I like coffee.' },
  { id: 's-raamen-suki-ka', tokens: ['raamen', 'ga', 'suki', 'desu', 'ka', '？'], english: 'Do you like ramen?' },
  { id: 's-oishii', tokens: ['oishii', 'desu', '！'], english: 'It’s delicious!' },
  { id: 's-totemo-oishii', tokens: ['totemo', 'oishii', 'desu', '！'], english: 'It’s really delicious!' },
  { id: 's-kore-ikura', tokens: ['kore', 'wa', 'ikura', 'desu', 'ka', '？'], english: 'How much is this?' },
  { id: 's-hyaku-en', tokens: ['hyaku', 'en', 'desu', '。'], english: 'It’s a hundred yen.' },
  { id: 's-nihyaku-en', tokens: ['ni', 'hyaku', 'en', 'desu', '。'], english: 'It’s two hundred yen.' },
  { id: 's-sen-en', tokens: ['sen', 'en', 'desu', '。'], english: 'It’s a thousand yen.' },
  { id: 's-kore-mittsu', tokens: ['kore', 'o', 'mittsu', 'kudasai', '。'], english: 'Three of these, please.' },
];
