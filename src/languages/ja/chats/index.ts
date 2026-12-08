import type { ChatLine, ChatNode, ChatReply, Conversation, ConversationPreview } from '@/features/chat/types';

/**
 * Japanese chats and calls.
 * DRAFT: all the Japanese here needs checking by a native speaker.
 */

const line = (target: string, roman: string, english: string): ChatLine => ({ target, roman, english });

/** A reply that fits, and where it leads */
const yes = (id: string, intent: string, [target, roman, english]: [string, string, string], next: string, note?: string): ChatReply => ({
  id,
  target,
  roman,
  english,
  intent,
  valid: true,
  nextNodeId: next,
  ...(note && { note }),
});

/** A reply that doesn't fit, and why */
const no = (id: string, intent: string, [target, roman, english]: [string, string, string], feedback: string): ChatReply => ({
  id,
  target,
  roman,
  english,
  intent,
  valid: false,
  feedback,
});

const node = (id: string, type: ChatNode['type'], messages: ChatLine[], then?: string | ChatReply[]): ChatNode => ({
  id,
  type,
  messages,
  ...(typeof then === 'string' ? { nextNodeId: then } : then ? { replies: then } : {}),
});

const nodes = (...list: ChatNode[]) => Object.fromEntries(list.map((n) => [n.id, n]));

/** Haruka, a friend of Aoi's you met yesterday, says hello */
const meetingHaruka: Conversation = {
  id: 'ja-meeting-haruka',
  title: 'Meeting Someone New',
  description: 'Haruka, Aoi’s friend, says hello.',
  scenario: 'You met Haruka at Aoi’s yesterday, just for a minute. Now she’s messaged to say hello.',
  difficulty: 'beginner_plus',
  characterId: 'ahkei',
  estimatedMinutes: 2,
  contentVersion: 1,
  learningObjectives: ['Say hello and give your name', 'Say how old you are', 'Say what you like'],
  keyPhrases: [line('ケンです。', 'ken desu.', 'I’m Ken.'), line('十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.'), line('コーヒーが好きです。', 'kōhī ga suki desu.', 'I like coffee.')],
  requiredUnitId: 'u2',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('こんにちは！はるかです。', 'konnichiwa! haruka desu.', 'Hi! It’s Haruka.')], [
      yes('hello', 'greet_name', ['こんにちは！ケンです。', 'konnichiwa! ken desu.', 'Hi! I’m Ken.'], 'age'),
      yes('hajimemashite', 'greet_name', ['はじめまして！ケンです。', 'hajimemashite! ken desu.', 'Nice to meet you! I’m Ken.'], 'age', 'はじめまして is just right for someone you’ve only just met.'),
      yes('yoroshiku', 'greet_name', ['ケンです。よろしくお願いします！', 'ken desu. yoroshiku onegai shimasu!', 'I’m Ken. Nice to meet you!'], 'age'),
      no('bye', 'leave', ['さようなら！', 'sayōnara!', 'Goodbye!'], 'She’s only just said hello! Say hello back and tell her your name: ケンです.'),
    ]),
    node('age', 'assessment', [line('ケンさん、おいくつですか？', 'ken san, oikutsu desu ka?', 'How old are you, Ken?')], [
      yes('19', 'say_age', ['十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.'], 'same'),
      yes('17', 'say_age', ['十七歳です。', 'jū nana sai desu.', 'I’m seventeen.'], 'same'),
      no('people', 'wrong_count', ['二人です。', 'futari desu.', 'Two of us.'], '二人 is “two people”. She asked your age: say the number and 歳.'),
    ]),
    node('same', 'message', [line('私は十九歳です！', 'watashi wa jū kyū sai desu!', 'I’m nineteen!'), line('コーヒーが好きですか？', 'kōhī ga suki desu ka?', 'Do you like coffee?')], [
      yes('coffee', 'like_coffee', ['はい、好きです！', 'hai, suki desu!', 'Yes, I love it!'], 'coffee'),
      yes('tea', 'like_tea', ['いいえ。お茶が好きです。', 'iie. ocha ga suki desu.', 'No. I like green tea.'], 'tea'),
      no('price', 'off_topic', ['百円です。', 'hyaku en desu.', 'It’s a hundred yen.'], 'That’s a price! She asked if you like coffee: はい、好きです, or say what you like instead.'),
    ]),
    node('coffee', 'message', [line('私もコーヒーが好きです！', 'watashi mo kōhī ga suki desu!', 'I like coffee too!'), line('さくらさんのコーヒーはとてもおいしいです。', 'sakura san no kōhī wa totemo oishii desu.', 'Sakura’s coffee is really good.')], 'end'),
    node('tea', 'message', [line('お茶もおいしいです！', 'ocha mo oishii desu!', 'Green tea is nice too!'), line('さくらさんのお茶はとてもおいしいです。', 'sakura san no ocha wa totemo oishii desu.', 'Sakura’s tea is really good.')], 'end'),
    node('end', 'branch', [line('じゃあ、また喫茶店で！', 'jā, mata kissaten de!', 'See you at the café, then!')], [
      yes('thanks', 'agree', ['はい！ありがとうございます！', 'hai! arigatō gozaimasu!', 'Yes! Thank you!'], 'bye'),
      yes('see-you', 'agree', ['はい、またね！', 'hai, mata ne!', 'Yes, see you!'], 'bye'),
    ]),
    node('bye', 'completion', [line('またね！', 'mata ne!', 'See you!')]),
  ),
};

/** Takumi is picking up lunch, and asks if you want anything */
const lunchRun: Conversation = {
  id: 'ja-lunch-run',
  title: 'Lunch Run',
  description: 'Takumi’s at the food stall.',
  scenario: 'You’re stuck at your desk. Takumi’s at the food stall: does he get you anything?',
  difficulty: 'beginner_plus',
  characterId: 'kit',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say yes please and no thank you', 'Order food and say how many', 'Thank someone for paying'],
  keyPhrases: [line('おにぎりを二つください。', 'onigiri o futatsu kudasai.', 'Two rice balls, please.'), line('いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.')],
  requiredUnitId: 'u4',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、ご飯は？', 'ken san, gohan wa?', 'Ken, want anything for lunch?')], [
      yes('please', 'accept', ['はい、お願いします！', 'hai, onegai shimasu!', 'Yes, please!'], 'menu'),
      yes('no', 'decline', ['いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.'], 'drink'),
      no('name', 'off_topic', ['ケンです。', 'ken desu.', 'I’m Ken.'], 'He knows who you are! He’s asking if you want lunch: はい、お願いします or いいえ、結構です.'),
    ]),
    node('menu', 'branch', [line('ラーメン？おにぎり？', 'rāmen? onigiri?', 'Ramen? Rice balls?')], [
      yes('onigiri', 'order_onigiri', ['おにぎりをください。', 'onigiri o kudasai.', 'Rice balls, please.'], 'howmany'),
      yes('ramen', 'order_ramen', ['ラーメンをください。', 'rāmen o kudasai.', 'Ramen, please.'], 'ramen'),
    ]),
    node('howmany', 'assessment', [line('一つ？二つ？', 'hitotsu? futatsu?', 'One? Two?')], [
      yes('two', 'say_count', ['二つください。', 'futatsu kudasai.', 'Two, please.'], 'drink'),
      yes('one', 'say_count', ['一つください。', 'hitotsu kudasai.', 'One, please.'], 'drink'),
      no('people', 'wrong_count', ['二人です。', 'futari desu.', 'Two of us.'], '二人 counts people. For rice balls, use つ: 一つ or 二つ.'),
    ]),
    node('ramen', 'message', [line('いいですね！林さんのラーメンはとてもおいしいです。', 'ii desu ne! hayashi san no rāmen wa totemo oishii desu.', 'Good choice! Hayashi-san’s ramen is really good.')], 'drink'),
    node('drink', 'assessment', [line('お茶は？', 'ocha wa?', 'Any green tea?')], [
      yes('tea', 'accept', ['はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.'], 'price'),
      yes('water', 'swap', ['いいえ、水をください。', 'iie, mizu o kudasai.', 'No, water, please.'], 'price'),
      no('like', 'off_topic', ['お茶が好きですか？', 'ocha ga suki desu ka?', 'Do you like green tea?'], 'That asks if he likes tea. He’s asking if you want some: はい、お願いします.'),
    ]),
    node('price', 'assessment', [line('五百円です。', 'go hyaku en desu.', 'That’s five hundred yen.'), line('今日は私が払います！', 'kyō wa watashi ga haraimasu!', 'It’s on me today!')], [
      yes('thanks', 'thank', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'end'),
      yes('sumimasen', 'thank', ['すみません、ありがとうございます！', 'sumimasen, arigatō gozaimasu!', 'Oh, that’s kind of you, thank you!'], 'end'),
      no('ikura', 'ask_price', ['いくらですか？', 'ikura desu ka?', 'How much is it?'], 'He’s just told you: five hundred yen, and he’s paying! Thank him.'),
    ]),
    node('end', 'completion', [line('いえいえ！', 'ie ie!', 'Don’t mention it!')]),
  ),
};

/** Booking a table at Satō-san's restaurant */
const tableForThree: Conversation = {
  id: 'ja-table-booking',
  title: 'Booking a Table',
  description: 'Book a table at Satō-san’s.',
  scenario: 'You’ve asked Satō-san for a table at her restaurant tonight, and she’s replied.',
  difficulty: 'beginner_plus',
  characterId: 'leungje',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how many people', 'Give your name', 'Order ahead'],
  keyPhrases: [line('三人です。', 'sannin desu.', 'Three of us.'), line('ラーメンを三つください。', 'rāmen o mittsu kudasai.', 'Three ramen, please.')],
  requiredUnitId: 'u4',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'assessment', [line('こんにちは！佐藤です。', 'konnichiwa! satō desu.', 'Hello! This is Satō.'), line('何名様ですか？', 'nanmeisama desu ka?', 'How many people?')], [
      yes('three', 'say_people', ['三人です。', 'sannin desu.', 'Three of us.'], 'name'),
      yes('two', 'say_people', ['二人です。', 'futari desu.', 'Two of us.'], 'name'),
      no('age', 'wrong_count', ['十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.'], 'That’s your age! She asked how many people: 二人 or 三人.'),
      no('things', 'wrong_count', ['三つです。', 'mittsu desu.', 'Three (things).'], 'つ counts things. People are counted with 人: 三人.'),
    ]),
    node('name', 'assessment', [line('お名前は？', 'onamae wa?', 'And your name?')], [
      yes('ken', 'give_name', ['ケンです。', 'ken desu.', 'I’m Ken.'], 'order'),
      yes('watashi', 'give_name', ['私はケンです。', 'watashi wa ken desu.', 'My name is Ken.'], 'order'),
      no('sato', 'wrong_name', ['佐藤です。', 'satō desu.', 'I’m Satō.'], 'That’s her name! Give yours: ケンです.'),
    ]),
    node('order', 'branch', [line('ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'), line('ご注文は？ラーメンがおいしいです！', 'gochūmon wa? rāmen ga oishii desu!', 'Would you like to order ahead? The ramen is good!')], [
      yes('ramen', 'order_ramen', ['ラーメンを三つください。', 'rāmen o mittsu kudasai.', 'Three ramen, please.'], 'ramen'),
      yes('later', 'order_later', ['いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.'], 'later'),
    ]),
    node('ramen', 'message', [line('はい、ラーメン三つ！', 'hai, rāmen mittsu!', 'Right, three ramen!')], 'end'),
    node('later', 'message', [line('はい、大丈夫です。', 'hai, daijōbu desu.', 'That’s fine.')], 'end'),
    node('end', 'completion', [line('ありがとうございます。お待ちしています！', 'arigatō gozaimasu. omachi shite imasu!', 'Thank you. We look forward to seeing you!')]),
  ),
};

/** A phone call from Grandma: she's baked a cake */
const grandmasCall: Conversation = {
  id: 'ja-grandmas-call',
  kind: 'call',
  title: 'Grandma’s Calling',
  description: 'Grandma’s baked you a cake.',
  scenario: 'Grandma’s calling. She’s baked a cake and wants to know if you’re coming round.',
  difficulty: 'beginner_plus',
  characterId: 'grandma',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Answer the phone with もしもし', 'Say yes please and no thank you', 'Ask for one or two'],
  keyPhrases: [line('もしもし？', 'moshi moshi?', 'Hello? (on the phone)'), line('はい、お願いします！', 'hai, onegai shimasu!', 'Yes, please!'), line('二つください。', 'futatsu kudasai.', 'Two, please.')],
  requiredUnitId: 'u4',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('もしもし、ケン？おばあちゃんです！', 'moshi moshi, ken? obāchan desu!', 'Hello, Ken? It’s Grandma!')], [
      yes('grandma', 'greet', ['おばあちゃん！こんにちは！', 'obāchan! konnichiwa!', 'Grandma! Hello!'], 'cake'),
      yes('hello', 'greet', ['こんにちは！', 'konnichiwa!', 'Hello!'], 'cake'),
      no('bye', 'hang_up', ['さようなら！', 'sayōnara!', 'Goodbye!'], 'Don’t hang up on Grandma! Say hello: おばあちゃん！こんにちは！'),
    ]),
    node('cake', 'assessment', [line('ケーキを食べますか？', 'kēki o tabemasu ka?', 'Would you like some cake?')], [
      yes('please', 'accept', ['はい、お願いします！', 'hai, onegai shimasu!', 'Yes, please!'], 'count'),
      yes('no', 'decline', ['いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.'], 'onigiri'),
      no('price', 'off_topic', ['五百円です。', 'go hyaku en desu.', 'It’s five hundred yen.'], 'That’s a price, and Grandma’s cake is free! Say はい、お願いします or いいえ、結構です.'),
    ]),
    node('count', 'assessment', [line('一つ？二つ？', 'hitotsu? futatsu?', 'One slice? Two?')], [
      yes('two', 'say_count', ['二つください！', 'futatsu kudasai!', 'Two, please!'], 'tea'),
      yes('one', 'say_count', ['一つください。', 'hitotsu kudasai.', 'One, please.'], 'tea'),
      no('people', 'wrong_count', ['二人です。', 'futari desu.', 'Two of us.'], '二人 counts people. For slices of cake, use つ: 一つ or 二つ.'),
    ]),
    node('onigiri', 'branch', [line('おにぎりは？', 'onigiri wa?', 'Rice balls, then?')], [
      yes('please', 'accept', ['はい、お願いします！', 'hai, onegai shimasu!', 'Yes, please!'], 'tea'),
      yes('like', 'accept', ['はい！おにぎりが好きです！', 'hai! onigiri ga suki desu!', 'Yes! I love rice balls!'], 'tea'),
    ]),
    node('tea', 'branch', [line('お茶も飲みますか？', 'ocha mo nomimasu ka?', 'And some green tea too?')], [
      yes('please', 'accept', ['はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.'], 'end'),
      yes('thanks', 'accept_thanks', ['はい、ありがとうございます！', 'hai, arigatō gozaimasu!', 'Yes, thank you!'], 'end'),
    ]),
    node('end', 'completion', [line('はい！またね！', 'hai! mata ne!', 'Lovely! See you soon!')]),
  ),
};

/** Hina invites you out at the weekend */
const weekendPlans: Conversation = {
  id: 'ja-weekend-plans',
  title: 'Weekend Plans',
  description: 'Plan the weekend with Hina.',
  scenario: 'It’s Thursday. Hina, from the beach hut, asks what you’re doing this weekend.',
  difficulty: 'beginner_plus',
  characterId: 'ahching',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say if you’re free', 'Turn down a plan politely with ちょっと…', 'Agree on a time and a place'],
  keyPhrases: [
    line('土曜日はちょっと…', 'doyōbi wa chotto…', 'Saturday’s a bit… (no, sorry)'),
    line('いいですね！行きましょう。', 'ii desu ne! ikimashō.', 'Sounds good! Let’s go.'),
    line('何時に会いましょうか？', 'nanji ni aimashō ka?', 'What time shall we meet?'),
  ],
  requiredUnitId: 'u14',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、こんばんは！ひなです。', 'ken san, konbanwa! hina desu.', 'Evening, Ken! It’s Hina.'), line('週末、暇ですか？', 'shūmatsu, hima desu ka?', 'Are you free this weekend?')], [
      yes('free', 'say_free', ['はい、暇です！', 'hai, hima desu!', 'Yes, I’m free!'], 'karaoke'),
      yes('sunday', 'say_free', ['日曜日は暇です。', 'nichiyōbi wa hima desu.', 'I’m free on Sunday.'], 'karaoke'),
      no('busy', 'off_topic', ['はい、仕事です。', 'hai, shigoto desu.', 'Yes, I’m working.'], 'はい would mean “yes, I’m free”, and then you say you’re working! Answer はい、暇です, or say which day you’re free.'),
    ]),
    node('karaoke', 'assessment', [line('土曜日の夜、一緒にカラオケに行きませんか？', 'doyōbi no yoru, issho ni karaoke ni ikimasen ka?', 'Would you like to go to karaoke on Saturday night?')], [
      yes('chotto', 'decline_politely', ['すみません、土曜日はちょっと…', 'sumimasen, doyōbi wa chotto…', 'Sorry, Saturday’s a bit…'], 'sunday', 'Perfect: in Japanese you don’t need to finish the sentence. ちょっと… says no, kindly.'),
      yes('youji', 'decline_politely', ['土曜日はちょっと用事があります。', 'doyōbi wa chotto yōji ga arimasu.', 'I’ve got something on on Saturday.'], 'sunday'),
      no('ikimasen', 'too_blunt', ['いいえ、行きません。', 'iie, ikimasen.', 'No, I won’t go.'], 'That sounds very cold! 行きませんか？ is an invitation. Turn it down gently: 土曜日はちょっと…'),
    ]),
    node('sunday', 'branch', [line('そうですか、残念！', 'sō desu ka, zannen!', 'Oh, what a shame!'), line('じゃあ、日曜日に渋谷で買い物はどうですか？', 'jā, nichiyōbi ni shibuya de kaimono wa dō desu ka?', 'How about shopping in Shibuya on Sunday, then?')], [
      yes('zehi', 'accept', ['いいですね！ぜひ！', 'ii desu ne! zehi!', 'Sounds great! I’d love to!'], 'time'),
      yes('ikimashou', 'accept', ['日曜日は大丈夫です。行きましょう！', 'nichiyōbi wa daijōbu desu. ikimashō!', 'Sunday’s fine. Let’s go!'], 'time'),
    ]),
    node('time', 'assessment', [line('何時に会いましょうか？', 'nanji ni aimashō ka?', 'What time shall we meet?')], [
      yes('one', 'say_time', ['一時はどうですか？', 'ichi ji wa dō desu ka?', 'How about one o’clock?'], 'place'),
      yes('eleven', 'say_time', ['十一時に会いましょう。', 'jūichi ji ni aimashō.', 'Let’s meet at eleven.'], 'place'),
      no('kinou', 'wrong_time', ['昨日会いました。', 'kinō aimashita.', 'We met yesterday.'], 'That’s the past! She’s asking what time to meet on Sunday: 一時はどうですか？'),
    ]),
    node('place', 'message', [line('いいですよ。じゃあ、ハチ公の前で！', 'ii desu yo. jā, hachikō no mae de!', 'Sure. In front of Hachikō, then!'), line('渋谷駅の犬の像、わかりますか？', 'shibuya eki no inu no zō, wakarimasu ka?', 'You know the dog statue at Shibuya Station?')], [
      yes('wakarimasu', 'agree', ['はい、わかります！', 'hai, wakarimasu!', 'Yes, I know it!'], 'end'),
      yes('hajimete', 'agree', ['初めてです。でも、大丈夫です！', 'hajimete desu. demo, daijōbu desu!', 'I’ve never been. But I’ll find it!'], 'end'),
      no('neko', 'off_topic', ['猫が好きです。', 'neko ga suki desu.', 'I like cats.'], 'Hachikō is a dog, and the most famous meeting spot in Tokyo! Just say はい、わかります.'),
    ]),
    node('end', 'completion', [line('じゃあ、日曜日に！楽しみ！', 'jā, nichiyōbi ni! tanoshimi!', 'See you on Sunday! Can’t wait!')]),
  ),
};

/** Takumi calls: you're late, and the train's held up */
const runningLate: Conversation = {
  id: 'ja-running-late',
  kind: 'call',
  title: 'Running Late',
  description: 'You’re late. Takumi calls to find you.',
  scenario: 'Your train’s stuck, you’re late to meet Takumi, and he’s calling. Say sorry.',
  difficulty: 'beginner_plus',
  characterId: 'kit',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Answer the phone with もしもし', 'Say where you are', 'Apologise for being late', 'Say how long you’ll be'],
  keyPhrases: [
    line('今、電車の中です。', 'ima, densha no naka desu.', 'I’m on the train.'),
    line('本当にすみません！', 'hontō ni sumimasen!', 'I’m really sorry!'),
    line('十分ぐらいで着きます。', 'juppun gurai de tsukimasu.', 'I’ll be there in about ten minutes.'),
  ],
  requiredUnitId: 'u14',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('もしもし、ケンさん？たくみです。今どこですか？', 'moshi moshi, ken san? takumi desu. ima doko desu ka?', 'Hello, Ken? It’s Takumi. Where are you?')], [
      yes('train', 'say_where', ['今、電車の中です。', 'ima, densha no naka desu.', 'I’m on the train.'], 'late'),
      yes('station', 'say_where', ['今、駅です。', 'ima, eki desu.', 'I’m at the station.'], 'late'),
      no('ken', 'off_topic', ['ケンです。', 'ken desu.', 'It’s Ken.'], 'He knows it’s you! He’s asking where you are (どこ): 今、電車の中です.'),
    ]),
    node('late', 'assessment', [line('七時の約束ですよ。もう七時十分です！', 'shichi ji no yakusoku desu yo. mō shichi ji juppun desu!', 'We said seven! It’s already ten past!')], [
      yes('sorry', 'apologise', ['本当にすみません！', 'hontō ni sumimasen!', 'I’m really sorry!'], 'why'),
      yes('gomen', 'apologise', ['ごめんなさい！遅れます。', 'gomen nasai! okuremasu.', 'Sorry! I’m going to be late.'], 'why', 'Being on time matters a lot in Japan, so a proper apology is just right.'),
      no('thanks', 'wrong_politeness', ['ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.'], 'You’re the one who’s late! Say sorry: 本当にすみません！'),
    ]),
    node('why', 'assessment', [line('どうしましたか？', 'dō shimashita ka?', 'What happened?')], [
      yes('delay', 'give_reason', ['電車が遅れています。', 'densha ga okurete imasu.', 'The train’s running late.'], 'when'),
      yes('stopped', 'give_reason', ['電車が止まりました。すみません。', 'densha ga tomarimashita. sumimasen.', 'The train stopped. Sorry.'], 'when'),
      no('eiga', 'off_topic', ['映画が好きです。', 'eiga ga suki desu.', 'I like films.'], 'He asked what happened. Tell him the train is late: 電車が遅れています.'),
    ]),
    node('when', 'assessment', [line('そうですか。何分ぐらいで着きますか？', 'sō desu ka. nanpun gurai de tsukimasu ka?', 'I see. How long will you be?')], [
      yes('ten', 'say_when', ['十分ぐらいで着きます。', 'juppun gurai de tsukimasu.', 'I’ll be there in about ten minutes.'], 'wait'),
      yes('half', 'say_when', ['七時半に着きます。', 'shichi ji han ni tsukimasu.', 'I’ll get there at half past seven.'], 'wait'),
      no('yesterday', 'wrong_time', ['昨日着きました。', 'kinō tsukimashita.', 'I arrived yesterday.'], 'That’s the past! He’s asking how long you’ll be: 十分ぐらいで着きます.'),
    ]),
    node('wait', 'branch', [line('わかりました。じゃあ、映画館の前で待っていますね。', 'wakarimashita. jā, eigakan no mae de matte imasu ne.', 'OK. I’ll wait for you outside the cinema, then.')], [
      yes('thanks', 'thank', ['ありがとうございます！すぐ行きます。', 'arigatō gozaimasu! sugu ikimasu.', 'Thank you! I’ll be right there.'], 'end'),
      yes('sorry-again', 'apologise', ['本当にすみません。すぐ行きます！', 'hontō ni sumimasen. sugu ikimasu!', 'I’m so sorry. I’ll be right there!'], 'end'),
    ]),
    node('end', 'completion', [line('大丈夫ですよ。気をつけて！', 'daijōbu desu yo. ki o tsukete!', 'It’s fine. Take care!')]),
  ),
};

/** Aoi asks how your day went */
const howWasYourDay: Conversation = {
  id: 'ja-how-was-your-day',
  title: 'How Was Your Day?',
  description: 'Tell Aoi all about your day.',
  scenario: 'You’re finally home, and your neighbour Aoi asks how your day was.',
  difficulty: 'beginner_plus',
  characterId: 'ahyan',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how your day was', 'Say what you did, in the past', 'Say good night'],
  keyPhrases: [
    line('お疲れさま！', 'otsukaresama!', 'Well done today! (after work)'),
    line('楽しかったです。', 'tanoshikatta desu.', 'It was fun.'),
    line('おやすみなさい。', 'oyasumi nasai.', 'Good night.'),
  ],
  requiredUnitId: 'u15',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、お疲れさま！', 'ken san, otsukaresama!', 'Hi Ken, you must be tired!'), line('今日はどうでしたか？', 'kyō wa dō deshita ka?', 'How was your day?')], [
      yes('fun', 'good_day', ['楽しかったです！', 'tanoshikatta desu!', 'It was fun!'], 'what', 'お疲れさま is said at the end of a day’s work. You can say it back!'),
      yes('tired', 'tired_day', ['お疲れさまです。ちょっと疲れました。', 'otsukaresama desu. chotto tsukaremashita.', 'You too. I’m a bit tired.'], 'what'),
      no('tanoshii', 'wrong_tense', ['楽しいです！', 'tanoshii desu!', 'It’s fun!'], 'The day is over, so use the past: 楽しかったです.'),
    ]),
    node('what', 'assessment', [line('今日は何をしましたか？', 'kyō wa nani o shimashita ka?', 'What did you do today?')], [
      yes('shibuya', 'say_what_did', ['友だちと渋谷に行きました。', 'tomodachi to shibuya ni ikimashita.', 'I went to Shibuya with a friend.'], 'nice'),
      yes('work', 'say_what_did', ['ずっと仕事でした。', 'zutto shigoto deshita.', 'I was at work all day.'], 'work'),
      no('tomorrow', 'wrong_tense', ['明日、渋谷に行きます。', 'ashita, shibuya ni ikimasu.', 'I’m going to Shibuya tomorrow.'], 'She asked about today, which has already happened: use 行きました, not 行きます.'),
    ]),
    node('nice', 'branch', [line('いいですね！何を食べましたか？', 'ii desu ne! nani o tabemashita ka?', 'Lovely! What did you eat?')], [
      yes('ramen', 'say_food', ['ラーメンを食べました。おいしかったです！', 'rāmen o tabemashita. oishikatta desu!', 'I had ramen. It was delicious!'], 'me'),
      yes('nanimo', 'say_food', ['何も食べませんでした。お腹がすきました！', 'nanimo tabemasen deshita. onaka ga sukimashita!', 'I didn’t eat anything. I’m starving!'], 'me'),
    ]),
    node('work', 'message', [line('大変でしたね。', 'taihen deshita ne.', 'That sounds tough.')], 'me'),
    node('me', 'assessment', [line('私は今日、ずっと家にいました。', 'watashi wa kyō, zutto ie ni imashita.', 'I was at home all day today.'), line('明日は早いですか？', 'ashita wa hayai desu ka?', 'Are you up early tomorrow?')], [
      yes('early', 'say_tomorrow', ['はい、六時に起きます。', 'hai, roku ji ni okimasu.', 'Yes, I’m getting up at six.'], 'end'),
      yes('yasumi', 'say_tomorrow', ['いいえ、明日は休みです！', 'iie, ashita wa yasumi desu!', 'No, I’m off tomorrow!'], 'end'),
      no('okimashita', 'wrong_tense', ['六時に起きました。', 'roku ji ni okimashita.', 'I got up at six.'], 'That’s this morning. She’s asking about tomorrow: 六時に起きます.'),
    ]),
    node('end', 'completion', [line('じゃあ、ゆっくり休んでね。おやすみなさい！', 'jā, yukkuri yasunde ne. oyasumi nasai!', 'Get a good rest, then. Good night!')]),
  ),
};

/** Daiki messages after a long time */
const catchingUp: Conversation = {
  id: 'ja-catching-up',
  title: 'Catching Up',
  description: 'Tell Daiki what you’ve been up to.',
  scenario: 'Daiki, an old friend from Enoshima, has messaged after months of quiet.',
  difficulty: 'beginner_plus',
  characterId: 'ahkeung',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say long time no see', 'Say how you’ve been', 'Say what you did recently', 'Make a plan to meet'],
  keyPhrases: [
    line('お久しぶりです！', 'ohisashiburi desu!', 'Long time no see!'),
    line('おかげさまで、元気です。', 'okagesama de, genki desu.', 'I’m well, thanks.'),
    line('ぜひ！', 'zehi!', 'I’d love to!'),
  ],
  requiredUnitId: 'u15',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、お久しぶり！だいきです。', 'ken san, ohisashiburi! daiki desu.', 'Ken, long time no see! It’s Daiki.')], [
      yes('hisashiburi', 'greet', ['だいきさん！お久しぶりです！', 'daiki san! ohisashiburi desu!', 'Daiki! Long time no see!'], 'genki'),
      no('hajimemashite', 'wrong_greeting', ['はじめまして。', 'hajimemashite.', 'Nice to meet you.'], 'You’re old friends! はじめまして is only for the first time you meet. Say お久しぶりです.'),
    ]),
    node('genki', 'assessment', [line('お元気ですか？', 'ogenki desu ka?', 'How have you been?')], [
      yes('okage', 'say_how', ['おかげさまで、元気です。だいきさんは？', 'okagesama de, genki desu. daiki san wa?', 'Good, thanks. And you?'], 'busy', 'おかげさまで is a lovely, very Japanese touch: “thanks to you (and everyone)”.'),
      yes('maamaa', 'say_how', ['まあまあです。', 'māmā desu.', 'Not bad.'], 'busy'),
      no('ogenki', 'echo', ['お元気ですか？', 'ogenki desu ka?', 'How have you been?'], 'That’s his question! Answer it first: おかげさまで、元気です.'),
    ]),
    node('busy', 'message', [line('元気ですよ！でも、最近ずっと忙しかったです。', 'genki desu yo! demo, saikin zutto isogashikatta desu.', 'I’m good! But I’ve been really busy lately.'), line('ケンさんは、最近何をしましたか？', 'ken san wa, saikin nani o shimashita ka?', 'What have you been up to?')], [
      yes('kyoto', 'say_what_did', ['先月、京都に行きました。楽しかったです！', 'sengetsu, kyōto ni ikimashita. tanoshikatta desu!', 'I went to Kyoto last month. It was great!'], 'kyoto'),
      yes('work', 'say_what_did', ['ずっと仕事でした。何もしませんでした。', 'zutto shigoto deshita. nanimo shimasen deshita.', 'Just work. I didn’t do anything else.'], 'plan'),
      no('ikimasu', 'wrong_tense', ['京都に行きます。', 'kyōto ni ikimasu.', 'I’m going to Kyoto.'], 'He asked what you’ve done lately, so use the past: 京都に行きました.'),
    ]),
    node('kyoto', 'message', [line('いいですね！京都は一度行ったことがあります。', 'ii desu ne! kyōto wa ichido itta koto ga arimasu.', 'Lovely! I’ve been to Kyoto once.')], 'plan'),
    node('plan', 'assessment', [line('今度、一緒にご飯を食べませんか？店に来てください！', 'kondo, issho ni gohan o tabemasen ka? mise ni kite kudasai!', 'Shall we eat together some time? Come to the restaurant!')], [
      yes('zehi', 'accept', ['ぜひ！行きたいです。', 'zehi! ikitai desu.', 'I’d love to! I want to go.'], 'when'),
      yes('ikimashou', 'accept', ['いいですね。行きましょう！', 'ii desu ne. ikimashō!', 'Good idea. Let’s!'], 'when'),
      no('tabemasen', 'misread_invite', ['いいえ、食べません。', 'iie, tabemasen.', 'No, I don’t eat.'], '食べませんか？ is an invitation (“won’t we eat…?”), not a question about whether you eat! Say ぜひ！'),
    ]),
    node('when', 'branch', [line('来週の土曜日はどうですか？', 'raishū no doyōbi wa dō desu ka?', 'How about Saturday next week?')], [
      yes('ok', 'agree', ['大丈夫です！楽しみです。', 'daijōbu desu! tanoshimi desu.', 'That works! Can’t wait.'], 'end'),
      yes('sunday', 'counter', ['土曜日はちょっと…。日曜日はどうですか？', 'doyōbi wa chotto…. nichiyōbi wa dō desu ka?', 'Saturday’s a bit tricky… How about Sunday?'], 'end'),
    ]),
    node('end', 'completion', [line('じゃあ、また連絡します！', 'jā, mata renraku shimasu!', 'Great, I’ll be in touch!')]),
  ),
};

/** Haruka asks where you live */
const whereDoYouLive: Conversation = {
  id: 'ja-where-do-you-live',
  title: 'Where Do You Live?',
  description: 'Haruka asks about your place.',
  scenario: 'Haruka’s flat-hunting and asks what your neighbourhood is like.',
  difficulty: 'beginner_plus',
  characterId: 'ahkei',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say where you live and your nearest station', 'Say what your home is like', 'Talk about your neighbours'],
  keyPhrases: [
    line('駅の近くに住んでいます。', 'eki no chikaku ni sunde imasu.', 'I live near the station.'),
    line('狭いです。でも、便利です。', 'semai desu. demo, benri desu.', 'It’s small. But it’s handy.'),
    line('ぜひ遊びに来てください！', 'zehi asobi ni kite kudasai!', 'Do come round!'),
  ],
  requiredUnitId: 'u17',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、ちょっと聞いてもいいですか？', 'ken san, chotto kiite mo ii desu ka?', 'Ken, can I ask you something?'), line('今、新しい部屋を探しています。ケンさんはどこに住んでいますか？', 'ima, atarashii heya o sagashite imasu. ken san wa doko ni sunde imasu ka?', 'I’m looking for a new place. Where do you live?')], [
      yes('eki', 'say_where_live', ['駅の近くのアパートに住んでいます。', 'eki no chikaku no apāto ni sunde imasu.', 'I live in a flat near the station.'], 'station'),
      yes('setagaya', 'say_where_live', ['世田谷に住んでいます。', 'setagaya ni sunde imasu.', 'I live in Setagaya.'], 'station'),
      no('sumitai', 'off_topic', ['京都に住みたいです。', 'kyōto ni sumitai desu.', 'I want to live in Kyoto.'], 'That’s where you’d like to live. She asked where you live now: …に住んでいます.'),
    ]),
    node('station', 'assessment', [line('いいですね。最寄り駅はどこですか？', 'ii desu ne. moyori eki wa doko desu ka?', 'Nice. What’s your nearest station?')], [
      yes('sangenjaya', 'say_station', ['三軒茶屋です。駅から五分です。', 'sangenjaya desu. eki kara go fun desu.', 'Sangenjaya. It’s five minutes from the station.'], 'like'),
      yes('shibuya', 'say_station', ['渋谷です。とても近いです！', 'shibuya desu. totemo chikai desu!', 'Shibuya. It’s really close!'], 'like', 'In Tokyo, people often say where they live by their nearest station (最寄り駅).'),
      no('densha', 'off_topic', ['電車で行きます。', 'densha de ikimasu.', 'I go by train.'], 'She asked which station is nearest (最寄り駅): name it, e.g. 三軒茶屋です.'),
    ]),
    node('like', 'assessment', [line('部屋はどうですか？', 'heya wa dō desu ka?', 'What’s your place like?')], [
      yes('semai', 'describe_home', ['狭いです。でも、便利です。', 'semai desu. demo, benri desu.', 'It’s small. But it’s handy.'], 'neighbours'),
      yes('atarashii', 'describe_home', ['新しくて、きれいです。', 'atarashikute, kirei desu.', 'It’s new and clean.'], 'neighbours'),
      no('oishii', 'wrong_adjective', ['とてもおいしいです。', 'totemo oishii desu.', 'It’s very tasty.'], 'おいしい is only for food! Try 便利です (handy) or きれいです (clean).'),
    ]),
    node('neighbours', 'branch', [line('近所は静かですか？', 'kinjo wa shizuka desu ka?', 'Is it quiet round there?')], [
      yes('quiet', 'describe_area', ['はい、静かです。隣の人も親切です。', 'hai, shizuka desu. tonari no hito mo shinsetsu desu.', 'Yes, it’s quiet. My neighbours are kind too.'], 'visit'),
      yes('noisy', 'describe_area', ['ちょっとうるさいです。でも、楽しいです！', 'chotto urusai desu. demo, tanoshii desu!', 'It’s a bit noisy. But it’s fun!'], 'visit'),
    ]),
    node('visit', 'assessment', [line('いいなあ。今度、見に行ってもいいですか？', 'ii nā. kondo, mi ni itte mo ii desu ka?', 'Sounds nice. Could I come and see it some time?')], [
      yes('zehi', 'invite', ['ぜひ遊びに来てください！', 'zehi asobi ni kite kudasai!', 'Do come round!'], 'end'),
      yes('douzo', 'invite', ['はい、どうぞ！いつでも来てください。', 'hai, dōzo! itsudemo kite kudasai.', 'Of course! Come any time.'], 'end'),
      no('dame', 'too_blunt', ['だめです。', 'dame desu.', 'No, you can’t.'], 'Ouch! That’s a very blunt no. Invite her: ぜひ遊びに来てください！'),
    ]),
    node('end', 'completion', [line('ありがとう！楽しみにしています。', 'arigatō! tanoshimi ni shite imasu.', 'Thanks! I’m looking forward to it.')]),
  ),
};

/** Mai is booking karaoke, and wants to know how many are coming */
const karaokeNight: Conversation = {
  id: 'ja-karaoke-night',
  title: 'Karaoke Night',
  description: 'Mai’s booking karaoke. How many?',
  scenario: 'Mai, from your Japanese class, is booking karaoke for tonight. Are you coming?',
  difficulty: 'beginner_plus',
  characterId: 'ahman',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how many people', 'Say how old you are', 'Count people, not things'],
  keyPhrases: [line('二人です。', 'futari desu.', 'Two of us.'), line('二十歳です。', 'hatachi desu.', 'I’m twenty.'), line('はい、行きます！', 'hai, ikimasu!', 'Yes, I’ll come!')],
  requiredUnitId: 'u3',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、こんにちは！まいです。', 'ken san, konnichiwa! mai desu.', 'Hi Ken! It’s Mai.'), line('今晩、カラオケに行きます！ケンさんも来ますか？', 'konban, karaoke ni ikimasu! ken san mo kimasu ka?', 'We’re going to karaoke tonight! Are you coming too?')], [
      yes('go', 'accept', ['はい、行きます！', 'hai, ikimasu!', 'Yes, I’ll come!'], 'people'),
      yes('nice', 'accept', ['いいですね！行きます！', 'ii desu ne! ikimasu!', 'Sounds great! I’ll come!'], 'people', 'Karaoke in Japan means a private room just for your group, booked by the hour.'),
      no('count', 'off_topic', ['一、二、三！', 'ichi, ni, san!', 'One, two, three!'], 'Counting is coming! First, she asked if you’re coming: はい、行きます！'),
    ]),
    node('people', 'assessment', [line('何人で来ますか？', 'nannin de kimasu ka?', 'How many of you are coming?')], [
      yes('two', 'say_people', ['二人です。', 'futari desu.', 'Two of us.'], 'total', 'One and two people are special: 一人 (hitori), 二人 (futari). From three it’s 三人, 四人…'),
      yes('one', 'say_people', ['一人です。', 'hitori desu.', 'Just me.'], 'total'),
      no('things', 'wrong_counter', ['二つです。', 'futatsu desu.', 'Two (things).'], 'つ counts things, like cakes or rice balls. For people, say 一人 (hitori) or 二人 (futari).'),
    ]),
    node('total', 'assessment', [line('じゃあ、全部で五人です！', 'jā, zenbu de gonin desu!', 'So that’s five of us in all!'), line('ケンさんはおいくつですか？', 'ken san wa oikutsu desu ka?', 'How old are you, Ken?')], [
      yes('twenty', 'say_age', ['二十歳です。', 'hatachi desu.', 'I’m twenty.'], 'me', 'Twenty has its own word: 二十歳 is はたち, not にじゅっさい. It’s the age you become an adult in Japan.'),
      yes('nineteen', 'say_age', ['十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.'], 'me'),
      no('people', 'wrong_counter', ['二十人です。', 'ni jū nin desu.', 'There are twenty of us.'], '人 counts people, so that’s “twenty people”! For your age, use 歳: 二十歳 (はたち).'),
    ]),
    node('me', 'branch', [line('私も二十歳です！', 'watashi mo hatachi desu!', 'I’m twenty too!'), line('カラオケは七時からです。', 'karaoke wa shichi ji kara desu.', 'Karaoke starts at seven.')], [
      yes('seven', 'agree', ['はい、七時ですね！', 'hai, shichi ji desu ne!', 'OK, seven o’clock!'], 'bye'),
      yes('fun', 'agree', ['楽しみです！', 'tanoshimi desu!', 'I can’t wait!'], 'bye'),
    ]),
    node('bye', 'completion', [line('じゃあ、またあとで！', 'jā, mata ato de!', 'See you later, then!')]),
  ),
};

/** Aoi sends a photo of her family */
const familyPhotos: Conversation = {
  id: 'ja-family-photos',
  title: 'Family Photos',
  description: 'Aoi shows you her family.',
  scenario: 'Aoi’s sent a family photo from Osaka. Careful: your family and hers use different words.',
  difficulty: 'beginner_plus',
  characterId: 'ahyan',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Talk about brothers and sisters', 'Use 母 for your mum and お母さん for someone else’s', 'Say where your family is'],
  keyPhrases: [line('姉が二人います。', 'ane ga futari imasu.', 'I have two older sisters.'), line('兄弟はいません。', 'kyōdai wa imasen.', 'I don’t have any brothers or sisters.'), line('お母さん、きれいですね！', 'okāsan, kirei desu ne!', 'Your mum’s so pretty!')],
  requiredUnitId: 'u5',
  startNodeId: 'photo',
  review: 'draft',
  nodes: nodes(
    node('photo', 'message', [line('見てください！私の家族です。', 'mite kudasai! watashi no kazoku desu.', 'Look! This is my family.'), line('これは母と父です。', 'kore wa haha to chichi desu.', 'This is my mum and dad.')], [
      yes('nice', 'compliment', ['すてきな家族ですね！', 'suteki na kazoku desu ne!', 'What a lovely family!'], 'siblings'),
      yes('mum', 'compliment', ['お母さん、きれいですね！', 'okāsan, kirei desu ne!', 'Your mum’s so pretty!'], 'siblings', 'Her mum is お母さん. 母 is only for your own mum.'),
      no('haha', 'wrong_word', ['母はきれいですね！', 'haha wa kirei desu ne!', 'My mum’s so pretty!'], '母 means your own mum, so that sounds like it’s your mother in the photo! For hers, say お母さん.'),
    ]),
    node('siblings', 'assessment', [line('これは兄です。ケンさんは兄弟がいますか？', 'kore wa ani desu. ken san wa kyōdai ga imasu ka?', 'This is my big brother. Do you have any brothers or sisters?')], [
      yes('sisters', 'have_siblings', ['姉が二人います。', 'ane ga futari imasu.', 'I have two older sisters.'], 'ages'),
      yes('none', 'no_siblings', ['いいえ、兄弟はいません。', 'iie, kyōdai wa imasen.', 'No, I don’t have any brothers or sisters.'], 'only'),
      no('oneesan', 'wrong_word', ['お姉さんが二人います。', 'onēsan ga futari imasu.', 'I have two (honourable) older sisters.'], 'お姉さん is for someone else’s sister. For your own, Japanese uses the plain word 姉: 姉が二人います.'),
    ]),
    node('ages', 'assessment', [line('お姉さんが二人！おいくつですか？', 'onēsan ga futari! oikutsu desu ka?', 'Two big sisters! How old are they?')], [
      yes('ages', 'say_ages', ['二十二歳と二十五歳です。', 'ni jū ni sai to ni jū go sai desu.', 'Twenty-two and twenty-five.'], 'where'),
      no('count', 'off_topic', ['二人です。', 'futari desu.', 'Two of them.'], 'You’ve said there are two. おいくつ asks how old they are: say their ages with 歳.'),
    ]),
    node('only', 'message', [line('そうですか。私は兄が一人います。', 'sō desu ka. watashi wa ani ga hitori imasu.', 'I see. I’ve got one big brother.')], 'where'),
    node('where', 'assessment', [line('ケンさんのお母さんはどこにいますか？', 'ken san no okāsan wa doko ni imasu ka?', 'Where’s your mum, Ken?')], [
      yes('london', 'say_where', ['母はロンドンにいます。', 'haha wa rondon ni imasu.', 'My mum’s in London.'], 'end'),
      yes('home', 'say_where', ['母はイギリスの家にいます。', 'haha wa igirisu no ie ni imasu.', 'My mum’s at home in the UK.'], 'end'),
      no('okaasan', 'wrong_word', ['お母さんはロンドンにいます。', 'okāsan wa rondon ni imasu.', 'My (honourable) mum’s in London.'], 'Aoi said お母さん because it’s your mum. Talking about your own mum, say 母: 母はロンドンにいます.'),
    ]),
    node('end', 'completion', [line('いつか会いたいです！', 'itsuka aitai desu!', 'I’d love to meet her one day!')]),
  ),
};

/** You've moved in, and left a gift for your new neighbour */
const newNeighbour: Conversation = {
  id: 'ja-new-neighbour',
  title: 'The New Neighbour',
  description: 'Takahashi-san found your gift.',
  scenario: 'You’ve moved in and left gifts at the neighbours’ doors. Takahashi-san has messaged.',
  difficulty: 'beginner_plus',
  characterId: 'wongsaang',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say what something is', 'Say how much Japanese you speak', 'Answer a compliment modestly'],
  keyPhrases: [line('はい、少し話します。', 'hai, sukoshi hanashimasu.', 'Yes, a little.'), line('いいえ、まだまだです。', 'iie, madamada desu.', 'Oh no, I’ve a long way to go.'), line('よろしくお願いします。', 'yoroshiku onegai shimasu.', 'I hope we’ll get along.')],
  requiredUnitId: 'u6',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'assessment', [line('こんにちは。となりの高橋です。', 'konnichiwa. tonari no takahashi desu.', 'Hello. It’s Takahashi from next door.'), line('これは何ですか？ドアの前にありました。', 'kore wa nan desu ka? doa no mae ni arimashita.', 'What’s this? It was outside my door.')], [
      yes('gift', 'say_what', ['ロンドンのお菓子です！', 'rondon no okashi desu!', 'Biscuits from London!'], 'from', 'In Japan, when you move in, you take a small gift to your neighbours to say hello.'),
      yes('omiyage', 'say_what', ['おみやげです。どうぞ！', 'omiyage desu. dōzo!', 'It’s a little gift. Please have it!'], 'from'),
      no('toilet', 'off_topic', ['トイレはあそこです。', 'toire wa asoko desu.', 'The toilet’s over there.'], 'That tells him where the toilet is! He asked what this is (何ですか): it’s your gift.'),
    ]),
    node('from', 'assessment', [line('ありがとうございます！どこから来ましたか？', 'arigatō gozaimasu! doko kara kimashita ka?', 'Thank you! Where are you from?')], [
      yes('uk', 'say_country', ['イギリスから来ました。', 'igirisu kara kimashita.', 'I’m from the UK.'], 'nihongo'),
      no('station', 'wrong_place', ['駅から来ました。', 'eki kara kimashita.', 'I came from the station.'], 'True, maybe! But he wants to know which country: イギリスから来ました.'),
    ]),
    node('nihongo', 'assessment', [line('日本語を話しますか？', 'nihongo o hanashimasu ka?', 'Do you speak Japanese?')], [
      yes('little', 'can_speak', ['はい、少し話します。', 'hai, sukoshi hanashimasu.', 'Yes, a little.'], 'praise'),
      yes('just', 'can_speak', ['少しだけです。', 'sukoshi dake desu.', 'Just a little.'], 'praise'),
      no('jouzu', 'boast', ['はい、上手です！', 'hai, jōzu desu!', 'Yes, I’m good at it!'], 'In Japanese you don’t call your own skills 上手 (good). Be modest: はい、少し話します.'),
    ]),
    node('praise', 'assessment', [line('上手ですね！', 'jōzu desu ne!', 'Your Japanese is good!')], [
      yes('madamada', 'modest', ['いいえ、まだまだです。', 'iie, madamada desu.', 'Oh no, I’ve a long way to go.'], 'rubbish', 'まだまだ, “still a long way to go”, is the modest way to take a compliment.'),
      yes('thanks', 'modest', ['ありがとうございます。でも、まだまだです。', 'arigatō gozaimasu. demo, madamada desu.', 'Thank you. But I’ve a long way to go.'], 'rubbish'),
      no('yes', 'boast', ['はい、上手です。', 'hai, jōzu desu.', 'Yes, I’m good.'], 'Agreeing that you’re good sounds boastful in Japanese. Brush it off: いいえ、まだまだです.'),
    ]),
    node('rubbish', 'branch', [line('ゴミの日は火曜日と金曜日です。', 'gomi no hi wa kayōbi to kin\'yōbi desu.', 'Rubbish goes out on Tuesdays and Fridays.')], [
      yes('ok', 'understand', ['わかりました。ありがとうございます！', 'wakarimashita. arigatō gozaimasu!', 'Got it. Thank you!'], 'end', 'Japan sorts its rubbish carefully, and each kind goes out on its own day.'),
      yes('repeat', 'understand', ['火曜日と金曜日ですね。', 'kayōbi to kin\'yōbi desu ne.', 'Tuesdays and Fridays, right.'], 'end'),
    ]),
    node('end', 'completion', [line('これからよろしくお願いします。', 'kore kara yoroshiku onegai shimasu.', 'I hope we’ll get along as neighbours.')]),
  ),
};

/** Haruka calls from a sale in Harajuku */
const saleCall: Conversation = {
  id: 'ja-sale-call',
  kind: 'call',
  title: 'Sale in Harajuku',
  description: 'Haruka’s found a bargain for you.',
  scenario: 'Haruka’s calling from a sale in Harajuku. She wants to pick something up for you.',
  difficulty: 'beginner_plus',
  characterId: 'ahkei',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say which colour you like', 'Talk about prices', 'Thank someone who pays for you'],
  keyPhrases: [line('黒が好きです。', 'kuro ga suki desu.', 'I like black.'), line('安いですね！', 'yasui desu ne!', 'That’s cheap!'), line('すみません、ありがとう！', 'sumimasen, arigatō!', 'Oh, thank you so much!')],
  requiredUnitId: 'u8',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('もしもし、ケンさん？はるかです！', 'moshi moshi, ken san? haruka desu!', 'Hello, Ken? It’s Haruka!')], [
      yes('moshi', 'greet', ['もしもし、はるかさん！', 'moshi moshi, haruka san!', 'Hello, Haruka!'], 'sale'),
      yes('hello', 'greet', ['はるかさん！こんにちは！', 'haruka san! konnichiwa!', 'Haruka! Hi!'], 'sale'),
      no('bye', 'hang_up', ['さようなら！', 'sayōnara!', 'Goodbye!'], 'Don’t hang up on her! Say hello: もしもし、はるかさん！'),
    ]),
    node('sale', 'assessment', [line('今、原宿で買い物しています。', 'ima, harajuku de kaimono shite imasu.', 'I’m shopping in Harajuku.'), line('シャツがとても安いです！ケンさんも買いますか？', 'shatsu ga totemo yasui desu! ken san mo kaimasu ka?', 'The shirts are really cheap! Do you want one?')], [
      yes('buy', 'accept', ['はい、買います！', 'hai, kaimasu!', 'Yes, I’ll get one!'], 'colour'),
      yes('please', 'accept', ['いいですね！お願いします！', 'ii desu ne! onegai shimasu!', 'Great! Yes, please!'], 'colour'),
      no('train', 'off_topic', ['電車で行きます。', 'densha de ikimasu.', 'I’ll go by train.'], 'She asked if you want a shirt (買いますか). Say はい、買います！'),
    ]),
    node('colour', 'assessment', [line('何色が好きですか？赤、白、黒…', 'nani iro ga suki desu ka? aka, shiro, kuro…', 'Which colour do you like? Red, white, black…')], [
      yes('black', 'pick_colour', ['黒が好きです。', 'kuro ga suki desu.', 'I like black.'], 'price'),
      yes('white', 'pick_colour', ['白いシャツがいいです。', 'shiroi shatsu ga ii desu.', 'A white shirt would be good.'], 'price', 'Colours have two forms: 白 (white, the colour) and 白い (white, describing something): 白いシャツ.'),
      no('kuroi', 'wrong_form', ['黒いです。', 'kuroi desu.', 'It’s black.'], '黒いです describes something (“it’s black”). Say which you like: 黒が好きです.'),
    ]),
    node('price', 'assessment', [line('千五百円です。安いですね！', 'sen go hyaku en desu. yasui desu ne!', 'It’s fifteen hundred yen. Cheap, right?')], [
      yes('cheap', 'agree', ['安いですね！お願いします！', 'yasui desu ne! onegai shimasu!', 'That is cheap! Yes, please!'], 'pay'),
      yes('please', 'agree', ['はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.'], 'pay'),
      no('expensive', 'misheard', ['高いですか？', 'takai desu ka?', 'Is it expensive?'], 'She’s just said it’s cheap (安い)! Say お願いします and she’ll get it.'),
    ]),
    node('pay', 'assessment', [line('このお店は現金だけです。', 'kono omise wa genkin dake desu.', 'This shop only takes cash.'), line('今日は私が払います！', 'kyō wa watashi ga haraimasu!', 'I’ll pay today!')], [
      yes('sumimasen', 'thank_favour', ['すみません、ありがとう！', 'sumimasen, arigatō!', 'Oh, thank you so much!'], 'end', 'すみません also says thank you, when someone goes to trouble for you.'),
      yes('tomorrow', 'thank_favour', ['ありがとうございます！明日払います。', 'arigatō gozaimasu! ashita haraimasu.', 'Thank you! I’ll pay you back tomorrow.'], 'end'),
      no('card', 'wrong_payment', ['カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.'], 'It’s cash only, and she’s paying! Lots of small shops in Japan still take only cash. Thank her: すみません、ありがとう！'),
    ]),
    node('end', 'completion', [line('いいえ！じゃあ、明日ね！', 'iie! jā, ashita ne!', 'No problem! See you tomorrow!')]),
  ),
};

/** Hina's waiting for you at the station */
const atTheGates: Conversation = {
  id: 'ja-at-the-gates',
  kind: 'call',
  title: 'Meet at the Gates',
  description: 'Hina’s waiting at the station.',
  scenario: 'Hina’s calling: you’re meeting at a big station, so find which exit’s gates she’s at.',
  difficulty: 'beginner_plus',
  characterId: 'ahching',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say where you are', 'Check where to meet', 'Ask if it’s far'],
  keyPhrases: [line('駅にいます。', 'eki ni imasu.', 'I’m at the station.'), line('北口ですね。', 'kitaguchi desu ne.', 'The north exit, right.'), line('遠いですか？', 'tōi desu ka?', 'Is it far?')],
  requiredUnitId: 'u9',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'assessment', [line('もしもし、ケンさん？ひなです。', 'moshi moshi, ken san? hina desu.', 'Hello, Ken? It’s Hina.'), line('今、どこですか？', 'ima, doko desu ka?', 'Where are you now?')], [
      yes('station', 'say_where', ['駅にいます。', 'eki ni imasu.', 'I’m at the station.'], 'gate'),
      yes('train', 'say_where', ['今、電車の中です。', 'ima, densha no naka desu.', 'I’m on the train.'], 'gate'),
      no('left', 'off_topic', ['駅は左です。', 'eki wa hidari desu.', 'The station is on the left.'], 'That says where the station is. She asked where you are: 駅にいます.'),
    ]),
    node('gate', 'assessment', [line('私は北口の改札の前にいます。', 'watashi wa kitaguchi no kaisatsu no mae ni imasu.', 'I’m in front of the ticket gates at the north exit.')], [
      yes('north', 'confirm', ['北口ですね。わかりました！', 'kitaguchi desu ne. wakarimashita!', 'The north exit, right. Got it!'], 'cafe', 'Big stations have many exits (口) and ticket gates (改札), so always say which one.'),
      yes('where', 'ask_where', ['すみません、北口はどこですか？', 'sumimasen, kitaguchi wa doko desu ka?', 'Sorry, where’s the north exit?'], 'signs'),
      no('taxi', 'off_topic', ['タクシーで帰ります。', 'takushī de kaerimasu.', 'I’ll get a taxi home.'], 'Going home already? Check where to meet: 北口ですね.'),
    ]),
    node('signs', 'message', [line('まっすぐです。黄色い看板を見てください！', 'massugu desu. kiiroi kanban o mite kudasai!', 'Straight on. Follow the yellow signs!')], 'cafe'),
    node('cafe', 'assessment', [line('カフェは駅から近いです。歩きましょう！', 'kafe wa eki kara chikai desu. arukimashō!', 'The café’s close to the station. Let’s walk!')], [
      yes('walk', 'agree', ['はい、歩きましょう！', 'hai, arukimashō!', 'Yes, let’s walk!'], 'end'),
      yes('near', 'agree', ['近いですか？よかった！', 'chikai desu ka? yokatta!', 'It’s close? Great!'], 'end'),
      no('taxi', 'off_topic', ['タクシーで行きます。', 'takushī de ikimasu.', 'I’ll go by taxi.'], 'It’s close, so there’s no need! Say はい、歩きましょう！'),
    ]),
    node('end', 'completion', [line('じゃあ、北口で！', 'jā, kitaguchi de!', 'See you at the north exit, then!')]),
  ),
};

/** Sakura checks how you’re feeling */
const youOk: Conversation = {
  id: 'ja-you-ok',
  title: 'You OK?',
  description: 'Sakura checks how you’re feeling.',
  scenario: 'Sakura from the café saw you this morning. You looked tired, so she’s messaging to check on you.',
  difficulty: 'beginner_plus',
  characterId: 'ling',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how you feel', 'Say you’re hungry or thirsty', 'Say you’re unwell'],
  keyPhrases: [line('お元気ですか？', 'ogenki desu ka?', 'How are you?'), line('疲れました。', 'tsukaremashita.', 'I’m tired.'), line('お腹がすきました。', 'onaka ga sukimashita.', 'I’m hungry.')],
  requiredUnitId: 'u10',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('おはようございます、ケンさん！お元気ですか？', 'ohayō gozaimasu, ken san! ogenki desu ka?', 'Morning, Ken! How are you?')], [
      yes('tired', 'say_feeling', ['まあまあです。疲れました。', 'māmā desu. tsukaremashita.', 'So-so. I’m tired.'], 'tired'),
      yes('unwell', 'say_unwell', ['気分が悪いです。頭が痛いです。', 'kibun ga warui desu. atama ga itai desu.', 'I don’t feel well. I’ve got a headache.'], 'unwell'),
      no('hot', 'off_topic', ['今日は暑いです。', 'kyō wa atsui desu.', 'It’s hot today.'], 'She asked how you are (お元気ですか), not about the weather. Try まあまあです。疲れました.'),
    ]),
    node('tired', 'assessment', [line('大丈夫ですか？昼ご飯はもう食べましたか？', 'daijōbu desu ka? hirugohan wa mō tabemashita ka?', 'Are you OK? Have you had lunch yet?')], [
      yes('not-yet', 'say_hungry', ['まだです。お腹がすきました。', 'mada desu. onaka ga sukimashita.', 'Not yet. I’m hungry.'], 'cafe'),
      yes('eaten', 'say_eaten', ['はい、食べました。', 'hai, tabemashita.', 'Yes, I have.'], 'cafe'),
      no('seven', 'off_topic', ['七時に行きます。', 'shichi ji ni ikimasu.', 'I’ll go at seven.'], 'She asked if you’ve had lunch yet (もう食べましたか). Answer まだです (not yet) or はい、食べました.'),
    ]),
    node('unwell', 'assessment', [line('大丈夫ですか？', 'daijōbu desu ka?', 'Are you all right?')], [
      yes('bit', 'reassure', ['大丈夫です。少し頭が痛いです。', 'daijōbu desu. sukoshi atama ga itai desu.', 'I’m OK. Just a bit of a headache.'], 'cafe'),
      yes('thanks', 'reassure', ['大丈夫です。ありがとうございます。', 'daijōbu desu. arigatō gozaimasu.', 'I’m OK. Thank you.'], 'cafe'),
      no('coffee', 'off_topic', ['コーヒーをください。', 'kōhī o kudasai.', 'A coffee, please.'], 'Not yet! She asked if you’re all right (大丈夫ですか). Say 大丈夫です.'),
    ]),
    node('cafe', 'assessment', [line('今日は暑いですね。', 'kyō wa atsui desu ne.', 'It’s hot today, isn’t it.'), line('今、カフェにいます。何を飲みますか？', 'ima, kafe ni imasu. nani o nomimasu ka?', 'I’m at the café now. What would you like to drink?')], [
      yes('water', 'say_thirsty', ['喉が渇きました。水をください。', 'nodo ga kawakimashita. mizu o kudasai.', 'I’m thirsty. Water, please.'], 'order', '喉が渇きました is literally “my throat has got dry”.'),
      yes('tea', 'order_drink', ['お茶をください。', 'ocha o kudasai.', 'Green tea, please.'], 'order'),
      no('cold', 'wrong_word', ['寒いです。', 'samui desu.', 'I’m cold.'], 'She just said it’s hot (暑い)! 寒い is cold. Tell her what you’d like: 水をください.'),
    ]),
    node('order', 'message', [line('はい！カフェで待っています。', 'hai! kafe de matte imasu.', 'OK! I’ll be waiting at the café.')], 'now'),
    node('now', 'branch', [line('もう大丈夫ですか？', 'mō daijōbu desu ka?', 'Feeling better now?')], [
      yes('happy', 'say_feeling', ['はい、うれしいです！ありがとう！', 'hai, ureshii desu! arigatō!', 'Yes, I’m so happy! Thanks!'], 'bye'),
      yes('fine', 'say_feeling', ['はい、元気です。', 'hai, genki desu.', 'Yes, I’m fine.'], 'bye'),
    ]),
    node('bye', 'completion', [line('よかった！じゃあ、また！', 'yokatta! jā, mata!', 'Good! See you soon!')]),
  ),
};

/** Katō-san calls: a typhoon’s on its way */
const typhoonCall: Conversation = {
  id: 'ja-typhoon-call',
  kind: 'call',
  title: 'A Typhoon’s Coming',
  description: 'Katō-san calls in a typhoon.',
  scenario: 'You’re meant to go walking with Katō-san tomorrow, but a typhoon is on its way. She’s calling.',
  difficulty: 'beginner_plus',
  characterId: 'meije',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Talk about the weather', 'Say tomorrow’s a day off', 'Talk about umbrellas'],
  keyPhrases: [line('台風が来ます。', 'taifū ga kimasu.', 'A typhoon is coming.'), line('風が強いです。', 'kaze ga tsuyoi desu.', 'The wind is strong.'), line('明日は休みです。', 'ashita wa yasumi desu.', 'Tomorrow is a day off.')],
  requiredUnitId: 'u11',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('もしもし、ケンさん？加藤です。', 'moshi moshi, ken san? katō desu.', 'Hello, Ken? It’s Katō.')], [
      yes('moshi', 'greet', ['もしもし、加藤さん！', 'moshi moshi, katō san!', 'Hello, Katō-san!'], 'typhoon'),
      yes('hello', 'greet', ['加藤さん、こんにちは！', 'katō san, konnichiwa!', 'Katō-san, hello!'], 'typhoon'),
      no('bye', 'hang_up', ['さようなら！', 'sayōnara!', 'Goodbye!'], 'Don’t hang up on her! Say hello: もしもし、加藤さん！'),
    ]),
    node('typhoon', 'assessment', [line('明日は台風が来ます。', 'ashita wa taifū ga kimasu.', 'A typhoon is coming tomorrow.'), line('今、風が強いですか？', 'ima, kaze ga tsuyoi desu ka?', 'Is the wind strong where you are?')], [
      yes('strong', 'describe_weather', ['はい、風が強いです。', 'hai, kaze ga tsuyoi desu.', 'Yes, the wind is strong.'], 'dayoff'),
      yes('sunny', 'describe_weather', ['いいえ、まだ晴れです。', 'iie, mada hare desu.', 'No, it’s still sunny.'], 'dayoff'),
      no('spring', 'off_topic', ['春が好きです。', 'haru ga suki desu.', 'I like spring.'], 'She asked if the wind is strong (風が強いですか). Say はい、風が強いです.'),
    ]),
    node('dayoff', 'assessment', [line('明日は家にいます。', 'ashita wa ie ni imasu.', 'I’ll stay home tomorrow.'), line('ケンさん、明日は休みですか？', 'ken san, ashita wa yasumi desu ka?', 'Do you have tomorrow off, Ken?')], [
      yes('off', 'day_off', ['はい、明日は休みです！', 'hai, ashita wa yasumi desu!', 'Yes, tomorrow’s a day off!'], 'rain', 'When a big typhoon hits, trains can stop and many offices close for the day.'),
      yes('home', 'day_off', ['はい、休みです。家にいます。', 'hai, yasumi desu. ie ni imasu.', 'Yes, I’m off. I’ll be at home.'], 'rain'),
      no('sunny', 'wrong_weather', ['明日は晴れです。', 'ashita wa hare desu.', 'It’ll be sunny tomorrow.'], 'Not with a typhoon coming! She asked if tomorrow’s a day off (休みですか). Say はい、明日は休みです.'),
    ]),
    node('rain', 'assessment', [line('雨が降ります。傘はありますか？', 'ame ga furimasu. kasa wa arimasu ka?', 'It’s going to rain. Do you have an umbrella?')], [
      yes('have', 'umbrella', ['はい、あります。', 'hai, arimasu.', 'Yes, I do.'], 'sunday'),
      yes('buy', 'umbrella', ['いいえ。今日買います。', 'iie. kyō kaimasu.', 'No. I’ll buy one today.'], 'sunday'),
      no('like-rain', 'off_topic', ['雨が好きです。', 'ame ga suki desu.', 'I like the rain.'], 'She asked if you have an umbrella (傘はありますか). Say はい、あります.'),
    ]),
    node('sunday', 'branch', [line('日曜日は晴れです！', 'nichiyōbi wa hare desu!', 'It’ll be sunny on Sunday!'), line('日曜日に行きますか？', 'nichiyōbi ni ikimasu ka?', 'Shall we go on Sunday?')], [
      yes('go', 'agree', ['はい、行きます！', 'hai, ikimasu!', 'Yes, let’s go!'], 'bye'),
      yes('sounds-good', 'agree', ['いいですね！日曜日に行きます。', 'ii desu ne! nichiyōbi ni ikimasu.', 'Sounds good! Sunday it is.'], 'bye'),
    ]),
    node('bye', 'completion', [line('じゃあ、日曜日に。気をつけてね！', 'jā, nichiyōbi ni. ki o tsukete ne!', 'See you Sunday, then. Stay safe!')]),
  ),
};

/** Takahashi-san calls. You’ve caught a cold. */
const offSick: Conversation = {
  id: 'ja-off-sick',
  kind: 'call',
  title: 'Off Sick',
  description: 'You’re ill. Takahashi-san calls.',
  scenario: 'You’ve caught a cold and stayed home. Your neighbour Takahashi-san hasn’t seen you today, so he’s calling.',
  difficulty: 'beginner_plus',
  characterId: 'wongsaang',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say you’ve caught a cold', 'Describe how you feel', 'Talk about medicine and rest'],
  keyPhrases: [line('風邪をひきました。', 'kaze o hikimashita.', 'I’ve caught a cold.'), line('熱があります。', 'netsu ga arimasu.', 'I have a fever.'), line('お大事に！', 'odaiji ni!', 'Get well soon!')],
  requiredUnitId: 'u12',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('もしもし、ケンさん？高橋です。', 'moshi moshi, ken san? takahashi desu.', 'Hello, Ken? It’s Takahashi.'), line('大丈夫ですか？', 'daijōbu desu ka?', 'Are you all right?')], [
      yes('cold', 'say_ill', ['風邪をひきました。', 'kaze o hikimashita.', 'I’ve caught a cold.'], 'fever'),
      yes('unwell', 'say_ill', ['気分が悪いです。風邪をひきました。', 'kibun ga warui desu. kaze o hikimashita.', 'I don’t feel well. I’ve caught a cold.'], 'fever'),
      no('fine', 'off_topic', ['はい、元気です！', 'hai, genki desu!', 'Yes, I’m great!'], 'Are you? You’re ill! Tell him: 風邪をひきました (I’ve caught a cold).'),
    ]),
    node('fever', 'assessment', [line('熱がありますか？', 'netsu ga arimasu ka?', 'Do you have a fever?')], [
      yes('little', 'describe_symptoms', ['はい、少しあります。', 'hai, sukoshi arimasu.', 'Yes, a little.'], 'medicine'),
      yes('cough', 'describe_symptoms', ['いいえ。せきが出ます。', 'iie. seki ga demasu.', 'No. But I’ve got a cough.'], 'medicine'),
      no('foot', 'off_topic', ['足が痛いです。', 'ashi ga itai desu.', 'My foot hurts.'], 'He asked if you have a fever (熱). Answer はい or いいえ.'),
    ]),
    node('medicine', 'assessment', [line('薬はありますか？', 'kusuri wa arimasu ka?', 'Do you have any medicine?')], [
      yes('none', 'no_medicine', ['いいえ… 薬局はどこですか？', 'iie… yakkyoku wa doko desu ka?', 'No… Where’s the pharmacy?'], 'pharmacy'),
      yes('taking', 'took_medicine', ['はい。一日三回飲みます。', 'hai. ichinichi san kai nomimasu.', 'Yes. I take it three times a day.'], 'rest', 'In Japanese you “drink” (飲みます) medicine, even tablets.'),
      no('ramen', 'wrong_thing', ['ラーメンを食べました。', 'rāmen o tabemashita.', 'I had ramen.'], 'He asked about medicine (薬), not food! Say はい or いいえ.'),
    ]),
    node('pharmacy', 'branch', [line('私が薬局に行きます！風邪の薬を買います。', 'watashi ga yakkyoku ni ikimasu! kaze no kusuri o kaimasu.', 'I’ll go to the pharmacy! I’ll get you some cold medicine.')], [
      yes('sumimasen', 'thank_favour', ['すみません、ありがとうございます！', 'sumimasen, arigatō gozaimasu!', 'Thank you so much!'], 'rest', 'すみません also says thank you, when someone goes to trouble for you.'),
      yes('thanks', 'thank_favour', ['ありがとうございます、高橋さん！', 'arigatō gozaimasu, takahashi san!', 'Thank you, Takahashi-san!'], 'rest'),
    ]),
    node('rest', 'assessment', [line('明日は休みますか？', 'ashita wa yasumimasu ka?', 'Will you take tomorrow off?')], [
      yes('off', 'say_rest', ['はい、明日は休みます。', 'hai, ashita wa yasumimasu.', 'Yes, I’ll take tomorrow off.'], 'bye'),
      yes('rest', 'say_rest', ['はい。家でゆっくり休みます。', 'hai. ie de yukkuri yasumimasu.', 'Yes. I’ll get a good rest at home.'], 'bye'),
      no('bus', 'off_topic', ['明日はバスで行きます。', 'ashita wa basu de ikimasu.', 'I’ll take the bus tomorrow.'], 'Not with a cold! He asked if you’ll take tomorrow off (休みますか). Say はい、明日は休みます.'),
    ]),
    node('bye', 'completion', [line('お大事に！じゃあ、また。', 'odaiji ni! jā, mata.', 'Take care! Bye for now.')]),
  ),
};

/** Hina wants to know what you do for fun */
const hobbies: Conversation = {
  id: 'ja-hobbies',
  title: 'What Do You Like Doing?',
  description: 'Hina asks about your hobbies.',
  scenario: 'You met Hina at the beach hut last week. She’s messaging to get to know you.',
  difficulty: 'beginner_plus',
  characterId: 'ahching',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say what your hobbies are', 'Say what you’re good or bad at', 'Answer a compliment modestly'],
  keyPhrases: [line('趣味は何ですか？', 'shumi wa nan desu ka?', 'What are your hobbies?'), line('料理をします。', 'ryōri o shimasu.', 'I cook.'), line('いいえ、まだまだです。', 'iie, madamada desu.', 'Oh no, I’ve still a long way to go.')],
  requiredUnitId: 'u13',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、こんにちは！ひなです。', 'ken san, konnichiwa! hina desu.', 'Hi, Ken! It’s Hina.'), line('趣味は何ですか？', 'shumi wa nan desu ka?', 'What are your hobbies?')], [
      yes('films', 'say_hobby', ['趣味は映画です。', 'shumi wa eiga desu.', 'My hobby is films.'], 'films'),
      yes('cooking', 'say_hobby', ['料理をします。', 'ryōri o shimasu.', 'I cook.'], 'cooking'),
      no('age', 'off_topic', ['十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.'], 'She asked about your hobbies (趣味). Say 趣味は映画です.'),
    ]),
    node('films', 'message', [line('私も映画が好きです！', 'watashi mo eiga ga suki desu!', 'I like films too!')], 'music'),
    node('cooking', 'message', [line('いいですね！私は料理が下手です。', 'ii desu ne! watashi wa ryōri ga heta desu.', 'Nice! I’m bad at cooking.')], 'music'),
    node('music', 'assessment', [line('音楽を聞きますか？', 'ongaku o kikimasu ka?', 'Do you listen to music?')], [
      yes('like', 'like_music', ['はい、音楽が好きです。', 'hai, ongaku ga suki desu.', 'Yes, I like music.'], 'sport'),
      yes('every-day', 'like_music', ['はい、毎日聞きます。', 'hai, mainichi kikimasu.', 'Yes, every day.'], 'sport'),
      no('watch', 'wrong_verb', ['はい、見ます。', 'hai, mimasu.', 'Yes, I watch it.'], 'You listen to (聞きます) music, not watch (見ます) it! Say はい、毎日聞きます.'),
    ]),
    node('sport', 'assessment', [line('スポーツをしますか？', 'supōtsu o shimasu ka?', 'Do you play any sport?')], [
      yes('best', 'say_sport', ['はい、スポーツが一番好きです。', 'hai, supōtsu ga ichiban suki desu.', 'Yes, I like sport best.'], 'praise'),
      yes('bad', 'say_sport', ['いいえ。スポーツは下手です。', 'iie. supōtsu wa heta desu.', 'No. I’m bad at sport.'], 'praise'),
      no('listen', 'wrong_verb', ['はい、聞きます。', 'hai, kikimasu.', 'Yes, I listen.'], 'You do (します) sport, not listen to it! Say はい、スポーツが一番好きです.'),
    ]),
    node('praise', 'assessment', [line('ケンさん、日本語が上手ですね！', 'ken san, nihongo ga jōzu desu ne!', 'Your Japanese is good, Ken!')], [
      yes('modest', 'answer_praise', ['いいえ、まだまだです。', 'iie, madamada desu.', 'Oh no, I’ve still a long way to go.'], 'invite', 'まだまだです is the modest, natural reply to praise in Japan.'),
      yes('thanks', 'answer_praise', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'invite'),
      no('boast', 'boast', ['はい、とても上手です！', 'hai, totemo jōzu desu!', 'Yes, I’m very good!'], 'Agreeing sounds a bit boastful in Japanese. The modest reply is いいえ、まだまだです.'),
    ]),
    node('invite', 'branch', [line('週末、友だちとカラオケに行きます。ケンさんも行きますか？', 'shūmatsu, tomodachi to karaoke ni ikimasu. ken san mo ikimasu ka?', 'This weekend I’m going to karaoke with friends. Want to come?')], [
      yes('go', 'accept', ['はい、行きます！', 'hai, ikimasu!', 'Yes, I’ll come!'], 'yes'),
      yes('home', 'decline', ['すみません。週末は家にいます。', 'sumimasen. shūmatsu wa ie ni imasu.', 'Sorry. I’m at home this weekend.'], 'no'),
    ]),
    node('yes', 'completion', [line('やった！じゃあ、週末に！', 'yatta! jā, shūmatsu ni!', 'Yay! See you at the weekend!')]),
    node('no', 'completion', [line('大丈夫です！また！', 'daijōbu desu! mata!', 'No problem! Another time!')]),
  ),
};

/** Shōta wants breakfast before work */
const whatTimeTomorrow: Conversation = {
  id: 'ja-what-time-tomorrow',
  title: 'What Time Tomorrow?',
  description: 'Shōta wants breakfast before work.',
  scenario: 'Shōta wants to have breakfast with you tomorrow before work. Find a time that suits you both.',
  difficulty: 'beginner_plus',
  characterId: 'ahfung',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say when you get up', 'Say what you do first, then next', 'Agree a time'],
  keyPhrases: [line('七時に起きます。', 'shichi ji ni okimasu.', 'I get up at seven.'), line('シャワーを浴びて、コーヒーを飲みます。', 'shawā o abite, kōhī o nomimasu.', 'I shower, then have a coffee.'), line('七時十五分', 'shichi ji jūgo fun', 'quarter past seven')],
  requiredUnitId: 'u16',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん！明日、一緒に朝ご飯を食べませんか？', 'ken san! ashita, issho ni asagohan o tabemasen ka?', 'Ken! Want to have breakfast together tomorrow?')], [
      yes('sure', 'accept', ['いいですね！', 'ii desu ne!', 'Sounds good!'], 'getup'),
      yes('when', 'ask_time', ['ぜひ！何時ですか？', 'zehi! nan ji desu ka?', 'I’d love to! What time?'], 'getup'),
      no('yesterday', 'wrong_time', ['昨日、ラーメンを食べました。', 'kinō, rāmen o tabemashita.', 'I had ramen yesterday.'], 'That’s about yesterday! He’s asking about breakfast tomorrow (明日). Say いいですね！'),
    ]),
    node('getup', 'assessment', [line('いつも何時に起きますか？', 'itsumo nan ji ni okimasu ka?', 'What time do you usually get up?')], [
      yes('seven', 'say_time', ['七時に起きます。', 'shichi ji ni okimasu.', 'I get up at seven.'], 'morning'),
      yes('six', 'say_time', ['いつも六時に起きます。', 'itsumo roku ji ni okimasu.', 'I usually get up at six.'], 'early'),
      no('bed', 'wrong_verb', ['夜十二時に寝ます。', 'yoru jū ni ji ni nemasu.', 'I go to bed at twelve.'], 'That’s when you go to bed (寝ます)! He asked when you get up (起きます).'),
    ]),
    node('early', 'message', [line('朝が早いですね！', 'asa ga hayai desu ne!', 'You’re an early riser!')], 'morning'),
    node('morning', 'assessment', [line('朝、何をしますか？', 'asa, nani o shimasu ka?', 'What do you do in the morning?')], [
      yes('coffee', 'say_routine', ['シャワーを浴びて、コーヒーを飲みます。', 'shawā o abite, kōhī o nomimasu.', 'I shower, then have a coffee.'], 'work', 'The て form (浴びて) links things in order: this, then that.'),
      yes('work', 'say_routine', ['シャワーを浴びて、それから仕事に行きます。', 'shawā o abite, sorekara shigoto ni ikimasu.', 'I shower, and then I go to work.'], 'work', 'The て form (浴びて) links things in order: this, then that.'),
      no('evening', 'wrong_time', ['ご飯を食べて、寝ます。', 'gohan o tabete, nemasu.', 'I eat, then go to bed.'], 'That’s your evening! He asked about your morning (朝). Try シャワーを浴びて、コーヒーを飲みます.'),
    ]),
    node('work', 'assessment', [line('仕事は何時に始まりますか？', 'shigoto wa nan ji ni hajimarimasu ka?', 'What time does work start?')], [
      yes('nine', 'say_time', ['九時に始まります。', 'ku ji ni hajimarimasu.', 'It starts at nine.'], 'meet'),
      yes('half-nine', 'say_time', ['午前九時半です。', 'gozen ku ji han desu.', 'Half past nine in the morning.'], 'meet'),
      no('now', 'wrong_time', ['今、三時十分です。', 'ima, san ji juppun desu.', 'It’s ten past three now.'], 'That’s the time now! He asked when work starts (始まります).'),
    ]),
    node('meet', 'assessment', [line('じゃあ、七時十五分に駅の前で会いましょうか？', 'jā, shichi ji jūgo fun ni eki no mae de aimashō ka?', 'Then shall we meet in front of the station at quarter past seven?')], [
      yes('ok', 'agree', ['はい、七時十五分に！', 'hai, shichi ji jūgo fun ni!', 'Yes, quarter past seven!'], 'bye'),
      yes('later', 'change_time', ['七時半はどうですか？', 'shichi ji han wa dō desu ka?', 'How about half past seven?'], 'later'),
      no('late', 'off_topic', ['すみません、十分遅れます。', 'sumimasen, juppun okuremasu.', 'Sorry, I’ll be ten minutes late.'], 'You can’t be late yet, it’s tomorrow! Say はい、七時十五分に！'),
    ]),
    node('later', 'message', [line('いいですよ。七時半に。', 'ii desu yo. shichi ji han ni.', 'Sure. Half past seven.')], 'bye'),
    node('bye', 'completion', [line('じゃあ、また明日！遅れないでね！', 'jā, mata ashita! okurenaide ne!', 'See you tomorrow, then! Don’t be late!')]),
  ),
};

/** Haruka calls from the shops for help with a gift */
const birthdayPresent: Conversation = {
  id: 'ja-birthday-present',
  kind: 'call',
  title: 'Birthday Present',
  description: 'Haruka needs help with a gift.',
  scenario: 'It’s Takumi’s birthday on Saturday. Haruka is at the shops choosing him a present, and she’s calling you for help.',
  difficulty: 'beginner_plus',
  characterId: 'ahkei',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say something is too expensive', 'Say what someone likes', 'Describe someone'],
  keyPhrases: [line('ちょっと高すぎます。', 'chotto takasugimasu.', 'It’s a bit too expensive.'), line('黒が好きです。', 'kuro ga suki desu.', 'He likes black.'), line('背が高いです。', 'se ga takai desu.', 'He’s tall.')],
  requiredUnitId: 'u18',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('もしもし、ケンさん？はるかです。', 'moshi moshi, ken san? haruka desu.', 'Hello, Ken? It’s Haruka.'), line('土曜日はたくみさんの誕生日です。', 'doyōbi wa takumi san no tanjōbi desu.', 'Saturday is Takumi’s birthday.')], [
      yes('what', 'ask', ['何を買いますか？', 'nani o kaimasu ka?', 'What are you going to get him?'], 'watch'),
      yes('wonder', 'ask', ['いいですね！何が欲しいかな。', 'ii desu ne! nani ga hoshii ka na.', 'Nice! I wonder what he’d like.'], 'watch', 'かな is “I wonder”: a soft way to think out loud.'),
      no('bye', 'hang_up', ['さようなら！', 'sayōnara!', 'Goodbye!'], 'She needs your help! Don’t hang up. Ask 何を買いますか？'),
    ]),
    node('watch', 'assessment', [line('この時計はどうですか？九千円です。', 'kono tokei wa dō desu ka? kyū sen en desu.', 'How about this watch? It’s nine thousand yen.')], [
      yes('too-much', 'too_expensive', ['ちょっと高すぎます。', 'chotto takasugimasu.', 'It’s a bit too expensive.'], 'shirt', 'ちょっと (a bit) makes it sound softer and more polite.'),
      yes('expensive', 'too_expensive', ['高いですね！', 'takai desu ne!', 'That’s expensive!'], 'shirt'),
      no('cheap', 'wrong_word', ['安いですね！', 'yasui desu ne!', 'That’s cheap!'], 'Nine thousand yen is a lot for a present between friends! Say ちょっと高すぎます.'),
    ]),
    node('shirt', 'assessment', [line('じゃあ、このシャツは？千五百円です。黒と白があります。', 'jā, kono shatsu wa? sen go hyaku en desu. kuro to shiro ga arimasu.', 'Then how about this shirt? It’s fifteen hundred yen, in black or white.'), line('たくみさんは何色が好きですか？', 'takumi san wa nani iro ga suki desu ka?', 'Which colour does Takumi like?')], [
      yes('black', 'say_colour', ['黒が好きです。', 'kuro ga suki desu.', 'He likes black.'], 'size'),
      yes('white', 'say_colour', ['白が一番好きです。', 'shiro ga ichiban suki desu.', 'White’s his favourite.'], 'size'),
      no('tall', 'off_topic', ['背が高いです。', 'se ga takai desu.', 'He’s tall.'], 'Good to know, but she asked which colour he likes (何色). Say 黒が好きです.'),
    ]),
    node('size', 'assessment', [line('これはちょっと大きすぎますか？', 'kore wa chotto ōkisugimasu ka?', 'Is this one a bit too big?')], [
      yes('tall', 'describe', ['いいえ、たくみさんは背が高いですよ。', 'iie, takumi san wa se ga takai desu yo.', 'No, Takumi’s tall, you know.'], 'buy', 'よ at the end tells someone something they might not know.'),
      yes('too-big', 'describe', ['はい、ちょっと大きすぎます。', 'hai, chotto ōkisugimasu.', 'Yes, it’s a bit too big.'], 'smaller'),
      no('hair', 'off_topic', ['髪が長いです。', 'kami ga nagai desu.', 'He has long hair.'], 'She asked about the size (大きすぎますか), not his hair! Say はい or いいえ, and how tall he is.'),
    ]),
    node('smaller', 'message', [line('じゃあ、小さいシャツにします。', 'jā, chiisai shatsu ni shimasu.', 'Then I’ll go with a smaller one.')], 'thanks'),
    node('buy', 'message', [line('やっぱりこれにします！', 'yappari kore ni shimasu!', 'I’ll take this one, then!')], 'thanks'),
    node('thanks', 'branch', [line('ありがとう、ケンさん！', 'arigatō, ken san!', 'Thanks, Ken!')], [
      yes('ieie', 'reply_thanks', ['いえいえ！', 'ie ie!', 'Not at all!'], 'bye'),
      yes('saturday', 'reply_thanks', ['いえいえ！じゃあ、土曜日に！', 'ie ie! jā, doyōbi ni!', 'Not at all! See you Saturday, then!'], 'bye'),
    ]),
    node('bye', 'completion', [line('はい、土曜日に！じゃあね！', 'hai, doyōbi ni! jā ne!', 'Yes, see you Saturday! Bye!')]),
  ),
};

/** Sakura from the café says good morning */
const goodMorning: Conversation = {
  id: 'ja-good-morning',
  title: 'Good Morning!',
  description: 'Sakura from the café says hello.',
  scenario: 'You stopped by Sakura’s café yesterday. This morning she’s sent you a message.',
  difficulty: 'beginner_plus',
  characterId: 'ling',
  estimatedMinutes: 2,
  contentVersion: 1,
  learningObjectives: ['Say good morning', 'Answer a thank-you', 'Say yes please or no thank you'],
  keyPhrases: [line('おはようございます！', 'ohayō gozaimasu!', 'Good morning!'), line('こちらこそ、ありがとうございます。', 'kochira koso, arigatō gozaimasu.', 'No, thank you!'), line('はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.')],
  requiredUnitId: 'u1',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('おはようございます！さくらです。', 'ohayō gozaimasu! sakura desu.', 'Good morning! It’s Sakura.')], [
      yes('morning', 'greet', ['おはようございます！', 'ohayō gozaimasu!', 'Good morning!'], 'thanks'),
      yes('hello', 'greet', ['こんにちは！', 'konnichiwa!', 'Hello!'], 'thanks', 'In the morning, おはようございます is the usual greeting. こんにちは is for later in the day.'),
      no('bye', 'leave', ['さようなら！', 'sayōnara!', 'Goodbye!'], 'She’s only just said hello! Say おはようございます back.'),
    ]),
    node('thanks', 'assessment', [line('昨日はありがとうございました！', 'kinō wa arigatō gozaimashita!', 'Thanks for coming yesterday!')], [
      yes('kochira', 'reply_thanks', ['こちらこそ、ありがとうございます。', 'kochira koso, arigatō gozaimasu.', 'No, thank you!'], 'tea', 'こちらこそ turns the thanks back: “thank you”.'),
      yes('ieie', 'reply_thanks', ['いえいえ。', 'ie ie.', 'Not at all.'], 'tea'),
      no('sorry', 'apologise', ['ごめんなさい！', 'gomen nasai!', 'Sorry!'], 'She’s thanking you, so there’s nothing to be sorry for! Say いえいえ or こちらこそ.'),
    ]),
    node('tea', 'assessment', [line('明日、お茶はいかがですか？', 'ashita, ocha wa ikaga desu ka?', 'Would you like some tea tomorrow?')], [
      yes('yes', 'accept', ['はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.'], 'end'),
      yes('no', 'decline', ['いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.'], 'end', '結構です is a polite “no, thank you”.'),
      no('bye', 'leave', ['さようなら！', 'sayōnara!', 'Goodbye!'], 'Don’t go yet! Answer her: はい、お願いします or いいえ、結構です.'),
    ]),
    node('end', 'completion', [line('はい！じゃあ、また明日！', 'hai! jā, mata ashita!', 'OK! See you tomorrow!')]),
  ),
};

/** Yamada-san from the park wants to teach you shogi */
const shogiDay: Conversation = {
  id: 'ja-shogi-day',
  title: 'Which Day?',
  description: 'Yamada-san will teach you shogi.',
  scenario: 'Yamada-san plays shogi (Japanese chess) in the park. He’s offered to teach you, so pick a day and time.',
  difficulty: 'beginner_plus',
  characterId: 'chanbaak',
  estimatedMinutes: 3,
  contentVersion: 1,
  learningObjectives: ['Say how often you come', 'Pick a day', 'Pick a time'],
  keyPhrases: [line('土曜日に来ます。', 'doyōbi ni kimasu.', 'I’ll come on Saturday.'), line('十時に行きます。', 'jū ji ni ikimasu.', 'I’ll come at ten.'), line('毎日来ます。', 'mainichi kimasu.', 'I come every day.')],
  requiredUnitId: 'u7',
  startNodeId: 'hi',
  review: 'draft',
  nodes: nodes(
    node('hi', 'message', [line('ケンさん、こんにちは！山田です。', 'ken san, konnichiwa! yamada desu.', 'Hello, Ken! It’s Yamada.'), line('毎日公園に来ますか？', 'mainichi kōen ni kimasu ka?', 'Do you come to the park every day?')], [
      yes('every-day', 'say_often', ['はい、毎日来ます。', 'hai, mainichi kimasu.', 'Yes, I come every day.'], 'shogi'),
      yes('sundays', 'say_often', ['いいえ、日曜日に来ます。', 'iie, nichiyōbi ni kimasu.', 'No, I come on Sundays.'], 'shogi'),
      no('ate', 'off_topic', ['はい、食べました。', 'hai, tabemashita.', 'Yes, I’ve eaten.'], 'That answers “have you eaten?”. He asked if you come every day (毎日来ますか): はい、毎日来ます.'),
    ]),
    node('shogi', 'assessment', [line('将棋を教えます！', 'shōgi o oshiemasu!', 'I’ll teach you shogi!'), line('何曜日に来ますか？', "nan'yōbi ni kimasu ka?", 'Which day will you come?')], [
      yes('saturday', 'pick_day', ['土曜日に来ます。', 'doyōbi ni kimasu.', 'I’ll come on Saturday.'], 'time'),
      yes('friday', 'pick_day', ['金曜日に来ます。', "kin'yōbi ni kimasu.", 'I’ll come on Friday.'], 'time'),
      no('three', 'wrong_question', ['三時です。', 'san ji desu.', 'It’s three o’clock.'], 'That’s a time. He asked which day (何曜日): 土曜日に来ます.'),
    ]),
    node('time', 'assessment', [line('何時に来ますか？', 'nan ji ni kimasu ka?', 'What time will you come?')], [
      yes('ten', 'pick_time', ['十時に行きます。', 'jū ji ni ikimasu.', 'I’ll come at ten.'], 'lunch', 'He says 来ます (come, to where he is); you say 行きます (go, from where you are).'),
      yes('half-two', 'pick_time', ['二時半に行きます。', 'ni ji han ni ikimasu.', 'I’ll come at half past two.'], 'lunch'),
      no('monday', 'wrong_question', ['月曜日です。', 'getsuyōbi desu.', 'It’s Monday.'], 'That’s a day. He asked what time (何時): 十時に行きます.'),
    ]),
    node('lunch', 'assessment', [line('いいですね！', 'ii desu ne!', 'Great!'), line('ところで、もう昼ご飯を食べましたか？', 'tokoro de, mō hirugohan o tabemashita ka?', 'By the way, have you had lunch yet?')], [
      yes('not-yet', 'not_yet', ['いいえ、まだです。', 'iie, mada desu.', 'No, not yet.'], 'onigiri'),
      yes('yes', 'already', ['はい、食べました。', 'hai, tabemashita.', 'Yes, I have.'], 'end'),
      no('tomorrow', 'wrong_question', ['明日行きます。', 'ashita ikimasu.', 'I’ll go tomorrow.'], 'He asked if you’ve had lunch yet (もう食べましたか). Answer いいえ、まだです or はい、食べました.'),
    ]),
    node('onigiri', 'message', [line('私のおにぎりを一つどうぞ！', 'watashi no onigiri o hitotsu dōzo!', 'Have one of my rice balls!')], 'end'),
    node('end', 'completion', [line('じゃあ、また！', 'jā, mata!', 'See you then!')]),
  ),
};

/** Playable conversations, in the order Learn unlocks them */
export const CONVERSATIONS: Conversation[] = [
  goodMorning,
  meetingHaruka,
  karaokeNight,
  lunchRun,
  tableForThree,
  grandmasCall,
  familyPhotos,
  newNeighbour,
  shogiDay,
  saleCall,
  atTheGates,
  youOk,
  typhoonCall,
  offSick,
  hobbies,
  weekendPlans,
  runningLate,
  howWasYourDay,
  catchingUp,
  whatTimeTomorrow,
  whereDoYouLive,
  birthdayPresent,
];

/** None planned yet */
export const PREVIEWS: ConversationPreview[] = [];
