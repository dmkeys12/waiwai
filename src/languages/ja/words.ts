import { Word } from '@/content/types';

/**
 * Japanese word bank. DRAFT: every entry needs checking (Tiffany, then a native speaker).
 * `reading` is the kana for anything written with kanji: it's shown above it as furigana.
 * Romaji is Hepburn, with long vowels marked (ō, ū).
 */
export const WORDS: Word[] = [
  // ── Unit 1 · Greetings ───────────────────────────────────────────
  { id: 'konnichiwa', target: 'こんにちは', roman: 'konnichiwa', english: 'hello', note: 'The last は is said “wa” here, not “ha”.' },
  { id: 'ohayou', target: 'おはようございます', roman: 'ohayō gozaimasu', english: 'good morning', note: 'Polite. With friends, just おはよう.' },
  { id: 'sayounara', target: 'さようなら', roman: 'sayōnara', english: 'goodbye', note: 'For a long goodbye, like a neighbour moving away. Day to day it can sound a bit final: friends say じゃあね or またね, and leaving a shop or office people say 失礼します.' },

  { id: 'arigatou', target: 'ありがとうございます', roman: 'arigatō gozaimasu', english: 'thank you', note: 'Polite. With friends, just ありがとう.' },
  {
    id: 'sumimasen',
    target: 'すみません',
    roman: 'sumimasen',
    english: 'excuse me',
    gloss: 'excuse me / sorry',
    note: 'Calls a waiter, says sorry for a small thing, and thanks someone for their trouble.',
  },
  {
    id: 'ieie',
    target: 'いえいえ',
    roman: 'ie ie',
    english: 'you’re welcome / not at all',
    gloss: 'not at all',
    note: 'The everyday reply to “thank you”: literally “no, no”. どういたしまして is the textbook “you’re welcome”, but it sounds stiff in normal conversation.',
  },
  {
    id: 'kochirakoso',
    target: 'こちらこそ',
    roman: 'kochira koso',
    english: 'thank you too / likewise',
    gloss: 'likewise',
    note: 'When someone thanks you and you’re grateful too: こちらこそ、ありがとうございます “No, thank you!”.',
  },

  { id: 'hai', target: 'はい', roman: 'hai', english: 'yes' },
  { id: 'iie', target: 'いいえ', roman: 'iie', english: 'no', note: 'Quite direct: people often soften a “no” instead, e.g. with 結構です.' },
  { id: 'onegaishimasu', target: 'お願いします', reading: 'おねがいします', roman: 'onegai shimasu', english: 'please', note: 'For asking for something: “Yes, please.”' },
  { id: 'kekkou', target: '結構です', reading: 'けっこうです', roman: 'kekkō desu', english: 'no, thank you', gloss: 'no thanks', note: 'A polite way to turn down an offer.' },

  { id: 'gomennasai', target: 'ごめんなさい', roman: 'gomen nasai', english: 'sorry', note: 'For saying sorry to someone you know. To a stranger, すみません is common.' },
  { id: 'daijoubu', target: '大丈夫です', reading: 'だいじょうぶです', roman: 'daijōbu desu', english: 'it’s OK', gloss: 'it’s OK / I’m fine' },
  { id: 'kinishinaide', target: '気にしないでください', reading: 'きにしないでください', roman: 'ki ni shinaide kudasai', english: 'don’t worry about it' },

  // ── Unit 2 · Me and you ──────────────────────────────────────────
  { id: 'hajimemashite', target: 'はじめまして', roman: 'hajimemashite', english: 'nice to meet you', note: 'Said only the first time you meet someone, before your name.' },
  { id: 'desu', target: 'です', roman: 'desu', english: 'am / is / are', gloss: 'is', note: 'The polite “is”. The u is almost silent: “dess”.' },
  { id: 'ken', target: 'ケン', roman: 'ken', english: 'Ken (a name)', gloss: 'Ken', note: 'Names from other languages are written in katakana.' },
  {
    id: 'yoroshiku',
    target: 'よろしくお願いします',
    reading: 'よろしくおねがいします',
    roman: 'yoroshiku onegai shimasu',
    english: 'nice to meet you / I look forward to working with you',
    gloss: 'nice to meet you',
    note: 'There’s no English for it: roughly “please be kind to me”. Every introduction ends with it.',
  },

  { id: 'watashi', target: '私', reading: 'わたし', roman: 'watashi', english: 'I / me', gloss: 'I' },
  {
    id: 'wa',
    target: 'は',
    roman: 'wa',
    english: '(topic marker)',
    gloss: 'as for',
    note: 'Marks what you’re talking about: 私は… “as for me…”. Written は but said “wa”.',
  },
  { id: 'onamae', target: 'お名前', reading: 'おなまえ', roman: 'onamae', english: 'your name', gloss: 'name', note: 'The お makes it polite: used for other people’s names, never your own.' },
  { id: 'nan', target: '何', reading: 'なん', roman: 'nan', english: 'what' },
  { id: 'ka', target: 'か', roman: 'ka', english: '(question marker)', gloss: '?', note: 'At the end of a sentence it turns it into a question, like a spoken question mark.' },

  {
    id: 'kochira',
    target: 'こちら',
    roman: 'kochira',
    english: 'this (person), politely',
    gloss: 'this',
    note: 'For introducing someone: こちらはたくみさんです “This is Takumi.” Japanese rarely uses “he” or “she”: people use the name instead.',
  },
  { id: 'takumi', target: 'たくみ', roman: 'takumi', english: 'Takumi (a name)', gloss: 'Takumi' },
  { id: 'sanHonorific', target: 'さん', roman: 'san', english: 'Mr / Ms (after a name)', gloss: 'Mr/Ms', note: 'Goes after other people’s names, never your own.' },
  { id: 'mo', target: 'も', roman: 'mo', english: 'too / also', gloss: 'too', note: 'Takes the place of は: 私もです “me too”.' },

  // ── Unit 3 · Numbers ─────────────────────────────────────────────
  { id: 'ichi', target: '一', reading: 'いち', roman: 'ichi', english: 'one' },
  { id: 'ni', target: '二', reading: 'に', roman: 'ni', english: 'two' },
  { id: 'san', target: '三', reading: 'さん', roman: 'san', english: 'three' },
  { id: 'yon', target: '四', reading: 'よん', roman: 'yon', english: 'four', note: 'Also read し, but よん is safer: し sounds like “death”.' },
  { id: 'go', target: '五', reading: 'ご', roman: 'go', english: 'five' },
  { id: 'roku', target: '六', reading: 'ろく', roman: 'roku', english: 'six' },
  { id: 'nana', target: '七', reading: 'なな', roman: 'nana', english: 'seven', note: 'Also read しち.' },
  { id: 'hachi', target: '八', reading: 'はち', roman: 'hachi', english: 'eight' },
  { id: 'kyuu', target: '九', reading: 'きゅう', roman: 'kyū', english: 'nine', note: 'Also read く.' },
  { id: 'juu', target: '十', reading: 'じゅう', roman: 'jū', english: 'ten', note: 'Bigger numbers are built from it: 十九 is “ten nine”, nineteen.' },

  { id: 'hitori', target: '一人', reading: 'ひとり', roman: 'hitori', english: 'one person', note: 'People are counted with 人, but one and two are special: ひとり, ふたり.' },
  { id: 'futari', target: '二人', reading: 'ふたり', roman: 'futari', english: 'two people' },
  { id: 'sannin', target: '三人', reading: 'さんにん', roman: 'sannin', english: 'three people', note: 'From three on it’s regular: さんにん, よにん, ごにん…' },
  {
    id: 'nanmeisama',
    target: '何名様',
    reading: 'なんめいさま',
    roman: 'nanmei sama',
    english: 'how many people? (polite)',
    gloss: 'how many?',
    note: 'What restaurant staff ask at the door. You answer with ひとり, ふたり, さんにん…',
  },

  { id: 'oikutsu', target: 'おいくつ', roman: 'oikutsu', english: 'how old? (polite)', gloss: 'how old?' },
  { id: 'sai', target: '歳', reading: 'さい', roman: 'sai', english: 'years old', note: 'After a number: 十九歳 “nineteen years old”. Some numbers change sound before it, e.g. 八歳 はっさい.' },
  { id: 'hyaku', target: '百', reading: 'ひゃく', roman: 'hyaku', english: 'a hundred' },

  // ── Unit 4 · Food and shopping ───────────────────────────────────
  { id: 'tabemasu', target: '食べます', reading: 'たべます', roman: 'tabemasu', english: 'eat', note: 'The polite form. Japanese puts the verb last: ご飯を食べます “rice (を) eat”.' },
  { id: 'nomimasu', target: '飲みます', reading: 'のみます', roman: 'nomimasu', english: 'drink' },
  { id: 'o', target: 'を', roman: 'o', english: '(marks what you eat, drink, buy…)', gloss: '(object)', note: 'Written を but said “o”. It comes after the thing: 水を飲みます “water (を) drink”.' },
  { id: 'ocha', target: 'お茶', reading: 'おちゃ', roman: 'ocha', english: 'green tea', gloss: 'tea', note: 'In Japan, お茶 usually means green tea.' },
  { id: 'mizu', target: '水', reading: 'みず', roman: 'mizu', english: 'water' },
  { id: 'gohan', target: 'ご飯', reading: 'ごはん', roman: 'gohan', english: 'rice / a meal', gloss: 'rice', note: 'Cooked rice, and a meal in general: rice is at the heart of one.' },

  { id: 'koohii', target: 'コーヒー', roman: 'kōhī', english: 'coffee', note: 'Words from other languages are written in katakana. ー makes the sound before it long.' },
  { id: 'kudasai', target: 'ください', roman: 'kudasai', english: 'please (give me)', gloss: 'please', note: 'After the thing you want: コーヒーをください “a coffee, please”.' },
  { id: 'hitotsu', target: '一つ', reading: 'ひとつ', roman: 'hitotsu', english: 'one (thing)', gloss: 'one', note: 'Things are counted with つ: ひとつ, ふたつ, みっつ. It goes just before ください.' },
  { id: 'futatsu', target: '二つ', reading: 'ふたつ', roman: 'futatsu', english: 'two (things)', gloss: 'two' },
  { id: 'gochuumon', target: 'ご注文', reading: 'ごちゅうもん', roman: 'gochūmon', english: 'your order', gloss: 'order', note: 'Staff ask ご注文は？ “your order?”: what would you like?' },

  { id: 'pan', target: 'パン', roman: 'pan', english: 'bread' },
  { id: 'raamen', target: 'ラーメン', roman: 'rāmen', english: 'ramen (noodle soup)', gloss: 'ramen' },
  { id: 'onigiri', target: 'おにぎり', roman: 'onigiri', english: 'rice ball', note: 'A triangle of rice, often wrapped in seaweed: a favourite snack.' },
  { id: 'keeki', target: 'ケーキ', roman: 'kēki', english: 'cake' },

  { id: 'suki', target: '好き', reading: 'すき', roman: 'suki', english: 'like', note: 'What you like takes が: コーヒーが好きです “I like coffee”.' },
  { id: 'ga', target: 'が', roman: 'ga', english: '(marks what you like, have…)', gloss: '(subject)' },
  { id: 'oishii', target: 'おいしい', roman: 'oishii', english: 'delicious', gloss: 'tasty', note: 'Say it while you eat: it’s the nicest thing you can tell a cook.' },
  { id: 'totemo', target: 'とても', roman: 'totemo', english: 'very' },

  { id: 'kore', target: 'これ', roman: 'kore', english: 'this (one)', gloss: 'this' },
  { id: 'ikura', target: 'いくら', roman: 'ikura', english: 'how much?' },
  { id: 'en', target: '円', reading: 'えん', roman: 'en', english: 'yen', note: 'After the number: 百円 “a hundred yen”.' },
  { id: 'sen', target: '千', reading: 'せん', roman: 'sen', english: 'a thousand' },
  { id: 'mittsu', target: '三つ', reading: 'みっつ', roman: 'mittsu', english: 'three (things)', gloss: 'three' },

  // ── Unit 5 · Family and home ─────────────────────────────────────
  { id: 'haha', target: '母', reading: 'はは', roman: 'haha', english: 'my mum', gloss: 'mum', note: 'Your own mum, when you talk about her to other people. Someone else’s is お母さん.' },
  { id: 'chichi', target: '父', reading: 'ちち', roman: 'chichi', english: 'my dad', gloss: 'dad', note: 'Your own dad, talking to other people. Someone else’s is お父さん.' },
  { id: 'kazoku', target: '家族', reading: 'かぞく', roman: 'kazoku', english: 'family' },
  { id: 'no', target: 'の', roman: 'no', english: '’s (belonging to)', gloss: '’s', note: '私の家族: “my family”.' },
  { id: 'okaasan', target: 'お母さん', reading: 'おかあさん', roman: 'okāsan', english: 'mum (someone else’s)', gloss: 'mum', note: 'The polite word for someone else’s mum. You also call your own mum お母さん to her face.' },

  { id: 'ani', target: '兄', reading: 'あに', roman: 'ani', english: 'my older brother', gloss: 'big brother', note: 'Japanese has a word for each: older or younger, brother or sister.' },
  { id: 'ane', target: '姉', reading: 'あね', roman: 'ane', english: 'my older sister', gloss: 'big sister' },
  { id: 'otouto', target: '弟', reading: 'おとうと', roman: 'otōto', english: 'my younger brother', gloss: 'little brother' },
  { id: 'imouto', target: '妹', reading: 'いもうと', roman: 'imōto', english: 'my younger sister', gloss: 'little sister' },

  { id: 'imasu', target: 'います', roman: 'imasu', english: 'have (people) / be (somewhere)', gloss: 'have / be', note: 'For people and animals: 姉が二人います “I have two older sisters”, 家にいます “I’m at home”.' },
  { id: 'imasen', target: 'いません', roman: 'imasen', english: 'don’t have / isn’t there', gloss: 'don’t have', note: 'The “not” form of います.' },
  { id: 'kodomo', target: '子ども', reading: 'こども', roman: 'kodomo', english: 'child / children', gloss: 'child' },
  { id: 'kyoudai', target: '兄弟', reading: 'きょうだい', roman: 'kyōdai', english: 'brothers and sisters', gloss: 'siblings' },

  { id: 'ie', target: '家', reading: 'いえ', roman: 'ie', english: 'home / house', gloss: 'home', note: 'For your own home, people often read it うち: 家に帰ります.' },
  { id: 'niAt', target: 'に', roman: 'ni', english: 'at / in / to (a place)', gloss: 'at', note: 'After a place: 家にいます “at home”, 家に帰ります “(go) to home”.' },
  { id: 'kaerimasu', target: '帰ります', reading: 'かえります', roman: 'kaerimasu', english: 'go home', note: 'Going back to where you belong: home, or your own country.' },

  // ── Unit 6 · Asking questions ────────────────────────────────────
  { id: 'dare', target: '誰', reading: 'だれ', roman: 'dare', english: 'who' },
  { id: 'anohito', target: 'あの人', reading: 'あのひと', roman: 'ano hito', english: 'that person (over there)', gloss: 'that person', note: 'Japanese uses this, or a name, where English says “he” or “she”.' },
  { id: 'sore', target: 'それ', roman: 'sore', english: 'that (one, near you)', gloss: 'that', note: 'これ is near me, それ is near you, あれ is over there, away from us both.' },
  { id: 'are', target: 'あれ', roman: 'are', english: 'that (one, over there)', gloss: 'that (over there)' },
  { id: 'ringo', target: 'りんご', roman: 'ringo', english: 'apple' },

  { id: 'doko', target: 'どこ', roman: 'doko', english: 'where' },
  { id: 'koko', target: 'ここ', roman: 'koko', english: 'here' },
  { id: 'soko', target: 'そこ', roman: 'soko', english: 'there (near you)', gloss: 'there', note: 'Just like これ, それ, あれ: ここ here, そこ there by you, あそこ over there.' },
  { id: 'asoko', target: 'あそこ', roman: 'asoko', english: 'over there' },
  { id: 'toire', target: 'トイレ', roman: 'toire', english: 'toilet', note: 'From the English “toilet”, so it’s written in katakana.' },

  { id: 'itsu', target: 'いつ', roman: 'itsu', english: 'when' },
  { id: 'ima', target: '今', reading: 'いま', roman: 'ima', english: 'now' },
  { id: 'ikimasu', target: '行きます', reading: 'いきます', roman: 'ikimasu', english: 'go' },
  { id: 'kimasu', target: '来ます', reading: 'きます', roman: 'kimasu', english: 'come' },

  { id: 'doushite', target: 'どうして', roman: 'dōshite', english: 'why' },
  { id: 'nihongo', target: '日本語', reading: 'にほんご', roman: 'nihongo', english: 'Japanese (the language)', gloss: 'Japanese', note: '語 means “language”: 日本 Japan + 語.' },
  { id: 'hanashimasu', target: '話します', reading: 'はなします', roman: 'hanashimasu', english: 'speak' },
  { id: 'sukoshi', target: '少し', reading: 'すこし', roman: 'sukoshi', english: 'a little' },

  // ── Unit 7 · Days and time ───────────────────────────────────────
  { id: 'kyou', target: '今日', reading: 'きょう', roman: 'kyō', english: 'today' },
  { id: 'ashita', target: '明日', reading: 'あした', roman: 'ashita', english: 'tomorrow' },
  { id: 'mainichi', target: '毎日', reading: 'まいにち', roman: 'mainichi', english: 'every day' },
  { id: 'mata', target: 'また', roman: 'mata', english: 'again / see you', gloss: 'again', note: 'また明日！ “See you tomorrow!”, literally “again tomorrow”.' },

  { id: 'nanyoubi', target: '何曜日', reading: 'なんようび', roman: 'nanyōbi', english: 'what day (of the week)', gloss: 'what day', note: 'Every day of the week ends in 曜日 (yōbi): 何 “what” + 曜日.' },
  { id: 'getsuyoubi', target: '月曜日', reading: 'げつようび', roman: 'getsuyōbi', english: 'Monday', note: '月 is the moon: Monday is “moon day”, just like in English.' },
  { id: 'kinyoubi', target: '金曜日', reading: 'きんようび', roman: 'kinyōbi', english: 'Friday', note: '金 is gold (or money): “gold day”.' },
  { id: 'doyoubi', target: '土曜日', reading: 'どようび', roman: 'doyōbi', english: 'Saturday', note: '土 is earth: “earth day”. Saturn, again, like in English.' },
  { id: 'nichiyoubi', target: '日曜日', reading: 'にちようび', roman: 'nichiyōbi', english: 'Sunday', note: '日 is the sun: “sun day”.' },

  { id: 'nanji', target: '何時', reading: 'なんじ', roman: 'nanji', english: 'what time', note: '何 “what” + 時 “o’clock”.' },
  { id: 'ji', target: '時', reading: 'じ', roman: 'ji', english: 'o’clock', note: 'After a number: 三時 “three o’clock”. Careful: four o’clock is よじ, seven is しちじ and nine is くじ.' },
  { id: 'han', target: '半', reading: 'はん', roman: 'han', english: 'half (past)', gloss: 'half past', note: '二時半 “half past two”.' },
  { id: 'niTime', target: 'に', roman: 'ni', english: 'at (a time) / on (a day)', gloss: 'at', note: 'The same に as for places: 三時に “at three”, 金曜日に “on Friday”. Not with 今日, 明日 or 毎日.' },

  { id: 'mou', target: 'もう', roman: 'mō', english: 'already / yet', gloss: 'already', note: 'In a question, もう〜ましたか？ is “have you … yet?”.' },
  { id: 'mada', target: 'まだ', roman: 'mada', english: 'not yet / still', gloss: 'not yet', note: 'いいえ、まだです “No, not yet.”' },
  { id: 'tabemashita', target: '食べました', reading: 'たべました', roman: 'tabemashita', english: 'ate', note: 'The past of 食べます: 〜ます becomes 〜ました.' },
  { id: 'asagohan', target: '朝ご飯', reading: 'あさごはん', roman: 'asagohan', english: 'breakfast', note: '朝 morning + ご飯 meal.' },
  { id: 'hirugohan', target: '昼ご飯', reading: 'ひるごはん', roman: 'hirugohan', english: 'lunch', note: '昼 midday + ご飯 meal.' },

  // ── Unit 8 · Shopping ────────────────────────────────────────────
  { id: 'fuku', target: '服', reading: 'ふく', roman: 'fuku', english: 'clothes' },
  { id: 'shatsu', target: 'シャツ', roman: 'shatsu', english: 'shirt', note: 'From the English “shirt”, so it’s in katakana. A T-shirt is Tシャツ.' },
  { id: 'kutsu', target: '靴', reading: 'くつ', roman: 'kutsu', english: 'shoes' },
  { id: 'kaimasu', target: '買います', reading: 'かいます', roman: 'kaimasu', english: 'buy' },

  { id: 'kono', target: 'この', roman: 'kono', english: 'this (…)', gloss: 'this', note: 'Before a thing: このシャツ “this shirt”. On its own, “this one” is これ.' },
  { id: 'takai', target: '高い', reading: 'たかい', roman: 'takai', english: 'expensive / tall', gloss: 'expensive' },
  { id: 'yasui', target: '安い', reading: 'やすい', roman: 'yasui', english: 'cheap' },
  { id: 'ookii', target: '大きい', reading: 'おおきい', roman: 'ōkii', english: 'big' },
  { id: 'chiisai', target: '小さい', reading: 'ちいさい', roman: 'chiisai', english: 'small' },

  { id: 'akai', target: '赤い', reading: 'あかい', roman: 'akai', english: 'red' },
  { id: 'aoi', target: '青い', reading: 'あおい', roman: 'aoi', english: 'blue' },
  { id: 'shiroi', target: '白い', reading: 'しろい', roman: 'shiroi', english: 'white' },
  { id: 'kuroi', target: '黒い', reading: 'くろい', roman: 'kuroi', english: 'black' },
  { id: 'arimasu', target: 'あります', roman: 'arimasu', english: 'have / there is (things)', gloss: 'have', note: 'For things. For people and animals, it’s います.' },

  { id: 'kaado', target: 'カード', roman: 'kādo', english: 'card' },
  { id: 'genkin', target: '現金', reading: 'げんきん', roman: 'genkin', english: 'cash' },
  { id: 'deWith', target: 'で', roman: 'de', english: 'by / with / at', gloss: 'by', note: 'How you do something: カードで “by card”, 電車で “by train”. Also where something happens: 家で “at home”.' },
  { id: 'haraimasu', target: '払います', reading: 'はらいます', roman: 'haraimasu', english: 'pay' },

  // ── Unit 9 · Getting around ──────────────────────────────────────
  { id: 'densha', target: '電車', reading: 'でんしゃ', roman: 'densha', english: 'train', note: '電 electric + 車 vehicle.' },
  { id: 'chikatetsu', target: '地下鉄', reading: 'ちかてつ', roman: 'chikatetsu', english: 'subway / underground', gloss: 'subway', note: '地下 underground + 鉄 iron.' },
  { id: 'basu', target: 'バス', roman: 'basu', english: 'bus' },
  { id: 'takushii', target: 'タクシー', roman: 'takushī', english: 'taxi' },

  { id: 'eki', target: '駅', reading: 'えき', roman: 'eki', english: 'station' },
  { id: 'kuukou', target: '空港', reading: 'くうこう', roman: 'kūkō', english: 'airport', note: '空 sky + 港 port.' },
  { id: 'kara', target: 'から', roman: 'kara', english: 'from' },
  { id: 'made', target: 'まで', roman: 'made', english: 'to / as far as', gloss: 'to', note: 'Where you’re going to: 空港までお願いします “To the airport, please” (in a taxi).' },

  { id: 'migi', target: '右', reading: 'みぎ', roman: 'migi', english: 'right' },
  { id: 'hidari', target: '左', reading: 'ひだり', roman: 'hidari', english: 'left' },
  { id: 'massugu', target: 'まっすぐ', roman: 'massugu', english: 'straight on', gloss: 'straight' },
  { id: 'magatte', target: '曲がって', reading: 'まがって', roman: 'magatte', english: 'turn (…please)', gloss: 'turn', note: 'With ください: 右に曲がってください “please turn right”.' },

  { id: 'chikai', target: '近い', reading: 'ちかい', roman: 'chikai', english: 'near / close', gloss: 'near' },
  { id: 'tooi', target: '遠い', reading: 'とおい', roman: 'tōi', english: 'far' },
  { id: 'arukimasu', target: '歩きます', reading: 'あるきます', roman: 'arukimasu', english: 'walk' },
  { id: 'sugu', target: 'すぐ', roman: 'sugu', english: 'right away / right (there)', gloss: 'right', note: 'すぐそこです “It’s just there.”' },

  // ── Unit 10 · Feelings ───────────────────────────────────────────
  { id: 'ureshii', target: 'うれしい', roman: 'ureshii', english: 'happy', note: 'Happy about something that happened. Often written in kana.' },
  { id: 'tsukaremashita', target: '疲れました', reading: 'つかれました', roman: 'tsukaremashita', english: '(I’m) tired', gloss: 'tired', note: 'Literally “I got tired”: Japanese says it in the past.' },
  { id: 'onaka', target: 'お腹', reading: 'おなか', roman: 'onaka', english: 'stomach / tummy', gloss: 'tummy' },
  { id: 'sukimashita', target: 'すきました', roman: 'sukimashita', english: 'got empty', gloss: 'empty', note: 'お腹がすきました “I’m hungry”: literally “my tummy has got empty”. Not the same as 好き (like).' },

  { id: 'atsui', target: '暑い', reading: 'あつい', roman: 'atsui', english: 'hot (weather)', gloss: 'hot', note: 'For the weather. A hot drink is 熱い, said the same way.' },
  { id: 'samui', target: '寒い', reading: 'さむい', roman: 'samui', english: 'cold (weather)', gloss: 'cold' },
  { id: 'nodo', target: '喉', reading: 'のど', roman: 'nodo', english: 'throat' },
  { id: 'kawakimashita', target: '渇きました', reading: 'かわきました', roman: 'kawakimashita', english: 'got dry', gloss: 'dry', note: '喉が渇きました “I’m thirsty”: literally “my throat has got dry”.' },

  { id: 'kibun', target: '気分', reading: 'きぶん', roman: 'kibun', english: 'how you feel', gloss: 'feeling' },
  { id: 'warui', target: '悪い', reading: 'わるい', roman: 'warui', english: 'bad' },
  { id: 'atama', target: '頭', reading: 'あたま', roman: 'atama', english: 'head' },
  { id: 'itai', target: '痛い', reading: 'いたい', roman: 'itai', english: 'hurts / painful', gloss: 'hurts', note: '頭が痛いです “My head hurts” (I have a headache).' },

  { id: 'ogenki', target: 'お元気', reading: 'おげんき', roman: 'ogenki', english: 'well (you, polite)', gloss: 'well', note: 'お元気ですか？ “Are you well?”. Only for someone you haven’t seen for a while: it isn’t an everyday “how are you?”. You don’t say お about yourself.' },
  { id: 'genki', target: '元気', reading: 'げんき', roman: 'genki', english: 'well / full of energy', gloss: 'well' },
  { id: 'maamaa', target: 'まあまあ', roman: 'māmā', english: 'so-so' },
  { id: 'okagesamade', target: 'おかげさまで', roman: 'okagesama de', english: 'fine, thanks (for asking)', gloss: 'thanks', note: 'A polite way to say things are going well, thanks to others.' },

  // ── Unit 11 · Weather ────────────────────────────────────────────
  { id: 'tenki', target: '天気', reading: 'てんき', roman: 'tenki', english: 'weather' },
  { id: 'ii', target: 'いい', roman: 'ii', english: 'good / nice', gloss: 'good' },
  { id: 'ame', target: '雨', reading: 'あめ', roman: 'ame', english: 'rain' },
  { id: 'hare', target: '晴れ', reading: 'はれ', roman: 'hare', english: 'sunny / clear skies', gloss: 'sunny' },

  { id: 'kasa', target: '傘', reading: 'かさ', roman: 'kasa', english: 'umbrella' },
  { id: 'furimasu', target: '降ります', reading: 'ふります', roman: 'furimasu', english: 'fall (rain, snow)', gloss: 'fall', note: '雨が降ります “It’s going to rain”, literally “rain falls”.' },
  { id: 'motteikimasu', target: '持って行きます', reading: 'もっていきます', roman: 'motte ikimasu', english: 'take (with you)', gloss: 'take', note: '持って “holding” + 行きます “go”.' },

  { id: 'taifuu', target: '台風', reading: 'たいふう', roman: 'taifū', english: 'typhoon' },
  { id: 'kaze', target: '風', reading: 'かぜ', roman: 'kaze', english: 'wind', note: 'A cold (風邪) is said the same way: かぜ.' },
  { id: 'tsuyoi', target: '強い', reading: 'つよい', roman: 'tsuyoi', english: 'strong' },
  { id: 'yasumi', target: '休み', reading: 'やすみ', roman: 'yasumi', english: 'a day off / closed', gloss: 'day off' },

  { id: 'nihon', target: '日本', reading: 'にほん', roman: 'nihon', english: 'Japan' },
  { id: 'haru', target: '春', reading: 'はる', roman: 'haru', english: 'spring' },
  { id: 'natsu', target: '夏', reading: 'なつ', roman: 'natsu', english: 'summer' },
  { id: 'aki', target: '秋', reading: 'あき', roman: 'aki', english: 'autumn' },
  { id: 'fuyu', target: '冬', reading: 'ふゆ', roman: 'fuyu', english: 'winter' },

  // ── Unit 12 · Health ─────────────────────────────────────────────
  { id: 'me', target: '目', reading: 'め', roman: 'me', english: 'eye' },
  { id: 'mimi', target: '耳', reading: 'みみ', roman: 'mimi', english: 'ear' },
  { id: 'te', target: '手', reading: 'て', roman: 'te', english: 'hand' },
  { id: 'ashi', target: '足', reading: 'あし', roman: 'ashi', english: 'foot / leg', gloss: 'foot' },

  { id: 'kazeCold', target: '風邪', reading: 'かぜ', roman: 'kaze', english: 'a cold', gloss: 'cold', note: 'Said just like 風 (wind).' },
  { id: 'hikimashita', target: 'ひきました', roman: 'hikimashita', english: 'caught (a cold)', gloss: 'caught', note: '風邪をひきました “I’ve caught a cold.”' },
  { id: 'netsu', target: '熱', reading: 'ねつ', roman: 'netsu', english: 'a fever', gloss: 'fever', note: '熱があります “I have a fever.”' },
  { id: 'seki', target: 'せき', roman: 'seki', english: 'a cough', gloss: 'cough' },
  { id: 'demasu', target: '出ます', reading: 'でます', roman: 'demasu', english: 'come out', note: 'せきが出ます “I have a cough”: literally “a cough comes out”.' },

  { id: 'kusuri', target: '薬', reading: 'くすり', roman: 'kusuri', english: 'medicine', note: 'You “drink” medicine in Japanese: 薬を飲みます.' },
  { id: 'yakkyoku', target: '薬局', reading: 'やっきょく', roman: 'yakkyoku', english: 'pharmacy', note: '薬 medicine + 局 office.' },
  { id: 'ichinichi', target: '一日', reading: 'いちにち', roman: 'ichinichi', english: 'a day / per day', gloss: 'a day' },
  { id: 'kai', target: '回', reading: 'かい', roman: 'kai', english: 'times', note: 'After a number: 三回 “three times”. Once is いっかい.' },

  { id: 'yasumimasu', target: '休みます', reading: 'やすみます', roman: 'yasumimasu', english: 'rest / take the day off', gloss: 'rest' },
  { id: 'yukkuri', target: 'ゆっくり', roman: 'yukkuri', english: 'slowly / properly (rest)', gloss: 'properly', note: 'ゆっくり休みます “I’ll get a good rest.”' },
  { id: 'odaijini', target: 'お大事に', reading: 'おだいじに', roman: 'odaiji ni', english: 'take care / get well', gloss: 'get well', note: 'What you say to someone who’s ill.' },
];
