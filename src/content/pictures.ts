/**
 * Pictures for words, keyed by word id. Emoji for now: free, work on every
 * phone, and need no files. Words without a clear picture (like "I" or "also")
 * are simply left out and won't get picture exercises.
 *
 * Later these could become image files (e.g. require('../../assets/words/tea.png'))
 * without changing the lesson code.
 */
export const PICTURES: Record<string, string> = {
  // Unit 1
  neihou: '🤝',
  zousan: '🌅',
  baaibaai: '👋',
  doze: '🎁',
  mgoi: '🛎️',
  msaihaakhei: '😊',
  hai: '✅',
  mhai: '❌',
  hou: '👍',
  mhou: '🙅',
  deoimzyu: '🙇',
  moumantai: '👌',
  mousi: '😌',
  // Unit 2
  dou: '➕',
  giu: '📢',
  me: '❓',
  meng: '📛',
  aaming: '🧒',
  ngodei: '👫',
  keoidei: '👥',
};
