/** Pictures for words (emoji until they have drawings), and the Cantonese drawings they borrow meanwhile */
export const PICTURES: Record<string, string> = {
  konnichiwa: '🤝',
  ohayou: '🌅',
  sayounara: '👋',
  arigatou: '🎁',
  sumimasen: '🛎️',
  douitashimashite: '😊',
  hai: '✅',
  iie: '❌',
  onegaishimasu: '👍',
  kekkou: '🙅',
  gomennasai: '🙇',
  daijoubu: '👌',
  kinishinaide: '😌',
};

/** Japanese word id → the Cantonese word whose drawing it uses */
export const WORD_ART: Record<string, string> = {
  konnichiwa: 'neihou',
  ohayou: 'zousan',
  sayounara: 'baaibaai',
  arigatou: 'doze',
  sumimasen: 'mgoi',
  douitashimashite: 'msaihaakhei',
  iie: 'mhai',
  onegaishimasu: 'hou',
  kekkou: 'mhou',
  gomennasai: 'deoimzyu',
  daijoubu: 'moumantai',
  kinishinaide: 'mousi',
};
