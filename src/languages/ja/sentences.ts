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
];
