import { Word } from './types';

/**
 * Word bank. DRAFT: every entry needs checking by a native speaker.
 * Flip `checked: true` once Tiffany has confirmed the characters,
 * Jyutping, meaning and note.
 */
export const WORDS: Word[] = [
  // ── Unit 1 · Greetings ───────────────────────────────────────────
  { id: 'neihou', hanzi: '你好', jyutping: 'nei5 hou2', english: 'hello' },
  {
    id: 'zousan',
    hanzi: '早晨',
    jyutping: 'zou2 san4',
    english: 'good morning',
    note: 'Used until roughly late morning. Very common in Hong Kong.',
  },
  { id: 'baaibaai', hanzi: '拜拜', jyutping: 'baai1 baai3', english: 'bye' },

  {
    id: 'doze',
    hanzi: '多謝',
    jyutping: 'do1 ze6',
    english: 'thank you (for a gift)',
    note: 'Use 多謝 when someone gives you something or compliments you.',
  },
  {
    id: 'mgoi',
    hanzi: '唔該',
    jyutping: 'm4 goi1',
    english: 'thank you (for a service)',
    note: 'Use 唔該 when someone does something for you, like a waiter bringing food. Also means "excuse me".',
  },
  {
    id: 'msaihaakhei',
    hanzi: '唔使客氣',
    jyutping: 'm4 sai2 haak3 hei3',
    english: "you're welcome",
    note: 'Literally "no need to be polite".',
  },

  { id: 'hai', hanzi: '係', jyutping: 'hai6', english: 'yes / to be' },
  { id: 'mhai', hanzi: '唔係', jyutping: 'm4 hai6', english: 'no / is not' },
  { id: 'hou', hanzi: '好', jyutping: 'hou2', english: 'good / OK' },
  {
    id: 'mhou',
    hanzi: '唔好',
    jyutping: 'm4 hou2',
    english: "not good / don't",
    note: '唔 (m4) makes things negative. You will see it a lot!',
  },

  { id: 'deoimzyu', hanzi: '對唔住', jyutping: 'deoi3 m4 zyu6', english: 'sorry' },
  { id: 'moumantai', hanzi: '冇問題', jyutping: 'mou5 man6 tai4', english: 'no problem' },
  {
    id: 'mousi',
    hanzi: '冇事',
    jyutping: 'mou5 si6',
    english: "it's nothing / I'm OK",
  },

  // ── Unit 2 · Me and you ──────────────────────────────────────────
  { id: 'ngo', hanzi: '我', jyutping: 'ngo5', english: 'I / me' },
  { id: 'nei', hanzi: '你', jyutping: 'nei5', english: 'you' },
  {
    id: 'keoi',
    hanzi: '佢',
    jyutping: 'keoi5',
    english: 'he / she',
    note: 'Cantonese uses the same word for he, she and it.',
  },
  { id: 'dou', hanzi: '都', jyutping: 'dou1', english: 'also / too' },

  { id: 'giu', hanzi: '叫', jyutping: 'giu3', english: 'to be called' },
  { id: 'me', hanzi: '咩', jyutping: 'me1', english: 'what' },
  { id: 'meng', hanzi: '名', jyutping: 'meng2', english: 'name' },
  {
    id: 'aa',
    hanzi: '呀',
    jyutping: 'aa3',
    english: '(friendly ending)',
    note: 'A sentence-ending particle that makes questions sound softer and friendlier.',
  },

  {
    id: 'aaming',
    hanzi: '阿明',
    jyutping: 'aa3 ming4',
    english: 'Ah Ming (a name)',
    note: 'Adding 阿 (aa3) before a name is a friendly, casual way to address someone.',
  },

  { id: 'ngodei', hanzi: '我哋', jyutping: 'ngo5 dei6', english: 'we / us' },
  { id: 'neidei', hanzi: '你哋', jyutping: 'nei5 dei6', english: 'you (plural)' },
  {
    id: 'keoidei',
    hanzi: '佢哋',
    jyutping: 'keoi5 dei6',
    english: 'they / them',
    note: 'Add 哋 (dei6) to make I, you and he/she plural.',
  },

  // ── Unit 3 · Numbers ────────────────────────────────────────────
  { id: 'jat', hanzi: '一', jyutping: 'jat1', english: 'one' },
  { id: 'ji', hanzi: '二', jyutping: 'ji6', english: 'two', note: 'Use 二 when counting. For “two of something”, Cantonese uses 兩 (loeng5), which you’ll meet soon.' },
  { id: 'saam', hanzi: '三', jyutping: 'saam1', english: 'three' },
  { id: 'sei', hanzi: '四', jyutping: 'sei3', english: 'four', note: 'Careful: 四 (sei3, four) sounds a bit like 死 (sei2, die), so 4 is an unlucky number in Hong Kong.' },
  { id: 'ng', hanzi: '五', jyutping: 'ng5', english: 'five', note: '五 is just a hummed “ng” sound, with no vowel.' },
  { id: 'luk', hanzi: '六', jyutping: 'luk6', english: 'six' },
  { id: 'cat', hanzi: '七', jyutping: 'cat1', english: 'seven' },
  { id: 'baat', hanzi: '八', jyutping: 'baat3', english: 'eight', note: '八 sounds like 發 (faat3, to prosper), so 8 is a lucky number.' },
  { id: 'gau', hanzi: '九', jyutping: 'gau2', english: 'nine' },
  { id: 'sap', hanzi: '十', jyutping: 'sap6', english: 'ten', note: 'Bigger numbers are built from these: 十一 is 11, 二十 is 20, 二十三 is 23.' },
  { id: 'loeng', hanzi: '兩', jyutping: 'loeng5', english: 'two (of something)', note: 'Use 兩, not 二, before a measure word: 兩個人 (two people).' },
  { id: 'go', hanzi: '個', jyutping: 'go3', english: '(measure word, general)', note: 'Cantonese puts a measure word between a number and a noun: 三個人 (three people).' },
  { id: 'jan', hanzi: '人', jyutping: 'jan4', english: 'person / people' },
  { id: 'geido', hanzi: '幾多', jyutping: 'gei2 do1', english: 'how many / how much' },
  { id: 'ling', hanzi: '零', jyutping: 'ling4', english: 'zero' },
  { id: 'baak', hanzi: '百', jyutping: 'baak3', english: 'hundred', note: '一百 is 100, 兩百 is 200.' },
  { id: 'seoi', hanzi: '歲', jyutping: 'seoi3', english: 'years old' },

  // ── Unit 4 · Food and drink ─────────────────────────────────────
  { id: 'sik', hanzi: '食', jyutping: 'sik6', english: 'eat' },
  { id: 'jam', hanzi: '飲', jyutping: 'jam2', english: 'drink' },
  { id: 'caa', hanzi: '茶', jyutping: 'caa4', english: 'tea' },
  { id: 'seoi2', hanzi: '水', jyutping: 'seoi2', english: 'water' },
  { id: 'faan', hanzi: '飯', jyutping: 'faan6', english: 'rice / a meal', note: '食飯 (literally “eat rice”) just means to have a meal.' },
  { id: 'naaicaa', hanzi: '奶茶', jyutping: 'naai5 caa4', english: 'milk tea', note: 'Hong Kong milk tea is strong black tea with evaporated milk.' },
  { id: 'gaafe', hanzi: '咖啡', jyutping: 'gaa3 fe1', english: 'coffee' },
  { id: 'bui', hanzi: '杯', jyutping: 'bui1', english: 'cup / glass (measure word)', note: 'Use 杯 to count drinks: 一杯奶茶 (a cup of milk tea).' },
  { id: 'jiu', hanzi: '要', jyutping: 'jiu3', english: 'want / would like', note: '我要… (I’d like…) is the simplest way to order.' },
  { id: 'min', hanzi: '麵', jyutping: 'min6', english: 'noodles' },
  { id: 'baau', hanzi: '包', jyutping: 'baau1', english: 'bun / bread' },
  { id: 'daantaat', hanzi: '蛋撻', jyutping: 'daan6 taat1', english: 'egg tart' },
  { id: 'bolobaau', hanzi: '菠蘿包', jyutping: 'bo1 lo4 baau1', english: 'pineapple bun', note: 'There’s no pineapple inside! The crunchy sugar top just looks like one.' },
  { id: 'zungji', hanzi: '中意', jyutping: 'zung1 ji3', english: 'like' },
  { id: 'housik', hanzi: '好食', jyutping: 'hou2 sik6', english: 'tasty (food)', note: 'Literally “good to eat”. For drinks, say 好飲 (hou2 jam2).' },
  { id: 'm', hanzi: '唔', jyutping: 'm4', english: 'not', note: 'Put 唔 before a word to make it negative: 唔中意 (don’t like). You’ve already seen it in 唔係 and 唔好.' },
  { id: 'haidou', hanzi: '喺度', jyutping: 'hai2 dou6', english: 'here (as in “eat here”)' },
  { id: 'lozau', hanzi: '攞走', jyutping: 'lo2 zau2', english: 'take away' },
  { id: 'ding', hanzi: '定', jyutping: 'ding6', english: 'or (in questions)', note: 'Use 定 to ask “this or that?”: 奶茶定咖啡？ (Milk tea or coffee?)' },
  { id: 'maaidaan', hanzi: '埋單', jyutping: 'maai4 daan1', english: 'the bill, please', note: 'Say 唔該，埋單！ to ask for the bill. 唔該 also means “excuse me” when you want someone’s attention.' },

  // ── Unit 5 · Family and home ────────────────────────────────────
  { id: 'maamaa', hanzi: '媽媽', jyutping: 'maa4 maa1', english: 'mum' },
  { id: 'baabaa', hanzi: '爸爸', jyutping: 'baa4 baa1', english: 'dad' },
  { id: 'gaajan', hanzi: '家人', jyutping: 'gaa1 jan4', english: 'family (members)' },
  { id: 'gogo', hanzi: '哥哥', jyutping: 'go4 go1', english: 'older brother', note: 'Cantonese has separate words for older and younger brothers and sisters.' },
  { id: 'zeze', hanzi: '姐姐', jyutping: 'ze4 ze1', english: 'older sister' },
  { id: 'daidai', hanzi: '弟弟', jyutping: 'dai4 dai2', english: 'younger brother', note: 'Said dai4 dai2 in everyday speech.' },
  { id: 'muimui', hanzi: '妹妹', jyutping: 'mui4 mui2', english: 'younger sister', note: 'Said mui4 mui2 in everyday speech.' },
  { id: 'jau', hanzi: '有', jyutping: 'jau5', english: 'have / there is' },
  { id: 'mou', hanzi: '冇', jyutping: 'mou5', english: 'don’t have / there isn’t', note: '冇 is the opposite of 有. You’ve seen it in 冇問題 (no problem) and 冇事.' },
  { id: 'zai', hanzi: '仔', jyutping: 'zai2', english: 'son' },
  { id: 'neoi', hanzi: '女', jyutping: 'neoi2', english: 'daughter', note: 'As “daughter” it’s said neoi2. 一個女 means a daughter.' },
  { id: 'ukkei', hanzi: '屋企', jyutping: 'uk1 kei2', english: 'home' },
  { id: 'hai2', hanzi: '喺', jyutping: 'hai2', english: 'at / in (a place)', note: 'Don’t mix it up with 係 (hai6, to be). Same sound, different tone.' },
  { id: 'faan1', hanzi: '返', jyutping: 'faan1', english: 'go back / return', note: '返屋企 means to go home.' },

  // ── Unit 6 · Asking questions ───────────────────────────────────
  { id: 'bingo', hanzi: '邊個', jyutping: 'bin1 go3', english: 'who' },
  { id: 'meje', hanzi: '咩嘢', jyutping: 'me1 je5', english: 'what (thing)', note: '咩嘢 and 咩 both mean “what”. 咩嘢 is a little fuller, often used on its own: 咩嘢呀？ (What?)' },
  { id: 'nigo', hanzi: '呢個', jyutping: 'ni1 go3', english: 'this (one)' },
  { id: 'gogoThat', hanzi: '嗰個', jyutping: 'go2 go3', english: 'that (one)' },
  { id: 'bindou', hanzi: '邊度', jyutping: 'bin1 dou6', english: 'where' },
  { id: 'nidou', hanzi: '呢度', jyutping: 'ni1 dou6', english: 'here' },
  { id: 'godou', hanzi: '嗰度', jyutping: 'go2 dou6', english: 'there' },
  { id: 'saisaugaan', hanzi: '洗手間', jyutping: 'sai2 sau2 gaan1', english: 'toilet / restroom', note: 'Literally “wash-hands room”.' },
  { id: 'geisi', hanzi: '幾時', jyutping: 'gei2 si4', english: 'when' },
  { id: 'jigaa', hanzi: '而家', jyutping: 'ji4 gaa1', english: 'now' },
  { id: 'heoi', hanzi: '去', jyutping: 'heoi3', english: 'go' },
  { id: 'lai', hanzi: '嚟', jyutping: 'lai4', english: 'come' },
  { id: 'dimgaai', hanzi: '點解', jyutping: 'dim2 gaai2', english: 'why' },
  { id: 'sik1', hanzi: '識', jyutping: 'sik1', english: 'know how to / can', note: 'For skills: 識講 (can speak), 識游水 (can swim). Different tone from 食 (sik6, eat).' },
  { id: 'gong', hanzi: '講', jyutping: 'gong2', english: 'speak / say' },
  { id: 'gwongdungwaa', hanzi: '廣東話', jyutping: 'gwong2 dung1 waa2', english: 'Cantonese (the language)' },
  { id: 'siusiu', hanzi: '少少', jyutping: 'siu2 siu2', english: 'a little' },
];
