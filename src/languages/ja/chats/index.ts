import type { ChatLine, ChatNode, ChatReply, Conversation, ConversationPreview } from '@/features/chat/types';

/**
 * Japanese chats and calls, using Units 1-4.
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
  description: 'Haruka, a friend of Aoi’s, messages to say hello.',
  scenario: 'You met Haruka at Aoi’s place yesterday, but only for a minute. Now she’s sent you a message to say hello properly.',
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
  description: 'Takumi is at the food stall. Do you want anything?',
  scenario: 'It’s lunchtime and you’re stuck at your desk. Takumi has gone to Hayashi-san’s food stall, and he messages to ask if you want anything.',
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
  description: 'Book a table at Satō-san’s restaurant.',
  scenario: 'Satō-san runs a little restaurant near the station. You’ve messaged to book a table for this evening, and she’s replied.',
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
  description: 'Grandma has baked a cake, and she’s calling you about it.',
  scenario: 'Your phone is ringing: it’s Grandma. She’s just baked a cake and wants to know if you’re coming round. Answer with もしもし, listen carefully, and reply out loud.',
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

/** Playable conversations, in the order Learn unlocks them */
export const CONVERSATIONS: Conversation[] = [meetingHaruka, lunchRun, tableForThree, grandmasCall];

/** None planned yet */
export const PREVIEWS: ConversationPreview[] = [];
