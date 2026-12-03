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
  // ── Unit 13 · Hobbies ────────────────────────────────────────────
  { id: 'shumi', target: '趣味', reading: 'しゅみ', roman: 'shumi', english: 'hobby / hobbies', gloss: 'hobby', note: '趣味は何ですか？ is the usual way to ask what someone does for fun.' },
  { id: 'eiga', target: '映画', reading: 'えいが', roman: 'eiga', english: 'film / movie', gloss: 'film' },
  { id: 'ongaku', target: '音楽', reading: 'おんがく', roman: 'ongaku', english: 'music' },
  { id: 'mimasu', target: '見ます', reading: 'みます', roman: 'mimasu', english: 'watch / see', gloss: 'watch', note: 'Films and TV take を: 映画を見ます.' },
  { id: 'kikimasu', target: '聞きます', reading: 'ききます', roman: 'kikimasu', english: 'listen (to) / hear', gloss: 'listen', note: 'Also “ask”: 駅員に聞きます “I’ll ask the station staff”.' },

  { id: 'donna', target: 'どんな', roman: 'donna', english: 'what kind of', note: 'Goes before a noun: どんな音楽？ “what kind of music?”.' },
  { id: 'ichiban', target: '一番', reading: 'いちばん', roman: 'ichiban', english: 'most / number one', gloss: 'most', note: '一番好きです “I like it most”: it’s your favourite.' },
  { id: 'supootsu', target: 'スポーツ', roman: 'supōtsu', english: 'sport(s)', gloss: 'sport' },
  { id: 'ryouri', target: '料理', reading: 'りょうり', roman: 'ryōri', english: 'cooking / dish', gloss: 'cooking' },
  { id: 'shimasu', target: 'します', roman: 'shimasu', english: 'do / play (a sport)', gloss: 'do', note: 'The busiest verb in Japanese: 料理をします “cook”, スポーツをします “play sport”.' },

  { id: 'jouzu', target: '上手', reading: 'じょうず', roman: 'jōzu', english: 'good at (something)', gloss: 'good at', note: 'For praising other people. About yourself it sounds like boasting.' },
  { id: 'heta', target: '下手', reading: 'へた', roman: 'heta', english: 'bad at (something)', gloss: 'bad at' },
  { id: 'ne', target: 'ね', roman: 'ne', english: 'isn’t it? / right?', gloss: 'isn’t it', note: 'At the end of a sentence, it invites the other person to agree: いい天気ですね “Lovely weather, isn’t it?”.' },
  { id: 'madamada', target: 'まだまだです', roman: 'mada mada desu', english: 'I’ve still a long way to go', gloss: 'not really', note: 'The modest reply when someone praises you. Saying “yes, I am good” would sound boastful.' },

  { id: 'shuumatsu', target: '週末', reading: 'しゅうまつ', roman: 'shūmatsu', english: 'weekend' },
  { id: 'tomodachi', target: '友だち', reading: 'ともだち', roman: 'tomodachi', english: 'friend' },
  { id: 'to', target: 'と', roman: 'to', english: 'with / and', gloss: 'with', note: '友だちと “with a friend”. Between nouns it means “and”: パンとコーヒー.' },
  { id: 'karaoke', target: 'カラオケ', roman: 'karaoke', english: 'karaoke', note: 'A Japanese word: “empty orchestra”. In Japan you hire a small private room with friends.' },
  { id: 'nani', target: '何', reading: 'なに', roman: 'nani', english: 'what (before を, が)', gloss: 'what', note: 'The same 何 as なん: it’s なに before を and が, and なん before です.' },

  // ── Unit 14 · Making plans ───────────────────────────────────────
  { id: 'hima', target: '暇', reading: 'ひま', roman: 'hima', english: 'free (not busy)', gloss: 'free', note: '土曜日は暇ですか？ “Are you free on Saturday?”.' },
  { id: 'issho', target: '一緒に', reading: 'いっしょに', roman: 'issho ni', english: 'together', gloss: 'together' },
  { id: 'ikimasen', target: '行きません', reading: 'いきません', roman: 'ikimasen', english: 'don’t go / won’t go', gloss: 'not go', note: 'With か it’s a friendly invitation: 行きませんか？ “Won’t you come?”, “Shall we go?”.' },
  { id: 'ikimashou', target: '行きましょう', reading: 'いきましょう', roman: 'ikimashō', english: 'let’s go', note: '〜ましょう is “let’s…”: the answer to 〜ませんか.' },
  { id: 'zehi', target: 'ぜひ', roman: 'zehi', english: 'I’d love to / definitely', gloss: 'I’d love to' },

  { id: 'aimashou', target: '会いましょう', reading: 'あいましょう', roman: 'aimashō', english: 'let’s meet', note: 'With か it asks: 何時に会いましょうか？ “What time shall we meet?”.' },
  { id: 'mae', target: '前', reading: 'まえ', roman: 'mae', english: 'in front of / before', gloss: 'in front', note: '駅の前 “in front of the station”. With times, “before”: 六時五分前 “five to six”.' },
  { id: 'dou', target: 'どう', roman: 'dō', english: 'how / how about', gloss: 'how', note: '〜はどうですか？ “How about…?”, and どうでしたか？ “How was it?”.' },
  { id: 'jaa', target: 'じゃあ', roman: 'jā', english: 'well then / OK then', gloss: 'well then' },

  { id: 'chotto', target: 'ちょっと', roman: 'chotto', english: 'a bit / not really', gloss: 'a bit', note: 'Trailing off with ちょっと… is the polite way to say no. You don’t need to finish the sentence!' },
  { id: 'youji', target: '用事', reading: 'ようじ', roman: 'yōji', english: 'something on / an errand', gloss: 'something on', note: '用事があります “I’ve got something on”: no need to say what.' },
  { id: 'zannen', target: '残念', reading: 'ざんねん', roman: 'zannen', english: 'a shame / a pity', gloss: 'a shame' },
  { id: 'kondo', target: '今度', reading: 'こんど', roman: 'kondo', english: 'next time', note: 'また今度！ “Another time!” keeps the door open after saying no.' },

  { id: 'moshimoshi', target: 'もしもし', roman: 'moshi moshi', english: 'hello (on the phone)', gloss: 'hello?', note: 'Only on the phone. To someone in front of you, it’s こんにちは.' },
  { id: 'okuremasu', target: '遅れます', reading: 'おくれます', roman: 'okuremasu', english: 'be late', note: 'Always say how late: 十分遅れます “I’ll be ten minutes late.”' },
  { id: 'juppun', target: '十分', reading: 'じゅっぷん', roman: 'juppun', english: 'ten minutes', note: '分 “minute” changes its sound after some numbers: 十分 is じゅっぷん.' },
  { id: 'tsukimasu', target: '着きます', reading: 'つきます', roman: 'tsukimasu', english: 'arrive / get there', gloss: 'arrive' },

  // ── Unit 15 · Looking back ───────────────────────────────────────
  { id: 'kinou', target: '昨日', reading: 'きのう', roman: 'kinō', english: 'yesterday' },
  { id: 'yoru', target: '夜', reading: 'よる', roman: 'yoru', english: 'evening / night', gloss: 'night' },
  { id: 'shimashita', target: 'しました', roman: 'shimashita', english: 'did', note: 'The past of します. Every 〜ます verb makes its past with 〜ました.' },
  { id: 'mimashita', target: '見ました', reading: 'みました', roman: 'mimashita', english: 'watched / saw', gloss: 'watched' },
  { id: 'ikimashita', target: '行きました', reading: 'いきました', roman: 'ikimashita', english: 'went' },

  { id: 'kyouto', target: '京都', reading: 'きょうと', roman: 'kyōto', english: 'Kyoto' },
  { id: 'itta', target: '行った', reading: 'いった', roman: 'itta', english: 'went (plain form)', gloss: 'went', note: 'The plain past of 行きます. 行ったことがあります: “I’ve been (there)”.' },
  { id: 'koto', target: 'こと', roman: 'koto', english: 'thing / experience', gloss: 'experience', note: 'After a past verb, ことがあります means “I have (ever) done it”.' },
  { id: 'ichido', target: '一度', reading: 'いちど', roman: 'ichido', english: 'once', note: '一度あります “Once”: I’ve been once.' },
  { id: 'arimasen', target: 'ありません', roman: 'arimasen', english: 'don’t have / there isn’t', gloss: 'not have', note: 'The “not” of あります. いいえ、ありません “No, never” after 〜ことがありますか.' },

  { id: 'nanimo', target: '何も', reading: 'なにも', roman: 'nanimo', english: 'nothing / not anything', gloss: 'nothing', note: 'Always with a “not” verb: 何もしませんでした “I didn’t do anything.”' },
  { id: 'shimasendeshita', target: 'しませんでした', roman: 'shimasen deshita', english: 'didn’t do', note: '〜ませんでした is the past “not”: 行きませんでした “I didn’t go”.' },
  { id: 'zutto', target: 'ずっと', roman: 'zutto', english: 'the whole time / all along', gloss: 'the whole time' },
  { id: 'imashita', target: 'いました', roman: 'imashita', english: 'was (somewhere)', gloss: 'was', note: 'The past of います: 家にいました “I was at home”.' },

  { id: 'deshita', target: 'でした', roman: 'deshita', english: 'was / were', gloss: 'was', note: 'The past of です: どうでしたか？ “How was it?”.' },
  { id: 'tanoshikatta', target: '楽しかった', reading: 'たのしかった', roman: 'tanoshikatta', english: 'was fun', note: '楽しい “fun” in the past: 〜い becomes 〜かった. Add です to be polite.' },
  { id: 'omoshirokatta', target: 'おもしろかった', roman: 'omoshirokatta', english: 'was interesting / was funny', gloss: 'was interesting' },
  { id: 'takusan', target: 'たくさん', roman: 'takusan', english: 'a lot / lots', gloss: 'a lot' },

  // ── Unit 16 · My day ─────────────────────────────────────────────
  { id: 'asa', target: '朝', reading: 'あさ', roman: 'asa', english: 'morning (time of day)', gloss: 'morning', note: 'The same 朝 as 朝ご飯 “breakfast” (morning rice).' },
  { id: 'okimasu', target: '起きます', reading: 'おきます', roman: 'okimasu', english: 'get up / wake up', gloss: 'get up' },
  { id: 'nemasu', target: '寝ます', reading: 'ねます', roman: 'nemasu', english: 'go to bed / sleep', gloss: 'go to bed' },
  { id: 'hayai', target: '早い', reading: 'はやい', roman: 'hayai', english: 'early', note: '朝が早いですね “You’re an early riser!”.' },

  { id: 'fun', target: '分', reading: 'ふん', roman: 'fun', english: 'minute(s)', gloss: 'minutes', note: 'After some numbers it’s ぷん: 十分 じゅっぷん. After 五 it stays ふん: 五分, 十五分.' },
  { id: 'sugi', target: '過ぎ', reading: 'すぎ', roman: 'sugi', english: 'just after / past', gloss: 'past', note: '八時過ぎ “just after eight”.' },
  { id: 'gozen', target: '午前', reading: 'ごぜん', roman: 'gozen', english: 'a.m. / in the morning', gloss: 'a.m.', note: 'Comes before the time: 午前十時 “10 a.m.”.' },
  { id: 'gogo', target: '午後', reading: 'ごご', roman: 'gogo', english: 'p.m. / in the afternoon', gloss: 'p.m.' },
  { id: 'hajimarimasu', target: '始まります', reading: 'はじまります', roman: 'hajimarimasu', english: 'start / begin', gloss: 'start' },

  { id: 'shawaa', target: 'シャワー', roman: 'shawā', english: 'shower' },
  { id: 'abite', target: '浴びて', reading: 'あびて', roman: 'abite', english: 'take (a shower) and…', gloss: 'take, and', note: 'The て form joins actions in order: シャワーを浴びて、朝ご飯を食べます “I shower, then have breakfast”.' },
  { id: 'tabete', target: '食べて', reading: 'たべて', roman: 'tabete', english: 'eat and (then)…', gloss: 'eat, and', note: 'The て form of 食べます: the next action follows.' },
  { id: 'sorekara', target: 'それから', roman: 'sore kara', english: 'and then / after that', gloss: 'and then' },
  { id: 'shigoto', target: '仕事', reading: 'しごと', roman: 'shigoto', english: 'work / job', gloss: 'work', note: '仕事に行きます “I go to work”.' },

  { id: 'itsumo', target: 'いつも', roman: 'itsumo', english: 'always / usually', gloss: 'always' },
  { id: 'yoku', target: 'よく', roman: 'yoku', english: 'often', note: 'Goes before the verb: よく映画を見ます “I often watch films”.' },
  { id: 'tokidoki', target: '時々', reading: 'ときどき', roman: 'tokidoki', english: 'sometimes', note: '々 repeats the kanji before it: 時々 is 時 + 時.' },
  { id: 'amari', target: 'あまり', roman: 'amari', english: 'not much / not often', gloss: 'not much', note: 'Always with a “not” verb: あまりしません “I don’t often do it”.' },
  { id: 'shimasen', target: 'しません', roman: 'shimasen', english: 'don’t do', note: 'The “not” of します. Every 〜ます verb makes its “not” with 〜ません.' },

  // ── Unit 17 · Home ───────────────────────────────────────────────
  { id: 'sundeimasu', target: '住んでいます', reading: 'すんでいます', roman: 'sunde imasu', english: 'live (somewhere)', gloss: 'live', note: 'Where you live takes に: 東京に住んでいます “I live in Tokyo”.' },
  { id: 'apaato', target: 'アパート', roman: 'apāto', english: 'flat / apartment', gloss: 'flat', note: 'A small block of flats. A big modern block is a マンション.' },
  { id: 'chikaku', target: '近く', reading: 'ちかく', roman: 'chikaku', english: 'near / nearby', gloss: 'nearby', note: '駅の近く “near the station”.' },
  { id: 'benri', target: '便利', reading: 'べんり', roman: 'benri', english: 'convenient / handy', gloss: 'convenient' },

  { id: 'heya', target: '部屋', reading: 'へや', roman: 'heya', english: 'room' },
  { id: 'daidokoro', target: '台所', reading: 'だいどころ', roman: 'daidokoro', english: 'kitchen' },
  { id: 'ofuro', target: 'お風呂', reading: 'おふろ', roman: 'ofuro', english: 'bath / bathroom', gloss: 'bath', note: 'In Japan you shower first, then soak in the bath.' },
  { id: 'naka', target: '中', reading: 'なか', roman: 'naka', english: 'inside / in', gloss: 'inside', note: '部屋の中 “in the room”.' },

  { id: 'atarashii', target: '新しい', reading: 'あたらしい', roman: 'atarashii', english: 'new' },
  { id: 'furui', target: '古い', reading: 'ふるい', roman: 'furui', english: 'old (things)', gloss: 'old', note: 'Only for things. An old person is お年寄り, or just 年上 “older”.' },
  { id: 'semai', target: '狭い', reading: 'せまい', roman: 'semai', english: 'small (room) / cramped', gloss: 'cramped', note: 'For rooms and spaces. A big, roomy one is 広い.' },
  { id: 'kirei', target: 'きれい', roman: 'kirei', english: 'clean / pretty', gloss: 'clean', note: 'Looks like an い word, but it’s not: the past is きれいでした.' },
  { id: 'demo', target: 'でも', roman: 'demo', english: 'but', note: 'Starts a new sentence: 狭いです。でも、きれいです。' },

  { id: 'tonari', target: '隣', reading: 'となり', roman: 'tonari', english: 'next door / next to', gloss: 'next door' },
  { id: 'hito', target: '人', reading: 'ひと', roman: 'hito', english: 'person', note: 'On its own it’s ひと. After a number it’s にん: 三人.' },
  { id: 'shinsetsu', target: '親切', reading: 'しんせつ', roman: 'shinsetsu', english: 'kind (helpful)', gloss: 'kind' },
  { id: 'shizuka', target: '静か', reading: 'しずか', roman: 'shizuka', english: 'quiet' },
  { id: 'urusai', target: 'うるさい', roman: 'urusai', english: 'noisy', note: 'Said to a person, it means “Shut up!”: careful!' },

  // ── Unit 18 · Wants ──────────────────────────────────────────────
  { id: 'hoshii', target: '欲しい', reading: 'ほしい', roman: 'hoshii', english: 'want (a thing)', gloss: 'want', note: 'For things: 新しいスマホが欲しいです. For doing something, it’s 〜たい.' },
  { id: 'sumaho', target: 'スマホ', roman: 'sumaho', english: 'smartphone', note: 'Short for スマートフォン.' },
  { id: 'tokei', target: '時計', reading: 'とけい', roman: 'tokei', english: 'watch / clock', gloss: 'watch' },
  { id: 'ikitai', target: '行きたい', reading: 'いきたい', roman: 'ikitai', english: 'want to go', note: '〜たい on a verb: “want to…”. Add です to be polite.' },
  { id: 'tabetai', target: '食べたい', reading: 'たべたい', roman: 'tabetai', english: 'want to eat', note: 'What you want to eat can take が or を: ラーメンが食べたいです.' },

  { id: 'takasugimasu', target: '高すぎます', reading: 'たかすぎます', roman: 'takasugimasu', english: 'too expensive', note: '〜すぎます “too…”: 高い loses its い.' },
  { id: 'ookisugimasu', target: '大きすぎます', reading: 'おおきすぎます', roman: 'ōkisugimasu', english: 'too big' },
  { id: 'kangaemasu', target: '考えます', reading: 'かんがえます', roman: 'kangaemasu', english: 'think (about it)', gloss: 'think', note: 'ちょっと考えます “I’ll think about it”: a polite way to leave a shop without buying.' },
  { id: 'yappari', target: 'やっぱり', roman: 'yappari', english: 'after all / as I thought', gloss: 'after all' },
  { id: 'nishimasu', target: 'にします', roman: 'ni shimasu', english: 'I’ll have / I’ll go with', gloss: 'I’ll have', note: 'For choosing: これにします “I’ll take this one”, コーヒーにします “I’ll have a coffee”.' },

  { id: 'yo', target: 'よ', roman: 'yo', english: 'you know! (telling)', gloss: 'you know', note: 'At the end, it tells someone something new: おいしいですよ！ “It’s really good, you know!”.' },
  { id: 'yone', target: 'よね', roman: 'yo ne', english: 'right? (checking)', gloss: 'right?', note: 'Checks something you think is true: 明日は休みですよね？ “Tomorrow’s a day off, right?”.' },
  { id: 'kana', target: 'かな', roman: 'kana', english: 'I wonder', note: 'Casual, as if thinking aloud: 明日は晴れかな “I wonder if it’ll be sunny tomorrow”.' },
  { id: 'sugoi', target: 'すごい', roman: 'sugoi', english: 'amazing / wow', gloss: 'amazing' },

  { id: 'se', target: '背', reading: 'せ', roman: 'se', english: 'height', note: '背が高い “tall”, literally “height is high”.' },
  { id: 'kami', target: '髪', reading: 'かみ', roman: 'kami', english: 'hair (on your head)', gloss: 'hair' },
  { id: 'nagai', target: '長い', reading: 'ながい', roman: 'nagai', english: 'long' },
  { id: 'yasashii', target: '優しい', reading: 'やさしい', roman: 'yasashii', english: 'gentle / kind-hearted', gloss: 'gentle' },

  // ── Unit 19 · Say that again? (DRAFT) ────────────────────────────
  { id: 'wakarimasu', target: 'わかります', roman: 'wakarimasu', english: 'understand', note: 'What you understand takes が: 日本語がわかります.' },
  { id: 'wakarimasen', target: 'わかりません', roman: 'wakarimasen', english: 'don’t understand / don’t know', gloss: 'don’t understand' },
  { id: 'wakarimashita', target: 'わかりました', roman: 'wakarimashita', english: 'got it / I see', gloss: 'got it', note: 'Past tense, but it means “I understand now”: the everyday way to say OK to an instruction.' },

  { id: 'mouichido', target: 'もう一度', reading: 'もういちど', roman: 'mō ichido', english: 'once more / again', gloss: 'once more' },
  { id: 'itte', target: '言って', reading: 'いって', roman: 'itte', english: 'say (and…), the て form of 言います', gloss: 'say', note: 'With ください it asks someone to do something: もう一度言ってください “please say it again”.' },
  { id: 'hanashite', target: '話して', reading: 'はなして', roman: 'hanashite', english: 'speak (and…), the て form of 話します', gloss: 'speak' },
  { id: 'mousukoshi', target: 'もう少し', reading: 'もうすこし', roman: 'mō sukoshi', english: 'a little more', gloss: 'a bit more', note: 'もう少しゆっくり “a bit slower”: softer than just ゆっくり.' },

  { id: 'imi', target: '意味', reading: 'いみ', roman: 'imi', english: 'meaning' },
  { id: 'douiu', target: 'どういう', roman: 'dō iu', english: 'what (sort of)', gloss: 'what sort of', note: 'どういう意味ですか？ “What does it mean?”' },
  { id: 'eigo', target: '英語', reading: 'えいご', roman: 'eigo', english: 'English (the language)', gloss: 'English' },

  { id: 'kikoemasu', target: '聞こえます', reading: 'きこえます', roman: 'kikoemasu', english: 'can hear', note: '聞こえます is hearing that just happens. 聞きます is choosing to listen.' },
  { id: 'kikoemasen', target: '聞こえません', reading: 'きこえません', roman: 'kikoemasen', english: 'can’t hear' },
  { id: 'yokuWell', target: 'よく', roman: 'yoku', english: 'well / clearly', gloss: 'well', note: 'The same word as よく “often”, from いい “good”: よく聞こえません “I can’t hear well”.' },
  { id: 'mitsukarimasen', target: '見つかりません', reading: 'みつかりません', roman: 'mitsukarimasen', english: 'can’t find', gloss: 'can’t find' },
  { id: 'arimashita', target: 'ありました', roman: 'arimashita', english: 'there it is! / found it!', gloss: 'found it', note: 'The past of あります: Japanese says “it was there!” when you find something.' },

  { id: 'deguchi', target: '出口', reading: 'でぐち', roman: 'deguchi', english: 'exit', note: 'Big stations have dozens: 東口 east exit, 西口 west exit.' },
  { id: 'iriguchi', target: '入口', reading: 'いりぐち', roman: 'iriguchi', english: 'entrance' },
  { id: 'kinen', target: '禁煙', reading: 'きんえん', roman: 'kin\'en', english: 'no smoking', note: '禁 means “forbidden”: you’ll see it on lots of signs.' },
  { id: 'abunai', target: '危ない', reading: 'あぶない', roman: 'abunai', english: 'dangerous / look out!', gloss: 'look out', note: 'Shouted on its own, 危ない！ means “Careful!”.' },

  // ── Unit 20 · Right now (DRAFT) ──────────────────────────────────
  { id: 'shiteimasu', target: 'しています', roman: 'shite imasu', english: 'am doing', gloss: 'doing', note: 'て form + います is “-ing”: 何をしていますか？ “What are you doing?”' },
  { id: 'tabeteimasu', target: '食べています', reading: 'たべています', roman: 'tabete imasu', english: 'am eating', gloss: 'eating' },
  { id: 'denwa', target: '電話', reading: 'でんわ', roman: 'denwa', english: 'phone (call)', gloss: 'phone', note: '電話します “to phone”, 電話しています “on the phone”.' },

  { id: 'mukatteimasu', target: '向かっています', reading: 'むかっています', roman: 'mukatte imasu', english: 'am on my way', gloss: 'on my way' },
  { id: 'michi', target: '道', reading: 'みち', roman: 'michi', english: 'road / street', gloss: 'road' },
  { id: 'kondeimasu', target: '混んでいます', reading: 'こんでいます', roman: 'konde imasu', english: 'is crowded / busy (traffic)', gloss: 'crowded', note: '道が混んでいます “the roads are busy”, 電車が混んでいます “the train is packed”.' },

  { id: 'mousugu', target: 'もうすぐ', roman: 'mō sugu', english: 'soon / nearly', gloss: 'soon' },
  { id: 'tsukimashita', target: '着きました', reading: 'つきました', roman: 'tsukimashita', english: 'have arrived', gloss: 'arrived', note: '今着きました: 今 with a past verb means “just now”.' },
  { id: 'demashita', target: '出ました', reading: 'でました', roman: 'demashita', english: 'left (a place)', gloss: 'left', note: 'The place you leave takes を: 家を出ました “I left home”.' },
  { id: 'matteimasu', target: '待っています', reading: 'まっています', roman: 'matte imasu', english: 'am waiting', gloss: 'waiting' },

  { id: 'megane', target: 'めがね', roman: 'megane', english: 'glasses' },
  { id: 'kaketeimasu', target: 'かけています', roman: 'kakete imasu', english: 'is wearing (glasses)', gloss: 'wearing', note: 'Japanese uses a different verb for each thing you wear: めがねをかけています, シャツを着ています.' },
  { id: 'kiteimasu', target: '着ています', reading: 'きています', roman: 'kite imasu', english: 'is wearing (clothes on top)', gloss: 'wearing' },
  { id: 'eakon', target: 'エアコン', roman: 'eakon', english: 'air-con' },
  { id: 'tsukete', target: 'つけて', roman: 'tsukete', english: 'turn on (and…), the て form of つけます', gloss: 'turn on' },

  // ── Unit 21 · Comparing (DRAFT) ──────────────────────────────────
  { id: 'motto', target: 'もっと', roman: 'motto', english: 'more / even more', gloss: 'more' },
  { id: 'noOne', target: 'の', roman: 'no', english: 'one (the … one)', gloss: 'one', note: 'After a describing word, の means “one”: 安いの “a cheaper one”, 白いの “the white one”.' },
  { id: 'mijikai', target: '短い', reading: 'みじかい', roman: 'mijikai', english: 'short (in length)', gloss: 'short' },

  { id: 'yori', target: 'より', roman: 'yori', english: 'than', note: 'Goes after the thing you compare with: 昨日より暑い “hotter than yesterday”.' },
  { id: 'hou', target: 'ほう', roman: 'hō', english: 'the one that’s more…', gloss: 'more so', note: '〜のほうが “… is more”: 赤いほうがいい “the red one is better”.' },
  { id: 'kakkoii', target: 'かっこいい', roman: 'kakkoii', english: 'cool / good-looking', gloss: 'cool' },

  { id: 'hodo', target: 'ほど', roman: 'hodo', english: '(not) as… as', gloss: 'as… as', note: 'Only with a “not” after it: バスは電車ほど速くない “the bus isn’t as fast as the train”.' },
  { id: 'hayaiFast', target: '速い', reading: 'はやい', roman: 'hayai', english: 'fast', note: 'Said the same as 早い “early”, but written differently.' },
  { id: 'hayakunai', target: '速くない', reading: 'はやくない', roman: 'hayakunai', english: 'not fast', note: 'い words say “not” by swapping い for くない.' },

  { id: 'onaji', target: '同じ', reading: 'おなじ', roman: 'onaji', english: 'the same', gloss: 'same' },
  { id: 'daitai', target: 'だいたい', roman: 'daitai', english: 'about / roughly', gloss: 'roughly' },
  { id: 'nedan', target: '値段', reading: 'ねだん', roman: 'nedan', english: 'price' },

  { id: 'docchi', target: 'どっち', roman: 'docchi', english: 'which (of two)', gloss: 'which', note: 'The polite form is どちら.' },
  { id: 'kocchi', target: 'こっち', roman: 'kocchi', english: 'this one (of two)', gloss: 'this one' },
  { id: 'docchidemo', target: 'どっちでも', roman: 'docchi demo', english: 'either (one)', gloss: 'either' },

  // ── Unit 22 · Money and errands (DRAFT) ──────────────────────────
  { id: 'man', target: '万', reading: 'まん', roman: 'man', english: 'ten thousand', note: 'Japanese counts big numbers in 万s: ¥15,000 is 一万五千円.' },
  { id: 'zenbu', target: '全部', reading: 'ぜんぶ', roman: 'zenbu', english: 'all / everything', gloss: 'all', note: '全部でいくらですか？ “How much is it altogether?”' },
  { id: 'okaikei', target: 'お会計', reading: 'おかいけい', roman: 'okaikei', english: 'the bill', note: 'お会計お願いします: how you ask for the bill in a restaurant.' },

  { id: 'seeru', target: 'セール', roman: 'sēru', english: 'sale' },
  { id: 'hangaku', target: '半額', reading: 'はんがく', roman: 'hangaku', english: 'half price' },
  { id: 'chaaji', target: 'チャージ', roman: 'chāji', english: 'top-up (a travel card)', gloss: 'top-up', note: 'Train cards like Suica are topped up at the ticket machines.' },
  { id: 'shitai', target: 'したい', roman: 'shitai', english: 'want to do', note: 'する + たい. Polite with です: チャージしたいです.' },

  { id: 'shichaku', target: '試着', reading: 'しちゃく', roman: 'shichaku', english: 'trying on (clothes)', gloss: 'trying on' },
  { id: 'shitemo', target: 'しても', roman: 'shite mo', english: 'even if I do', gloss: 'if I do', note: '〜てもいいですか？ asks permission: 試着してもいいですか？ “May I try it on?”' },
  { id: 'shashin', target: '写真', reading: 'しゃしん', roman: 'shashin', english: 'photo' },
  { id: 'dame', target: 'だめ', roman: 'dame', english: 'not allowed / no good', gloss: 'not allowed' },
  { id: 'douzo', target: 'どうぞ', roman: 'dōzo', english: 'go ahead / here you are', gloss: 'go ahead' },

  { id: 'koukan', target: '交換', reading: 'こうかん', roman: 'kōkan', english: 'exchange / swap', gloss: 'swap' },
  { id: 'henpin', target: '返品', reading: 'へんぴん', roman: 'henpin', english: 'returning something (for a refund)', gloss: 'return' },
  { id: 'reshiito', target: 'レシート', roman: 'reshīto', english: 'receipt' },
  { id: 'dekimasu', target: 'できます', roman: 'dekimasu', english: 'can (do)', gloss: 'can', note: 'Put it after a noun of doing: 交換できます “can be swapped”.' },
  { id: 'dekimasen', target: 'できません', roman: 'dekimasen', english: 'can’t', gloss: 'can’t' },

  { id: 'yuubinkyoku', target: '郵便局', reading: 'ゆうびんきょく', roman: 'yūbinkyoku', english: 'post office', note: 'Look for the red 〒 sign.' },
  { id: 'nimotsu', target: '荷物', reading: 'にもつ', roman: 'nimotsu', english: 'parcel / luggage', gloss: 'parcel' },
  { id: 'okuritai', target: '送りたい', reading: 'おくりたい', roman: 'okuritai', english: 'want to send', gloss: 'want to send' },
  { id: 'tetsudaimashou', target: '手伝いましょう', reading: 'てつだいましょう', roman: 'tetsudaimashō', english: 'let me help', gloss: 'let me help', note: 'With か it offers: 手伝いましょうか？ “Shall I help?”' },
  { id: 'tasukarimasu', target: '助かります', reading: 'たすかります', roman: 'tasukarimasu', english: 'that’s a big help', gloss: 'big help', note: 'A warm thank-you when someone helps: ありがとうございます、助かります！' },

  // ── Unit 23 · Planning a trip (DRAFT) ────────────────────────────
  { id: 'gatsu', target: '月', reading: 'がつ', roman: 'gatsu', english: 'month (in dates)', gloss: 'month', note: 'Months are just numbers: 三月 “March” is “month three”.' },
  { id: 'nichiDate', target: '日', reading: 'にち', roman: 'nichi', english: 'day (in dates)', gloss: 'day', note: 'Most dates are number + にち: 十五日. A few are special, like 一日 tsuitachi and 十日 tōka.' },
  { id: 'raigetsu', target: '来月', reading: 'らいげつ', roman: 'raigetsu', english: 'next month' },
  { id: 'raishuu', target: '来週', reading: 'らいしゅう', roman: 'raishū', english: 'next week' },

  { id: 'yoyaku', target: '予約', reading: 'よやく', roman: 'yoyaku', english: 'booking / reservation', gloss: 'booking', note: '予約します “to book”.' },
  { id: 'hoteru', target: 'ホテル', roman: 'hoteru', english: 'hotel' },
  { id: 'chiketto', target: 'チケット', roman: 'chiketto', english: 'ticket' },
  { id: 'mai', target: '枚', reading: 'まい', roman: 'mai', english: '(counter for flat things: tickets, paper)', gloss: '(flat things)', note: 'Tickets, stamps, shirts and paper are counted with 枚: 二枚 “two (tickets)”.' },

  { id: 'katamichi', target: '片道', reading: 'かたみち', roman: 'katamichi', english: 'one way', note: 'Literally “one side of the road”.' },
  { id: 'oufuku', target: '往復', reading: 'おうふく', roman: 'ōfuku', english: 'return (there and back)', gloss: 'return' },
  { id: 'donogurai', target: 'どのぐらい', roman: 'dono gurai', english: 'how long / how much', gloss: 'how long' },
  { id: 'shuukan', target: '週間', reading: 'しゅうかん', roman: 'shūkan', english: 'week(s) (how long)', gloss: 'weeks', note: '二週間 “two weeks”, for how long something lasts.' },

  { id: 'shuppatsu', target: '出発', reading: 'しゅっぱつ', roman: 'shuppatsu', english: 'setting off / departure', gloss: 'departure' },
  { id: 'ryokou', target: '旅行', reading: 'りょこう', roman: 'ryokō', english: 'trip / travel', gloss: 'trip' },
  { id: 'pasupooto', target: 'パスポート', roman: 'pasupōto', english: 'passport' },
  { id: 'wasurenaide', target: '忘れないで', reading: 'わすれないで', roman: 'wasurenaide', english: 'don’t forget', note: 'With ください it’s a friendly reminder: 忘れないでくださいね.' },
  { id: 'okinawa', target: '沖縄', reading: 'おきなわ', roman: 'okinawa', english: 'Okinawa (Japan’s southern islands)', gloss: 'Okinawa' },

  // ── Unit 24 · At the hotel (DRAFT) ───────────────────────────────
  { id: 'chekkuin', target: 'チェックイン', roman: 'chekkuin', english: 'check-in' },
  { id: 'shitaDid', target: 'した', roman: 'shita', english: 'did (plain past of します)', gloss: 'did', note: 'Before a name it describes the person: 予約したケンです “I’m Ken, who booked”.' },
  { id: 'haku', target: '泊', reading: 'はく', roman: 'haku', english: 'night(s) (staying)', gloss: 'nights', note: '二泊 “two nights”. One night and three nights change sound: 一泊 ippaku, 三泊 sanpaku.' },
  { id: 'nanpaku', target: '何泊', reading: 'なんぱく', roman: 'nanpaku', english: 'how many nights' },
  { id: 'washitsu', target: '和室', reading: 'わしつ', roman: 'washitsu', english: 'Japanese-style room', note: 'Tatami floor, and futons laid out at night.' },

  { id: 'tsuiteimasu', target: '付いています', reading: 'ついています', roman: 'tsuite imasu', english: 'is included', gloss: 'included' },
  { id: 'waifai', target: 'ワイファイ', roman: 'waifai', english: 'Wi-Fi', note: 'Usually written Wi-Fi.' },
  { id: 'oyu', target: 'お湯', reading: 'おゆ', roman: 'oyu', english: 'hot water', note: 'Japanese has a separate word for hot water: 水 is always cold.' },
  { id: 'demasen', target: '出ません', reading: 'でません', roman: 'demasen', english: 'doesn’t come out', gloss: 'won’t come out' },
  { id: 'onsen', target: '温泉', reading: 'おんせん', roman: 'onsen', english: 'hot spring (bath)', gloss: 'hot spring' },

  { id: 'kowareteimasu', target: '壊れています', reading: 'こわれています', roman: 'kowarete imasu', english: 'is broken', gloss: 'broken' },
  { id: 'denki', target: '電気', reading: 'でんき', roman: 'denki', english: 'the lights / electricity', gloss: 'lights' },
  { id: 'tsukimasen', target: 'つきません', roman: 'tsukimasen', english: 'won’t come on', note: 'From つきます “come on (of lights, machines)”, like つけて “turn on”.' },
  { id: 'kagi', target: '鍵', reading: 'かぎ', roman: 'kagi', english: 'key' },

  { id: 'kaetemo', target: '替えても', reading: 'かえても', roman: 'kaete mo', english: 'if I change', gloss: 'if I change', note: '部屋を替えてもいいですか？ “Could I change rooms?”' },
  { id: 'naoshimasu', target: '直します', reading: 'なおします', roman: 'naoshimasu', english: 'fix / repair', gloss: 'fix' },
  { id: 'shoushou', target: '少々', reading: 'しょうしょう', roman: 'shōshō', english: 'a moment (very polite)', gloss: 'a moment', note: '少々お待ちください: what every hotel and shop says for “one moment, please”.' },
  { id: 'omachi', target: 'お待ち', reading: 'おまち', roman: 'omachi', english: 'wait (polite)', gloss: 'wait' },
  { id: 'machimasu', target: '待ちます', reading: 'まちます', roman: 'machimasu', english: 'wait', note: 'What you wait for takes を: バスを待ちます.' },

  // ── Unit 25 · Finding your way (DRAFT) ───────────────────────────
  { id: 'watatte', target: '渡って', reading: 'わたって', roman: 'watatte', english: 'cross (and…), the て form of 渡ります', gloss: 'cross' },
  { id: 'shingou', target: '信号', reading: 'しんごう', roman: 'shingō', english: 'traffic lights / crossing', gloss: 'traffic lights', note: 'Directions in Japan are often given by the lights: 二つ目の信号 “the second set of lights”.' },
  { id: 'kado', target: '角', reading: 'かど', roman: 'kado', english: 'corner' },
  { id: 'tsugi', target: '次', reading: 'つぎ', roman: 'tsugi', english: 'next', note: 'For the next in a row: 次の角 “the next corner”, 次の駅 “the next station”.' },
  { id: 'mukou', target: '向こう', reading: 'むこう', roman: 'mukō', english: 'the other side / over there', gloss: 'other side' },

  { id: 'meOrdinal', target: '目', reading: 'め', roman: 'me', english: '-th (second, third…)', gloss: '-th', note: 'The same 目 as “eye”: 二つ目 “the second one”.' },
  { id: 'kousaten', target: '交差点', reading: 'こうさてん', roman: 'kōsaten', english: 'crossroads / junction', gloss: 'junction' },
  { id: 'konbini', target: 'コンビニ', roman: 'konbini', english: 'convenience store', note: 'Open all night, and handy for everything from coffee to train tickets.' },
  { id: 'hajimete', target: '初めて', reading: 'はじめて', roman: 'hajimete', english: '(for) the first time', gloss: 'first time', note: 'The same はじめ as はじめまして.' },

  { id: 'agatte', target: '上がって', reading: 'あがって', roman: 'agatte', english: 'come up / come in (to a home)', gloss: 'come in', note: 'You “go up” into a Japanese home: off with your shoes in the entrance, then step up.' },
  { id: 'shitaBelow', target: '下', reading: 'した', roman: 'shita', english: 'below / downstairs', gloss: 'downstairs' },
  { id: 'ue', target: '上', reading: 'うえ', roman: 'ue', english: 'above / upstairs', gloss: 'upstairs' },
  { id: 'haitte', target: '入って', reading: 'はいって', roman: 'haitte', english: 'come in / go in (and…)', gloss: 'come in' },
  { id: 'dekakemasu', target: '出かけます', reading: 'でかけます', roman: 'dekakemasu', english: 'go out', note: 'ちょっと出かけます “I’m just popping out”.' },

  { id: 'kakarimasu', target: 'かかります', roman: 'kakarimasu', english: 'takes (time)', gloss: 'takes' },
  { id: 'jikan', target: '時間', reading: 'じかん', roman: 'jikan', english: 'hour(s) / time', gloss: 'hours', note: '一時間 “one hour”. 一時 (no 間) is “one o’clock”.' },
  { id: 'aruite', target: '歩いて', reading: 'あるいて', roman: 'aruite', english: 'on foot / walking', gloss: 'on foot' },
  { id: 'gurai', target: 'ぐらい', roman: 'gurai', english: 'about', note: 'After an amount: 十分ぐらい “about ten minutes”.' },

  { id: 'mayoimashita', target: '迷いました', reading: 'まよいました', roman: 'mayoimashita', english: 'got lost', note: '道に迷いました “I’ve lost my way”.' },
  { id: 'chizu', target: '地図', reading: 'ちず', roman: 'chizu', english: 'map' },
  { id: 'misete', target: '見せて', reading: 'みせて', roman: 'misete', english: 'show (me)', gloss: 'show' },
  // ════ Section 9: Real conversations (DRAFT: for Tiffany and a native speaker to check) ════
  // Unit 26: Because and so
  { id: 'karaBecause', target: 'から', roman: 'kara', english: 'because / so', gloss: 'because', note: 'After the reason: 忙しいですから “because I’m busy”. The same から as “from”.' },
  { id: 'isogashii', target: '忙しい', reading: 'いそがしい', roman: 'isogashii', english: 'busy' },
  { id: 'nemui', target: '眠い', reading: 'ねむい', roman: 'nemui', english: 'sleepy' },
  { id: 'benkyou', target: '勉強', reading: 'べんきょう', roman: 'benkyō', english: 'study / studying', gloss: 'study', note: '勉強しています “I’m studying”.' },
  { id: 'dakara', target: 'だから', roman: 'dakara', english: 'so / that’s why', gloss: 'so', note: 'Starts a new sentence: 電車が止まりました。だから、遅れました。' },
  { id: 'tomarimashita', target: '止まりました', reading: 'とまりました', roman: 'tomarimashita', english: 'stopped' },
  { id: 'okuremashita', target: '遅れました', reading: 'おくれました', roman: 'okuremashita', english: 'was late' },
  { id: 'kedo', target: 'けど', roman: 'kedo', english: 'but / though', gloss: 'but', note: 'Joins two halves: おいしいですけど、高いです. でも starts a new sentence instead.' },
  { id: 'muzukashii', target: '難しい', reading: 'むずかしい', roman: 'muzukashii', english: 'difficult / hard', gloss: 'difficult' },
  { id: 'omoshiroi', target: 'おもしろい', roman: 'omoshiroi', english: 'interesting / fun', gloss: 'interesting' },
  { id: 'ya', target: 'や', roman: 'ya', english: 'and (among other things)', gloss: 'and', note: 'パンやおにぎり “bread, rice balls and so on”. と lists everything; や just gives examples.' },
  { id: 'kaOr', target: 'か', roman: 'ka', english: 'or', note: 'Between two things: バスか電車 “the bus or the train”. The same か that makes a question.' },
  { id: 'soshite', target: 'そして', roman: 'soshite', english: 'and (also)', gloss: 'and also', note: 'Starts a new sentence to add something.' },

  // Unit 27: What do you think?
  { id: 'toomoimasu', target: 'と思います', reading: 'とおもいます', roman: 'to omoimasu', english: 'I think (that)…', gloss: 'I think', note: 'Goes after what you think: おもしろいと思います “I think it’s interesting”.' },
  { id: 'tsumaranai', target: 'つまらない', roman: 'tsumaranai', english: 'boring' },
  { id: 'nakanaka', target: 'なかなか', roman: 'nakanaka', english: 'pretty / quite (better than expected)', gloss: 'pretty', note: 'なかなかいいですね “It’s pretty good!”, a little surprised.' },
  { id: 'amai', target: '甘い', reading: 'あまい', roman: 'amai', english: 'sweet' },
  { id: 'karai', target: '辛い', reading: 'からい', roman: 'karai', english: 'spicy / hot' },
  { id: 'shoppai', target: 'しょっぱい', roman: 'shoppai', english: 'salty' },
  { id: 'mono', target: 'もの', roman: 'mono', english: 'thing(s)' },
  { id: 'koori', target: '氷', reading: 'こおり', roman: 'kōri', english: 'ice' },
  { id: 'nashi', target: 'なし', roman: 'nashi', english: 'without / none', gloss: 'without', note: '氷なしで “without ice”.' },
  { id: 'akarui', target: '明るい', reading: 'あかるい', roman: 'akarui', english: 'cheerful / bright', gloss: 'cheerful' },
  { id: 'majime', target: 'まじめ', roman: 'majime', english: 'serious / hard-working', gloss: 'hard-working' },
  { id: 'yasashikute', target: '優しくて', reading: 'やさしくて', roman: 'yasashikute', english: 'kind and…', gloss: 'kind and', note: '優しい becomes 優しくて to join on another word: 優しくて、おもしろい “kind and funny”.' },
  { id: 'katta', target: '買った', reading: 'かった', roman: 'katta', english: 'bought (plain form)', gloss: 'bought', note: 'Goes in front of a thing to say who bought it: 昨日買ったシャツ “the shirt I bought yesterday”.' },
  { id: 'tsukutta', target: '作った', reading: 'つくった', roman: 'tsukutta', english: 'made (plain form)', gloss: 'made' },
  { id: 'kiteiru', target: '着ている', reading: 'きている', roman: 'kite iru', english: 'wearing (plain form)', gloss: 'wearing' },
  { id: 'furisou', target: '降りそう', reading: 'ふりそう', roman: 'furisō', english: 'looks like it’ll fall (rain)', gloss: 'looks like rain', note: '〜そう “looks like…”: 降りそう, おいしそう, 眠そう.' },
  { id: 'oishisou', target: 'おいしそう', roman: 'oishisō', english: 'looks delicious' },
  { id: 'nemusou', target: '眠そう', reading: 'ねむそう', roman: 'nemusō', english: 'looks sleepy' },

  // Unit 28: Sounding natural
  { id: 'nomini', target: '飲みに', reading: 'のみに', roman: 'nomi ni', english: 'for a drink', note: '飲みに行きませんか？ “Shall we go for a drink?” 〜ませんか is the friendly way to suggest something.' },
  { id: 'iidesune', target: 'いいですね', roman: 'ii desu ne', english: 'sounds good!' },
  { id: 'shimashouka', target: 'しましょうか', roman: 'shimashō ka', english: 'shall we do?' },
  { id: 'tabun', target: 'たぶん', roman: 'tabun', english: 'probably / maybe', gloss: 'probably' },
  { id: 'deshou', target: 'でしょう', roman: 'deshō', english: 'probably (is)', gloss: 'probably', note: 'A guess, at the end: 明日は雨でしょう “It’ll probably rain tomorrow”.' },
  { id: 'naruhodo', target: 'なるほど', roman: 'naruhodo', english: 'I see / that makes sense', gloss: 'I see' },
  { id: 'sounandesuka', target: 'そうなんですか', roman: 'sō nan desu ka', english: 'oh, really? / is that so?', gloss: 'oh, really?', note: 'Shows you’re listening and interested. You’ll hear it all the time.' },
  { id: 'tabeteimasen', target: '食べていません', reading: 'たべていません', roman: 'tabete imasen', english: 'haven’t eaten', note: 'まだ食べていません “I still haven’t eaten”.' },
  { id: 'e', target: 'えっ', roman: 'e', english: 'what?! / eh?', gloss: 'what?!' },
  { id: 'hontou', target: '本当', reading: 'ほんとう', roman: 'hontō', english: 'true / really', gloss: 'really' },
  { id: 'uso', target: 'うそ', roman: 'uso', english: 'no way! (literally “a lie”)', gloss: 'no way!', note: 'Between friends. It doesn’t mean you think they’re lying!' },
  { id: 'kekkonshimasu', target: '結婚します', reading: 'けっこんします', roman: 'kekkon shimasu', english: 'get married' },

  // Unit 29: Celebrations
  { id: 'otanjoubi', target: 'お誕生日', reading: 'おたんじょうび', roman: 'otanjōbi', english: 'your birthday (polite)', gloss: 'birthday' },
  { id: 'tanjoubi', target: '誕生日', reading: 'たんじょうび', roman: 'tanjōbi', english: 'birthday' },
  { id: 'omedetou', target: 'おめでとうございます', roman: 'omedetō gozaimasu', english: 'congratulations', note: 'For birthdays, New Year, passing an exam, a wedding…' },
  { id: 'purezento', target: 'プレゼント', roman: 'purezento', english: 'present / gift', gloss: 'present' },
  { id: 'akemashite', target: 'あけまして', roman: 'akemashite', english: 'Happy New Year (with おめでとう)', gloss: 'New Year', note: 'あけましておめでとうございます: said from 1st January, the first time you see someone.' },
  { id: 'kotoshi', target: '今年', reading: 'ことし', roman: 'kotoshi', english: 'this year' },
  { id: 'otoshidama', target: 'お年玉', reading: 'おとしだま', roman: 'otoshidama', english: 'New Year money (for children)', gloss: 'New Year money', note: 'Given in a little envelope at お正月, New Year.' },
  { id: 'moraimashita', target: 'もらいました', roman: 'moraimashita', english: 'got / received', gloss: 'got' },
  { id: 'hatsumoude', target: '初詣', reading: 'はつもうで', roman: 'hatsumōde', english: 'first shrine visit of the year', gloss: 'New Year shrine visit', note: 'In the first days of January, to pray for a good year.' },
  { id: 'sakura', target: '桜', reading: 'さくら', roman: 'sakura', english: 'cherry blossom' },
  { id: 'ohanami', target: 'お花見', reading: 'おはなみ', roman: 'ohanami', english: 'cherry-blossom viewing', gloss: 'blossom viewing', note: 'A picnic under the trees with friends, in late March and early April.' },
  { id: 'mankai', target: '満開', reading: 'まんかい', roman: 'mankai', english: 'in full bloom' },
  { id: 'obentou', target: 'お弁当', reading: 'おべんとう', roman: 'obentō', english: 'packed lunch / bento', gloss: 'bento' },
  { id: 'ganbatte', target: 'がんばって', roman: 'ganbatte', english: 'good luck / do your best', gloss: 'good luck' },
  { id: 'shiken', target: '試験', reading: 'しけん', roman: 'shiken', english: 'exam' },
  { id: 'goukaku', target: '合格', reading: 'ごうかく', roman: 'gōkaku', english: 'passing (an exam)', gloss: 'passing' },
  { id: 'okiotsukete', target: 'お気をつけて', reading: 'おきをつけて', roman: 'oki o tsukete', english: 'take care / safe journey', gloss: 'take care' },
  { id: 'yoiotoshio', target: 'よいお年を', reading: 'よいおとしを', roman: 'yoi otoshi o', english: 'have a good New Year', gloss: 'good New Year', note: 'Said in late December, before the New Year.' },
];
