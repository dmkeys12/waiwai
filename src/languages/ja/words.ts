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
  { id: 'sayounara', target: 'さようなら', roman: 'sayōnara', english: 'goodbye', note: 'Fine in class and with people you won’t see for a while. Friends say じゃあね (bye!).' },

  { id: 'arigatou', target: 'ありがとうございます', roman: 'arigatō gozaimasu', english: 'thank you', note: 'Polite. With friends, just ありがとう.' },
  {
    id: 'sumimasen',
    target: 'すみません',
    roman: 'sumimasen',
    english: 'excuse me',
    gloss: 'excuse me / sorry',
    note: 'Calls a waiter, says sorry for a small thing, and thanks someone for their trouble.',
  },
  { id: 'douitashimashite', target: 'どういたしまして', roman: 'dō itashimashite', english: 'you’re welcome' },

  { id: 'hai', target: 'はい', roman: 'hai', english: 'yes' },
  { id: 'iie', target: 'いいえ', roman: 'iie', english: 'no', note: 'Quite direct: people often soften a “no” instead, e.g. with 結構です.' },
  { id: 'onegaishimasu', target: 'お願いします', reading: 'おねがいします', roman: 'onegai shimasu', english: 'please', note: 'For asking for something: “Yes, please.”' },
  { id: 'kekkou', target: '結構です', reading: 'けっこうです', roman: 'kekkō desu', english: 'no, thank you', gloss: 'no thanks', note: 'A polite way to turn down an offer.' },

  { id: 'gomennasai', target: 'ごめんなさい', roman: 'gomen nasai', english: 'sorry', note: 'For saying sorry to someone you know. To a stranger, すみません is common.' },
  { id: 'daijoubu', target: '大丈夫です', reading: 'だいじょうぶです', roman: 'daijōbu desu', english: 'it’s OK', gloss: 'it’s OK / I’m fine' },
  { id: 'kinishinaide', target: '気にしないでください', reading: 'きにしないでください', roman: 'ki ni shinaide kudasai', english: 'don’t worry about it' },

  // ── Unit 2 · Me and you ──────────────────────────────────────────
  { id: 'watashi', target: '私', reading: 'わたし', roman: 'watashi', english: 'I / me', gloss: 'I' },
  {
    id: 'wa',
    target: 'は',
    roman: 'wa',
    english: '(topic marker)',
    gloss: 'as for',
    note: 'Marks what you’re talking about: 私は… “as for me…”. Written は but said “wa”.',
  },
  { id: 'desu', target: 'です', roman: 'desu', english: 'am / is / are', gloss: 'is', note: 'The polite “is”. The u is almost silent: “dess”.' },
  { id: 'shinjin', target: '新人', reading: 'しんじん', roman: 'shinjin', english: 'newcomer', gloss: 'new (person)', note: 'Someone new at work or in a group.' },
  { id: 'mo', target: 'も', roman: 'mo', english: 'too / also', gloss: 'too', note: 'Takes the place of は: 私も… “me too…”.' },

  { id: 'onamae', target: 'お名前', reading: 'おなまえ', roman: 'onamae', english: 'your name', gloss: 'name', note: 'The お makes it polite: used for other people’s names, never your own.' },
  { id: 'nan', target: '何', reading: 'なん', roman: 'nan', english: 'what' },
  { id: 'ka', target: 'か', roman: 'ka', english: '(question marker)', gloss: '?', note: 'At the end of a sentence it turns it into a question, like a spoken question mark.' },
  { id: 'ken', target: 'ケン', roman: 'ken', english: 'Ken (a name)', gloss: 'Ken', note: 'Names from other languages are written in katakana.' },

  { id: 'kare', target: '彼', reading: 'かれ', roman: 'kare', english: 'he / him', gloss: 'he' },
  { id: 'kanojo', target: '彼女', reading: 'かのじょ', roman: 'kanojo', english: 'she / her', gloss: 'she', note: 'Also means “girlfriend”, so people often use a name instead.' },
  { id: 'no', target: 'の', roman: 'no', english: '’s (belonging to)', gloss: '’s', note: '彼女のお名前: “her name”.' },
  { id: 'watashitachi', target: '私たち', reading: 'わたしたち', roman: 'watashitachi', english: 'we / us', gloss: 'we' },
  { id: 'karera', target: '彼ら', reading: 'かれら', roman: 'karera', english: 'they / them', gloss: 'they' },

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
  { id: 'okaasan', target: 'お母さん', reading: 'おかあさん', roman: 'okāsan', english: 'mum (someone else’s)', gloss: 'mum', note: 'The polite word for someone else’s mum. You also call your own mum お母さん to her face.' },

  { id: 'ani', target: '兄', reading: 'あに', roman: 'ani', english: 'my older brother', gloss: 'big brother', note: 'Japanese has a word for each: older or younger, brother or sister.' },
  { id: 'ane', target: '姉', reading: 'あね', roman: 'ane', english: 'my older sister', gloss: 'big sister' },
  { id: 'otouto', target: '弟', reading: 'おとうと', roman: 'otōto', english: 'my younger brother', gloss: 'little brother' },
  { id: 'imouto', target: '妹', reading: 'いもうと', roman: 'imōto', english: 'my younger sister', gloss: 'little sister' },

  { id: 'imasu', target: 'います', roman: 'imasu', english: 'have (people) / be (somewhere)', gloss: 'have / be', note: 'For people and animals: 姉が二人います “I have two older sisters”, 家にいます “I’m at home”.' },
  { id: 'imasen', target: 'いません', roman: 'imasen', english: 'don’t have / isn’t there', gloss: 'don’t have', note: 'The “not” form of います.' },
  { id: 'kodomo', target: '子ども', reading: 'こども', roman: 'kodomo', english: 'child / children', gloss: 'child' },
  { id: 'kyoudai', target: '兄弟', reading: 'きょうだい', roman: 'kyōdai', english: 'brothers and sisters', gloss: 'siblings' },

  { id: 'ie', target: '家', reading: 'いえ', roman: 'ie', english: 'home / house', gloss: 'home' },
  { id: 'niAt', target: 'に', roman: 'ni', english: 'at / in / to (a place)', gloss: 'at', note: 'After a place: 家にいます “at home”, 家に帰ります “(go) to home”.' },
  { id: 'kaerimasu', target: '帰ります', reading: 'かえります', roman: 'kaerimasu', english: 'go home', note: 'Going back to where you belong: home, or your own country.' },

  // ── Unit 6 · Asking questions ────────────────────────────────────
  { id: 'dare', target: '誰', reading: 'だれ', roman: 'dare', english: 'who' },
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
];
