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
  { id: 's-ok-dontworry', tokens: ['daijoubu', '。', 'kinishinaide', '。'], english: 'It’s fine. Don’t worry about it.' },
];
