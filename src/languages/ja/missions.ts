import type { DialogueChoice, DialogueNode, Expression, WorldMission } from '@/features/world/types';

/**
 * Japanese World missions: one for each place in Tokyo, the neighbourhood using Units 1-4, by the station Units 1-12,
 * and downtown and Enoshima Units 13-18; then more at many places (Units 1-18), each with something done the
 * Japanese way (おじゃまします, radio exercises, a polite ちょっと…, omiyage, no haggling).
 * DRAFT: all the Japanese here needs checking by a native speaker.
 */

/** A reply that fits, and where it leads */
const ok = (id: string, target: string, roman: string, english: string, next: string, wordIds: string[] = []): DialogueChoice => ({
  id,
  target,
  roman,
  english,
  isAppropriate: true,
  nextNodeId: next,
  wordIds,
});

/** A reply that doesn't fit, and why */
const no = (id: string, target: string, roman: string, english: string, feedback: string, wordIds: string[] = []): DialogueChoice => ({
  id,
  target,
  roman,
  english,
  isAppropriate: false,
  feedback,
  wordIds,
});

const says = (
  id: string,
  speakerId: string,
  expression: Expression,
  [target, roman, english]: [string, string, string],
  then: { next: string } | { choices: DialogueChoice[] } | 'end',
): DialogueNode => ({
  id,
  speakerId,
  expression,
  line: { target, roman, english },
  ...(then === 'end' ? { isTerminal: true } : 'next' in then ? { nextNodeId: then.next } : { choices: then.choices }),
});

const narrate = (id: string, narration: string, then: { next: string } | { choices: DialogueChoice[] }): DialogueNode => ({
  id,
  speakerId: 'narrator',
  narration,
  ...('next' in then ? { nextNodeId: then.next } : { choices: then.choices }),
});

const nodes = (...list: DialogueNode[]) => Object.fromEntries(list.map((n) => [n.id, n]));

/** Café: Sakura's coffee and cake */
const cafeCoffee: WorldMission = {
  id: 'ja-cafe-coffee',
  title: 'Coffee and Cake',
  locationId: 'cafe',
  daytime: true,
  description: 'Say good morning to Sakura, order a coffee, tell her how good her cake is, and pay.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u4-l6',
  requiredVocabularyIds: ['ohayou', 'gochuumon', 'koohii', 'kudasai', 'arigatou', 'oishii', 'ikura', 'en'],
  startNodeId: 'greet',
  completionMessage: 'Lovely! You ordered, chatted and paid, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'waving', ['おはようございます！', 'ohayō gozaimasu!', 'Good morning!'], {
      choices: [
        ok('greet-ohayou', 'おはようございます！', 'ohayō gozaimasu!', 'Good morning!', 'order', ['ohayou']),
        ok('greet-konnichiwa', 'こんにちは！', 'konnichiwa!', 'Hello!', 'order', ['konnichiwa']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'さようなら is “goodbye”, but you’ve only just come in! Say good morning back.', ['sayounara']),
        no('greet-sorry', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'ごめんなさい is “sorry”. Nothing has gone wrong! She said good morning.', ['gomennasai']),
      ],
    }),
    says('order', 'ling', 'happy', ['ご注文は？', 'gochūmon wa?', 'What would you like?'], {
      choices: [
        ok('order-coffee', 'コーヒーをください。', 'kōhī o kudasai.', 'A coffee, please.', 'served', ['koohii', 'o', 'kudasai']),
        ok('order-coffee-one', 'コーヒーを一つください。', 'kōhī o hitotsu kudasai.', 'One coffee, please.', 'served', ['koohii', 'o', 'hitotsu', 'kudasai']),
        no('order-like', 'コーヒーが好きです。', 'kōhī ga suki desu.', 'I like coffee.', 'That tells her you like coffee, but she’s asking for your order. Ask for it with ください.', ['koohii', 'ga', 'suki', 'desu']),
        no('order-water', '水を飲みます。', 'mizu o nomimasu.', 'I drink water.', 'That says “I drink water”. To order something, name it and add をください.', ['mizu', 'o', 'nomimasu']),
      ],
    }),
    narrate('served', 'Sakura brings your coffee, and a small slice of the cake she baked this morning. “Try it!” she smiles.', {
      choices: [
        ok('served-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'taste', ['arigatou']),
        ok('served-sumimasen', 'すみません、ありがとうございます。', 'sumimasen, arigatō gozaimasu.', 'Oh, that’s kind of you, thank you.', 'taste', ['sumimasen', 'arigatou']),
        no('served-kekkou', '結構です。', 'kekkō desu.', 'No, thank you.', '結構です politely turns something down. She baked it for you, so thank her!', ['kekkou']),
        no('served-welcome', 'いえいえ。', 'ie ie.', 'Not at all.', 'いえいえ is what she’d say after you thank her. She’s given you cake: thank her!', ['ieie']),
      ],
    }),
    says('taste', 'ling', 'happy', ['おいしいですか？', 'oishii desu ka?', 'Is it good?'], {
      choices: [
        ok('taste-very', 'はい、とてもおいしいです！', 'hai, totemo oishii desu!', 'Yes, it’s really delicious!', 'pleased', ['hai', 'totemo', 'oishii', 'desu']),
        ok('taste-good', 'おいしいです！', 'oishii desu!', 'It’s delicious!', 'pleased', ['oishii', 'desu']),
        no('taste-no', 'いいえ。', 'iie.', 'No.', 'いいえ is “no”: that would hurt her feelings! Tell her it’s delicious: おいしいです.', ['iie']),
        no('taste-price', '百円です。', 'hyaku en desu.', 'It’s a hundred yen.', 'That’s a price. She’s asking if the cake is good.', ['hyaku', 'en', 'desu']),
      ],
    }),
    says('pleased', 'ling', 'happy', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], { next: 'pay' }),
    narrate('pay', 'You finish your coffee and take your cup up to the till. Time to pay.', {
      choices: [
        ok('pay-kaikei', 'お会計、お願いします。', 'okaikei, onegai shimasu.', 'The bill, please.', 'price', ['onegaishimasu']),
        ok('pay-ikura', 'これはいくらですか？', 'kore wa ikura desu ka?', 'How much is this?', 'price', ['kore', 'wa', 'ikura', 'desu', 'ka']),
        no('pay-order', 'ご注文は？', 'gochūmon wa?', 'What would you like?', 'That’s what staff ask you. To find out the price, ask いくらですか？', ['gochuumon', 'wa']),
        no('pay-two', 'コーヒーを二つください。', 'kōhī o futatsu kudasai.', 'Two coffees, please.', 'That orders two more coffees! Ask how much it is: これはいくらですか？', ['koohii', 'o', 'futatsu', 'kudasai']),
      ],
    }),
    says('price', 'ling', 'neutral', ['五百円です。', 'go hyaku en desu.', 'It’s five hundred yen.'], {
      choices: [
        ok('price-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'bye', ['arigatou']),
        no('price-kekkou', 'いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.', 'That turns down an offer. You do have to pay! Hand it over and thank her.', ['iie', 'kekkou']),
        no('price-sen', '千円です。', 'sen en desu.', 'It’s a thousand yen.', 'She’s just told you the price: five hundred yen. Pay, and say thank you.', ['sen', 'en', 'desu']),
      ],
    }),
    says('bye', 'ling', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you for coming!'], 'end'),
  ),
};

/** Office: Takumi on your first day */
const officeFirstDay: WorldMission = {
  id: 'ja-office-first-day',
  title: 'Your First Day',
  locationId: 'office',
  daytime: true,
  description: 'Meet Takumi on your first day: introduce yourself the Japanese way, and thank him for his help.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u2-l4',
  requiredVocabularyIds: ['ohayou', 'hajimemashite', 'ken', 'desu', 'yoroshiku', 'kochirakoso', 'arigatou'],
  startNodeId: 'greet',
  completionMessage: 'Well done! You introduced yourself at work in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'kit', 'waving', ['おはようございます！', 'ohayō gozaimasu!', 'Good morning!'], {
      choices: [
        ok('greet-ohayou', 'おはようございます！', 'ohayō gozaimasu!', 'Good morning!', 'name', ['ohayou']),
        ok('greet-konnichiwa', 'こんにちは！', 'konnichiwa!', 'Hello!', 'name', ['konnichiwa']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'さようなら is “goodbye”, and your first day has only just started! Say good morning.', ['sayounara']),
        no('greet-kekkou', '結構です。', 'kekkō desu.', 'No, thank you.', '結構です turns down an offer. He’s just saying good morning.', ['kekkou']),
      ],
    }),
    says('name', 'kit', 'happy', ['はじめまして。たくみです。', 'hajimemashite. takumi desu.', 'Nice to meet you. I’m Takumi.'], {
      choices: [
        ok('name-hajimemashite', 'はじめまして。ケンです。', 'hajimemashite. ken desu.', 'Nice to meet you. I’m Ken.', 'new', ['hajimemashite', 'ken', 'desu']),
        ok('name-yoroshiku', 'ケンです。よろしくお願いします。', 'ken desu. yoroshiku onegai shimasu.', 'I’m Ken. Nice to meet you.', 'new', ['ken', 'desu', 'yoroshiku']),
        no('name-ask', 'お名前は何ですか？', 'onamae wa nan desu ka?', 'What’s your name?', 'That asks him his name, and he’s just told you! Tell him yours: ケンです.', ['onamae', 'wa', 'nan', 'desu', 'ka']),
        no('name-takumi', 'たくみです。', 'takumi desu.', 'I’m Takumi.', 'That’s his name! Say yours: ケンです.', ['takumi', 'desu']),
      ],
    }),
    says('new', 'kit', 'happy', ['よろしくお願いします！', 'yoroshiku onegai shimasu!', 'Good to have you with us!'], {
      choices: [
        ok('new-kochirakoso', 'こちらこそ、よろしくお願いします。', 'kochira koso, yoroshiku onegai shimasu.', 'Nice to meet you too.', 'help', ['kochirakoso', 'yoroshiku']),
        ok('new-yoroshiku', 'よろしくお願いします。', 'yoroshiku onegai shimasu.', 'Nice to meet you.', 'help', ['yoroshiku']),
        no('new-no', 'いいえ。', 'iie.', 'No.', 'That sounds like you’re turning him down! Answer with こちらこそ、よろしくお願いします.', ['iie']),
        no('new-kekkou', '結構です。', 'kekkō desu.', 'No, thank you.', '結構です turns down an offer. He’s welcoming you: answer with よろしくお願いします.', ['kekkou']),
      ],
    }),
    narrate('help', 'Takumi shows you the coffee machine, finds you a desk and logs you in to your computer.', {
      choices: [
        ok('help-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'welcome', ['arigatou']),
        ok('help-sumimasen', 'すみません、ありがとうございます。', 'sumimasen, arigatō gozaimasu.', 'Sorry for the trouble, thank you.', 'welcome', ['sumimasen', 'arigatou']),
        no('help-welcome', 'いえいえ。', 'ie ie.', 'Not at all.', 'いえいえ is what he’d say after you thank him. He’s helped you, so thank him.', ['ieie']),
        no('help-sorry', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'Nothing has gone wrong. He’s helped you, so thank him.', ['gomennasai']),
      ],
    }),
    says('welcome', 'kit', 'waving', ['いえいえ！', 'ie ie!', 'Not at all!'], 'end'),
  ),
};

/** Apartment: tea and a photo with Aoi */
const homePhoto: WorldMission = {
  id: 'ja-home-photo',
  title: 'Who’s in the Photo?',
  locationId: 'home',
  description: 'Have a drink with Aoi, ask who’s who in her photo, and say sorry when you spill your tea.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u4-l1',
  requiredVocabularyIds: ['konnichiwa', 'onegaishimasu', 'kochira', 'wa', 'gomennasai', 'arigatou'],
  startNodeId: 'greet',
  completionMessage: 'Great! You asked about her family and said sorry nicely.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahyan', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'tea', ['konnichiwa']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just arrived! Say hello back.', ['sayounara']),
        no('greet-welcome', 'いえいえ。', 'ie ie.', 'Not at all.', 'That’s how you answer a “thank you”. She said hello.', ['ieie']),
      ],
    }),
    says('tea', 'ahyan', 'happy', ['お茶を飲みますか？', 'ocha o nomimasu ka?', 'Would you like some tea?'], {
      choices: [
        ok('tea-please', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'photo', ['hai', 'onegaishimasu']),
        ok('tea-thanks', 'はい、ありがとうございます！', 'hai, arigatō gozaimasu!', 'Yes, thank you!', 'photo', ['hai', 'arigatou']),
        ok('tea-no', 'いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.', 'water', ['iie', 'kekkou']),
        no('tea-like', 'お茶が好きですか？', 'ocha ga suki desu ka?', 'Do you like tea?', 'That asks if she likes tea. She’s offering you some: yes please, or no thank you?', ['ocha', 'ga', 'suki', 'desu', 'ka']),
      ],
    }),
    says('water', 'ahyan', 'neutral', ['水は？', 'mizu wa?', 'Some water, then?'], {
      choices: [
        ok('water-please', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'photo', ['hai', 'onegaishimasu']),
        no('water-sorry', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'No need to say sorry for turning down tea! Would you like water? はい、お願いします.', ['gomennasai']),
      ],
    }),
    narrate('photo', 'Aoi brings your drink, then takes a photo from the shelf: Aoi, a young man and a smiling old lady. “That’s us!” she says.', {
      choices: [
        ok('photo-him', 'こちらは？', 'kochira wa?', 'And who’s this? (the young man)', 'him', ['kochira', 'wa']),
        ok('photo-her', 'こちらはおばあちゃんですか？', 'kochira wa obāchan desu ka?', 'Is this your grandma?', 'her', ['kochira', 'wa', 'desu', 'ka']),
        no('photo-me', '私はケンです。', 'watashi wa ken desu.', 'My name is Ken.', 'She knows your name already! Ask about the people in the photo.', ['watashi', 'wa', 'ken', 'desu']),
        no('photo-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just sat down! Ask her who’s in the photo.', ['sayounara']),
      ],
    }),
    says('him', 'ahyan', 'happy', ['だいきです！', 'daiki desu!', 'That’s Daiki!'], { next: 'spill' }),
    says('her', 'ahyan', 'happy', ['はい、おばあちゃんです。百歳です！', 'hai, obāchan desu. hyaku sai desu!', 'Yes, that’s my grandma. She’s a hundred!'], { next: 'spill' }),
    narrate('spill', 'You lean in for a closer look and knock your cup over. There’s a puddle on the table!', {
      choices: [
        ok('spill-gomen', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'fine', ['gomennasai']),
        ok('spill-sumimasen', 'すみません！', 'sumimasen!', 'Sorry!', 'fine', ['sumimasen']),
        no('spill-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'You’ve just knocked your drink over! Say sorry: ごめんなさい.', ['arigatou']),
        no('spill-ok', '大丈夫です。', 'daijōbu desu.', 'It’s OK.', '大丈夫です is “it’s OK”: that’s for Aoi to say. Say sorry first.', ['daijoubu']),
      ],
    }),
    says('fine', 'ahyan', 'happy', ['大丈夫です。気にしないでください。', 'daijōbu desu. ki ni shinaide kudasai.', 'It’s fine. Don’t worry about it.'], {
      choices: [
        ok('fine-thanks', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.', 'end', ['arigatou']),
        no('fine-again', 'ごめんなさい、大丈夫です。', 'gomen nasai, daijōbu desu.', 'Sorry, it’s OK.', 'She’s already said it’s fine. Thank her for being kind.', ['gomennasai', 'daijoubu']),
      ],
    }),
    says('end', 'ahyan', 'waving', ['いえいえ！', 'ie ie!', 'Not at all!'], 'end'),
  ),
};

/** Market: apples from Nakamura-san */
const marketApples: WorldMission = {
  id: 'ja-market-apples',
  title: 'Buy Some Apples',
  locationId: 'market',
  daytime: true,
  description: 'Ask Nakamura-san how much her apples are, buy a few, and say whether you need a bag.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u4-l5',
  requiredVocabularyIds: ['kore', 'ikura', 'en', 'kudasai', 'futatsu', 'mittsu', 'onegaishimasu', 'kekkou'],
  startNodeId: 'greet',
  completionMessage: 'Nice shopping! You asked the price and bought apples in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'janje', 'waving', ['いらっしゃいませ！', 'irasshaimase!', 'Welcome!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'apples', ['konnichiwa']),
        no('greet-order', 'ご注文は？', 'gochūmon wa?', 'What would you like?', 'That’s what a shopkeeper asks! You’re the customer: just say hello.', ['gochuumon', 'wa']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just arrived! Say hello.', ['sayounara']),
      ],
    }),
    narrate('apples', 'Shiny red apples are piled high in a basket at the front. You point at them.', {
      choices: [
        ok('apples-ikura', 'これはいくらですか？', 'kore wa ikura desu ka?', 'How much is this?', 'price', ['kore', 'wa', 'ikura', 'desu', 'ka']),
        no('apples-price', '二百円です。', 'ni hyaku en desu.', 'It’s two hundred yen.', 'That’s the shopkeeper’s answer. Ask her the price: これはいくらですか？', ['ni', 'hyaku', 'en', 'desu']),
        no('apples-name', 'お名前は何ですか？', 'onamae wa nan desu ka?', 'What’s your name?', 'That asks her name. You want to know how much the apples are.', ['onamae', 'wa', 'nan', 'desu', 'ka']),
      ],
    }),
    says('price', 'janje', 'happy', ['一つ百円です。', 'hitotsu hyaku en desu.', 'A hundred yen each.'], {
      choices: [
        ok('price-three', 'これを三つください。', 'kore o mittsu kudasai.', 'Three of these, please.', 'three', ['kore', 'o', 'mittsu', 'kudasai']),
        ok('price-two', 'これを二つください。', 'kore o futatsu kudasai.', 'Two of these, please.', 'two', ['kore', 'o', 'futatsu', 'kudasai']),
        no('price-ten', '十です。', 'jū desu.', 'It’s ten.', 'Numbers on their own don’t count things. Use つ: 二つ, 三つ, and add ください.', ['juu', 'desu']),
        no('price-eat', 'これを食べますか？', 'kore o tabemasu ka?', 'Do you eat this?', 'That asks if she eats them! To buy some, say how many: これを三つください.', ['kore', 'o', 'tabemasu', 'ka']),
      ],
    }),
    says('three', 'janje', 'neutral', ['三百円です。', 'sanbyaku en desu.', 'That’s three hundred yen.'], { next: 'bag' }),
    says('two', 'janje', 'neutral', ['二百円です。', 'ni hyaku en desu.', 'That’s two hundred yen.'], { next: 'bag' }),
    says('bag', 'janje', 'happy', ['袋は？', 'fukuro wa?', 'Would you like a bag?'], {
      choices: [
        ok('bag-yes', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'thanks', ['hai', 'onegaishimasu']),
        ok('bag-no', 'いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.', 'thanks', ['iie', 'kekkou']),
        no('bag-sorry', 'ごめんなさい。', 'gomen nasai.', 'Sorry.', 'She’s asking if you want a bag: はい、お願いします, or いいえ、結構です.', ['gomennasai']),
      ],
    }),
    says('thanks', 'janje', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], 'end'),
  ),
};

/** Park: a game of shogi with Yamada-san */
const parkShogi: WorldMission = {
  id: 'ja-park-shogi',
  title: 'A Game of Shogi',
  locationId: 'park',
  daytime: true,
  description: 'Sit down with Yamada-san: tell him your name and age, count the pieces, and play a game of shogi.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u3-l6',
  requiredVocabularyIds: ['konnichiwa', 'ken', 'oikutsu', 'sai', 'juu', 'ichi', 'ni', 'san'],
  startNodeId: 'greet',
  completionMessage: 'Good game! You chatted and counted with Yamada-san in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'chanbaak', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'name', ['konnichiwa']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just sat down! Say hello.', ['sayounara']),
        no('greet-sorry', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'Nothing’s gone wrong! He said hello.', ['gomennasai']),
      ],
    }),
    says('name', 'chanbaak', 'happy', ['山田です。お名前は？', 'yamada desu. onamae wa?', 'I’m Yamada. And your name?'], {
      choices: [
        ok('name-ken', 'ケンです。', 'ken desu.', 'I’m Ken.', 'age', ['ken', 'desu']),
        ok('name-watashi', '私はケンです。', 'watashi wa ken desu.', 'My name is Ken.', 'age', ['watashi', 'wa', 'ken', 'desu']),
        no('name-yamada', '山田です。', 'yamada desu.', 'I’m Yamada.', 'That’s his name! Tell him yours: ケンです.', ['desu']),
      ],
    }),
    says('age', 'chanbaak', 'neutral', ['ケンさん、おいくつですか？', 'ken san, oikutsu desu ka?', 'How old are you, Ken?'], {
      choices: [
        ok('age-19', '十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.', 'his', ['juu', 'kyuu', 'sai', 'desu']),
        ok('age-17', '十七歳です。', 'jū nana sai desu.', 'I’m seventeen.', 'his', ['juu', 'nana', 'sai', 'desu']),
        no('age-yen', '百円です。', 'hyaku en desu.', 'It’s a hundred yen.', 'That’s a price! He asked how old you are: add 歳 to the number.', ['hyaku', 'en', 'desu']),
        no('age-people', '三人です。', 'sannin desu.', 'There are three of us.', '三人 is “three people”. He asked your age: say the number and 歳.', ['sannin', 'desu']),
      ],
    }),
    says('his', 'chanbaak', 'happy', ['私は七十七歳です！', 'watashi wa nana jū nana sai desu!', 'I’m seventy-seven!'], { next: 'count' }),
    narrate('count', 'He tips the wooden shogi pieces out of their box and counts them with you as you set them up.', {
      choices: [
        ok('count-up', '一、二、三、四、五！', 'ichi, ni, san, yon, go!', 'One, two, three, four, five!', 'game', ['ichi', 'ni', 'san', 'yon', 'go']),
        no('count-down', '十、九、八！', 'jū, kyū, hachi!', 'Ten, nine, eight!', 'That’s counting down! Count up with him from one: 一、二、三…', ['juu', 'kyuu', 'hachi']),
        no('count-people', '一人、二人！', 'hitori, futari!', 'One person, two people!', '一人 and 二人 count people, not shogi pieces. Just count: 一、二、三…', ['hitori', 'futari']),
      ],
    }),
    narrate('game', 'You play your first game of shogi. Yamada-san wins in a few minutes, laughing kindly, and sets the pieces up again.', { next: 'play' }),
    says('play', 'chanbaak', 'happy', ['もう一度？', 'mō ichido?', 'Another game?'], {
      choices: [
        ok('play-yes', 'はい、お願いします！', 'hai, onegai shimasu!', 'Yes, please!', 'end', ['hai', 'onegaishimasu']),
        ok('play-no', 'いいえ、結構です。ありがとうございます！', 'iie, kekkō desu. arigatō gozaimasu!', 'No, thank you. Thanks for the game!', 'end', ['iie', 'kekkou', 'arigatou']),
        no('play-age', '十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.', 'You’ve told him that already! He’s asking if you want another game.', ['juu', 'kyuu', 'sai', 'desu']),
      ],
    }),
    says('end', 'chanbaak', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you for the game!'], 'end'),
  ),
};

/** Station: Suzuki-san helps you find the train to the airport */
const stationAirport: WorldMission = {
  id: 'ja-station-airport',
  title: 'The Train to the Airport',
  locationId: 'mtr',
  daytime: true,
  description: 'Ask Suzuki-san at the ticket office if the train goes to the airport, which way it is, and if it’s far.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u9-l5',
  requiredVocabularyIds: ['sumimasen', 'kuukou', 'made', 'ikimasu', 'hidari', 'tooi', 'sugu', 'arigatou'],
  startNodeId: 'greet',
  completionMessage: 'Well done! You found your train, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'hosaang', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], { next: 'need' }),
    narrate('need', 'You have a flight this afternoon, and you’re not sure which train goes to the airport.', {
      choices: [
        ok('need-made', 'すみません、空港まで行きますか？', 'sumimasen, kūkō made ikimasu ka?', 'Excuse me, does it go to the airport?', 'yes', ['sumimasen', 'kuukou', 'made', 'ikimasu', 'ka']),
        ok('need-densha', '電車で空港まで行きますか？', 'densha de kūkō made ikimasu ka?', 'Can I go to the airport by train?', 'yes', ['densha', 'deWith', 'kuukou', 'made', 'ikimasu', 'ka']),
        no('need-far', '空港は遠いです。', 'kūkō wa tōi desu.', 'The airport is far.', 'That tells him the airport is far. Ask him if the train goes there: 空港まで行きますか？', ['kuukou', 'wa', 'tooi', 'desu']),
        no('need-taxi', 'タクシーで帰ります。', 'takushī de kaerimasu.', 'I’ll go home by taxi.', 'You’re not going home: you’re going to the airport! Ask if the train goes there.', ['takushii', 'deWith', 'kaerimasu']),
      ],
    }),
    says('yes', 'hosaang', 'happy', ['はい、行きます。左です。', 'hai, ikimasu. hidari desu.', 'Yes, it does. It’s on the left.'], {
      choices: [
        ok('yes-left', '左ですか？', 'hidari desu ka?', 'On the left?', 'left', ['hidari', 'desu', 'ka']),
        no('yes-right', '右に曲がってください。', 'migi ni magatte kudasai.', 'Please turn right.', 'That’s what you’d tell a taxi driver! He said left: check with 左ですか？', ['migi', 'niAt', 'magatte', 'kudasai']),
        no('yes-buy', 'シャツを買います。', 'shatsu o kaimasu.', 'I’ll buy a shirt.', 'You’re in a station, not a shop! He said the train is on the left.', ['shatsu', 'o', 'kaimasu']),
      ],
    }),
    says('left', 'hosaang', 'neutral', ['はい、左です。まっすぐです。', 'hai, hidari desu. massugu desu.', 'Yes, on the left. Straight on.'], {
      choices: [
        ok('left-far', '遠いですか？', 'tōi desu ka?', 'Is it far?', 'near', ['tooi', 'desu', 'ka']),
        ok('left-near', '近いですか？', 'chikai desu ka?', 'Is it close?', 'near', ['chikai', 'desu', 'ka']),
        no('left-time', '今、何時ですか？', 'ima, nanji desu ka?', 'What time is it now?', 'Good to know, but there’s a clock right there! Ask if the platform is far.', ['ima', 'nanji', 'desu', 'ka']),
      ],
    }),
    says('near', 'hosaang', 'happy', ['いいえ、すぐそこです。', 'iie, sugu soko desu.', 'No, it’s just there.'], {
      choices: [
        ok('near-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'bye', ['arigatou']),
        no('near-welcome', 'いえいえ。', 'ie ie.', 'Not at all.', 'That’s what he’d say after you thank him! Thank him for his help.', ['ieie']),
        no('near-sorry', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'Nothing went wrong! Just thank him.', ['gomennasai']),
      ],
    }),
    says('bye', 'hosaang', 'waving', ['お気をつけて！', 'o-ki o tsukete!', 'Have a good trip!'], 'end'),
  ),
};

/** Clothes shop: Miki helps you find a blue shirt */
const clothesShirt: WorldMission = {
  id: 'ja-clothes-shirt',
  title: 'A Blue Shirt',
  locationId: 'clothes',
  daytime: true,
  description: 'Ask Miki for a blue shirt, find out the price, ask for a cheaper one, and pay.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u8-l5',
  requiredVocabularyIds: ['aoi', 'shatsu', 'arimasu', 'ikura', 'takai', 'yasui', 'kaimasu', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'Great shopping! You found the right shirt at the right price, in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahsi', 'waving', ['いらっしゃいませ！', 'irasshaimase!', 'Welcome!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'want', ['konnichiwa']),
        no('greet-irasshai', 'いらっしゃいませ！', 'irasshaimase!', 'Welcome!', 'いらっしゃいませ is what shop staff say to customers. Just say hello back.'),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just come in! Say hello.', ['sayounara']),
      ],
    }),
    narrate('want', 'You’re looking for a blue shirt.', {
      choices: [
        ok('want-blue', '青いシャツはありますか？', 'aoi shatsu wa arimasu ka?', 'Do you have a blue shirt?', 'have', ['aoi', 'shatsu', 'wa', 'arimasu', 'ka']),
        no('want-red', '赤いシャツはありますか？', 'akai shatsu wa arimasu ka?', 'Do you have a red shirt?', '赤い is red. You wanted blue: 青い.', ['akai', 'shatsu', 'wa', 'arimasu', 'ka']),
        no('want-shoes', '靴はありますか？', 'kutsu wa arimasu ka?', 'Do you have shoes?', '靴 is shoes. You came for a shirt: シャツ.', ['kutsu', 'wa', 'arimasu', 'ka']),
        no('want-like', '服が好きです。', 'fuku ga suki desu.', 'I like clothes.', 'True, but she can’t help with that! Ask if she has a blue shirt: 青いシャツはありますか？', ['fuku', 'ga', 'suki', 'desu']),
      ],
    }),
    says('have', 'ahsi', 'happy', ['はい、あります。このシャツです。', 'hai, arimasu. kono shatsu desu.', 'Yes, we do. It’s this shirt.'], {
      choices: [
        ok('have-price', 'いくらですか？', 'ikura desu ka?', 'How much is it?', 'price', ['ikura', 'desu', 'ka']),
        ok('have-price-this', 'このシャツはいくらですか？', 'kono shatsu wa ikura desu ka?', 'How much is this shirt?', 'price', ['kono', 'shatsu', 'wa', 'ikura', 'desu', 'ka']),
        no('have-small', 'この靴は小さいです。', 'kono kutsu wa chiisai desu.', 'These shoes are small.', 'She’s showing you a shirt, not shoes! Ask how much it is: いくらですか？', ['kono', 'kutsu', 'wa', 'chiisai', 'desu']),
      ],
    }),
    says('price', 'ahsi', 'neutral', ['三千円です。', 'sanzen en desu.', 'It’s three thousand yen.'], {
      choices: [
        ok('price-takai', '少し高いです。', 'sukoshi takai desu.', 'It’s a bit expensive.', 'cheaper', ['sukoshi', 'takai', 'desu']),
        ok('price-takai-ne', 'ちょっと高いですね。', 'chotto takai desu ne.', 'It’s a little expensive, isn’t it?', 'cheaper', ['takai', 'desu']),
        no('price-yasui', '安いです！', 'yasui desu!', 'It’s cheap!', 'You think it costs too much! Say it’s a bit expensive: 少し高いです.', ['yasui', 'desu']),
        no('price-ookii', '大きいです。', 'ōkii desu.', 'It’s big.', 'That’s about the size. You’d like to say the price is a bit much: 少し高いです.', ['ookii', 'desu']),
      ],
    }),
    says('cheaper', 'ahsi', 'happy', ['じゃあ、こちらはどうですか？二千円です。', 'jā, kochira wa dō desu ka? nisen en desu.', 'How about this one, then? It’s two thousand yen.'], {
      choices: [
        ok('cheaper-buy', '安いです！これを買います。', 'yasui desu! kore o kaimasu.', 'That’s cheap! I’ll buy this.', 'pay', ['yasui', 'desu', 'kore', 'o', 'kaimasu']),
        ok('cheaper-buy2', 'このシャツを買います。', 'kono shatsu o kaimasu.', 'I’ll buy this shirt.', 'pay', ['kono', 'shatsu', 'o', 'kaimasu']),
        no('cheaper-takai', '高いです。', 'takai desu.', 'It’s expensive.', 'Two thousand yen is cheaper! Tell her you’ll buy it: これを買います.', ['takai', 'desu']),
      ],
    }),
    says('pay', 'ahsi', 'neutral', ['お支払いは？', 'o-shiharai wa?', 'How would you like to pay?'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-color', '青いです。', 'aoi desu.', 'It’s blue.', 'She’s asking how you’ll pay: by card (カードで) or in cash (現金で)?', ['aoi', 'desu']),
      ],
    }),
    says('bye', 'ahsi', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], 'end'),
  ),
};

/** Pharmacy: Takahashi-san finds you something for your cold */
const pharmacyCold: WorldMission = {
  id: 'ja-pharmacy-cold',
  title: 'Something for a Cold',
  locationId: 'pharmacy',
  daytime: true,
  description: 'Tell Takahashi-san you’ve caught a cold, answer his questions, and find out how to take the medicine.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u12-l5',
  requiredVocabularyIds: ['kazeCold', 'hikimashita', 'netsu', 'arimasu', 'seki', 'demasu', 'kusuri', 'ichinichi', 'kai', 'odaijini'],
  startNodeId: 'greet',
  completionMessage: 'Get well soon! You got the right medicine, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'wongsaang', 'neutral', ['こんにちは。どうしましたか？', 'konnichiwa. dō shimashita ka?', 'Hello. What seems to be the trouble?'], {
      choices: [
        ok('greet-cold', '風邪をひきました。', 'kaze o hikimashita.', 'I’ve caught a cold.', 'fever', ['kazeCold', 'o', 'hikimashita']),
        ok('greet-head', '頭が痛いです。風邪をひきました。', 'atama ga itai desu. kaze o hikimashita.', 'I have a headache. I’ve caught a cold.', 'fever', ['atama', 'ga', 'itai', 'desu', 'kazeCold', 'o', 'hikimashita']),
        no('greet-happy', 'うれしいです！', 'ureshii desu!', 'I’m so happy!', 'He’s asking what’s wrong. Tell him you’ve caught a cold: 風邪をひきました.', ['ureshii', 'desu']),
        no('greet-hungry', 'お腹がすきました。', 'onaka ga sukimashita.', 'I’m hungry.', 'That’s “I’m hungry”: a pharmacy can’t help with that! Tell him about your cold.', ['onaka', 'ga', 'sukimashita']),
      ],
    }),
    says('fever', 'wongsaang', 'neutral', ['熱がありますか？', 'netsu ga arimasu ka?', 'Do you have a fever?'], {
      choices: [
        ok('fever-little', 'はい、少しあります。', 'hai, sukoshi arimasu.', 'Yes, a little.', 'cough', ['hai', 'sukoshi', 'arimasu']),
        ok('fever-yes', 'はい、熱があります。', 'hai, netsu ga arimasu.', 'Yes, I have a fever.', 'cough', ['hai', 'netsu', 'ga', 'arimasu']),
        no('fever-hot', '今日は暑いです。', 'kyō wa atsui desu.', 'It’s hot today.', '暑い is hot weather. He’s asking if you have a fever: 熱.', ['kyou', 'wa', 'atsui', 'desu']),
      ],
    }),
    says('cough', 'wongsaang', 'neutral', ['せきは出ますか？', 'seki wa demasu ka?', 'Do you have a cough?'], {
      choices: [
        ok('cough-yes', 'はい、せきが出ます。', 'hai, seki ga demasu.', 'Yes, I have a cough.', 'medicine', ['hai', 'seki', 'ga', 'demasu']),
        no('cough-ears', '耳が痛いです。', 'mimi ga itai desu.', 'My ear hurts.', '耳 is ear. He’s asking about a cough: せき.', ['mimi', 'ga', 'itai', 'desu']),
        no('cough-buy', 'シャツを買います。', 'shatsu o kaimasu.', 'I’ll buy a shirt.', 'Wrong shop! Tell him whether you have a cough.', ['shatsu', 'o', 'kaimasu']),
      ],
    }),
    says('medicine', 'wongsaang', 'happy', ['この薬を一日三回飲んでください。', 'kono kusuri o ichinichi sankai nonde kudasai.', 'Take this medicine three times a day.'], {
      choices: [
        ok('medicine-three', '一日三回ですね。', 'ichinichi sankai desu ne.', 'Three times a day, right?', 'rest', ['ichinichi', 'san', 'kai', 'desu']),
        ok('medicine-ok', 'わかりました。ありがとうございます。', 'wakarimashita. arigatō gozaimasu.', 'I see. Thank you.', 'rest', ['arigatou']),
        no('medicine-once', '一日一回ですね。', 'ichinichi ikkai desu ne.', 'Once a day, right?', 'He said 三回: three times a day.', ['ichinichi', 'ichi', 'kai', 'desu']),
      ],
    }),
    says('rest', 'wongsaang', 'happy', ['ゆっくり休んでください。お大事に！', 'yukkuri yasunde kudasai. odaiji ni!', 'Get plenty of rest. Get well soon!'], {
      choices: [
        ok('rest-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'bye', ['arigatou']),
        ok('rest-yasumimasu', 'はい、ゆっくり休みます。', 'hai, yukkuri yasumimasu.', 'Yes, I’ll get a good rest.', 'bye', ['hai', 'yukkuri', 'yasumimasu']),
        no('rest-odaijini', 'お大事に！', 'odaiji ni!', 'Get well soon!', 'That’s what you say to someone who’s ill, and that’s you! Thank him instead.', ['odaijini']),
      ],
    }),
    says('bye', 'wongsaang', 'waving', ['お大事に！', 'odaiji ni!', 'Take care!'], 'end'),
  ),
};

/** Restaurant: lunch at Satō-san's set-meal restaurant */
const restaurantLunch: WorldMission = {
  id: 'ja-restaurant-lunch',
  title: 'Lunch by the Station',
  locationId: 'dimsum',
  daytime: true,
  description: 'Get a table for one, order ramen and a drink, tell Satō-san how good it is, and ask to pay by card.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u10-l5',
  requiredVocabularyIds: ['hitori', 'raamen', 'kudasai', 'ocha', 'oishii', 'kaado', 'daijoubu'],
  startNodeId: 'greet',
  completionMessage: 'Delicious! You had lunch and paid, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'leungje', 'waving', ['いらっしゃいませ！何名様ですか？', 'irasshaimase! nanmei-sama desu ka?', 'Welcome! How many of you?'], {
      choices: [
        ok('greet-one', '一人です。', 'hitori desu.', 'Just one.', 'seat', ['hitori', 'desu']),
        no('greet-two', '二人です。', 'futari desu.', 'Two of us.', 'You’re on your own today! Say 一人です.', ['futari', 'desu']),
        no('greet-age', '十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.', 'That’s your age! She’s asking how many people: 一人です.', ['juu', 'kyuu', 'sai', 'desu']),
      ],
    }),
    says('seat', 'leungje', 'happy', ['こちらへどうぞ。ご注文は？', 'kochira e dōzo. gochūmon wa?', 'This way, please. What would you like?'], {
      choices: [
        ok('seat-ramen', 'ラーメンを一つください。', 'rāmen o hitotsu kudasai.', 'One ramen, please.', 'drink', ['raamen', 'o', 'hitotsu', 'kudasai']),
        ok('seat-ramen2', 'ラーメンをください。', 'rāmen o kudasai.', 'Ramen, please.', 'drink', ['raamen', 'o', 'kudasai']),
        no('seat-hungry', 'お腹がすきました。', 'onaka ga sukimashita.', 'I’m hungry.', 'She can tell! She’s asking what you’d like: name it and add をください.', ['onaka', 'ga', 'sukimashita']),
        no('seat-shatsu', 'シャツを買います。', 'shatsu o kaimasu.', 'I’ll buy a shirt.', 'Wrong shop! Order something to eat: ラーメンをください.', ['shatsu', 'o', 'kaimasu']),
      ],
    }),
    says('drink', 'leungje', 'neutral', ['お飲み物は？', 'o-nomimono wa?', 'And to drink?'], {
      choices: [
        ok('drink-tea', 'お茶をください。', 'o-cha o kudasai.', 'Green tea, please.', 'served', ['ocha', 'o', 'kudasai']),
        ok('drink-water', '水をください。', 'mizu o kudasai.', 'Water, please.', 'served', ['mizu', 'o', 'kudasai']),
        no('drink-thirsty', '喉が渇きました。', 'nodo ga kawakimashita.', 'I’m thirsty.', 'Then order a drink! お茶をください or 水をください.', ['nodo', 'ga', 'kawakimashita']),
      ],
    }),
    narrate('served', 'A big steaming bowl of ramen arrives. You try the soup.', { next: 'taste' }),
    says('taste', 'leungje', 'happy', ['おいしいですか？', 'oishii desu ka?', 'Is it good?'], {
      choices: [
        ok('taste-very', 'はい、とてもおいしいです！', 'hai, totemo oishii desu!', 'Yes, it’s really delicious!', 'pay', ['hai', 'totemo', 'oishii', 'desu']),
        no('taste-warui', '気分が悪いです。', 'kibun ga warui desu.', 'I don’t feel well.', 'That would worry her! Tell her it’s delicious: おいしいです.', ['kibun', 'ga', 'warui', 'desu']),
        no('taste-samui', '寒いです。', 'samui desu.', 'I’m cold.', 'Hot ramen won’t leave you cold! She’s asking if it’s good.', ['samui', 'desu']),
      ],
    }),
    narrate('pay', 'You’ve finished every last noodle. At the till, you only have your card on you.', {
      choices: [
        ok('pay-card', 'カードは大丈夫ですか？', 'kādo wa daijōbu desu ka?', 'Is a card OK?', 'card', ['kaado', 'wa', 'daijoubu', 'desu', 'ka']),
        ok('pay-card2', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'card', ['kaado', 'deWith', 'haraimasu']),
        no('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'You only have your card! Ask if a card is OK: カードは大丈夫ですか？', ['genkin', 'deWith', 'haraimasu']),
      ],
    }),
    says('card', 'leungje', 'happy', ['はい、大丈夫です。', 'hai, daijōbu desu.', 'Yes, that’s fine.'], { next: 'bye' }),
    says('bye', 'leungje', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], 'end'),
  ),
};

/** Grandma's: Sunday dinner */
const grandmaDinner: WorldMission = {
  id: 'ja-grandma-dinner',
  title: 'Sunday Dinner',
  locationId: 'family',
  description: 'Tell Grandma how you are, sit down to her dinner, and promise to take an umbrella for tomorrow’s rain.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u11-l5',
  requiredVocabularyIds: ['genki', 'onaka', 'sukimashita', 'oishii', 'ame', 'kasa', 'motteikimasu', 'mata', 'nichiyoubi'],
  startNodeId: 'greet',
  completionMessage: 'What a lovely dinner! You chatted with Grandma all evening in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'grandma', 'waving', ['いらっしゃい！元気ですか？', 'irasshai! genki desu ka?', 'Come in! How are you?'], {
      choices: [
        ok('greet-genki', 'はい、元気です！', 'hai, genki desu!', 'I’m well!', 'hungry', ['hai', 'genki', 'desu']),
        ok('greet-tired', 'まあまあです。少し疲れました。', 'māmā desu. sukoshi tsukaremashita.', 'So-so. I’m a bit tired.', 'hungry', ['maamaa', 'desu', 'sukoshi', 'tsukaremashita']),
        no('greet-ogenki', 'お元気です！', 'o-genki desu!', 'I’m well! (polite)', 'お元気 is polite, for other people. About yourself, just say 元気です.', ['ogenki', 'desu']),
      ],
    }),
    says('hungry', 'grandma', 'happy', ['お腹がすきましたか？', 'onaka ga sukimashita ka?', 'Are you hungry?'], {
      choices: [
        ok('hungry-yes', 'はい、お腹がすきました！', 'hai, onaka ga sukimashita!', 'Yes, I’m starving!', 'dinner', ['hai', 'onaka', 'ga', 'sukimashita']),
        no('hungry-mada', 'いいえ、まだです。', 'iie, mada desu.', 'No, not yet.', 'That answers “have you … yet?”. She asked if you’re hungry: はい、お腹がすきました！', ['iie', 'mada', 'desu']),
        no('hungry-thirsty', '喉が渇きました。', 'nodo ga kawakimashita.', 'I’m thirsty.', 'She asked if you’re hungry: that’s お腹がすきました.', ['nodo', 'ga', 'kawakimashita']),
      ],
    }),
    narrate('dinner', 'Grandma brings out rice, miso soup and grilled fish, and watches you take the first bite.', { next: 'taste' }),
    says('taste', 'grandma', 'happy', ['おいしいですか？', 'oishii desu ka?', 'Is it good?'], {
      choices: [
        ok('taste-very', 'とてもおいしいです！', 'totemo oishii desu!', 'It’s really delicious!', 'rain', ['totemo', 'oishii', 'desu']),
        no('taste-yasui', '安いです！', 'yasui desu!', 'It’s cheap!', 'Grandma’s cooking isn’t for sale! Tell her it’s delicious.', ['yasui', 'desu']),
        no('taste-maamaa', 'まあまあです。', 'māmā desu.', 'It’s so-so.', 'Ouch! That would hurt her feelings. Tell her it’s delicious: おいしいです.', ['maamaa', 'desu']),
      ],
    }),
    says('rain', 'grandma', 'neutral', ['明日は雨が降りますよ。傘はありますか？', 'ashita wa ame ga furimasu yo. kasa wa arimasu ka?', 'It’s going to rain tomorrow, you know. Do you have an umbrella?'], {
      choices: [
        ok('rain-take', 'はい、傘を持って行きます。', 'hai, kasa o motte ikimasu.', 'Yes, I’ll take an umbrella.', 'bye', ['hai', 'kasa', 'o', 'motteikimasu']),
        ok('rain-have', 'はい、あります。', 'hai, arimasu.', 'Yes, I do.', 'bye', ['hai', 'arimasu']),
        no('rain-hare', '晴れです。', 'hare desu.', 'It’ll be sunny.', 'Grandma just said it will rain! Tell her you’ll take an umbrella.', ['hare', 'desu']),
      ],
    }),
    says('bye', 'grandma', 'happy', ['じゃあ、また日曜日に！', 'jā, mata nichiyōbi ni!', 'Well then, see you next Sunday!'], {
      choices: [
        ok('bye-mata', 'また日曜日に！', 'mata nichiyōbi ni!', 'See you on Sunday!', 'end', ['mata', 'nichiyoubi', 'niTime']),
        ok('bye-thanks', 'ありがとう、おばあちゃん！', 'arigatō, obāchan!', 'Thank you, Grandma!', 'end', ['arigatou']),
        no('bye-hajimemashite', 'はじめまして。', 'hajimemashite.', 'Nice to meet you.', 'You only say that when you meet someone for the first time. This is your grandma!'),
      ],
    }),
    says('end', 'grandma', 'waving', ['またね！', 'mata ne!', 'See you!'], 'end'),
  ),
};

// ── Downtown and Enoshima: Units 13–18 (hobbies, plans, the past, your day, home, wanting things) ──

/** Taxi: an early ride to the station with Kimura-san */
const taxiEarly: WorldMission = {
  id: 'ja-taxi-early',
  title: 'An Early Start',
  locationId: 'taxi',
  description: 'Catch a taxi to the station first thing, chat with Kimura-san about your day, and pay.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u16-l5',
  requiredVocabularyIds: ['eki', 'made', 'itsumo', 'nanji', 'okimasu', 'shigoto', 'hajimarimasu', 'juppun', 'tsukimasu', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'Smooth ride! You chatted about your day all the way to the station.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'laisifu', 'waving', ['おはようございます！どちらまで？', 'ohayō gozaimasu! dochira made?', 'Good morning! Where to?'], {
      choices: [
        ok('greet-eki', '駅までお願いします。', 'eki made onegai shimasu.', 'To the station, please.', 'early', ['eki', 'made', 'onegaishimasu']),
        ok('greet-tokyo', '東京駅まで、お願いします。', 'tōkyō eki made, onegai shimasu.', 'To Tokyo Station, please.', 'early', ['eki', 'made', 'onegaishimasu']),
        no('greet-kara', '駅から来ました。', 'eki kara kimashita.', 'I came from the station.', 'から is “from”. He wants to know where you’re going: 駅までお願いします.', ['eki', 'kara']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just got in! Tell him where you’re going.', ['sayounara']),
      ],
    }),
    says('early', 'laisifu', 'happy', ['朝、早いですね。いつも何時に起きますか？', 'asa, hayai desu ne. itsumo nanji ni okimasu ka?', 'You’re up early. What time do you usually get up?'], {
      choices: [
        ok('early-six', '六時に起きます。', 'roku ji ni okimasu.', 'I get up at six.', 'work', ['roku', 'ji', 'niTime', 'okimasu']),
        ok('early-five', 'いつもは七時です。でも、今日は五時半に起きました。', 'itsumo wa shichi ji desu. demo, kyō wa go ji han ni okimashita.', 'Usually seven. But today I got up at half past five.', 'work', ['itsumo', 'wa', 'nana', 'ji', 'desu', 'demo', 'kyou', 'go', 'han', 'niTime']),
        no('early-neru', '十一時に寝ます。', 'jūichi ji ni nemasu.', 'I go to bed at eleven.', '寝ます is “go to bed”. He asked when you get up: 起きます.', ['ji', 'niTime', 'nemasu']),
      ],
    }),
    says('work', 'laisifu', 'neutral', ['今日は仕事ですか？', 'kyō wa shigoto desu ka?', 'Are you working today?'], {
      choices: [
        ok('work-yes', 'はい、仕事は八時に始まります。', 'hai, shigoto wa hachi ji ni hajimarimasu.', 'Yes, work starts at eight.', 'ride', ['hai', 'shigoto', 'wa', 'hachi', 'ji', 'niTime', 'hajimarimasu']),
        ok('work-kyoto', 'いいえ、今日は休みです。京都に行きます！', 'iie, kyō wa yasumi desu. kyōto ni ikimasu!', 'No, it’s my day off. I’m going to Kyoto!', 'ride', ['iie', 'kyou', 'wa', 'yasumi', 'desu', 'kyouto', 'niAt', 'ikimasu']),
        no('work-jouzu', '料理が上手です。', 'ryōri ga jōzu desu.', 'I’m good at cooking.', 'That’s nice, but he asked if you’re working today. Answer はい or いいえ.', ['ryouri', 'ga', 'jouzu', 'desu']),
      ],
    }),
    narrate('ride', 'The streets are still quiet this early. Kimura-san glances at the clock on the dashboard.', { next: 'soon' }),
    says('soon', 'laisifu', 'happy', ['十分で着きますよ。', 'juppun de tsukimasu yo.', 'We’ll be there in ten minutes.'], {
      choices: [
        ok('soon-sugoi', 'すごい！ありがとうございます。', 'sugoi! arigatō gozaimasu.', 'Great! Thank you.', 'pay', ['sugoi', 'arigatou']),
        ok('soon-ii', 'いいですね。ありがとうございます。', 'ii desu ne. arigatō gozaimasu.', 'That’s good. Thank you.', 'pay', ['ii', 'desu', 'ne', 'arigatou']),
        no('soon-late', '十分遅れます。', 'juppun okuremasu.', 'I’ll be ten minutes late.', 'That’s what you’d say on the phone if you were running late. He’s telling you you’ll arrive in ten minutes.', ['juppun', 'okuremasu']),
        no('soon-odaiji', 'お大事に。', 'odaiji ni.', 'Get well soon.', 'お大事に is for someone who’s unwell. Just thank him!', ['odaijini']),
      ],
    }),
    says('pay', 'laisifu', 'neutral', ['はい、着きました。千五百円です。', 'hai, tsukimashita. sen gohyaku en desu.', 'Here we are. That’s 1,500 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-takai', '高すぎます！', 'takasugimasu!', 'That’s too expensive!', 'The meter decides the fare, so there’s no haggling in a taxi. Just pay: カードで払います.', ['takasugimasu']),
      ],
    }),
    says('bye', 'laisifu', 'happy', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], {
      choices: [
        ok('bye-ittekimasu', 'ありがとうございます！行ってきます！', 'arigatō gozaimasu! itte kimasu!', 'Thank you! I’m off!', 'end', ['arigatou']),
        ok('bye-thanks', 'ありがとうございました。', 'arigatō gozaimashita.', 'Thank you very much.', 'end'),
        no('bye-irasshai', 'いらっしゃいませ！', 'irasshaimase!', 'Welcome!', 'いらっしゃいませ is what shop staff say when you come in. You’re leaving: say thank you!'),
      ],
    }),
    says('end', 'laisifu', 'waving', ['いってらっしゃい！', 'itterasshai!', 'Have a good day!'], 'end'),
  ),
};

/** Food stall: takoyaki and yakitori at Hayashi-san's yatai */
const snacksTakoyaki: WorldMission = {
  id: 'ja-snacks-takoyaki',
  title: 'Takoyaki Time',
  locationId: 'snacks',
  description: 'Choose what to eat at Hayashi-san’s food stall, tell her how it tastes, and pay the way street stalls like.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['nani', 'nishimasu', 'hitotsu', 'kudasai', 'oishii', 'ichiban', 'tabetai', 'genkin', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'Delicious! You ordered at a Japanese food stall like a regular.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'fongje', 'waving', ['いらっしゃい！何にしますか？', 'irasshai! nani ni shimasu ka?', 'Welcome! What will you have?'], {
      choices: [
        ok('greet-tako', 'たこ焼きにします！', 'takoyaki ni shimasu!', 'I’ll have takoyaki!', 'count', ['nishimasu']),
        ok('greet-tabetai', 'たこ焼きが食べたいです。', 'takoyaki ga tabetai desu.', 'I’d like to eat takoyaki.', 'count', ['ga', 'tabetai', 'desu']),
        no('greet-nani', '何にしますか？', 'nani ni shimasu ka?', 'What will you have?', 'That’s her question to you! Answer with what you want and にします.', ['nani', 'nishimasu', 'ka']),
        no('greet-jouzu', 'たこ焼きが上手です。', 'takoyaki ga jōzu desu.', 'I’m good at takoyaki.', '上手 is “good at”. To order, say たこ焼きにします.', ['ga', 'jouzu', 'desu']),
      ],
    }),
    says('count', 'fongje', 'happy', ['一つですか？', 'hitotsu desu ka?', 'Just one?'], {
      choices: [
        ok('count-one', 'はい、一つください。', 'hai, hitotsu kudasai.', 'Yes, one please.', 'hot', ['hai', 'hitotsu', 'kudasai']),
        ok('count-two', 'いいえ、二つください！お腹がすきました。', 'iie, futatsu kudasai! onaka ga sukimashita.', 'No, two please! I’m starving.', 'hot', ['iie', 'futatsu', 'kudasai', 'onaka', 'ga', 'sukimashita']),
        no('count-hitori', '一人です。', 'hitori desu.', 'Just me.', '一人 counts people. For things like portions of food, count with 一つ, 二つ.', ['hitori', 'desu']),
      ],
    }),
    narrate('hot', 'Hayashi-san flips the takoyaki with two quick picks, tops them with sauce and dancing bonito flakes, and hands them over.', { next: 'careful' }),
    says('careful', 'fongje', 'neutral', ['熱いですよ。気をつけて！', 'atsui desu yo. ki o tsukete!', 'They’re hot! Careful!'], {
      choices: [
        ok('careful-itadakimasu', 'いただきます！', 'itadakimasu!', 'Thanks for the food!', 'taste'),
        ok('careful-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'taste', ['arigatou']),
        no('careful-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'She said the food is hot (熱い)! Thank her, or say いただきます before you eat.', ['samui', 'desu', 'ne']),
      ],
    }),
    says('taste', 'fongje', 'happy', ['どうですか？', 'dō desu ka?', 'How is it?'], {
      choices: [
        ok('taste-oishii', 'とてもおいしいです！', 'totemo oishii desu!', 'It’s really delicious!', 'more', ['totemo', 'oishii', 'desu']),
        ok('taste-ichiban', 'おいしい！たこ焼きが一番好きです。', 'oishii! takoyaki ga ichiban suki desu.', 'Delicious! Takoyaki’s my favourite.', 'more', ['oishii', 'ga', 'ichiban', 'suki', 'desu']),
        no('taste-takai', '高すぎます。', 'takasugimasu.', 'It’s too expensive.', 'She’s asking how it tastes, not about the price!', ['takasugimasu']),
      ],
    }),
    says('more', 'fongje', 'happy', ['焼き鳥も食べたいですか？', 'yakitori mo tabetai desu ka?', 'Would you like some yakitori too?'], {
      choices: [
        ok('more-yes', 'はい、食べたいです！', 'hai, tabetai desu!', 'Yes, I would!', 'pay', ['hai', 'tabetai', 'desu']),
        ok('more-no', 'いいえ、大丈夫です。ありがとうございます。', 'iie, daijōbu desu. arigatō gozaimasu.', 'No, I’m fine, thank you.', 'pay', ['iie', 'daijoubu', 'arigatou']),
        no('more-nomitai', 'はい、飲みたいです。', 'hai, nomitai desu.', 'Yes, I want to drink.', '飲みたい is “want to drink”. She’s offering yakitori to eat: 食べたいです.', ['hai', 'desu']),
      ],
    }),
    says('pay', 'fongje', 'neutral', ['八百円です。', 'happyaku en desu.', 'That’s 800 yen.'], {
      choices: [
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'Little street stalls usually only take cash. Pay with 現金.', ['kaado', 'deWith', 'haraimasu']),
        no('pay-yasui', '安すぎます！', 'yasusugimasu!', 'That’s too cheap!', 'Kind, but she won’t take more! Just pay: 現金で払います.'),
      ],
    }),
    says('bye', 'fongje', 'waving', ['ありがとう！また来てね！', 'arigatō! mata kite ne!', 'Thanks! Come again!'], 'end'),
  ),
};

/** Cinema: Haruka at the ticket desk */
const cinemaTickets: WorldMission = {
  id: 'ja-cinema-tickets',
  title: 'A Night at the Movies',
  locationId: 'cinema',
  description: 'Talk films with Haruka at the ticket desk, buy a ticket, and make plans to see one together.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u14-l5',
  requiredVocabularyIds: ['eiga', 'mimasu', 'donna', 'suki', 'ichiban', 'nishimasu', 'kondo', 'issho', 'zehi'],
  startNodeId: 'greet',
  completionMessage: 'Enjoy the film! And you’ve made weekend plans with Haruka.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahkei', 'waving', ['こんにちは！映画を見ますか？', 'konnichiwa! eiga o mimasu ka?', 'Hi! Are you here to see a film?'], {
      choices: [
        ok('greet-yes', 'はい！映画が好きです。', 'hai! eiga ga suki desu.', 'Yes! I love films.', 'kind', ['hai', 'eiga', 'ga', 'suki', 'desu']),
        ok('greet-mimasu', 'はい、映画を見ます。', 'hai, eiga o mimasu.', 'Yes, I’m going to see a film.', 'kind', ['hai', 'eiga', 'o', 'mimasu']),
        no('greet-mimashita', 'はい、映画を見ました。', 'hai, eiga o mimashita.', 'Yes, I saw a film.', '見ました is the past: “I saw”. You haven’t seen it yet! Say 見ます.', ['hai', 'eiga', 'o', 'mimashita']),
      ],
    }),
    says('kind', 'ahkei', 'happy', ['どんな映画が好きですか？', 'donna eiga ga suki desu ka?', 'What kind of films do you like?'], {
      choices: [
        ok('kind-anime', 'アニメが一番好きです。', 'anime ga ichiban suki desu.', 'I like anime best.', 'recommend', ['ga', 'ichiban', 'suki', 'desu']),
        ok('kind-funny', 'おもしろい映画が好きです。', 'omoshiroi eiga ga suki desu.', 'I like funny films.', 'recommend', ['eiga', 'ga', 'suki', 'desu']),
        no('kind-ongaku', '音楽を聞きます。', 'ongaku o kikimasu.', 'I listen to music.', 'She asked what kind of films you like: …が好きです.', ['ongaku', 'o', 'kikimasu']),
      ],
    }),
    says('recommend', 'ahkei', 'happy', ['この映画はとてもおもしろいですよ。七時に始まります。', 'kono eiga wa totemo omoshiroi desu yo. shichi ji ni hajimarimasu.', 'This one’s really good. It starts at seven.'], {
      choices: [
        ok('recommend-sore', 'じゃあ、それにします！', 'jā, sore ni shimasu!', 'Then I’ll go for that one!', 'time', ['jaa', 'sore', 'nishimasu']),
        ok('recommend-ichimai', 'じゃあ、一枚ください。', 'jā, ichimai kudasai.', 'One ticket, then, please.', 'time', ['jaa', 'kudasai']),
        no('recommend-okimasu', '七時に起きます。', 'shichi ji ni okimasu.', 'I get up at seven.', 'She said the film starts at seven. Tell her you’ll take a ticket: それにします.', ['nana', 'ji', 'niTime', 'okimasu']),
      ],
    }),
    says('time', 'ahkei', 'neutral', ['今、六時半です。三十分ありますよ。', 'ima, roku ji han desu. sanjuppun arimasu yo.', 'It’s half past six now. You’ve got thirty minutes.'], {
      choices: [
        ok('time-popcorn', 'じゃあ、ポップコーンを買います！', 'jā, poppukōn o kaimasu!', 'Then I’ll buy some popcorn!', 'plans', ['jaa', 'o', 'kaimasu']),
        ok('time-ii', 'よかった！ありがとうございます。', 'yokatta! arigatō gozaimasu.', 'Good! Thank you.', 'plans', ['arigatou']),
        no('time-late', '遅れます！', 'okuremasu!', 'I’ll be late!', 'You have thirty minutes, so you won’t be late!', ['okuremasu']),
      ],
    }),
    says('plans', 'ahkei', 'happy', ['私も週末にこの映画を見たいです。', 'watashi mo shūmatsu ni kono eiga o mitai desu.', 'I want to see this film at the weekend too.'], {
      choices: [
        ok('plans-issho', 'じゃあ、今度一緒に見ましょう！', 'jā, kondo issho ni mimashō!', 'Then let’s see one together next time!', 'yes', ['jaa', 'kondo', 'issho']),
        ok('plans-hima', '土曜日は暇ですか？一緒に行きましょう！', 'doyōbi wa hima desu ka? issho ni ikimashō!', 'Are you free on Saturday? Let’s go together!', 'yes', ['doyoubi', 'wa', 'hima', 'desu', 'ka', 'issho', 'ikimashou']),
        no('plans-youji', 'ちょっと用事があります。', 'chotto yōji ga arimasu.', 'I’ve got something on.', 'That turns down an invitation, but she hasn’t invited you yet! Why not invite her: 一緒に行きましょう！', ['chotto', 'youji', 'ga', 'arimasu']),
      ],
    }),
    says('yes', 'ahkei', 'happy', ['いいですね！ぜひ！', 'ii desu ne! zehi!', 'Sounds great! I’d love to!'], { next: 'end' }),
    says('end', 'ahkei', 'waving', ['じゃあ、映画を楽しんでください！', 'jā, eiga o tanoshinde kudasai!', 'Well, enjoy the film!'], 'end'),
  ),
};

/** Electronics: a new phone from Shōta */
const electronicsPhone: WorldMission = {
  id: 'ja-electronics-phone',
  title: 'A New Phone',
  locationId: 'electronics',
  description: 'Tell Shōta what you want, react to the price, think it over and choose.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['sumaho', 'hoshii', 'atarashii', 'takasugimasu', 'kangaemasu', 'yappari', 'nishimasu', 'furui', 'demo'],
  startNodeId: 'greet',
  completionMessage: 'Great choice! You shopped for a phone in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahfung', 'waving', ['いらっしゃいませ！何をお探しですか？', 'irasshaimase! nani o osagashi desu ka?', 'Welcome! What are you looking for?'], {
      choices: [
        ok('greet-sumaho', '新しいスマホが欲しいです。', 'atarashii sumaho ga hoshii desu.', 'I want a new smartphone.', 'show', ['atarashii', 'sumaho', 'ga', 'hoshii', 'desu']),
        ok('greet-tokei', 'スマホが欲しいです。時計も見たいです。', 'sumaho ga hoshii desu. tokei mo mitai desu.', 'I want a smartphone. I’d like to look at watches too.', 'show', ['sumaho', 'ga', 'hoshii', 'desu', 'tokei', 'mo']),
        no('greet-tabetai', 'スマホが食べたいです。', 'sumaho ga tabetai desu.', 'I want to eat a smartphone.', 'Crunchy! 食べたい is “want to eat”. For a thing you want, use 欲しい.', ['sumaho', 'ga', 'tabetai', 'desu']),
      ],
    }),
    says('show', 'ahfung', 'happy', ['これはどうですか？一番新しいスマホです。', 'kore wa dō desu ka? ichiban atarashii sumaho desu.', 'How about this one? It’s the newest phone.'], {
      choices: [
        ok('show-ikura', 'いいですね！いくらですか？', 'ii desu ne! ikura desu ka?', 'Nice! How much is it?', 'price', ['ii', 'desu', 'ne', 'ikura', 'ka']),
        ok('show-sugoi', 'すごい！これはいくらですか？', 'sugoi! kore wa ikura desu ka?', 'Wow! How much is this?', 'price', ['sugoi', 'kore', 'wa', 'ikura', 'desu', 'ka']),
        no('show-furui', '古いですね。', 'furui desu ne.', 'It’s old, isn’t it?', 'He just said it’s the newest one! Ask how much it is: いくらですか？', ['furui', 'desu', 'ne']),
      ],
    }),
    says('price', 'ahfung', 'neutral', ['十二万円です。', 'jūniman en desu.', 'It’s 120,000 yen.'], {
      choices: [
        ok('price-takai', 'うーん、高すぎます！', 'ūn, takasugimasu!', 'Hmm, that’s too expensive!', 'cheaper', ['takasugimasu']),
        ok('price-chotto', 'ちょっと高いですね…', 'chotto takai desu ne…', 'It’s a bit expensive…', 'cheaper', ['chotto', 'takai', 'desu', 'ne']),
        no('price-yasui', '安いですね！', 'yasui desu ne!', 'That’s cheap!', '120,000 yen isn’t cheap! If it’s too much, say 高すぎます.', ['yasui', 'desu', 'ne']),
      ],
    }),
    says('cheaper', 'ahfung', 'happy', ['じゃあ、これはどうですか？少し古いです。でも、六万円ですよ。', 'jā, kore wa dō desu ka? sukoshi furui desu. demo, rokuman en desu yo.', 'Then how about this one? It’s a little older. But it’s only 60,000 yen.'], {
      choices: [
        ok('cheaper-this', 'じゃあ、これにします！', 'jā, kore ni shimasu!', 'Then I’ll take this one!', 'case', ['jaa', 'kore', 'nishimasu']),
        ok('cheaper-think', 'うーん、ちょっと考えます。', 'ūn, chotto kangaemasu.', 'Hmm, let me think about it.', 'think', ['chotto', 'kangaemasu']),
        no('cheaper-ookii', '大きすぎます。', 'ookisugimasu.', 'It’s too big.', 'It’s the same size as the other one! Take it, or say you’ll think about it: ちょっと考えます.', ['ookisugimasu']),
      ],
    }),
    narrate('think', 'You walk round the shop, look at the watches, and come back to the counter. Shōta smiles.', {
      choices: [
        ok('think-yappari', 'やっぱり、これにします！', 'yappari, kore ni shimasu!', 'I’ll take this one after all!', 'case', ['yappari', 'kore', 'nishimasu']),
        no('think-kangaemasu', 'ちょっと考えます。', 'chotto kangaemasu.', 'Let me think about it.', 'You’ve already thought about it! Decide: やっぱり、これにします.', ['chotto', 'kangaemasu']),
      ],
    }),
    says('case', 'ahfung', 'happy', ['ありがとうございます！ケースも欲しいですか？', 'arigatō gozaimasu! kēsu mo hoshii desu ka?', 'Thank you! Would you like a case too?'], {
      choices: [
        ok('case-yes', 'はい、黒いケースをください。', 'hai, kuroi kēsu o kudasai.', 'Yes, a black case, please.', 'end', ['hai', 'kuroi', 'o', 'kudasai']),
        ok('case-no', 'いいえ、大丈夫です。', 'iie, daijōbu desu.', 'No, I’m fine.', 'end', ['iie', 'daijoubu']),
        no('case-nomitai', 'はい、飲みたいです。', 'hai, nomitai desu.', 'Yes, I want to drink.', 'He’s offering a phone case! Say はい、ケースをください or いいえ、大丈夫です.', ['hai', 'desu']),
      ],
    }),
    says('end', 'ahfung', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], 'end'),
  ),
};

/** Hair salon: a trim with Mai, and weekend chat */
const salonTrim: WorldMission = {
  id: 'ja-salon-trim',
  title: 'Just a Trim',
  locationId: 'salon',
  description: 'Ask Mai for a trim, tell her about your weekend while she cuts, and say what you think.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u15-l5',
  requiredVocabularyIds: ['kami', 'sukoshi', 'shuumatsu', 'shimashita', 'tomodachi', 'karaoke', 'ikimashita', 'tanoshikatta', 'nanimo', 'zutto'],
  startNodeId: 'greet',
  completionMessage: 'Looking good! You chatted with Mai all the way through your haircut.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahman', 'waving', ['いらっしゃいませ！今日はどうしますか？', 'irasshaimase! kyō wa dō shimasu ka?', 'Welcome! What are we doing today?'], {
      choices: [
        ok('greet-sukoshi', '少し切ってください。', 'sukoshi kitte kudasai.', 'Just a little off, please.', 'cut', ['sukoshi', 'kudasai']),
        ok('greet-mijikaku', '短くしてください。', 'mijikaku shite kudasai.', 'Short, please.', 'cut', ['kudasai']),
        no('greet-nagai', '髪が長いです。', 'kami ga nagai desu.', 'My hair is long.', 'True, but tell her what you’d like: 少し切ってください.', ['kami', 'ga', 'nagai', 'desu']),
      ],
    }),
    narrate('cut', 'Mai combs out your hair and gets to work with her scissors.', { next: 'weekend' }),
    says('weekend', 'ahman', 'happy', ['週末は何をしましたか？', 'shūmatsu wa nani o shimashita ka?', 'What did you do at the weekend?'], {
      choices: [
        ok('weekend-karaoke', '友だちとカラオケに行きました！', 'tomodachi to karaoke ni ikimashita!', 'I went to karaoke with friends!', 'fun', ['tomodachi', 'to', 'karaoke', 'niAt', 'ikimashita']),
        ok('weekend-nothing', '何もしませんでした。ずっと家にいました。', 'nanimo shimasen deshita. zutto ie ni imashita.', 'Nothing. I was at home the whole time.', 'home', ['nanimo', 'shimasendeshita', 'zutto', 'ie', 'niAt', 'imashita']),
        no('weekend-ikimasu', '友だちとカラオケに行きます。', 'tomodachi to karaoke ni ikimasu.', 'I’m going to karaoke with friends.', 'She asked about last weekend, so use the past: 行きました.', ['tomodachi', 'to', 'karaoke', 'niAt', 'ikimasu']),
      ],
    }),
    says('fun', 'ahman', 'happy', ['いいですね！楽しかったですか？', 'ii desu ne! tanoshikatta desu ka?', 'Nice! Was it fun?'], {
      choices: [
        ok('fun-yes', 'はい、とても楽しかったです！', 'hai, totemo tanoshikatta desu!', 'Yes, it was great fun!', 'mirror', ['hai', 'totemo', 'tanoshikatta', 'desu']),
        ok('fun-heta', 'はい！でも、私は歌が下手です。', 'hai! demo, watashi wa uta ga heta desu.', 'Yes! But I’m a terrible singer.', 'mirror', ['hai', 'demo', 'watashi', 'wa', 'ga', 'heta', 'desu']),
        no('fun-tanoshii', 'はい、楽しいです。', 'hai, tanoshii desu.', 'Yes, it’s fun.', 'It’s over now, so use the past: 楽しかったです.', ['hai', 'desu']),
      ],
    }),
    says('home', 'ahman', 'happy', ['いいですね。私もよく家にいます。', 'ii desu ne. watashi mo yoku ie ni imasu.', 'That sounds nice. I often stay in too.'], { next: 'mirror' }),
    narrate('mirror', 'Mai finishes, brushes off your shoulders and holds up a mirror behind you.', { next: 'look' }),
    says('look', 'ahman', 'neutral', ['どうですか？', 'dō desu ka?', 'What do you think?'], {
      choices: [
        ok('look-sugoi', 'すごい！ありがとうございます！', 'sugoi! arigatō gozaimasu!', 'Amazing! Thank you!', 'bye', ['sugoi', 'arigatou']),
        ok('look-ii', 'とてもいいです！', 'totemo ii desu!', 'It’s really good!', 'bye', ['totemo', 'ii', 'desu']),
        no('look-nagai', '髪が長いです。', 'kami ga nagai desu.', 'My hair is long.', 'She’s just cut it! Tell her what you think: とてもいいです！', ['kami', 'ga', 'nagai', 'desu']),
      ],
    }),
    says('bye', 'ahman', 'waving', ['ありがとうございました！また来てくださいね。', 'arigatō gozaimashita! mata kite kudasai ne.', 'Thank you! Do come again.'], 'end'),
  ),
};

/** Boat pier: tickets for a trip round Enoshima with Kobayashi-san */
const pierBoat: WorldMission = {
  id: 'ja-pier-boat',
  title: 'Round the Island',
  locationId: 'pier',
  description: 'Buy a ticket for the sightseeing boat, find out when it leaves, and chat with Kobayashi-san about Enoshima.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u15-l5',
  requiredVocabularyIds: ['nanji', 'ichido', 'itta', 'koto', 'arimasu', 'kinou', 'ame', 'deshita', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'All aboard! You bought your boat ticket and chatted about your travels.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'cheungsaang', 'waving', ['こんにちは！遊覧船ですか？', 'konnichiwa! yūransen desu ka?', 'Hello! For the sightseeing boat?'], {
      choices: [
        ok('greet-hitori', 'はい、一人、お願いします。', 'hai, hitori, onegai shimasu.', 'Yes, one person, please.', 'next', ['hai', 'hitori', 'onegaishimasu']),
        ok('greet-nanji', 'はい！次は何時ですか？', 'hai! tsugi wa nanji desu ka?', 'Yes! When’s the next one?', 'next', ['hai', 'wa', 'nanji', 'desu', 'ka']),
        no('greet-hitotsu', 'はい、一つください。', 'hai, hitotsu kudasai.', 'Yes, one thing, please.', 'For people, count with 一人, 二人: 一人、お願いします.', ['hai', 'hitotsu', 'kudasai']),
      ],
    }),
    says('next', 'cheungsaang', 'neutral', ['次の船は十時半に出ます。', 'tsugi no fune wa jū ji han ni demasu.', 'The next boat leaves at half past ten.'], {
      choices: [
        ok('next-ok', 'わかりました。ありがとうございます。', 'wakarimashita. arigatō gozaimasu.', 'OK. Thank you.', 'first', ['arigatou']),
        ok('next-ii', 'いいですね！', 'ii desu ne!', 'Great!', 'first', ['ii', 'desu', 'ne']),
        no('next-okimasu', '十時半に起きます。', 'jū ji han ni okimasu.', 'I get up at half past ten.', 'The boat leaves at half past ten. Just say わかりました: “OK, got it.”', ['juu', 'ji', 'han', 'niTime', 'okimasu']),
      ],
    }),
    says('first', 'cheungsaang', 'happy', ['江の島は初めてですか？', 'enoshima wa hajimete desu ka?', 'Is this your first time on Enoshima?'], {
      choices: [
        ok('first-yes', 'はい、初めてです！', 'hai, hajimete desu!', 'Yes, it’s my first time!', 'weather', ['hai', 'desu']),
        ok('first-ichido', 'いいえ、一度来たことがあります。', 'iie, ichido kita koto ga arimasu.', 'No, I’ve been once before.', 'weather', ['iie', 'ichido', 'koto', 'ga', 'arimasu']),
        no('first-kyoto', '京都に行ったことがあります。', 'kyōto ni itta koto ga arimasu.', 'I’ve been to Kyoto.', 'Interesting, but he asked about Enoshima! はい、初めてです or いいえ、一度来たことがあります.', ['kyouto', 'niAt', 'itta', 'koto', 'ga', 'arimasu']),
      ],
    }),
    says('weather', 'cheungsaang', 'happy', ['今日はいい天気ですね！', 'kyō wa ii tenki desu ne!', 'Lovely weather today!'], {
      choices: [
        ok('weather-kinou', 'そうですね！昨日は雨でしたね。', 'sō desu ne! kinō wa ame deshita ne.', 'It is! It rained yesterday, didn’t it?', 'pay', ['kinou', 'wa', 'ame', 'deshita', 'ne']),
        ok('weather-ii', 'はい、とてもいい天気です！', 'hai, totemo ii tenki desu!', 'Yes, it’s really lovely!', 'pay', ['hai', 'totemo', 'ii', 'tenki', 'desu']),
        no('weather-ame', 'はい、雨が降ります。', 'hai, ame ga furimasu.', 'Yes, it’s going to rain.', 'He said it’s lovely weather! Agree with him: そうですね！', ['hai', 'ame', 'ga', 'furimasu']),
      ],
    }),
    says('pay', 'cheungsaang', 'neutral', ['千二百円です。', 'sen nihyaku en desu.', 'That’s 1,200 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-mada', 'まだです。', 'mada desu.', 'Not yet.', 'まだです means you haven’t done something yet. Just pay: カードで払います.', ['mada', 'desu']),
      ],
    }),
    says('bye', 'cheungsaang', 'waving', ['いってらっしゃい！楽しんでください！', 'itterasshai! tanoshinde kudasai!', 'Off you go! Enjoy it!'], 'end'),
  ),
};

/** Seafood: lunch by the sea with Daiki */
const seafoodLunch: WorldMission = {
  id: 'ja-seafood-lunch',
  title: 'Lunch by the Sea',
  locationId: 'seafood',
  description: 'Get a table, order Enoshima’s famous whitebait on rice, and chat with Daiki about where you live.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['hitori', 'nishimasu', 'tabetai', 'ocha', 'oishii', 'doko', 'sundeimasu', 'chikai'],
  startNodeId: 'greet',
  completionMessage: 'Gochisōsama! A lovely seafood lunch, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahkeung', 'waving', ['いらっしゃいませ！何名様ですか？', 'irasshaimase! nanmeisama desu ka?', 'Welcome! How many of you?'], {
      choices: [
        ok('greet-hitori', '一人です。', 'hitori desu.', 'Just me.', 'menu', ['hitori', 'desu']),
        no('greet-hitotsu', '一つです。', 'hitotsu desu.', 'One thing.', '一つ counts things. For people, it’s 一人.', ['hitotsu', 'desu']),
        no('greet-nanmei', '何名様ですか？', 'nanmeisama desu ka?', 'How many of you?', 'That’s his question! Answer it: 一人です.', ['nanmeisama', 'desu', 'ka']),
      ],
    }),
    says('menu', 'ahkeung', 'happy', ['しらす丼が有名ですよ。', 'shirasu don ga yūmei desu yo.', 'Our whitebait rice bowl is famous.'], {
      choices: [
        ok('menu-shirasu', 'じゃあ、しらす丼にします！', 'jā, shirasu don ni shimasu!', 'Then I’ll have the whitebait bowl!', 'drink', ['jaa', 'nishimasu']),
        ok('menu-tabetai', 'しらす丼が食べたいです！', 'shirasu don ga tabetai desu!', 'I want to try the whitebait bowl!', 'drink', ['ga', 'tabetai', 'desu']),
        no('menu-heta', 'しらす丼が下手です。', 'shirasu don ga heta desu.', 'I’m bad at whitebait bowls.', '下手 is “bad at” something. To order, say しらす丼にします.', ['ga', 'heta', 'desu']),
      ],
    }),
    says('drink', 'ahkeung', 'neutral', ['お飲み物は？', 'onomimono wa?', 'Anything to drink?'], {
      choices: [
        ok('drink-ocha', 'お茶をください。', 'ocha o kudasai.', 'Green tea, please.', 'served', ['ocha', 'o', 'kudasai']),
        ok('drink-mizu', '水をお願いします。', 'mizu o onegai shimasu.', 'Water, please.', 'served', ['mizu', 'o', 'onegaishimasu']),
        no('drink-nomimashita', 'お茶を飲みました。', 'ocha o nomimashita.', 'I drank some tea.', 'That’s the past: “I drank”. To order, say お茶をください.', ['ocha', 'o']),
      ],
    }),
    narrate('served', 'A big bowl arrives: rice piled with tiny white fish, a little ginger and spring onion, with miso soup on the side. The sea sparkles outside the window.', { next: 'taste' }),
    says('taste', 'ahkeung', 'happy', ['どうですか？', 'dō desu ka?', 'How is it?'], {
      choices: [
        ok('taste-oishii', 'とてもおいしいです！', 'totemo oishii desu!', 'It’s really delicious!', 'live', ['totemo', 'oishii', 'desu']),
        ok('taste-sugoi', 'すごい！おいしいです！', 'sugoi! oishii desu!', 'Wow! It’s delicious!', 'live', ['sugoi', 'oishii', 'desu']),
        no('taste-maamaa', 'まあまあです。', 'māmā desu.', 'It’s so-so.', 'Ouch! That would hurt his feelings. Tell him it’s delicious.', ['maamaa', 'desu']),
      ],
    }),
    says('live', 'ahkeung', 'neutral', ['どこに住んでいますか？', 'doko ni sunde imasu ka?', 'Where do you live?'], {
      choices: [
        ok('live-tokyo', '東京に住んでいます。', 'tōkyō ni sunde imasu.', 'I live in Tokyo.', 'near', ['niAt', 'sundeimasu']),
        ok('live-yokohama', '横浜に住んでいます。', 'yokohama ni sunde imasu.', 'I live in Yokohama.', 'near', ['niAt', 'sundeimasu']),
        no('live-ikimashita', '江の島に行きました。', 'enoshima ni ikimashita.', 'I went to Enoshima.', 'He asked where you live: …に住んでいます.', ['niAt', 'ikimashita']),
      ],
    }),
    says('near', 'ahkeung', 'happy', ['近いですね！また来てください！', 'chikai desu ne! mata kite kudasai!', 'That’s close! Come again!'], {
      choices: [
        ok('near-gochisou', 'はい！ごちそうさまでした！', 'hai! gochisōsama deshita!', 'I will! Thank you for the meal!', 'end', ['hai']),
        ok('near-mata', 'はい、また来ます！', 'hai, mata kimasu!', 'Yes, I’ll come again!', 'end', ['hai', 'mata', 'kimasu']),
        no('near-itadakimasu', 'いただきます！', 'itadakimasu!', 'Thanks for the food! (before eating)', 'いただきます is for before you eat. After the meal, it’s ごちそうさまでした.'),
      ],
    }),
    says('end', 'ahkeung', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], 'end'),
  ),
};

/** Bike rental: Inoue-san's bikes */
const bikesRental: WorldMission = {
  id: 'ja-bikes-rental',
  title: 'Along the Coast',
  locationId: 'bikes',
  description: 'Rent a bike from Inoue-san for the afternoon, choose a colour, and get his tip for the best ride.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u17-l5',
  requiredVocabularyIds: ['gogo', 'made', 'akai', 'aoi', 'nishimasu', 'kara', 'kirei', 'shinsetsu'],
  startNodeId: 'greet',
  completionMessage: 'Off you go! You rented a bike and got a local’s tip, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'leibaak', 'waving', ['こんにちは！自転車ですか？', 'konnichiwa! jitensha desu ka?', 'Hello! After a bike?'], {
      choices: [
        ok('greet-karitai', 'はい、自転車を借りたいです。', 'hai, jitensha o karitai desu.', 'Yes, I’d like to rent a bike.', 'hours', ['hai', 'o', 'desu']),
        ok('greet-ichidai', 'はい、一台お願いします。', 'hai, ichidai onegai shimasu.', 'Yes, one bike, please.', 'hours', ['hai', 'onegaishimasu']),
        no('greet-kaimasu', 'はい、自転車を買います。', 'hai, jitensha o kaimasu.', 'Yes, I’ll buy a bike.', '買います is “buy”! Here you rent one: 借りたいです.', ['hai', 'o', 'kaimasu']),
      ],
    }),
    says('hours', 'leibaak', 'neutral', ['何時までですか？', 'nanji made desu ka?', 'Until what time?'], {
      choices: [
        ok('hours-five', '午後五時までお願いします。', 'gogo go ji made onegai shimasu.', 'Until five p.m., please.', 'colour', ['gogo', 'go', 'ji', 'made', 'onegaishimasu']),
        ok('hours-four', '四時までです。', 'yo ji made desu.', 'Until four.', 'colour', ['yon', 'ji', 'made', 'desu']),
        no('hours-kara', '二時からです。', 'ni ji kara desu.', 'From two o’clock.', 'から is “from”. He asked until when: …までお願いします.', ['ni', 'ji', 'kara', 'desu']),
      ],
    }),
    says('colour', 'leibaak', 'happy', ['赤と青がありますよ。どっちがいいですか？', 'aka to ao ga arimasu yo. dotchi ga ii desu ka?', 'I’ve got red ones and blue ones. Which would you like?'], {
      choices: [
        ok('colour-red', '赤にします！', 'aka ni shimasu!', 'I’ll take red!', 'from', ['nishimasu']),
        ok('colour-blue', '青がいいです。', 'ao ga ii desu.', 'Blue, please.', 'from', ['ga', 'ii', 'desu']),
        no('colour-white', '白にします。', 'shiro ni shimasu.', 'I’ll take white.', 'He only has red and blue! Choose one: 赤にします or 青にします.', ['nishimasu']),
      ],
    }),
    says('from', 'leibaak', 'happy', ['どこから来ましたか？', 'doko kara kimashita ka?', 'Where have you come from today?'], {
      choices: [
        ok('from-tokyo', '東京から来ました。', 'tōkyō kara kimashita.', 'I came from Tokyo.', 'tip', ['kara']),
        ok('from-near', '駅の近くのアパートから来ました。', 'eki no chikaku no apāto kara kimashita.', 'From my flat near the station.', 'tip', ['eki', 'no', 'chikaku', 'apaato', 'kara']),
        no('from-sumitai', '東京に住みたいです。', 'tōkyō ni sumitai desu.', 'I want to live in Tokyo.', 'He asked where you’ve come from: …から来ました.', ['niAt', 'desu']),
      ],
    }),
    says('tip', 'leibaak', 'neutral', ['海の近くの道がきれいですよ。', 'umi no chikaku no michi ga kirei desu yo.', 'The road along the sea is beautiful.'], {
      choices: [
        ok('tip-shinsetsu', 'ありがとうございます！親切ですね。', 'arigatō gozaimasu! shinsetsu desu ne.', 'Thank you! That’s kind of you.', 'bye', ['arigatou', 'shinsetsu', 'desu', 'ne']),
        ok('tip-ikimasu', 'じゃあ、そこに行きます！', 'jā, soko ni ikimasu!', 'Then that’s where I’ll go!', 'bye', ['jaa', 'soko', 'niAt', 'ikimasu']),
        no('tip-urusai', 'うるさいです。', 'urusai desu.', 'It’s noisy / Be quiet.', 'Careful: うるさい can sound like “shut up!” He’s helping you, so thank him.', ['urusai', 'desu']),
      ],
    }),
    says('bye', 'leibaak', 'waving', ['いってらっしゃい！気をつけて！', 'itterasshai! ki o tsukete!', 'Off you go! Take care!'], 'end'),
  ),
};

/** Beach hut: shaved ice and hobbies with Hina */
const beachKakigoori: WorldMission = {
  id: 'ja-beach-kakigoori',
  title: 'A Hot Day at the Beach',
  locationId: 'beach',
  description: 'Cool down with something from Hina’s beach hut, and get chatting about how often you come and what you like doing.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u13-l5',
  requiredVocabularyIds: ['atsui', 'nishimasu', 'tokidoki', 'amari', 'shumi', 'ryouri', 'supootsu', 'ongaku', 'donna', 'kikimasu'],
  startNodeId: 'greet',
  completionMessage: 'So refreshing! You chatted about hobbies on a Japanese beach.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahching', 'waving', ['いらっしゃいませ！暑いですね！', 'irasshaimase! atsui desu ne!', 'Welcome! Hot, isn’t it?'], {
      choices: [
        ok('greet-sou', 'そうですね！とても暑いです。', 'sō desu ne! totemo atsui desu.', 'It is! It’s really hot.', 'order', ['totemo', 'atsui', 'desu']),
        ok('greet-atsui', 'はい、暑いですね！', 'hai, atsui desu ne!', 'Yes, it’s hot!', 'order', ['hai', 'atsui', 'desu', 'ne']),
        no('greet-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'On a summer beach? She said it’s hot: そうですね！', ['samui', 'desu', 'ne']),
      ],
    }),
    says('order', 'ahching', 'happy', ['何にしますか？かき氷もありますよ。', 'nani ni shimasu ka? kakigōri mo arimasu yo.', 'What would you like? We have shaved ice too.'], {
      choices: [
        ok('order-kakigoori', 'かき氷にします！', 'kakigōri ni shimasu!', 'I’ll have shaved ice!', 'often', ['nishimasu']),
        ok('order-ocha', '冷たいお茶をください。', 'tsumetai ocha o kudasai.', 'A cold green tea, please.', 'often', ['ocha', 'o', 'kudasai']),
        no('order-shawaa', 'シャワーにします。', 'shawā ni shimasu.', 'I’ll have a shower.', 'Beach huts often do have showers! But she’s asking what you’d like to eat or drink.', ['shawaa', 'nishimasu']),
      ],
    }),
    says('often', 'ahching', 'neutral', ['よくこのビーチに来ますか？', 'yoku kono bīchi ni kimasu ka?', 'Do you come to this beach often?'], {
      choices: [
        ok('often-tokidoki', 'はい、時々来ます。', 'hai, tokidoki kimasu.', 'Yes, now and then.', 'hobby', ['hai', 'tokidoki', 'kimasu']),
        ok('often-amari', 'いいえ、あまり来ません。', 'iie, amari kimasen.', 'No, not very often.', 'hobby', ['iie', 'amari']),
        no('often-kinou', '昨日来ます。', 'kinō kimasu.', 'I come yesterday.', '昨日 is “yesterday”, so it needs the past (来ました). To say how often, use 時々 or あまり.', ['kinou', 'kimasu']),
      ],
    }),
    says('hobby', 'ahching', 'happy', ['趣味は何ですか？', 'shumi wa nan desu ka?', 'What do you do for fun?'], {
      choices: [
        ok('hobby-ryouri', '料理です。', 'ryōri desu.', 'Cooking.', 'music', ['ryouri', 'desu']),
        ok('hobby-supootsu', 'スポーツが好きです。サッカーをよくします。', 'supōtsu ga suki desu. sakkā o yoku shimasu.', 'I like sport. I play a lot of football.', 'music', ['supootsu', 'ga', 'suki', 'desu', 'o', 'yoku', 'shimasu']),
        no('hobby-shumi', '趣味です。', 'shumi desu.', 'It’s a hobby.', 'She asked what your hobby is! Name it: 料理です, スポーツが好きです.', ['shumi', 'desu']),
      ],
    }),
    says('music', 'ahching', 'happy', ['いいですね！私は音楽が好きです。', 'ii desu ne! watashi wa ongaku ga suki desu.', 'Nice! I love music.'], {
      choices: [
        ok('music-donna', 'どんな音楽を聞きますか？', 'donna ongaku o kikimasu ka?', 'What kind of music do you listen to?', 'answer', ['donna', 'ongaku', 'o', 'kikimasu', 'ka']),
        ok('music-mo', '私も音楽が好きです！', 'watashi mo ongaku ga suki desu!', 'I love music too!', 'answer', ['watashi', 'mo', 'ongaku', 'ga', 'suki', 'desu']),
        no('music-heta', '音楽が上手ですね。', 'ongaku ga jōzu desu ne.', 'You’re good at music.', 'You haven’t heard her play! Ask what music she likes: どんな音楽を聞きますか？', ['ongaku', 'ga', 'jouzu', 'desu', 'ne']),
      ],
    }),
    says('answer', 'ahching', 'happy', ['日本の古い音楽が一番好きです。', 'nihon no furui ongaku ga ichiban suki desu.', 'I like old Japanese music best.'], { next: 'bye' }),
    says('bye', 'ahching', 'waving', ['じゃあ、ゆっくりしてくださいね！', 'jā, yukkuri shite kudasai ne!', 'Well, enjoy your day!'], 'end'),
  ),
};

/** Hiking trail: Katō-san at the lookout */
const hikingLookout: WorldMission = {
  id: 'ja-hiking-lookout',
  title: 'The View from the Top',
  locationId: 'hiking',
  description: 'Meet Katō-san at the lookout, spot Mount Fuji, ask about her day, and get directions to the shrine.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u16-l5',
  requiredVocabularyIds: ['tenki', 'sugoi', 'kirei', 'mainichi', 'nanji', 'okimasu', 'hayai', 'massugu', 'shinsetsu'],
  startNodeId: 'greet',
  completionMessage: 'What a view! You chatted with a fellow walker all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'meije', 'waving', ['こんにちは！いい天気ですね。', 'konnichiwa! ii tenki desu ne.', 'Hello! Lovely weather, isn’t it?'], {
      choices: [
        ok('greet-sou', 'こんにちは！そうですね！', 'konnichiwa! sō desu ne!', 'Hello! Isn’t it!', 'fuji', ['konnichiwa']),
        ok('greet-ii', 'はい、とてもいい天気です！', 'hai, totemo ii tenki desu!', 'Yes, it’s really lovely!', 'fuji', ['hai', 'totemo', 'ii', 'tenki', 'desu']),
        no('greet-ame', '雨ですね。', 'ame desu ne.', 'It’s raining, isn’t it?', 'Look at that blue sky! Agree with her: そうですね！', ['ame', 'desu', 'ne']),
      ],
    }),
    says('fuji', 'meije', 'happy', ['あそこを見てください。富士山ですよ！', 'asoko o mite kudasai. fujisan desu yo!', 'Look over there. It’s Mount Fuji!'], {
      choices: [
        ok('fuji-sugoi', 'わあ、すごい！', 'wā, sugoi!', 'Wow, amazing!', 'every', ['sugoi']),
        ok('fuji-kirei', 'きれいですね！', 'kirei desu ne!', 'It’s beautiful!', 'every', ['kirei', 'desu', 'ne']),
        no('fuji-urusai', 'うるさいですね。', 'urusai desu ne.', 'It’s noisy, isn’t it?', 'It’s a quiet mountain view! Try すごい！ or きれいですね！', ['urusai', 'desu', 'ne']),
      ],
    }),
    says('every', 'meije', 'neutral', ['私は毎日ここを歩きます。', 'watashi wa mainichi koko o arukimasu.', 'I walk up here every day.'], {
      choices: [
        ok('every-nanji', '毎日ですか！何時に起きますか？', 'mainichi desu ka! nanji ni okimasu ka?', 'Every day! What time do you get up?', 'time', ['mainichi', 'desu', 'ka', 'nanji', 'niTime', 'okimasu']),
        ok('every-sugoi', 'すごいですね！いつも何時に起きますか？', 'sugoi desu ne! itsumo nanji ni okimasu ka?', 'That’s amazing! What time do you usually get up?', 'time', ['sugoi', 'desu', 'ne', 'itsumo', 'nanji', 'niTime', 'okimasu']),
        no('every-copy', '私は毎日ここを歩きます。', 'watashi wa mainichi koko o arukimasu.', 'I walk up here every day.', 'That’s what she just told you about herself! Ask her about it: 何時に起きますか？', ['watashi', 'wa', 'mainichi', 'koko', 'o', 'arukimasu']),
      ],
    }),
    says('time', 'meije', 'happy', ['五時に起きます。早いでしょう？', 'go ji ni okimasu. hayai deshō?', 'I get up at five. Early, isn’t it?'], {
      choices: [
        ok('time-hayai', 'はい、早いですね！私は七時に起きます。', 'hai, hayai desu ne! watashi wa shichi ji ni okimasu.', 'Yes, that’s early! I get up at seven.', 'shrine', ['hai', 'hayai', 'desu', 'ne', 'watashi', 'wa', 'nana', 'ji', 'niTime', 'okimasu']),
        ok('time-totemo', 'とても早いです！', 'totemo hayai desu!', 'Very early!', 'shrine', ['totemo', 'hayai', 'desu']),
        no('time-neru', '私は五時に寝ます。', 'watashi wa go ji ni nemasu.', 'I go to bed at five.', '寝ます is “go to bed”: at five, that would be quite a night! Say it’s early: 早いですね！', ['watashi', 'wa', 'go', 'ji', 'niTime', 'nemasu']),
      ],
    }),
    says('shrine', 'meije', 'neutral', ['この道をまっすぐ行ってください。神社がありますよ。', 'kono michi o massugu itte kudasai. jinja ga arimasu yo.', 'Go straight along this path. There’s a shrine.'], {
      choices: [
        ok('shrine-shinsetsu', 'ありがとうございます！親切ですね。', 'arigatō gozaimasu! shinsetsu desu ne.', 'Thank you! That’s kind of you.', 'bye', ['arigatou', 'shinsetsu', 'desu', 'ne']),
        ok('shrine-ikimasu', 'じゃあ、行きます！ありがとうございます。', 'jā, ikimasu! arigatō gozaimasu.', 'Then I’ll go! Thank you.', 'bye', ['jaa', 'ikimasu', 'arigatou']),
        no('shrine-migi', '右に曲がりますか？', 'migi ni magarimasu ka?', 'Do I turn right?', 'She said straight on: まっすぐ. Just thank her!', ['migi', 'niAt', 'ka']),
      ],
    }),
    says('bye', 'meije', 'waving', ['いってらっしゃい！気をつけて！', 'itterasshai! ki o tsukete!', 'Off you go! Take care!'], 'end'),
  ),
};

/** Playable missions, in display order */
// ── More conversations at each place (Units 1–18) ────────────────────────────────────────────────
// Everyday Tokyo situations, each with something done the Japanese way.

/** Café: your very first words, with Sakura */
const cafeHello: WorldMission = {
  id: 'ja-cafe-hello',
  title: 'First Words',
  locationId: 'cafe',
  daytime: true,
  description: 'Pop into Sakura’s café: say hello, thank her for the water, say sorry for a spill, and leave the Japanese way.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u1-l5',
  requiredVocabularyIds: ['konnichiwa', 'arigatou', 'sumimasen', 'daijoubu', 'kinishinaide'],
  startNodeId: 'greet',
  completionMessage: 'Your first conversation in Japanese! Hello, thank you, sorry and goodbye.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'waving', ['いらっしゃいませ！', 'irasshaimase!', 'Welcome!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'water', ['konnichiwa']),
        no('greet-irasshaimase', 'いらっしゃいませ！', 'irasshaimase!', 'Welcome!', 'いらっしゃいませ is what staff say to customers. You don’t say it back: just say こんにちは.'),
        no('greet-sumimasen', 'すみません！', 'sumimasen!', 'Excuse me!', 'すみません is how you call staff over, or say sorry. She’s just welcomed you: say こんにちは.', ['sumimasen']),
      ],
    }),
    narrate('water', 'Sakura brings you a glass of iced water and a little rolled-up hot towel (an oshibori). Japanese cafés give them to everyone, for free.', {
      choices: [
        ok('water-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'spill', ['arigatou']),
        ok('water-sumimasen', 'すみません、ありがとうございます。', 'sumimasen, arigatō gozaimasu.', 'Oh, thank you.', 'spill', ['sumimasen', 'arigatou']),
        no('water-gomen', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'Nothing has gone wrong (yet!). She’s brought you water: thank her.', ['gomennasai']),
      ],
    }),
    narrate('spill', 'You reach for the towel and knock the glass over. Water all over the table!', {
      choices: [
        ok('spill-sumimasen', 'すみません！', 'sumimasen!', 'I’m so sorry!', 'fine', ['sumimasen']),
        ok('spill-gomen', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'fine', ['gomennasai']),
        no('spill-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'You’ve just spilt your water! Say sorry first: すみません.', ['arigatou']),
        no('spill-daijoubu', '大丈夫です。', 'daijōbu desu.', 'It’s fine.', '大丈夫です is “it’s fine”: that’s for Sakura to say, not you! Say sorry.', ['daijoubu']),
      ],
    }),
    says('fine', 'ling', 'happy', ['大丈夫です！気にしないでください。', 'daijōbu desu! ki ni shinaide kudasai.', 'It’s fine! Don’t worry about it.'], {
      choices: [
        ok('fine-thanks', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.', 'leave', ['arigatou']),
        no('fine-kochira', 'こちらこそ。', 'kochira koso.', 'Same to you.', 'こちらこそ answers “nice to meet you” or a thank-you. She’s being kind: thank her.', ['kochirakoso']),
        no('fine-ieie', 'いえいえ。', 'ie ie.', 'Not at all.', 'いえいえ is what you say when someone thanks you. Thank her instead.', ['ieie']),
      ],
    }),
    narrate('leave', 'Later, you finish your drink and get up to go.', {
      choices: [
        ok('leave-gochisou', 'ごちそうさまでした。', 'gochisōsama deshita.', 'Thank you, that was lovely.', 'bye'),
        ok('leave-arigatou', 'ありがとうございました。', 'arigatō gozaimashita.', 'Thank you very much.', 'bye'),
        no('leave-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'That’s for arriving! When you leave a café, say ごちそうさまでした: thanks for the food and drink.', ['konnichiwa']),
      ],
    }),
    says('bye', 'ling', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you for coming!'], 'end'),
  ),
};

/** Café: Sakura gets to know her new regular */
const cafeRegular: WorldMission = {
  id: 'ja-cafe-regular',
  title: 'A New Regular',
  locationId: 'cafe',
  daytime: true,
  description: 'You come to Sakura’s café a lot now. Tell her your name and a little about yourself.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u2-l4',
  requiredVocabularyIds: ['onamae', 'ken', 'desu', 'hajimemashite', 'yoroshiku', 'kochirakoso', 'hai', 'iie'],
  startNodeId: 'greet',
  completionMessage: 'Now Sakura knows your name! You introduced yourself in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'happy', ['いつもありがとうございます！', 'itsumo arigatō gozaimasu!', 'Thanks for always coming in!'], {
      choices: [
        ok('greet-ieie', 'いえいえ！', 'ie ie!', 'Not at all!', 'name', ['ieie']),
        ok('greet-konnichiwa', 'こんにちは！', 'konnichiwa!', 'Hello!', 'name', ['konnichiwa']),
        no('greet-sayounara', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just come in! She’s thanking you for coming so often: answer いえいえ.', ['sayounara']),
      ],
    }),
    says('name', 'ling', 'neutral', ['お名前は？', 'onamae wa?', 'What’s your name?'], {
      choices: [
        ok('name-ken', 'ケンです。', 'ken desu.', 'I’m Ken.', 'sakura', ['ken', 'desu']),
        ok('name-watashi', '私はケンです。', 'watashi wa ken desu.', 'My name is Ken.', 'sakura', ['watashi', 'wa', 'ken', 'desu']),
        no('name-ask', 'お名前は？', 'onamae wa?', 'What’s your name?', 'That’s her question! Answer with your name and です.', ['onamae', 'wa']),
        no('name-san', 'ケンさんです。', 'ken san desu.', 'I’m Mr Ken.', 'さん is only for other people’s names, never your own. Just say ケンです.', ['ken', 'sanHonorific', 'desu']),
      ],
    }),
    says('sakura', 'ling', 'happy', ['ケンさん！はじめまして。さくらです。よろしくお願いします。', 'ken san! hajimemashite. sakura desu. yoroshiku onegai shimasu.', 'Ken! Nice to meet you. I’m Sakura.'], {
      choices: [
        ok('sakura-kochira', 'こちらこそ、よろしくお願いします。', 'kochira koso, yoroshiku onegai shimasu.', 'Nice to meet you too.', 'student', ['kochirakoso', 'yoroshiku']),
        ok('sakura-hajime', 'はじめまして。よろしくお願いします。', 'hajimemashite. yoroshiku onegai shimasu.', 'Nice to meet you.', 'student', ['hajimemashite', 'yoroshiku']),
        no('sakura-kekkou', '結構です。', 'kekkō desu.', 'No, thank you.', 'That turns something down! Answer よろしくお願いします with こちらこそ.', ['kekkou']),
      ],
    }),
    says('student', 'ling', 'neutral', ['ケンさんは学生ですか？', 'ken san wa gakusei desu ka?', 'Are you a student, Ken?'], {
      choices: [
        ok('student-yes', 'はい、学生です。', 'hai, gakusei desu.', 'Yes, I’m a student.', 'me', ['hai', 'desu']),
        ok('student-no', 'いいえ、会社員です。', 'iie, kaishain desu.', 'No, I work for a company.', 'me', ['iie', 'desu']),
        no('student-sakura', 'さくらさんです。', 'sakura san desu.', 'It’s Sakura.', 'That’s her name. She’s asking if you’re a student: はい or いいえ.', ['sanHonorific', 'desu']),
      ],
    }),
    says('me', 'ling', 'happy', ['そうですか。私も、昔はそうでした！', 'sō desu ka. watashi mo, mukashi wa sō deshita!', 'Oh, I see. I used to be too, once!'], {
      choices: [
        ok('me-sakura', 'さくらさんは？', 'sakura san wa?', 'And you, Sakura?', 'owner', ['sanHonorific', 'wa']),
        no('me-onamae', 'お名前は？', 'onamae wa?', 'What’s your name?', 'She’s already told you: さくら! To ask about her, say さくらさんは？', ['onamae', 'wa']),
      ],
    }),
    says('owner', 'ling', 'happy', ['私はこの喫茶店の店長です。', 'watashi wa kono kissaten no tenchō desu.', 'I run this café.'], {
      choices: [
        ok('owner-sugoi', 'すごいですね！', 'sugoi desu ne!', 'That’s amazing!', 'bye'),
        ok('owner-arigatou', 'そうですか！いつもありがとうございます。', 'sō desu ka! itsumo arigatō gozaimasu.', 'Really! Thanks for everything.', 'bye', ['arigatou']),
        no('owner-ken', 'ケンです。', 'ken desu.', 'I’m Ken.', 'You’ve already told her your name!', ['ken', 'desu']),
      ],
    }),
    says('bye', 'ling', 'waving', ['ケンさん、またね！', 'ken san, mata ne!', 'See you next time, Ken!'], 'end'),
  ),
};

/** Office: Takumi introduces you to the team, and a business card comes your way */
const officeTeam: WorldMission = {
  id: 'ja-office-team',
  title: 'Meet the Team',
  locationId: 'office',
  daytime: true,
  description: 'Takumi introduces you to your manager. Take her business card the right way, and find out who everyone is.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u6-l5',
  requiredVocabularyIds: ['kochira', 'hajimemashite', 'yoroshiku', 'arigatou', 'anohito', 'dare', 'desu', 'ka'],
  startNodeId: 'come',
  completionMessage: 'You met the team, and took a business card like a pro.',
  review: 'draft',
  nodes: nodes(
    says('come', 'kit', 'happy', ['ケンさん、こちらへどうぞ。', 'ken san, kochira e dōzo.', 'Ken, come this way.'], {
      choices: [
        ok('come-hai', 'はい！', 'hai!', 'OK!', 'boss', ['hai']),
        no('come-iie', 'いいえ。', 'iie.', 'No.', 'That sounds like you won’t go with him! Say はい and follow him.', ['iie']),
      ],
    }),
    says('boss', 'kit', 'pointing', ['こちらは部長の田中さんです。', 'kochira wa buchō no tanaka san desu.', 'This is our manager, Tanaka-san.'], {
      choices: [
        ok('boss-hajime', 'はじめまして。ケンです。よろしくお願いします。', 'hajimemashite. ken desu. yoroshiku onegai shimasu.', 'How do you do. I’m Ken. Nice to meet you.', 'card', ['hajimemashite', 'ken', 'desu', 'yoroshiku']),
        no('boss-tanaka', '田中さんですか？', 'tanaka san desu ka?', 'Are you Tanaka-san?', 'Takumi has just told you who she is! Introduce yourself: はじめまして…', ['sanHonorific', 'desu', 'ka']),
        no('boss-hi', 'こんにちは、田中！', 'konnichiwa, tanaka!', 'Hi, Tanaka!', 'Never drop the さん, especially for your manager! And a first meeting starts with はじめまして.', ['konnichiwa']),
      ],
    }),
    narrate('card', 'Tanaka-san bows slightly and holds out her business card (meishi) with both hands.', {
      choices: [
        ok('card-thanks', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you. (Take it with both hands and a small bow.)', 'man', ['arigatou']),
        ok('card-choudai', 'ちょうだいします。', 'chōdai shimasu.', 'Thank you, I’ll gladly take it.', 'man'),
        no('card-kekkou', '結構です。', 'kekkō desu.', 'No, thank you.', 'Turning down a business card would be very rude! Take it with both hands and thank her.', ['kekkou']),
        no('card-ieie', 'いえいえ。', 'ie ie.', 'Not at all.', 'いえいえ answers a thank-you. She’s giving you her card: thank her.', ['ieie']),
      ],
    }),
    narrate('man', 'After Tanaka-san goes back to her desk, a man by the window waves at you.', {
      choices: [
        ok('man-dare', 'あの人は誰ですか？', 'ano hito wa dare desu ka?', 'Who’s that?', 'yamamoto', ['anohito', 'wa', 'dare', 'desu', 'ka']),
        no('man-are', 'あれは何ですか？', 'are wa nan desu ka?', 'What’s that?', 'あれ and 何 are for things. For a person, ask あの人は誰ですか？', ['are', 'wa', 'nan', 'desu', 'ka']),
        no('man-doko', 'トイレはどこですか？', 'toire wa doko desu ka?', 'Where’s the toilet?', 'Good to know, but you wanted to ask who he is: あの人は誰ですか？', ['toire', 'wa', 'doko', 'desu', 'ka']),
      ],
    }),
    says('yamamoto', 'kit', 'happy', ['山本さんです。とてもいい人ですよ。', 'yamamoto san desu. totemo ii hito desu yo.', 'That’s Yamamoto-san. He’s really nice.'], {
      choices: [
        ok('yamamoto-thanks', 'そうですか。ありがとうございます！', 'sō desu ka. arigatō gozaimasu!', 'I see. Thank you!', 'bye', ['arigatou']),
        no('yamamoto-sorry', 'ごめんなさい。', 'gomen nasai.', 'Sorry.', 'Nothing to say sorry for! He’s helped you: thank him.', ['gomennasai']),
      ],
    }),
    says('bye', 'kit', 'waving', ['いえいえ！何でも聞いてください。', 'ie ie! nan demo kiite kudasai.', 'Not at all! Ask me anything.'], 'end'),
  ),
};

/** Office: lunch with Takumi */
const officeLunch: WorldMission = {
  id: 'ja-office-lunch',
  title: 'Lunch with Takumi',
  locationId: 'office',
  daytime: true,
  description: 'Takumi asks if you’ve had lunch. Choose ramen or rice balls, and agree a time.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u7-l5',
  requiredVocabularyIds: ['hirugohan', 'tabemashita', 'mada', 'raamen', 'onigiri', 'nanji', 'ji', 'han'],
  startNodeId: 'lunch',
  completionMessage: 'Lunch is sorted! You made plans in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('lunch', 'kit', 'happy', ['ケンさん、昼ご飯はもう食べましたか？', 'ken san, hirugohan wa mō tabemashita ka?', 'Ken, have you had lunch yet?'], {
      choices: [
        ok('lunch-mada', 'いいえ、まだです。', 'iie, mada desu.', 'No, not yet.', 'which', ['iie', 'mada', 'desu']),
        ok('lunch-madatabete', 'まだ食べていません。', 'mada tabete imasen.', 'I haven’t eaten yet.', 'which', ['mada']),
        no('lunch-asa', '朝ご飯を食べます。', 'asagohan o tabemasu.', 'I eat breakfast.', 'He asked about lunch (昼ご飯), and whether you’ve had it yet: まだです.', ['asagohan', 'o', 'tabemasu']),
      ],
    }),
    says('which', 'kit', 'neutral', ['ラーメンとおにぎり、どっちがいいですか？', 'rāmen to onigiri, dotchi ga ii desu ka?', 'Ramen or rice balls, which would you like?'], {
      choices: [
        ok('which-ramen', 'ラーメンがいいです！', 'rāmen ga ii desu!', 'Ramen, please!', 'ramen', ['raamen', 'ga', 'desu']),
        ok('which-onigiri', 'おにぎりがいいです。', 'onigiri ga ii desu.', 'Rice balls would be good.', 'konbini', ['onigiri', 'ga', 'desu']),
        no('which-hai', 'はい、そうです。', 'hai, sō desu.', 'Yes, that’s right.', 'He’s asking which one! Choose: ラーメンがいいです, or おにぎりがいいです.', ['hai', 'desu']),
      ],
    }),
    says('ramen', 'kit', 'happy', ['あそこのラーメン屋はとてもおいしいですよ。', 'asoko no rāmen-ya wa totemo oishii desu yo.', 'The ramen place over there is really good.'], { next: 'time' }),
    says('konbini', 'kit', 'happy', ['じゃあ、コンビニに行きましょう！', 'jā, konbini ni ikimashō!', 'Then let’s go to the convenience store!'], { next: 'time' }),
    says('time', 'kit', 'neutral', ['何時に行きますか？', 'nanji ni ikimasu ka?', 'What time shall we go?'], {
      choices: [
        ok('time-twelve', '十二時半に行きます。', 'jūni ji han ni ikimasu.', 'Let’s go at half past twelve.', 'bye', ['juu', 'ni', 'ji', 'han', 'niTime', 'ikimasu']),
        ok('time-one', '一時はどうですか？', 'ichi ji wa dō desu ka?', 'How about one o’clock?', 'one', ['ichi', 'ji', 'wa', 'desu', 'ka']),
        no('time-kinou', '昨日行きました。', 'kinō ikimashita.', 'I went yesterday.', 'He’s asking what time you’ll go today. Pick a time: 十二時半に行きます.'),
      ],
    }),
    says('one', 'kit', 'happy', ['いいですよ。じゃあ、一時に！', 'ii desu yo. jā, ichi ji ni!', 'Sure. One o’clock, then!'], 'end'),
    says('bye', 'kit', 'waving', ['じゃあ、十二時半に！', 'jā, jūni ji han ni!', 'Half past twelve, then!'], 'end'),
  ),
};

/** Hiking trail: Katō-san warns you about the afternoon rain */
const hikingRain: WorldMission = {
  id: 'ja-hiking-rain',
  title: 'Rain Later',
  locationId: 'hiking',
  daytime: true,
  description: 'Katō-san checks the weather with you before you head up the mountain, and makes sure you’re ready for rain.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u11-l5',
  requiredVocabularyIds: ['tenki', 'hare', 'ame', 'furimasu', 'kasa', 'motteikimasu', 'atsui', 'mizu'],
  startNodeId: 'greet',
  completionMessage: 'Ready for anything! You talked about the weather in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'meije', 'waving', ['おはようございます！今日は山ですか？', 'ohayō gozaimasu! kyō wa yama desu ka?', 'Good morning! Up the mountain today?'], {
      choices: [
        ok('greet-hai', 'はい、山に行きます！', 'hai, yama ni ikimasu!', 'Yes, I’m going up the mountain!', 'weather', ['hai', 'niAt', 'ikimasu']),
        ok('greet-tenki', 'はい！いい天気ですね。', 'hai! ii tenki desu ne.', 'Yes! Lovely weather, isn’t it?', 'weather', ['hai', 'ii', 'tenki', 'desu', 'ne']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just met her! Tell her where you’re going.', ['sayounara']),
      ],
    }),
    says('weather', 'meije', 'neutral', ['今は晴れですね。でも、昼から雨が降りますよ。', 'ima wa hare desu ne. demo, hiru kara ame ga furimasu yo.', 'It’s sunny now. But it’ll rain from midday.'], {
      choices: [
        ok('weather-hontou', '本当ですか？', 'hontō desu ka?', 'Really?', 'umbrella', ['desu', 'ka']),
        ok('weather-ee', 'えっ、雨ですか？', 'e, ame desu ka?', 'Oh no, rain?', 'umbrella', ['ame', 'desu', 'ka']),
        no('weather-hare', 'いい天気ですね！', 'ii tenki desu ne!', 'Lovely weather!', 'She’s just told you it’ll rain later (雨が降ります)! Sound a bit worried.', ['ii', 'tenki', 'desu', 'ne']),
      ],
    }),
    says('umbrella', 'meije', 'neutral', ['傘はありますか？', 'kasa wa arimasu ka?', 'Have you got an umbrella?'], {
      choices: [
        ok('umbrella-yes', 'はい、あります。', 'hai, arimasu.', 'Yes, I have.', 'tip', ['hai', 'arimasu']),
        ok('umbrella-no', 'いいえ、ありません。', 'iie, arimasen.', 'No, I haven’t.', 'lend', ['iie', 'arimasen']),
        no('umbrella-kaze', '風が強いです。', 'kaze ga tsuyoi desu.', 'It’s windy.', 'She asked if you have an umbrella: はい、あります, or いいえ、ありません.', ['kaze', 'ga', 'tsuyoi', 'desu']),
      ],
    }),
    says('lend', 'meije', 'happy', ['じゃあ、これをどうぞ。雨合羽です。私はもう一つあります。', 'jā, kore o dōzo. amagappa desu. watashi wa mō hitotsu arimasu.', 'Then have this. It’s a rain poncho. I’ve got another one.'], {
      choices: [
        ok('lend-thanks', 'すみません、ありがとうございます！', 'sumimasen, arigatō gozaimasu!', 'That’s so kind, thank you!', 'tip', ['sumimasen', 'arigatou']),
        no('lend-kekkou', 'いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.', 'You’ll get soaked! In Japan people often refuse once to be polite, but take it: すみません、ありがとうございます.', ['iie', 'kekkou']),
      ],
    }),
    says('tip', 'meije', 'neutral', ['上は暑いですよ。水をたくさん持って行ってください。', 'ue wa atsui desu yo. mizu o takusan motte itte kudasai.', 'It’s hot at the top. Take plenty of water.'], {
      choices: [
        ok('tip-wakarimashita', 'はい、わかりました。', 'hai, wakarimashita.', 'OK, I will.', 'bye', ['hai']),
        ok('tip-arimasu', '水は二本あります。大丈夫です！', 'mizu wa nihon arimasu. daijōbu desu!', 'I’ve got two bottles of water. I’ll be fine!', 'bye', ['mizu', 'wa', 'arimasu', 'daijoubu']),
        no('tip-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'She said it’s hot (暑い) at the top! Tell her you’ll take water.', ['samui', 'desu', 'ne']),
      ],
    }),
    says('bye', 'meije', 'waving', ['気をつけて！', 'ki o tsukete!', 'Take care!'], 'end'),
  ),
};

/** Boat pier: a typhoon stops the boats */
const pierTyphoon: WorldMission = {
  id: 'ja-pier-typhoon',
  title: 'Typhoon Day',
  locationId: 'pier',
  daytime: true,
  description: 'A typhoon is on its way. Find out from Kobayashi-san whether the boats are running, and when they’ll start again.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u11-l5',
  requiredVocabularyIds: ['taifuu', 'kaze', 'tsuyoi', 'ashita', 'nanji', 'kara', 'ie', 'kaerimasu'],
  startNodeId: 'greet',
  completionMessage: 'Safe and sound! You got the typhoon news in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'cheungsaang', 'neutral', ['すみません、今日は台風で、船はありません。', 'sumimasen, kyō wa taifū de, fune wa arimasen.', 'Sorry, there’s a typhoon today, so there are no boats.'], {
      choices: [
        ok('greet-hontou', 'えっ、本当ですか？', 'e, hontō desu ka?', 'Oh no, really?', 'wind', ['desu', 'ka']),
        ok('greet-taifuu', '台風ですか！', 'taifū desu ka!', 'A typhoon!', 'wind', ['taifuu', 'desu', 'ka']),
        no('greet-ticket', '一枚ください。', 'ichimai kudasai.', 'One ticket, please.', 'There are no boats today because of the typhoon (台風)! React to the news first.', ['kudasai']),
      ],
    }),
    says('wind', 'cheungsaang', 'neutral', ['はい。午後から風がとても強いです。', 'hai. gogo kara kaze ga totemo tsuyoi desu.', 'Yes. The wind will be very strong from the afternoon.'], {
      choices: [
        ok('wind-ashita', '明日は大丈夫ですか？', 'ashita wa daijōbu desu ka?', 'Will it be OK tomorrow?', 'tomorrow', ['ashita', 'wa', 'daijoubu', 'ka']),
        ok('wind-ashita-fune', '明日、船はありますか？', 'ashita, fune wa arimasu ka?', 'Will there be boats tomorrow?', 'tomorrow', ['ashita', 'wa', 'arimasu', 'ka']),
        no('wind-umi', 'じゃあ、海に行きます！', 'jā, umi ni ikimasu!', 'Then I’ll go to the sea!', 'Not in a typhoon! Ask about tomorrow instead: 明日は大丈夫ですか？', ['niAt', 'ikimasu']),
      ],
    }),
    says('tomorrow', 'cheungsaang', 'happy', ['明日は晴れですよ。船は九時からです。', 'ashita wa hare desu yo. fune wa ku ji kara desu.', 'It’ll be sunny tomorrow. Boats run from nine.'], {
      choices: [
        ok('tomorrow-yokatta', 'よかったです！じゃあ、明日また来ます。', 'yokatta desu! jā, ashita mata kimasu.', 'Thank goodness! I’ll come back tomorrow, then.', 'home', ['ashita', 'mata', 'kimasu']),
        ok('tomorrow-kuji', '九時からですね。わかりました。', 'ku ji kara desu ne. wakarimashita.', 'From nine. Got it.', 'home', ['kyuu', 'ji', 'kara', 'desu', 'ne']),
        no('tomorrow-ame', '明日は雨ですね。', 'ashita wa ame desu ne.', 'It’ll rain tomorrow, then.', 'He said tomorrow will be sunny (晴れ)!', ['ashita', 'wa', 'ame', 'desu', 'ne']),
      ],
    }),
    says('home', 'cheungsaang', 'neutral', ['今日は早く家に帰ってくださいね。', 'kyō wa hayaku ie ni kaette kudasai ne.', 'Head home early today, won’t you.'], {
      choices: [
        ok('home-kaerimasu', 'はい、すぐ帰ります。', 'hai, sugu kaerimasu.', 'Yes, I’ll go straight home.', 'bye', ['hai', 'sugu', 'kaerimasu']),
        ok('home-thanks', 'ありがとうございます。小林さんも！', 'arigatō gozaimasu. kobayashi san mo!', 'Thank you. You too, Kobayashi-san!', 'bye', ['arigatou', 'sanHonorific', 'mo']),
        no('home-karaoke', 'カラオケに行きます！', 'karaoke ni ikimasu!', 'I’m going to karaoke!', 'Everyone stays in when a typhoon comes. Tell him you’ll go home: すぐ帰ります.', ['karaoke', 'niAt', 'ikimasu']),
      ],
    }),
    says('bye', 'cheungsaang', 'waving', ['お気をつけて！また明日！', 'o-ki o tsukete! mata ashita!', 'Take care! See you tomorrow!'], 'end'),
  ),
};

/** Pharmacy: a bad cold, and how to take the medicine */
const pharmacyFever: WorldMission = {
  id: 'ja-pharmacy-fever',
  title: 'A Bad Cold',
  locationId: 'pharmacy',
  description: 'Tell Takahashi-san about your cough and fever, and find out how to take the medicine.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u12-l5',
  requiredVocabularyIds: ['kazeCold', 'hikimashita', 'netsu', 'seki', 'demasu', 'kusuri', 'ichinichi', 'kai', 'odaijini'],
  startNodeId: 'greet',
  completionMessage: 'Get well soon! You explained what was wrong, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'wongsaang', 'neutral', ['こんにちは。どうしましたか？', 'konnichiwa. dō shimashita ka?', 'Hello. What seems to be the matter?'], {
      choices: [
        ok('greet-kaze', '風邪をひきました。', 'kaze o hikimashita.', 'I’ve caught a cold.', 'symptoms', ['kazeCold', 'o', 'hikimashita']),
        ok('greet-atama', '頭が痛いです。', 'atama ga itai desu.', 'I’ve got a headache.', 'symptoms', ['atama', 'ga', 'itai', 'desu']),
        no('greet-genki', '元気です！', 'genki desu!', 'I’m fine!', 'Then why are you at the pharmacy? Tell him what’s wrong.', ['genki', 'desu']),
      ],
    }),
    says('symptoms', 'wongsaang', 'neutral', ['せきは出ますか？熱は？', 'seki wa demasu ka? netsu wa?', 'Have you got a cough? A temperature?'], {
      choices: [
        ok('symptoms-both', 'はい、せきが出ます。熱もあります。', 'hai, seki ga demasu. netsu mo arimasu.', 'Yes, I’m coughing. I’ve got a temperature too.', 'medicine', ['hai', 'seki', 'ga', 'demasu', 'netsu', 'mo', 'arimasu']),
        ok('symptoms-cough', 'せきが出ます。熱はありません。', 'seki ga demasu. netsu wa arimasen.', 'I’m coughing, but no temperature.', 'medicine', ['seki', 'ga', 'demasu', 'netsu', 'wa', 'arimasen']),
        no('symptoms-ii', '頭がいいです。', 'atama ga ii desu.', 'I’m clever.', 'Careful! 頭がいい means “clever”. A headache is 頭が痛い. And he asked about a cough and fever.', ['atama', 'ga', 'ii', 'desu']),
      ],
    }),
    says('medicine', 'wongsaang', 'neutral', ['この薬を一日三回、食後に飲んでください。', 'kono kusuri o ichinichi sankai, shokugo ni nonde kudasai.', 'Take this medicine three times a day, after meals.'], {
      choices: [
        ok('medicine-ok', '一日三回ですね。わかりました。', 'ichinichi sankai desu ne. wakarimashita.', 'Three times a day. Got it.', 'pay', ['ichinichi', 'desu', 'ne']),
        ok('medicine-shokugo', '食後ですね。ありがとうございます。', 'shokugo desu ne. arigatō gozaimasu.', 'After meals. Thank you.', 'pay', ['desu', 'ne', 'arigatou']),
        no('medicine-taberu', '薬を三回食べます。', 'kusuri o sankai tabemasu.', 'I’ll eat the medicine three times.', 'In Japanese you “drink” medicine, even pills: 薬を飲みます.', ['kusuri', 'o', 'tabemasu']),
      ],
    }),
    says('pay', 'wongsaang', 'neutral', ['千二百円です。ゆっくり休んでくださいね。', 'sen nihyaku en desu. yukkuri yasunde kudasai ne.', 'That’s 1,200 yen. Get plenty of rest.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-odaiji', 'お大事に。', 'odaiji ni.', 'Get well soon.', 'That’s what he’ll say to you: you’re the one who’s ill! Pay first.', ['odaijini']),
      ],
    }),
    says('bye', 'wongsaang', 'waving', ['お大事に！', 'odaiji ni!', 'Get well soon!'], 'end'),
  ),
};

/** Grandma's: rice porridge for a cold */
const grandmaOkayu: WorldMission = {
  id: 'ja-grandma-okayu',
  title: 'Grandma’s Okayu',
  locationId: 'family',
  description: 'Grandma hears you coughing. Tell her how you feel, and let her look after you with a bowl of rice porridge.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u12-l5',
  requiredVocabularyIds: ['seki', 'kazeCold', 'hikimashita', 'netsu', 'sukoshi', 'atama', 'itai', 'nemasu'],
  startNodeId: 'greet',
  completionMessage: 'Grandma’s looking after you. You told her how you felt, in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'grandma', 'neutral', ['あら、せきが出ますね。風邪？', 'ara, seki ga demasu ne. kaze?', 'Oh dear, you’re coughing. Have you got a cold?'], {
      choices: [
        ok('greet-kaze', 'はい、風邪をひきました。', 'hai, kaze o hikimashita.', 'Yes, I’ve caught a cold.', 'fever', ['hai', 'kazeCold', 'o', 'hikimashita']),
        ok('greet-chotto', 'ちょっと気分が悪いです。', 'chotto kibun ga warui desu.', 'I feel a bit unwell.', 'fever', ['kibun', 'ga', 'warui', 'desu']),
        no('greet-genki', 'いいえ、元気です！', 'iie, genki desu!', 'No, I’m fine!', 'You can’t fool Grandma: she can hear you coughing! Tell her: 風邪をひきました.', ['iie', 'genki', 'desu']),
      ],
    }),
    says('fever', 'grandma', 'neutral', ['熱は？', 'netsu wa?', 'Have you got a temperature?'], {
      choices: [
        ok('fever-sukoshi', '少しあります。', 'sukoshi arimasu.', 'A little.', 'okayu', ['sukoshi', 'arimasu']),
        ok('fever-atama', '熱はありません。でも、頭が痛いです。', 'netsu wa arimasen. demo, atama ga itai desu.', 'No temperature. But I’ve got a headache.', 'okayu', ['netsu', 'wa', 'arimasen', 'atama', 'ga', 'itai', 'desu']),
        no('fever-atsui', '暑いですね。', 'atsui desu ne.', 'It’s hot, isn’t it?', '暑い is hot weather. She asked about a temperature: 熱.', ['atsui', 'desu', 'ne']),
      ],
    }),
    says('okayu', 'grandma', 'happy', ['おかゆを作りましたよ。食べて！', 'okayu o tsukurimashita yo. tabete!', 'I’ve made you some rice porridge. Eat up!'], {
      choices: [
        ok('okayu-itadakimasu', 'いただきます！', 'itadakimasu!', 'Thank you, I’ll tuck in!', 'eat'),
        ok('okayu-thanks', 'ありがとう、おばあちゃん。', 'arigatō, obāchan.', 'Thanks, Grandma.', 'eat'),
        no('okayu-gochisou', 'ごちそうさまでした。', 'gochisōsama deshita.', 'Thanks for the meal.', 'That’s for after you’ve eaten! Before you start, say いただきます.'),
      ],
    }),
    narrate('eat', 'Grandma’s okayu is soft and warm, with a red pickled plum (umeboshi) on top: what every Japanese grandma makes for a cold.', {
      choices: [
        ok('eat-gochisou', 'ごちそうさまでした。おいしかったです！', 'gochisōsama deshita. oishikatta desu!', 'Thank you, that was delicious!', 'rest'),
        no('eat-itadakimasu', 'いただきます！', 'itadakimasu!', 'Thanks, I’ll tuck in!', 'You’ve finished now! After eating, say ごちそうさまでした.'),
      ],
    }),
    says('rest', 'grandma', 'neutral', ['今日は早く寝てね。スマホはだめですよ！', 'kyō wa hayaku nete ne. sumaho wa dame desu yo!', 'Have an early night today. And no phone!'], {
      choices: [
        ok('rest-hai', 'はい、今日は早く寝ます。', 'hai, kyō wa hayaku nemasu.', 'OK, I’ll go to bed early.', 'bye', ['hai', 'kyou', 'wa', 'nemasu']),
        no('rest-karaoke', '今からカラオケに行きます！', 'ima kara karaoke ni ikimasu!', 'I’m off to karaoke now!', 'With a cold? Grandma won’t like that! Tell her you’ll go to bed early: 早く寝ます.', ['ima', 'kara', 'karaoke', 'niAt', 'ikimasu']),
      ],
    }),
    says('bye', 'grandma', 'happy', ['いい子ね。お大事に。', 'ii ko ne. odaiji ni.', 'Good. Get well soon.'], 'end'),
  ),
};

/** Park: radio exercises with Yamada-san, and the music you like */
const parkRadio: WorldMission = {
  id: 'ja-park-radio',
  title: 'Morning Exercises',
  locationId: 'park',
  daytime: true,
  description: 'Join Yamada-san for radio exercises in the park, then chat about sport, music and karaoke.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u13-l5',
  requiredVocabularyIds: ['donna', 'supootsu', 'suki', 'ongaku', 'kikimasu', 'karaoke', 'jouzu', 'heta', 'madamada'],
  startNodeId: 'greet',
  completionMessage: 'Great workout! You chatted about your hobbies in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'chanbaak', 'waving', ['おはよう！ラジオ体操ですか？', 'ohayō! rajio taisō desu ka?', 'Morning! Here for the radio exercises?'], {
      choices: [
        ok('greet-hai', 'はい！お願いします。', 'hai! onegai shimasu.', 'Yes! Count me in.', 'exercise', ['hai', 'onegaishimasu']),
        ok('greet-issho', 'はい、一緒にしたいです！', 'hai, issho ni shitai desu!', 'Yes, I’d like to join in!', 'exercise', ['hai', 'issho', 'desu']),
        no('greet-konbanwa', 'こんばんは！', 'konbanwa!', 'Good evening!', 'It’s early morning! Say おはようございます, or just answer はい.'),
      ],
    }),
    narrate('exercise', 'A cheerful piano tune comes from a little radio on the bench, and everyone stretches and swings their arms in time. People all over Japan have done these same exercises every morning since 1928.', { next: 'sport' }),
    says('sport', 'chanbaak', 'happy', ['ケンさんは、どんなスポーツが好きですか？', 'ken san wa, donna supōtsu ga suki desu ka?', 'What kind of sport do you like, Ken?'], {
      choices: [
        ok('sport-soccer', 'サッカーが好きです。', 'sakkā ga suki desu.', 'I like football.', 'music', ['ga', 'suki', 'desu']),
        ok('sport-amari', 'スポーツはあまりしません。', 'supōtsu wa amari shimasen.', 'I don’t really do sport.', 'music', ['supootsu', 'wa', 'amari', 'shimasen']),
        no('sport-ryouri', '料理が上手です。', 'ryōri ga jōzu desu.', 'I’m good at cooking.', 'Nice, but he asked what sport you like: …が好きです.', ['ryouri', 'ga', 'jouzu', 'desu']),
      ],
    }),
    says('music', 'chanbaak', 'happy', ['私は毎朝、演歌を聞きます。ケンさんはどんな音楽を聞きますか？', 'watashi wa maiasa, enka o kikimasu. ken san wa donna ongaku o kikimasu ka?', 'I listen to enka every morning. What kind of music do you listen to?'], {
      choices: [
        ok('music-anime', 'アニメの歌をよく聞きます。', 'anime no uta o yoku kikimasu.', 'I often listen to anime songs.', 'karaoke', ['no', 'o', 'yoku', 'kikimasu']),
        ok('music-amari', '音楽はあまり聞きません。', 'ongaku wa amari kikimasen.', 'I don’t listen to music much.', 'karaoke', ['ongaku', 'wa', 'amari']),
        no('music-eiga', '映画を見ます。', 'eiga o mimasu.', 'I watch films.', 'He asked about music (音楽) you listen to: …を聞きます.', ['eiga', 'o', 'mimasu']),
      ],
    }),
    says('karaoke', 'chanbaak', 'happy', ['カラオケは好きですか？歌は上手ですか？', 'karaoke wa suki desu ka? uta wa jōzu desu ka?', 'Do you like karaoke? Are you a good singer?'], {
      choices: [
        ok('karaoke-madamada', 'いいえ、まだまだです。', 'iie, madamada desu.', 'Oh no, not really.', 'bye', ['iie', 'madamada']),
        ok('karaoke-heta', '好きです！でも、下手です。', 'suki desu! demo, heta desu.', 'I love it! But I’m terrible.', 'bye', ['suki', 'desu', 'demo', 'heta']),
        no('karaoke-jouzu', 'はい、とても上手です！', 'hai, totemo jōzu desu!', 'Yes, I’m very good!', 'In Japanese, saying you’re very good at something sounds like showing off. Be modest: まだまだです.', ['hai', 'totemo', 'jouzu', 'desu']),
      ],
    }),
    says('bye', 'chanbaak', 'waving', ['じゃあ、今度一緒にカラオケに行きましょう！', 'jā, kondo issho ni karaoke ni ikimashō!', 'Then let’s go to karaoke together some time!'], 'end'),
  ),
};

/** Bike rental: bikes for two, and what you do at weekends */
const bikesWeekend: WorldMission = {
  id: 'ja-bikes-weekend',
  title: 'A Weekend Ride',
  locationId: 'bikes',
  daytime: true,
  description: 'Rent bikes for you and a friend from Inoue-san, and chat about what you like doing at weekends.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u13-l5',
  requiredVocabularyIds: ['futari', 'tomodachi', 'to', 'shuumatsu', 'yoku', 'shumi', 'ryouri', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'Have a great ride! You chatted about your weekends in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'leibaak', 'waving', ['いらっしゃい！また来ましたね。今日は何人ですか？', 'irasshai! mata kimashita ne. kyō wa nannin desu ka?', 'Welcome! You’re back! How many of you today?'], {
      choices: [
        ok('greet-futari', '二人です。', 'futari desu.', 'Two of us.', 'often', ['futari', 'desu']),
        ok('greet-tomodachi', '友だちと二人です。', 'tomodachi to futari desu.', 'Two: me and a friend.', 'often', ['tomodachi', 'to', 'futari', 'desu']),
        no('greet-futatsu', '二つです。', 'futatsu desu.', 'Two (things).', '二つ counts things. For people, use 一人, 二人.', ['futatsu', 'desu']),
      ],
    }),
    says('often', 'leibaak', 'neutral', ['週末は、よくサイクリングをしますか？', 'shūmatsu wa, yoku saikuringu o shimasu ka?', 'Do you often go cycling at the weekend?'], {
      choices: [
        ok('often-yoku', 'はい、よくします。', 'hai, yoku shimasu.', 'Yes, quite often.', 'hobby', ['hai', 'yoku', 'shimasu']),
        ok('often-hajimete', 'いいえ、今日が初めてです！', 'iie, kyō ga hajimete desu!', 'No, today’s my first time!', 'hobby', ['iie', 'kyou', 'ga', 'desu']),
        no('often-getsuyou', '週末は月曜日です。', 'shūmatsu wa getsuyōbi desu.', 'The weekend is Monday.', 'Not quite: Monday isn’t the weekend! He’s asking if you often cycle.', ['shuumatsu', 'wa', 'getsuyoubi', 'desu']),
      ],
    }),
    says('hobby', 'leibaak', 'happy', ['サイクリングのほかに、趣味は何ですか？', 'saikuringu no hoka ni, shumi wa nan desu ka?', 'Apart from cycling, what are your hobbies?'], {
      choices: [
        ok('hobby-ryouri', '料理です。週末によく作ります。', 'ryōri desu. shūmatsu ni yoku tsukurimasu.', 'Cooking. I often cook at weekends.', 'price', ['ryouri', 'desu', 'shuumatsu', 'yoku']),
        ok('hobby-eiga', '映画です。時々、映画館に行きます。', 'eiga desu. tokidoki, eigakan ni ikimasu.', 'Films. I sometimes go to the cinema.', 'price', ['eiga', 'desu', 'tokidoki', 'niAt', 'ikimasu']),
        no('hobby-hai', 'はい、趣味です。', 'hai, shumi desu.', 'Yes, it’s a hobby.', 'He asked what your hobbies are (何ですか), so はい doesn’t answer it. Name one: 料理です.', ['hai', 'shumi', 'desu']),
      ],
    }),
    says('price', 'leibaak', 'happy', ['いいですね！じゃあ、二台で一時間千円です。', 'ii desu ne! jā, nidai de ichijikan sen en desu.', 'Nice! So, two bikes, that’s 1,000 yen an hour.'], {
      choices: [
        ok('price-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('price-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('price-takai', '高すぎます！', 'takasugimasu!', 'That’s too expensive!', 'The prices are on the board, and shops in Japan don’t haggle. Just pay: カードで払います.', ['takasugimasu']),
      ],
    }),
    says('bye', 'leibaak', 'waving', ['はい、どうぞ。気をつけて！楽しんでね！', 'hai, dōzo. ki o tsukete! tanoshinde ne!', 'Here you go. Take care, and have fun!'], 'end'),
  ),
};

/** Apartment: Aoi's dinner invitation, and finding a day that works */
const homeDinner: WorldMission = {
  id: 'ja-home-dinner',
  title: 'Dinner Plans',
  locationId: 'home',
  description: 'Aoi invites you to dinner, but you’re busy. Say no the polite Japanese way, and find another day.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u14-l5',
  requiredVocabularyIds: ['hima', 'issho', 'chotto', 'youji', 'zannen', 'doyoubi', 'dou', 'aimashou', 'zehi'],
  startNodeId: 'invite',
  completionMessage: 'See you on Saturday! You turned down one day and made a plan, the Japanese way.',
  review: 'draft',
  nodes: nodes(
    says('invite', 'ahyan', 'happy', ['ケンさん、金曜日の夜、暇ですか？一緒に晩ご飯はどう？', 'ken san, kinyōbi no yoru, hima desu ka? issho ni bangohan wa dō?', 'Ken, are you free on Friday evening? How about dinner together?'], {
      choices: [
        ok('invite-chotto', 'すみません、金曜日はちょっと…', 'sumimasen, kinyōbi wa chotto…', 'Sorry, Friday’s a bit…', 'change', ['sumimasen', 'kinyoubi', 'wa', 'chotto']),
        ok('invite-youji', '金曜日はちょっと用事があります。', 'kinyōbi wa chotto yōji ga arimasu.', 'I’ve got something on on Friday.', 'change', ['kinyoubi', 'wa', 'chotto', 'youji', 'ga', 'arimasu']),
        no('invite-ikimasen', 'いいえ、行きません。', 'iie, ikimasen.', 'No, I won’t go.', 'That sounds very cold in Japanese! A polite no trails off: 金曜日はちょっと…', ['iie', 'ikimasen']),
      ],
    }),
    says('change', 'ahyan', 'neutral', ['そうですか、残念。じゃあ、土曜日はどう？', 'sō desu ka, zannen. jā, doyōbi wa dō?', 'Oh, what a shame. How about Saturday, then?'], {
      choices: [
        ok('change-zehi', '土曜日は大丈夫です。ぜひ！', 'doyōbi wa daijōbu desu. zehi!', 'Saturday’s fine. I’d love to!', 'time', ['doyoubi', 'wa', 'daijoubu', 'zehi']),
        ok('change-ii', 'いいですね！土曜日、行きましょう。', 'ii desu ne! doyōbi, ikimashō.', 'Sounds good! Let’s go on Saturday.', 'time', ['ii', 'desu', 'ne', 'doyoubi', 'ikimashou']),
        no('change-zannen', '残念です。', 'zannen desu.', 'What a shame.', 'She’s offering another day! Answer about Saturday: 土曜日は大丈夫です.', ['zannen', 'desu']),
      ],
    }),
    says('time', 'ahyan', 'happy', ['何時にしましょうか？', 'nanji ni shimashō ka?', 'What time shall we make it?'], {
      choices: [
        ok('time-seven', '七時はどうですか？', 'shichi ji wa dō desu ka?', 'How about seven?', 'where', ['nana', 'ji', 'wa', 'dou', 'desu', 'ka']),
        ok('time-sixhalf', '六時半に会いましょう。', 'roku ji han ni aimashō.', 'Let’s meet at half past six.', 'where', ['roku', 'ji', 'han', 'niTime', 'aimashou']),
        no('time-okimasu', '七時に起きます。', 'shichi ji ni okimasu.', 'I get up at seven.', 'That’s when you get up! She’s asking when to meet for dinner.', ['nana', 'ji', 'niTime', 'okimasu']),
      ],
    }),
    says('where', 'ahyan', 'neutral', ['じゃあ、駅の改札で会いましょう。', 'jā, eki no kaisatsu de aimashō.', 'Let’s meet at the station ticket gates, then.'], {
      choices: [
        ok('where-kaisatsu', '改札ですね。わかりました！', 'kaisatsu desu ne. wakarimashita!', 'The ticket gates. Got it!', 'bye', ['desu', 'ne']),
        ok('where-hai', 'はい、いいですよ。', 'hai, ii desu yo.', 'Yes, sure.', 'bye', ['hai', 'ii', 'desu', 'yo']),
        no('where-okuremasu', '十分遅れます。', 'juppun okuremasu.', 'I’ll be ten minutes late.', 'You haven’t even set off yet! Agree to meet at the ticket gates.', ['juppun', 'okuremasu']),
      ],
    }),
    says('bye', 'ahyan', 'waving', ['じゃあ、土曜日に！楽しみ！', 'jā, doyōbi ni! tanoshimi!', 'See you on Saturday! Can’t wait!'], 'end'),
  ),
};

/** Restaurant: no booking, so your name goes on the list */
const restaurantWait: WorldMission = {
  id: 'ja-restaurant-wait',
  title: 'A Table for Two',
  locationId: 'dimsum',
  description: 'The restaurant is full and you haven’t booked. Tell Satō-san how many you are, and wait your turn.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u14-l5',
  requiredVocabularyIds: ['nanmeisama', 'futari', 'juppun', 'daijoubu', 'onamae', 'onegaishimasu', 'arigatou'],
  startNodeId: 'greet',
  completionMessage: 'Worth the wait! You got a table at a busy Tokyo restaurant.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'leungje', 'waving', ['いらっしゃいませ！何名様ですか？', 'irasshaimase! nanmeisama desu ka?', 'Welcome! How many of you?'], {
      choices: [
        ok('greet-futari', '二人です。', 'futari desu.', 'Two.', 'booking', ['futari', 'desu']),
        ok('greet-nimei', '二名です。', 'nimei desu.', 'Two people.', 'booking', ['desu']),
        no('greet-futatsu', '二つです。', 'futatsu desu.', 'Two (things).', 'People aren’t counted with つ. Say 二人, or the extra-polite 二名.', ['futatsu', 'desu']),
      ],
    }),
    says('booking', 'leungje', 'neutral', ['ご予約はありますか？', 'goyoyaku wa arimasu ka?', 'Do you have a booking?'], {
      choices: [
        ok('booking-no', 'いいえ、ありません。', 'iie, arimasen.', 'No, we don’t.', 'full', ['iie', 'arimasen']),
        ok('booking-sumimasen', 'すみません、予約はしていません。', 'sumimasen, yoyaku wa shite imasen.', 'Sorry, we haven’t booked.', 'full', ['sumimasen', 'wa']),
        no('booking-ramen', 'はい、ラーメンです。', 'hai, rāmen desu.', 'Yes, ramen.', 'She’s asking about a booking (予約), not your order. You haven’t booked: いいえ、ありません.', ['hai', 'raamen', 'desu']),
      ],
    }),
    says('full', 'leungje', 'neutral', ['申し訳ありません。今、満席です。三十分ぐらい待ちますが、大丈夫ですか？', 'mōshiwake arimasen. ima, manseki desu. sanjuppun gurai machimasu ga, daijōbu desu ka?', 'I’m terribly sorry, we’re full right now. It’s about a thirty-minute wait. Is that all right?'], {
      choices: [
        ok('full-matsu', 'はい、大丈夫です。待ちます。', 'hai, daijōbu desu. machimasu.', 'Yes, that’s fine. We’ll wait.', 'list', ['hai', 'daijoubu']),
        ok('full-ok', '大丈夫です！', 'daijōbu desu!', 'That’s fine!', 'list', ['daijoubu']),
        no('full-okuremasu', '三十分遅れます。', 'sanjuppun okuremasu.', 'I’ll be thirty minutes late.', '遅れます is for running late. She’s asking if you can wait thirty minutes: 大丈夫です.', ['okuremasu']),
      ],
    }),
    says('list', 'leungje', 'pointing', ['では、こちらにお名前をお願いします。', 'dewa, kochira ni onamae o onegai shimasu.', 'Then please write your name here.'], {
      choices: [
        ok('list-hai', 'はい。', 'hai.', 'Sure. (You write your name on the list.)', 'wait', ['hai']),
        no('list-dare', '誰ですか？', 'dare desu ka?', 'Who is it?', 'She’d like your name on the waiting list by the door. Just say はい and write it.', ['dare', 'desu', 'ka']),
      ],
    }),
    narrate('wait', 'You sit on the little bench outside with the other people waiting. Nobody pushes in: in Japan, the list by the door decides who’s next.', { next: 'seat' }),
    says('seat', 'leungje', 'happy', ['ケン様、お待たせしました！こちらへどうぞ。', 'ken sama, omatase shimashita! kochira e dōzo.', 'Ken, thank you for waiting! This way, please.'], {
      choices: [
        ok('seat-thanks', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.', 'bye', ['arigatou']),
        no('seat-itadakimasu', 'いただきます！', 'itadakimasu!', 'Let’s eat!', 'Save いただきます for when the food arrives! For now, thank her.'),
      ],
    }),
    says('bye', 'leungje', 'happy', ['ごゆっくりどうぞ。', 'goyukkuri dōzo.', 'Please take your time and enjoy.'], 'end'),
  ),
};

/** Hair salon: Mai's monjayaki, and things you've done */
const salonChat: WorldMission = {
  id: 'ja-salon-chat',
  title: 'Have You Ever…?',
  locationId: 'salon',
  description: 'Mai chats while she cuts your hair: food you’ve tried, how your weekend was, and hot springs.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u15-l5',
  requiredVocabularyIds: ['koto', 'arimasu', 'ichido', 'arimasen', 'tanoshikatta', 'ikimashita', 'kinou', 'shuumatsu'],
  startNodeId: 'greet',
  completionMessage: 'Looking good! You talked about things you’ve done, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahman', 'happy', ['昨日の夜、月島でもんじゃ焼きを食べました！ケンさんは食べたことがありますか？', 'kinō no yoru, tsukishima de monjayaki o tabemashita! ken san wa tabeta koto ga arimasu ka?', 'Last night I had monjayaki in Tsukishima! Have you ever tried it?'], {
      choices: [
        ok('greet-ichido', 'はい、一度あります！', 'hai, ichido arimasu!', 'Yes, once!', 'weekend', ['hai', 'ichido', 'arimasu']),
        ok('greet-nai', 'いいえ、ありません。', 'iie, arimasen.', 'No, I haven’t.', 'weekend', ['iie', 'arimasen']),
        no('greet-tabemasu', 'はい、食べます。', 'hai, tabemasu.', 'Yes, I eat it.', 'She asked if you’ve ever had it (食べたことがありますか). Answer with あります or ありません.', ['hai', 'tabemasu']),
      ],
    }),
    says('weekend', 'ahman', 'happy', ['ケンさんの週末はどうでしたか？', 'ken san no shūmatsu wa dō deshita ka?', 'How was your weekend?'], {
      choices: [
        ok('weekend-kyoto', '京都に行きました。楽しかったです！', 'kyōto ni ikimashita. tanoshikatta desu!', 'I went to Kyoto. It was great!', 'onsen', ['kyouto', 'niAt', 'ikimashita', 'tanoshikatta', 'desu']),
        ok('weekend-nanimo', '何もしませんでした。ずっと家にいました。', 'nanimo shimasen deshita. zutto ie ni imashita.', 'I didn’t do anything. I was at home all weekend.', 'onsen', ['nanimo', 'shimasendeshita', 'zutto', 'ie', 'niAt', 'imashita']),
        no('weekend-tanoshii', '楽しいです！', 'tanoshii desu!', 'It’s fun!', 'The weekend is over, so use the past: 楽しかったです.', ['desu']),
      ],
    }),
    says('onsen', 'ahman', 'neutral', ['温泉に行ったことがありますか？', 'onsen ni itta koto ga arimasu ka?', 'Have you ever been to a hot spring?'], {
      choices: [
        ok('onsen-yes', 'はい、箱根に行ったことがあります。', 'hai, hakone ni itta koto ga arimasu.', 'Yes, I’ve been to Hakone.', 'done', ['hai', 'niAt', 'itta', 'koto', 'ga', 'arimasu']),
        ok('onsen-mada', 'いいえ、まだありません。行きたいです！', 'iie, mada arimasen. ikitai desu!', 'Not yet. I’d love to go!', 'done', ['iie', 'mada', 'arimasen', 'ikitai', 'desu']),
        no('onsen-jouzu', '温泉が上手です。', 'onsen ga jōzu desu.', 'I’m good at hot springs.', '上手 is for skills, and there’s no skill to a hot spring! Answer with あります or ありません.', ['ga', 'jouzu', 'desu']),
      ],
    }),
    says('done', 'ahman', 'happy', ['はい、できました！いかがですか？', 'hai, dekimashita! ikaga desu ka?', 'There, all done! What do you think?'], {
      choices: [
        ok('done-ii', 'いいですね！ありがとうございます。', 'ii desu ne! arigatō gozaimasu.', 'Great! Thank you.', 'bye', ['ii', 'desu', 'ne', 'arigatou']),
        ok('done-sugoi', 'すごい！とてもいいです。', 'sugoi! totemo ii desu.', 'Wow! It’s really good.', 'bye', ['sugoi', 'totemo', 'ii', 'desu']),
        no('done-oishii', 'おいしいです！', 'oishii desu!', 'It’s delicious!', 'おいしい is only for food! For your hair, say いいですね.', ['oishii', 'desu']),
      ],
    }),
    says('bye', 'ahman', 'waving', ['ありがとうございました！また来てください！', 'arigatō gozaimashita! mata kite kudasai!', 'Thank you! Come again!'], 'end'),
  ),
};

/** Greengrocer: back from a trip, with a souvenir for Nakamura-san */
const marketOmiyage: WorldMission = {
  id: 'ja-market-omiyage',
  title: 'A Souvenir',
  locationId: 'market',
  daytime: true,
  description: 'Nakamura-san hasn’t seen you for a while. Tell her about your trip, and give her the souvenir you brought back.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u15-l5',
  requiredVocabularyIds: ['doko', 'ikimashita', 'itta', 'koto', 'deshita', 'tanoshikatta', 'omoshirokatta', 'totemo'],
  startNodeId: 'greet',
  completionMessage: 'How thoughtful! You talked about your trip and gave a souvenir, the Japanese way.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'janje', 'happy', ['あら、ケンさん！お久しぶりです！', 'ara, ken san! ohisashiburi desu!', 'Oh, Ken! Long time no see!'], {
      choices: [
        ok('greet-hisashiburi', 'お久しぶりです！', 'ohisashiburi desu!', 'Long time no see!', 'where', ['desu']),
        no('greet-hajimemashite', 'はじめまして。', 'hajimemashite.', 'Nice to meet you.', 'はじめまして is only for the very first time you meet someone. You know her! Say お久しぶりです.', ['hajimemashite']),
      ],
    }),
    says('where', 'janje', 'neutral', ['どこに行きましたか？', 'doko ni ikimashita ka?', 'Where did you go?'], {
      choices: [
        ok('where-hokkaido', '北海道に行きました。', 'hokkaidō ni ikimashita.', 'I went to Hokkaido.', 'before', ['niAt', 'ikimashita']),
        ok('where-kyoto', '京都に行きました。', 'kyōto ni ikimashita.', 'I went to Kyoto.', 'before', ['kyouto', 'niAt', 'ikimashita']),
        no('where-ashita', '明日行きます。', 'ashita ikimasu.', 'I’m going tomorrow.', 'You’re already back! Use the past: …に行きました.', ['ashita', 'ikimasu']),
      ],
    }),
    says('before', 'janje', 'neutral', ['前にも行ったことがありますか？', 'mae ni mo itta koto ga arimasu ka?', 'Had you been before?'], {
      choices: [
        ok('before-first', 'いいえ、初めてでした。', 'iie, hajimete deshita.', 'No, it was my first time.', 'gift', ['iie', 'deshita']),
        ok('before-ichido', 'はい、一度行ったことがあります。', 'hai, ichido itta koto ga arimasu.', 'Yes, I’d been once before.', 'gift', ['hai', 'ichido', 'itta', 'koto', 'ga', 'arimasu']),
        no('before-ikitai', '行きたいです。', 'ikitai desu.', 'I want to go.', 'You’ve just been! She’s asking if you’d been before this trip.', ['ikitai', 'desu']),
      ],
    }),
    narrate('gift', 'You take a small box out of your bag: biscuits from your trip. In Japan, you always bring back a little souvenir (omiyage) for the people you see every day.', {
      choices: [
        ok('gift-douzo', 'これ、おみやげです。どうぞ！', 'kore, omiyage desu. dōzo!', 'This is a little souvenir for you!', 'thanks', ['kore', 'desu']),
        no('gift-ikura', 'これはいくらですか？', 'kore wa ikura desu ka?', 'How much is this?', 'It’s a present, not something to sell! Hand it over: これ、おみやげです.', ['kore', 'wa', 'ikura', 'desu', 'ka']),
      ],
    }),
    says('thanks', 'janje', 'happy', ['えっ、いいんですか？ありがとうございます！旅行は楽しかったですか？', 'e, ii n desu ka? arigatō gozaimasu! ryokō wa tanoshikatta desu ka?', 'Oh, for me? Thank you! Did you have a good trip?'], {
      choices: [
        ok('thanks-tanoshikatta', 'はい、とても楽しかったです！', 'hai, totemo tanoshikatta desu!', 'Yes, it was great fun!', 'bye', ['hai', 'totemo', 'tanoshikatta', 'desu']),
        ok('thanks-omoshirokatta', 'はい、おもしろかったです。', 'hai, omoshirokatta desu.', 'Yes, it was really interesting.', 'bye', ['hai', 'omoshirokatta', 'desu']),
        no('thanks-tanoshii', 'はい、楽しいです。', 'hai, tanoshii desu.', 'Yes, it’s fun.', 'The trip is over, so use the past: 楽しかったです.', ['hai', 'desu']),
      ],
    }),
    says('bye', 'janje', 'happy', ['じゃあ、今日はりんごを一つサービスね！', 'jā, kyō wa ringo o hitotsu sābisu ne!', 'Then have an apple on the house today!'], 'end'),
  ),
};

/** Café: an early coffee to go, and your day */
const cafeMorning: WorldMission = {
  id: 'ja-cafe-morning',
  title: 'Coffee to Go',
  locationId: 'cafe',
  daytime: true,
  description: 'You’re in early. Get a coffee to take away, and tell Sakura how you get to work and when you finish.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u16-l5',
  requiredVocabularyIds: ['hayai', 'okimasu', 'koohii', 'kudasai', 'densha', 'deWith', 'ikimasu', 'shigoto', 'nanji'],
  startNodeId: 'greet',
  completionMessage: 'Off to work! You chatted about your day over a morning coffee.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'happy', ['おはようございます！今日は早いですね！', 'ohayō gozaimasu! kyō wa hayai desu ne!', 'Good morning! You’re early today!'], {
      choices: [
        ok('greet-six', 'はい、六時に起きました。', 'hai, roku ji ni okimashita.', 'Yes, I got up at six.', 'order', ['hai', 'roku', 'ji', 'niTime']),
        ok('greet-ohayou', 'おはようございます！', 'ohayō gozaimasu!', 'Good morning!', 'order', ['ohayou']),
        no('greet-konbanwa', 'こんばんは！', 'konbanwa!', 'Good evening!', 'It’s early morning! Say おはようございます.'),
      ],
    }),
    says('order', 'ling', 'neutral', ['ご注文は？', 'gochūmon wa?', 'What would you like?'], {
      choices: [
        ok('order-coffee', 'コーヒーをください。', 'kōhī o kudasai.', 'A coffee, please.', 'takeaway', ['koohii', 'o', 'kudasai']),
        ok('order-hot', 'ホットコーヒーを一つ、お願いします。', 'hotto kōhī o hitotsu, onegai shimasu.', 'One hot coffee, please.', 'takeaway', ['koohii', 'o', 'hitotsu', 'onegaishimasu']),
        no('order-ask', 'ご注文は？', 'gochūmon wa?', 'What would you like?', 'That’s her question! Tell her what you’d like: コーヒーをください.', ['gochuumon', 'wa']),
      ],
    }),
    says('takeaway', 'ling', 'neutral', ['こちらで飲みますか？持って帰りますか？', 'kochira de nomimasu ka? motte kaerimasu ka?', 'Will you drink it here, or take it away?'], {
      choices: [
        ok('takeaway-motte', '持って帰ります。', 'motte kaerimasu.', 'To take away, please.', 'work'),
        ok('takeaway-koko', 'ここで飲みます。', 'koko de nomimasu.', 'I’ll drink it here.', 'work', ['koko', 'nomimasu']),
        no('takeaway-ie', '家に帰ります。', 'ie ni kaerimasu.', 'I’m going home.', 'That just says you’re going home! For a takeaway, say 持って帰ります: “I’ll carry it home”.', ['ie', 'niAt', 'kaerimasu']),
      ],
    }),
    says('work', 'ling', 'happy', ['仕事はどうやって行きますか？', 'shigoto wa dō yatte ikimasu ka?', 'How do you get to work?'], {
      choices: [
        ok('work-densha', '電車で行きます。', 'densha de ikimasu.', 'I go by train.', 'finish', ['densha', 'deWith', 'ikimasu']),
        ok('work-aruki', 'いつも歩きます。近いです。', 'itsumo arukimasu. chikai desu.', 'I always walk. It’s close.', 'finish', ['itsumo', 'arukimasu', 'chikai', 'desu']),
        no('work-hachi', '八時に行きます。', 'hachi ji ni ikimasu.', 'I go at eight.', 'She asked how (どうやって) you get there, not when: 電車で行きます.', ['hachi', 'ji', 'niTime', 'ikimasu']),
      ],
    }),
    says('finish', 'ling', 'neutral', ['仕事は何時に終わりますか？', 'shigoto wa nanji ni owarimasu ka?', 'What time do you finish work?'], {
      choices: [
        ok('finish-six', '午後六時に終わります。', 'gogo roku ji ni owarimasu.', 'I finish at six in the evening.', 'off', ['gogo', 'roku', 'ji', 'niTime']),
        ok('finish-fivehalf', '五時半です。', 'go ji han desu.', 'Half past five.', 'off', ['go', 'ji', 'han', 'desu']),
        no('finish-hajimarimasu', '九時に始まります。', 'ku ji ni hajimarimasu.', 'It starts at nine.', '始まります is when it starts. She asked when you finish (終わります).', ['kyuu', 'ji', 'niTime', 'hajimarimasu']),
      ],
    }),
    says('off', 'ling', 'happy', ['はい、コーヒーです。いってらっしゃい！', 'hai, kōhī desu. itterasshai!', 'Here’s your coffee. Have a good day!'], {
      choices: [
        ok('off-ittekimasu', '行ってきます！', 'itte kimasu!', 'I’m off!', 'end'),
        no('off-irasshai', 'いってらっしゃい！', 'itterasshai!', 'Have a good day!', 'いってらっしゃい is said to the person leaving. You’re the one going, so answer 行ってきます!'),
      ],
    }),
    says('end', 'ling', 'waving', ['また来てね！', 'mata kite ne!', 'Come again!'], 'end'),
  ),
};

/** Apartment: a look round Aoi's flat */
const homeVisit: WorldMission = {
  id: 'ja-home-visit',
  title: 'Come On In',
  locationId: 'home',
  description: 'Aoi shows you round her flat. Arrive the Japanese way, see the rooms, and talk about where you live.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u17-l5',
  requiredVocabularyIds: ['heya', 'daidokoro', 'kirei', 'sundeimasu', 'apaato', 'tonari', 'hito', 'shinsetsu', 'shizuka'],
  startNodeId: 'door',
  completionMessage: 'What a lovely visit! You were the perfect Japanese guest.',
  review: 'draft',
  nodes: nodes(
    says('door', 'ahyan', 'waving', ['いらっしゃい！どうぞ、入ってください。', 'irasshai! dōzo, haitte kudasai.', 'Welcome! Come on in.'], {
      choices: [
        ok('door-ojama', 'おじゃまします！', 'ojama shimasu!', 'Thank you for having me!', 'shoes'),
        no('door-tadaima', 'ただいま！', 'tadaima!', 'I’m home!', 'ただいま is for coming back to your own home! Going into someone else’s, say おじゃまします.'),
        no('door-irasshaimase', 'いらっしゃいませ！', 'irasshaimase!', 'Welcome!', 'That’s what shop staff say. As a guest, say おじゃまします: “sorry to disturb you”.'),
      ],
    }),
    narrate('shoes', 'Inside the door is a little step down (the genkan), with a row of shoes and a pair of slippers set out for you.', {
      choices: [
        ok('shoes-off', '靴を脱ぎますね。', 'kutsu o nugimasu ne.', 'I’ll take my shoes off.', 'rooms', ['kutsu', 'o', 'ne']),
        no('shoes-kaimasu', '靴を買います。', 'kutsu o kaimasu.', 'I’ll buy some shoes.', 'Not that! In a Japanese home, you take your shoes off at the door: 靴を脱ぎます.', ['kutsu', 'o', 'kaimasu']),
      ],
    }),
    says('rooms', 'ahyan', 'pointing', ['ここが私の部屋です。台所はあそこです。', 'koko ga watashi no heya desu. daidokoro wa asoko desu.', 'This is my room. The kitchen’s over there.'], {
      choices: [
        ok('rooms-kirei', 'きれいな部屋ですね！', 'kirei na heya desu ne!', 'What a lovely room!', 'floor', ['kirei', 'heya', 'desu', 'ne']),
        ok('rooms-benri', '台所も新しいですね。いいですね！', 'daidokoro mo atarashii desu ne. ii desu ne!', 'The kitchen’s new too. It’s lovely!', 'floor', ['daidokoro', 'mo', 'atarashii', 'desu', 'ne', 'ii']),
        no('rooms-semai', '狭いですね。', 'semai desu ne.', 'It’s small, isn’t it?', 'Aoi might say that about her own flat to be modest, but a guest never should! Say something nice.', ['semai', 'desu', 'ne']),
      ],
    }),
    says('floor', 'ahyan', 'neutral', ['ケンさんは、どこに住んでいますか？', 'ken san wa, doko ni sunde imasu ka?', 'Where do you live, Ken?'], {
      choices: [
        ok('floor-eki', '駅の近くのアパートに住んでいます。', 'eki no chikaku no apāto ni sunde imasu.', 'I live in a flat near the station.', 'neighbours', ['eki', 'no', 'chikaku', 'apaato', 'niAt', 'sundeimasu']),
        ok('floor-sangai', 'このアパートの三階です。', 'kono apāto no sangai desu.', 'On the third floor of this building.', 'neighbours', ['kono', 'apaato', 'no', 'desu']),
        no('floor-hai', 'はい、住んでいます。', 'hai, sunde imasu.', 'Yes, I live.', 'She asked where (どこ) you live: answer with a place.', ['hai', 'sundeimasu']),
      ],
    }),
    says('neighbours', 'ahyan', 'neutral', ['隣の人は親切ですか？', 'tonari no hito wa shinsetsu desu ka?', 'Are your neighbours nice?'], {
      choices: [
        ok('neighbours-shinsetsu', 'はい、とても親切です。', 'hai, totemo shinsetsu desu.', 'Yes, very kind.', 'bye', ['hai', 'totemo', 'shinsetsu', 'desu']),
        ok('neighbours-urusai', '親切です。でも、ちょっとうるさいです。', 'shinsetsu desu. demo, chotto urusai desu.', 'They’re nice. But a bit noisy.', 'bye', ['shinsetsu', 'desu', 'demo', 'chotto', 'urusai']),
        no('neighbours-heya', '部屋は静かです。', 'heya wa shizuka desu.', 'The room is quiet.', 'She asked about the people next door (隣の人), not the room.', ['heya', 'wa', 'shizuka', 'desu']),
      ],
    }),
    says('bye', 'ahyan', 'happy', ['また、いつでも来てくださいね！', 'mata, itsudemo kite kudasai ne!', 'Come round again any time!'], {
      choices: [
        ok('bye-ojama', 'ありがとうございます。おじゃましました！', 'arigatō gozaimasu. ojama shimashita!', 'Thank you. Thanks for having me!', 'end', ['arigatou']),
        no('bye-ojamashimasu', 'おじゃまします！', 'ojama shimasu!', 'Thank you for having me! (arriving)', 'That’s for arriving. When you leave, put it in the past: おじゃましました.'),
      ],
    }),
    says('end', 'ahyan', 'waving', ['またね！', 'mata ne!', 'See you!'], 'end'),
  ),
};

/** Clothes shop: trying on a jacket with Miki */
const clothesTry: WorldMission = {
  id: 'ja-clothes-try',
  title: 'Try It On',
  locationId: 'clothes',
  description: 'You’d like a new jacket. Try one on with Miki, ask for another size, and decide.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['hoshii', 'ookisugimasu', 'chiisai', 'nishimasu', 'kuroi', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'Looking sharp! You tried on and bought a jacket in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahsi', 'waving', ['いらっしゃいませ！何かお探しですか？', 'irasshaimase! nanika osagashi desu ka?', 'Welcome! Are you looking for anything?'], {
      choices: [
        ok('greet-hoshii', 'ジャケットが欲しいです。', 'jaketto ga hoshii desu.', 'I’d like a jacket.', 'try', ['ga', 'hoshii', 'desu']),
        ok('greet-kuroi', '黒いジャケットを探しています。', 'kuroi jaketto o sagashite imasu.', 'I’m looking for a black jacket.', 'try', ['kuroi', 'o']),
        no('greet-ikura', 'いくらですか？', 'ikura desu ka?', 'How much is it?', 'How much is what? Tell her what you’re looking for first: ジャケットが欲しいです.', ['ikura', 'desu', 'ka']),
      ],
    }),
    says('try', 'ahsi', 'pointing', ['こちらはどうですか？着てみますか？', 'kochira wa dō desu ka? kite mimasu ka?', 'How about this one? Would you like to try it on?'], {
      choices: [
        ok('try-hai', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'fit', ['hai', 'onegaishimasu']),
        ok('try-ii', 'いいですね。着てみます。', 'ii desu ne. kite mimasu.', 'That’s nice. I’ll try it on.', 'fit', ['ii', 'desu', 'ne']),
        no('try-tabemasu', 'はい、食べます。', 'hai, tabemasu.', 'Yes, I’ll eat it.', 'It’s a jacket! To try clothes on, say 着てみます.', ['hai', 'tabemasu']),
      ],
    }),
    says('fit', 'ahsi', 'neutral', ['いかがですか？', 'ikaga desu ka?', 'How is it?'], {
      choices: [
        ok('fit-big', 'ちょっと大きすぎます。', 'chotto ōkisugimasu.', 'It’s a bit too big.', 'smaller', ['chotto', 'ookisugimasu']),
        ok('fit-chiisai', 'もう少し小さいのはありますか？', 'mō sukoshi chiisai no wa arimasu ka?', 'Do you have a slightly smaller one?', 'smaller', ['sukoshi', 'chiisai', 'arimasu', 'ka']),
        no('fit-oishii', 'おいしいです。', 'oishii desu.', 'It’s delicious.', 'おいしい is only for food! It’s a bit big: ちょっと大きすぎます.', ['oishii', 'desu']),
      ],
    }),
    says('smaller', 'ahsi', 'happy', ['では、こちらはどうですか？…よくお似合いです！', 'dewa, kochira wa dō desu ka? … yoku oniai desu!', 'Then how about this one? …It really suits you!'], {
      choices: [
        ok('smaller-nishimasu', 'じゃあ、これにします！', 'jā, kore ni shimasu!', 'Then I’ll take this one!', 'pay', ['jaa', 'kore', 'nishimasu']),
        ok('smaller-yappari', 'うーん、やっぱり黒いのにします。', 'ūn, yappari kuroi no ni shimasu.', 'Hmm, actually I’ll go with the black one.', 'pay', ['yappari', 'kuroi', 'nishimasu']),
        no('smaller-big', 'ちょっと大きすぎます。', 'chotto ōkisugimasu.', 'It’s a bit too big.', 'This one’s a size smaller, and she says it suits you! Decide: これにします.', ['chotto', 'ookisugimasu']),
      ],
    }),
    says('pay', 'ahsi', 'neutral', ['ありがとうございます。一万二千円です。', 'arigatō gozaimasu. ichiman nisen en desu.', 'Thank you. That’s 12,000 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-yasui', '安すぎます！', 'yasusugimasu!', 'That’s too cheap!', 'Kind of you, but just pay! カードで払います.'),
      ],
    }),
    says('bye', 'ahsi', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], 'end'),
  ),
};

/** Electronics: earphones that cost too much, and a points card */
const electronicsCheaper: WorldMission = {
  id: 'ja-electronics-cheaper',
  title: 'Something Cheaper',
  locationId: 'electronics',
  description: 'The earphones Shōta shows you cost far too much. Ask for something cheaper (no haggling!), and use a points card.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['hoshii', 'takasugimasu', 'yasui', 'nishimasu', 'kangaemasu', 'yappari', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'A good buy! You found something cheaper, the Japanese way.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahfung', 'waving', ['いらっしゃいませ！何かお探しですか？', 'irasshaimase! nanika osagashi desu ka?', 'Welcome! Looking for anything?'], {
      choices: [
        ok('greet-hoshii', 'イヤホンが欲しいです。', 'iyahon ga hoshii desu.', 'I’d like some earphones.', 'price', ['ga', 'hoshii', 'desu']),
        ok('greet-sagashite', 'イヤホンを探しています。', 'iyahon o sagashite imasu.', 'I’m looking for earphones.', 'price', ['o']),
        no('greet-tokei', '時計が上手です。', 'tokei ga jōzu desu.', 'I’m good at watches.', '上手 is for skills. Tell him what you want: イヤホンが欲しいです.', ['tokei', 'ga', 'jouzu', 'desu']),
      ],
    }),
    says('price', 'ahfung', 'pointing', ['こちらはとてもいいですよ。三万円です。', 'kochira wa totemo ii desu yo. sanman en desu.', 'These are really good. They’re 30,000 yen.'], {
      choices: [
        ok('price-cheaper', 'うーん、もう少し安いのはありますか？', 'ūn, mō sukoshi yasui no wa arimasu ka?', 'Hmm, do you have anything a bit cheaper?', 'cheaper', ['sukoshi', 'yasui', 'arimasu', 'ka']),
        ok('price-takai', 'ちょっと高すぎます…', 'chotto takasugimasu…', 'That’s a bit too expensive…', 'cheaper', ['chotto', 'takasugimasu']),
        no('price-haggle', '二万円にしてください！', 'niman en ni shite kudasai!', 'Make it 20,000!', 'In Japanese shops the price is the price: haggling isn’t really done. Ask for a cheaper one: もう少し安いのはありますか？', ['kudasai']),
      ],
    }),
    says('cheaper', 'ahfung', 'happy', ['じゃあ、こちらはどうですか？五千円です。音もいいですよ。', 'jā, kochira wa dō desu ka? gosen en desu. oto mo ii desu yo.', 'Then how about these? 5,000 yen. They sound good too.'], {
      choices: [
        ok('cheaper-nishimasu', 'いいですね。これにします！', 'ii desu ne. kore ni shimasu!', 'Great. I’ll take these!', 'points', ['ii', 'desu', 'ne', 'kore', 'nishimasu']),
        ok('cheaper-kangaemasu', 'うーん、ちょっと考えます。', 'ūn, chotto kangaemasu.', 'Hmm, I’ll think about it.', 'later', ['chotto', 'kangaemasu']),
        no('cheaper-takai', '高すぎます！', 'takasugimasu!', 'Too expensive!', '5,000 yen is a sixth of the price! Take them, or say you’ll think about it.', ['takasugimasu']),
      ],
    }),
    says('later', 'ahfung', 'neutral', ['はい、またどうぞ。', 'hai, mata dōzo.', 'Of course. Come back any time.'], {
      choices: [
        ok('later-yappari', 'あ、やっぱり、これにします！', 'a, yappari, kore ni shimasu!', 'Oh, actually, I’ll take them!', 'points', ['yappari', 'kore', 'nishimasu']),
        ok('later-bye', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.', 'bye', ['arigatou']),
      ],
    }),
    says('points', 'ahfung', 'neutral', ['ポイントカードはお持ちですか？', 'pointo kādo wa omochi desu ka?', 'Do you have a points card?'], {
      choices: [
        ok('points-no', 'いいえ、持っていません。', 'iie, motte imasen.', 'No, I don’t.', 'pay', ['iie']),
        ok('points-yes', 'はい、これです。', 'hai, kore desu.', 'Yes, here it is.', 'pay', ['hai', 'kore', 'desu']),
        no('points-pay', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'He means a store points card (ポイントカード), which almost every Japanese shop has, not your bank card. Do you have one?', ['kaado', 'deWith', 'haraimasu']),
      ],
    }),
    says('pay', 'ahfung', 'neutral', ['五千円です。', 'gosen en desu.', 'That’s 5,000 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
      ],
    }),
    says('bye', 'ahfung', 'waving', ['ありがとうございました！', 'arigatō gozaimashita!', 'Thank you very much!'], 'end'),
  ),
};

/** Grandma's: the old photo album */
const grandmaAlbum: WorldMission = {
  id: 'ja-grandma-album',
  title: 'The Photo Album',
  locationId: 'family',
  description: 'Grandma gets out the old photo album. Talk about who’s who and what they looked like.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['se', 'takai', 'kami', 'nagai', 'yasashii', 'kirei', 'dare', 'sugoi'],
  startNodeId: 'greet',
  completionMessage: 'Grandma loved that! You described people, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'grandma', 'happy', ['ケン、ちょっと来て！古い写真を見ましょう。', 'ken, chotto kite! furui shashin o mimashō.', 'Ken, come here a moment! Let’s look at some old photos.'], {
      choices: [
        ok('greet-mitai', 'はい！見たいです。', 'hai! mitai desu.', 'Yes! I’d love to see them.', 'grandpa', ['hai', 'desu']),
        ok('greet-zehi', 'ぜひ！', 'zehi!', 'I’d love to!', 'grandpa', ['zehi']),
        no('greet-isogashii', '今、ちょっと忙しいです。', 'ima, chotto isogashii desu.', 'I’m a bit busy right now.', 'Grandma’s so excited to show you! Sit down with her: はい！見たいです.', ['ima', 'chotto', 'desu']),
      ],
    }),
    says('grandpa', 'grandma', 'pointing', ['これはおじいちゃん。若いでしょう？', 'kore wa ojiichan. wakai deshō?', 'This is Grandpa. Young, wasn’t he?'], {
      choices: [
        ok('grandpa-se', 'わあ、背が高いですね！', 'wā, se ga takai desu ne!', 'Wow, he was tall!', 'girl', ['se', 'ga', 'takai', 'desu', 'ne']),
        ok('grandpa-kakkoii', 'かっこいいですね！', 'kakkoii desu ne!', 'He was so handsome!', 'girl', ['desu', 'ne']),
        no('grandpa-furui', 'おじいちゃんは古いですね。', 'ojiichan wa furui desu ne.', 'Grandpa is old (like a thing).', '古い is for things, not people! Say something nice: かっこいいですね！', ['wa', 'furui', 'desu', 'ne']),
      ],
    }),
    says('girl', 'grandma', 'happy', ['じゃあ、この子は誰でしょう？', 'jā, kono ko wa dare deshō?', 'And who do you think this little one is?'], {
      choices: [
        ok('girl-watashi', '私ですか？', 'watashi desu ka?', 'Is it me?', 'you', ['watashi', 'desu', 'ka']),
        ok('girl-okaasan', 'お母さんですか？', 'okāsan desu ka?', 'Is it Mum?', 'you', ['okaasan', 'desu', 'ka']),
        no('girl-nanji', '何時ですか？', 'nanji desu ka?', 'What time is it?', 'She’s asking who (誰) the child is! Have a guess: 私ですか？', ['nanji', 'desu', 'ka']),
      ],
    }),
    says('you', 'grandma', 'happy', ['ケンですよ！三歳でした。かわいいでしょう？', 'ken desu yo! sansai deshita. kawaii deshō?', 'It’s you! You were three. Cute, weren’t you?'], {
      choices: [
        ok('you-kami', 'わあ、髪が長いですね！', 'wā, kami ga nagai desu ne!', 'Wow, my hair was long!', 'now', ['kami', 'ga', 'nagai', 'desu', 'ne']),
        ok('you-hazukashii', 'ちょっと恥ずかしいです…', 'chotto hazukashii desu…', 'That’s a bit embarrassing…', 'now', ['chotto', 'desu']),
        no('you-dare', 'あの人は誰ですか？', 'ano hito wa dare desu ka?', 'Who’s that?', 'She’s just told you: it’s you! Say something about the photo.', ['anohito', 'wa', 'dare', 'desu', 'ka']),
      ],
    }),
    says('now', 'grandma', 'neutral', ['おばあちゃんも、もう年をとりましたね。', 'obāchan mo, mō toshi o torimashita ne.', 'Grandma’s got old now, hasn’t she.'], {
      choices: [
        ok('now-kirei', 'いいえ、おばあちゃんは今もきれいです！', 'iie, obāchan wa ima mo kirei desu!', 'No, you’re still beautiful!', 'bye', ['iie', 'wa', 'ima', 'mo', 'kirei', 'desu']),
        ok('now-yasashii', 'おばあちゃんは、いつも優しいです。', 'obāchan wa, itsumo yasashii desu.', 'You’re always so kind, Grandma.', 'bye', ['wa', 'itsumo', 'yasashii', 'desu']),
        no('now-hai', 'はい、そうですね。', 'hai, sō desu ne.', 'Yes, you have.', 'Ouch! Grandma was hoping you’d disagree. Tell her she’s still beautiful.', ['hai', 'desu', 'ne']),
      ],
    }),
    says('bye', 'grandma', 'happy', ['まあ、お上手ね！', 'mā, ojōzu ne!', 'Oh, you flatterer!'], 'end'),
  ),
};

/** Electronics: a cracked screen, and two phones to compare (Unit 21) */
const electronicsCompare: WorldMission = {
  id: 'ja-electronics-compare',
  title: 'Two Phones',
  locationId: 'electronics',
  description: 'You’ve cracked your phone. Shōta has a black one and a white one: compare them and choose.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u21-l6',
  requiredVocabularyIds: ['docchi', 'hou', 'yori', 'onaji', 'daitai', 'noOne', 'nishimasu', 'docchidemo'],
  startNodeId: 'greet',
  completionMessage: 'Enjoy the new phone! You compared and chose in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahfung', 'waving', ['いらっしゃいませ！あ、ケンさん。どうしましたか？', 'irasshaimase! a, ken san. dō shimashita ka?', 'Welcome! Oh, Ken. What’s happened?'], {
      choices: [
        ok('greet-gamen', 'スマホの画面が割れました…', 'sumaho no gamen ga waremashita…', 'My phone screen has cracked…', 'two', ['sumaho', 'no']),
        ok('greet-new', '新しいスマホが欲しいです。', 'atarashii sumaho ga hoshii desu.', 'I want a new phone.', 'two', ['atarashii', 'sumaho', 'ga', 'hoshii', 'desu']),
        no('greet-motto', 'もっと大きいのはありますか？', 'motto ōkii no wa arimasu ka?', 'Do you have a bigger one?', 'He hasn’t shown you anything yet! First say what you need: 新しいスマホが欲しいです.', ['motto', 'ookii', 'noOne', 'wa', 'arimasu', 'ka']),
      ],
    }),
    says('two', 'ahfung', 'pointing', ['じゃあ、この二つはどうですか？黒いのは八万円、白いのは五万円です。', 'jā, kono futatsu wa dō desu ka? kuroi no wa hachiman en, shiroi no wa goman en desu.', 'Then how about these two? The black one is 80,000 yen, the white one 50,000.'], {
      choices: [
        ok('two-docchi', 'どっちがいいですか？', 'docchi ga ii desu ka?', 'Which one is better?', 'camera', ['docchi', 'ga', 'ii', 'desu', 'ka']),
        ok('two-yasui', '白いほうが安いですね。', 'shiroi hō ga yasui desu ne.', 'The white one’s cheaper, then.', 'camera', ['shiroi', 'hou', 'ga', 'yasui', 'desu', 'ne']),
        no('two-wrong', '黒いのは白いのより安いですね。', 'kuroi no wa shiroi no yori yasui desu ne.', 'The black one is cheaper than the white one.', 'It’s the other way round! 80,000 is more than 50,000: 白いほうが安いです.', ['kuroi', 'noOne', 'wa', 'shiroi', 'yori', 'yasui', 'desu', 'ne']),
      ],
    }),
    says('camera', 'ahfung', 'neutral', ['カメラは黒いほうがいいです。でも、白いのも人気ですよ。', 'kamera wa kuroi hō ga ii desu. demo, shiroi no mo ninki desu yo.', 'The black one has the better camera. But the white one’s popular too.'], {
      choices: [
        ok('camera-amari', 'カメラはあまり使いません。', 'kamera wa amari tsukaimasen.', 'I don’t use the camera much.', 'size', ['wa', 'amari']),
        ok('camera-size', '大きさは同じですか？', 'ōkisa wa onaji desu ka?', 'Are they the same size?', 'size', ['wa', 'onaji', 'desu', 'ka']),
        no('camera-yori', '白いのはカメラより安いです。', 'shiroi no wa kamera yori yasui desu.', 'The white one is cheaper than the camera.', 'より compares two of the same kind: phone and phone. Tell him about the camera: カメラはあまり使いません.', ['shiroi', 'noOne', 'wa', 'yori', 'yasui', 'desu']),
      ],
    }),
    says('size', 'ahfung', 'happy', ['大きさはだいたい同じです。白いほうがちょっと軽いですよ。', 'ōkisa wa daitai onaji desu. shiroi hō ga chotto karui desu yo.', 'They’re about the same size. The white one’s a bit lighter.'], {
      choices: [
        ok('size-shiroi', 'じゃあ、白いのにします！', 'jā, shiroi no ni shimasu!', 'Then I’ll take the white one!', 'case', ['jaa', 'shiroi', 'noOne', 'nishimasu']),
        ok('size-yappari', 'やっぱり、白いほうがいいです。', 'yappari, shiroi hō ga ii desu.', 'The white one’s better, after all.', 'case', ['yappari', 'shiroi', 'hou', 'ga', 'ii', 'desu']),
        no('size-kuroi', '黒いのにします。白いほうが高いですから。', 'kuroi no ni shimasu. shiroi hō ga takai desu kara.', 'I’ll take the black one, because the white one is dearer.', 'The white one is the cheaper one! Choose again: 白いのにします.', ['kuroi', 'noOne', 'nishimasu', 'shiroi', 'hou', 'ga', 'takai', 'desu']),
      ],
    }),
    says('case', 'ahfung', 'happy', ['ありがとうございます！ケースは黒いのと白いの、どっちがいいですか？', 'arigatō gozaimasu! kēsu wa kuroi no to shiroi no, docchi ga ii desu ka?', 'Thank you! For the case, black or white?'], {
      choices: [
        ok('case-kuroi', '黒いのをお願いします。', 'kuroi no o onegai shimasu.', 'The black one, please.', 'end', ['kuroi', 'noOne', 'o', 'onegaishimasu']),
        ok('case-either', 'どっちでもいいです。', 'docchi demo ii desu.', 'Either is fine.', 'end', ['docchidemo', 'ii', 'desu']),
        no('case-hai', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'It’s a どっち question: he wants you to pick one. 黒いのをお願いします.', ['hai', 'onegaishimasu']),
      ],
    }),
    says('end', 'ahfung', 'waving', ['ありがとうございました！今度は落とさないでくださいね！', 'arigatō gozaimashita! kondo wa otosanaide kudasai ne!', 'Thank you very much! Don’t drop this one!'], 'end'),
  ),
};

/** Clothes shop: a top that's too small, and no receipt (Unit 22) */
const clothesSwap: WorldMission = {
  id: 'ja-clothes-swap',
  title: 'The Wrong Size',
  locationId: 'clothes',
  description: 'The shirt you bought is too small, and you can’t find the receipt. Ask Miki to swap it.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u22-l6',
  requiredVocabularyIds: ['koukan', 'dekimasu', 'reshiito', 'mitsukarimasen', 'arimashita', 'shichaku', 'tsuiteimasu'],
  startNodeId: 'greet',
  completionMessage: 'Swapped! You sorted out an exchange in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahsi', 'waving', ['いらっしゃいませ！', 'irasshaimase!', 'Welcome!'], {
      choices: [
        ok('greet-koukan', 'すみません、これ、交換できますか？', 'sumimasen, kore, kōkan dekimasu ka?', 'Excuse me, can I swap this?', 'receipt', ['sumimasen', 'kore', 'koukan', 'dekimasu', 'ka']),
        ok('greet-small', 'このシャツはちょっと小さいです。', 'kono shatsu wa chotto chiisai desu.', 'This shirt is a bit small.', 'receipt', ['kono', 'shatsu', 'wa', 'chotto', 'chiisai', 'desu']),
        no('greet-shichaku', '試着してもいいですか？', 'shichaku shite mo ii desu ka?', 'May I try it on?', 'You’ve already bought it! Ask to swap it: 交換できますか？', ['shichaku', 'shitemo', 'ii', 'desu', 'ka']),
      ],
    }),
    says('receipt', 'ahsi', 'neutral', ['はい。レシートはありますか？', 'hai. reshīto wa arimasu ka?', 'Sure. Do you have the receipt?'], {
      choices: [
        ok('receipt-lost', 'すみません、レシートが見つかりません…', 'sumimasen, reshīto ga mitsukarimasen…', 'Sorry, I can’t find the receipt…', 'tag', ['sumimasen', 'reshiito', 'ga', 'mitsukarimasen']),
        ok('receipt-found', 'ちょっと待ってください。…あ、ありました！', 'chotto matte kudasai. …a, arimashita!', 'Just a moment. …Oh, here it is!', 'size', ['chotto', 'kudasai', 'arimashita']),
        no('receipt-price', '五千円でした。', 'gosen en deshita.', 'It was 5,000 yen.', 'She asked for the receipt (レシート), not the price. Have a look for it!', ['go', 'sen', 'en', 'deshita']),
      ],
    }),
    says('tag', 'ahsi', 'confused', ['そうですか…。タグはまだ付いていますか？', 'sō desu ka…. tagu wa mada tsuite imasu ka?', 'I see… Is the tag still on it?'], {
      choices: [
        ok('tag-yes', 'はい、付いています！', 'hai, tsuite imasu!', 'Yes, it is!', 'ok', ['hai', 'tsuiteimasu']),
        ok('tag-kitenai', 'はい。一度も着ていません。', 'hai. ichido mo kite imasen.', 'Yes. I haven’t worn it once.', 'ok', ['hai', 'ichido', 'mo']),
        no('tag-broken', 'はい、壊れています。', 'hai, kowarete imasu.', 'Yes, it’s broken.', 'Nothing’s broken! She’s asking if the tag is still on: はい、付いています.', ['hai', 'kowareteimasu']),
      ],
    }),
    says('ok', 'ahsi', 'happy', ['じゃあ、大丈夫ですよ。交換できます。', 'jā, daijōbu desu yo. kōkan dekimasu.', 'Then that’s fine. You can swap it.'], { next: 'size' }),
    says('size', 'ahsi', 'pointing', ['もう一つ大きいサイズはどうですか？', 'mō hitotsu ōkii saizu wa dō desu ka?', 'How about one size up?'], {
      choices: [
        ok('size-please', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'try', ['hai', 'onegaishimasu']),
        ok('size-motto', 'もっと大きいのはありますか？', 'motto ōkii no wa arimasu ka?', 'Do you have a bigger one?', 'try', ['motto', 'ookii', 'noOne', 'wa', 'arimasu', 'ka']),
        no('size-small', 'もっと小さいのはありますか？', 'motto chiisai no wa arimasu ka?', 'Do you have a smaller one?', 'It’s already too small! You want a bigger one: もっと大きいのはありますか？', ['motto', 'chiisai', 'noOne', 'wa', 'arimasu', 'ka']),
      ],
    }),
    says('try', 'ahsi', 'happy', ['はい、どうぞ。試着してみてください。', 'hai, dōzo. shichaku shite mite kudasai.', 'Here you are. Do try it on.'], { next: 'fits' }),
    narrate('fits', 'You try it on in the fitting room. This time it fits perfectly.', {
      choices: [
        ok('fits-choudo', 'ちょうどいいです！', 'chōdo ii desu!', 'It’s just right!', 'end', ['ii', 'desu']),
        ok('fits-kore', 'これにします。ありがとうございます！', 'kore ni shimasu. arigatō gozaimasu!', 'I’ll take this one. Thank you!', 'end', ['kore', 'nishimasu', 'arigatou']),
        no('fits-small', 'ちょっと小さいです。', 'chotto chiisai desu.', 'It’s a bit small.', 'It fits perfectly this time! Tell her: ちょうどいいです！', ['chotto', 'chiisai', 'desu']),
      ],
    }),
    says('end', 'ahsi', 'waving', ['よかったです！ありがとうございました。', 'yokatta desu! arigatō gozaimashita.', 'I’m so glad! Thank you very much.'], 'end'),
  ),
};

/** Café: a hot day, and Aoi stuck on the bus (Unit 20) */
const cafeWaiting: WorldMission = {
  id: 'ja-cafe-waiting',
  title: 'Waiting for Aoi',
  locationId: 'cafe',
  description: 'It’s 33°C, Aoi is stuck in traffic, and the café’s air-con is off. Tell Sakura what’s happening right now.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u20-l5',
  requiredVocabularyIds: ['matteimasu', 'eakon', 'tsukete', 'kondeimasu', 'mousugu', 'tsukimasu', 'tsukimashita'],
  startNodeId: 'greet',
  completionMessage: 'Aoi made it! You talked about right now in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'waving', ['いらっしゃいませ！ケンさん、今日は一人ですか？', 'irasshaimase! ken san, kyō wa hitori desu ka?', 'Welcome! Are you on your own today, Ken?'], {
      choices: [
        ok('greet-matte', 'いいえ、あおいさんを待っています。', 'iie, aoi san o matte imasu.', 'No, I’m waiting for Aoi.', 'hot', ['iie', 'sanHonorific', 'o', 'matteimasu']),
        ok('greet-tomodachi', '友だちを待っています。', 'tomodachi o matte imasu.', 'I’m waiting for a friend.', 'hot', ['tomodachi', 'o', 'matteimasu']),
        no('greet-tabete', '今、ご飯を食べています。', 'ima, gohan o tabete imasu.', 'I’m eating right now.', 'You’ve only just walked in! Say who you’re waiting for: 友だちを待っています.', ['ima', 'gohan', 'o', 'tabeteimasu']),
      ],
    }),
    says('hot', 'ling', 'happy', ['今日は暑いですね！三十三度ですよ。何にしますか？', 'kyō wa atsui desu ne! sanjūsan do desu yo. nani ni shimasu ka?', 'Isn’t it hot today! It’s 33 degrees. What would you like?'], {
      choices: [
        ok('hot-eakon', 'すみません、エアコンをつけてください！', 'sumimasen, eakon o tsukete kudasai!', 'Excuse me, could you turn on the air-con?', 'aircon', ['sumimasen', 'eakon', 'o', 'tsukete', 'kudasai']),
        ok('hot-ice', 'アイスコーヒーにします。', 'aisu kōhī ni shimasu.', 'I’ll have an iced coffee.', 'buzz', ['nishimasu']),
        no('hot-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'It’s 33°C! It’s hot (暑い), not cold.', ['samui', 'desu', 'ne']),
      ],
    }),
    says('aircon', 'ling', 'happy', ['あ、すみません！すぐつけます。何にしますか？', 'a, sumimasen! sugu tsukemasu. nani ni shimasu ka?', 'Oh, sorry! I’ll turn it on now. What would you like?'], {
      choices: [
        ok('aircon-ice', 'アイスコーヒーをお願いします。', 'aisu kōhī o onegai shimasu.', 'An iced coffee, please.', 'buzz', ['o', 'onegaishimasu']),
        ok('aircon-mizu', '水をください。暑いです！', 'mizu o kudasai. atsui desu!', 'Some water, please. I’m so hot!', 'buzz', ['mizu', 'o', 'kudasai', 'atsui', 'desu']),
        no('aircon-tsukete', 'エアコンをつけてください。', 'eakon o tsukete kudasai.', 'Please turn on the air-con.', 'She’s turning it on! Now she wants your order: アイスコーヒーをお願いします.', ['eakon', 'o', 'tsukete', 'kudasai']),
      ],
    }),
    narrate('buzz', 'Your phone buzzes. A message from Aoi: 「ごめん！今バスの中。道がすごく混んでる…」 (Sorry! I’m on the bus. The traffic’s awful…)', { next: 'where' }),
    says('where', 'ling', 'neutral', ['あおいさんですか？今どこですか？', 'aoi san desu ka? ima doko desu ka?', 'Is that Aoi? Where is she?'], {
      choices: [
        ok('where-bus', '今、バスの中です。道が混んでいます。', 'ima, basu no naka desu. michi ga konde imasu.', 'She’s on the bus. The traffic’s bad.', 'when', ['ima', 'basu', 'no', 'naka', 'desu', 'michi', 'ga', 'kondeimasu']),
        ok('where-mukatte', 'バスで向かっています。', 'basu de mukatte imasu.', 'She’s on her way by bus.', 'when', ['basu', 'deWith', 'mukatteimasu']),
        no('where-ie', '今、家を出ました。', 'ima, ie o demashita.', 'She’s just left home.', 'Her message says she’s already on the bus: 今、バスの中です.', ['ima', 'ie', 'o', 'demashita']),
      ],
    }),
    says('when', 'ling', 'neutral', ['大変ですね。いつ着きますか？', 'taihen desu ne. itsu tsukimasu ka?', 'Oh dear. When will she get here?'], {
      choices: [
        ok('when-mousugu', 'もうすぐ着きます。', 'mō sugu tsukimasu.', 'She’s nearly here.', 'arrive', ['mousugu', 'tsukimasu']),
        ok('when-juppun', '十分ぐらいで着きます。', 'juppun gurai de tsukimasu.', 'She’ll be here in about ten minutes.', 'arrive', ['juppun', 'gurai', 'deWith', 'tsukimasu']),
        no('when-tsukimashita', '今、着きました。', 'ima, tsukimashita.', 'She’s just arrived.', 'She’s still on the bus! Say she’s nearly here: もうすぐ着きます.', ['ima', 'tsukimashita']),
      ],
    }),
    narrate('arrive', 'Ten minutes later the door opens, and Aoi rushes in, fanning herself.', { next: 'aoi' }),
    says('aoi', 'ahyan', 'waving', ['ケンさん、遅れてごめんなさい！', 'ken san, okurete gomen nasai!', 'Ken, sorry I’m late!'], {
      choices: [
        ok('aoi-ok', '大丈夫ですよ！今、コーヒーを飲んでいます。', 'daijōbu desu yo! ima, kōhī o nonde imasu.', 'That’s fine! I’m having a coffee.', 'end', ['daijoubu', 'yo', 'ima', 'koohii', 'o']),
        ok('aoi-atsui', '大丈夫です。暑いですね！', 'daijōbu desu. atsui desu ne!', 'No problem. Isn’t it hot!', 'end', ['daijoubu', 'atsui', 'desu', 'ne']),
        no('aoi-dame', 'だめです。', 'dame desu.', 'Not OK.', 'Ouch! It was the traffic, not her fault. Say 大丈夫ですよ！', ['dame', 'desu']),
      ],
    }),
    says('end', 'ling', 'happy', ['あおいさん、いらっしゃいませ！エアコン、つけましたよ。', 'aoi san, irasshaimase! eakon, tsukemashita yo.', 'Welcome, Aoi! I’ve put the air-con on.'], 'end'),
  ),
};

/** Station: an announcement you can't catch (Unit 19) */
const stationAgain: WorldMission = {
  id: 'ja-station-again',
  title: 'Say That Again',
  locationId: 'mtr',
  description: 'Your train has stopped and the station is noisy. Ask Suzuki-san to say it again until you understand.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u19-l6',
  requiredVocabularyIds: ['wakarimasen', 'mouichido', 'itte', 'mousukoshi', 'kikoemasen', 'yokuWell', 'iriguchi', 'deguchi'],
  startNodeId: 'intro',
  completionMessage: 'You got there! You asked, and asked again, in Japanese.',
  review: 'draft',
  nodes: nodes(
    narrate('intro', 'An announcement echoes round the station, much too fast to catch, and your train has vanished from the board. You find Suzuki-san by the ticket gates.', { next: 'greet' }),
    says('greet', 'hosaang', 'neutral', ['どうしましたか？', 'dō shimashita ka?', 'Can I help?'], {
      choices: [
        ok('greet-announce', 'すみません、アナウンスがよく聞こえませんでした。', 'sumimasen, anaunsu ga yoku kikoemasen deshita.', 'Sorry, I couldn’t hear the announcement.', 'fast', ['sumimasen', 'ga', 'yokuWell']),
        ok('greet-wakarimasen', '電車がありません。わかりません…', 'densha ga arimasen. wakarimasen…', 'My train isn’t there. I don’t understand…', 'fast', ['densha', 'ga', 'arimasen', 'wakarimasen']),
        no('greet-wakarimashita', 'はい、わかりました。', 'hai, wakarimashita.', 'OK, got it.', 'You didn’t get it, that’s the trouble! Tell him: わかりません.', ['hai', 'wakarimashita']),
      ],
    }),
    says('fast', 'hosaang', 'neutral', ['今、電車が止まっていますから、地下鉄で行ってください。入口は出口を出て右です。', 'ima, densha ga tomatte imasu kara, chikatetsu de itte kudasai. iriguchi wa deguchi o dete migi desu.', 'The trains have stopped, so please take the subway. The entrance is out of the exit, on the right.'], {
      choices: [
        ok('fast-again', 'すみません、もう一度言ってください。', 'sumimasen, mō ichido itte kudasai.', 'Sorry, please say it again.', 'slow', ['sumimasen', 'mouichido', 'itte', 'kudasai']),
        ok('fast-slow', 'もう少しゆっくりお願いします。', 'mō sukoshi yukkuri onegai shimasu.', 'A bit slower, please.', 'slow', ['mousukoshi', 'yukkuri', 'onegaishimasu']),
        no('fast-got', 'わかりました！ありがとうございます。', 'wakarimashita! arigatō gozaimasu.', 'Got it! Thank you.', 'Really? That was a lot, and fast. If you didn’t catch it, ask: もう一度言ってください.', ['wakarimashita', 'arigatou']),
      ],
    }),
    says('slow', 'hosaang', 'happy', ['はい。電車が、止まっています。地下鉄で、行ってください。', 'hai. densha ga, tomatte imasu. chikatetsu de, itte kudasai.', 'OK. The trains, have stopped. Please go, by subway.'], {
      choices: [
        ok('slow-where', '地下鉄の入口はどこですか？', 'chikatetsu no iriguchi wa doko desu ka?', 'Where’s the subway entrance?', 'way', ['chikatetsu', 'no', 'iriguchi', 'wa', 'doko', 'desu', 'ka']),
        ok('slow-chikatetsu', 'わかりました。地下鉄はどこですか？', 'wakarimashita. chikatetsu wa doko desu ka?', 'I see. Where’s the subway?', 'way', ['wakarimashita', 'chikatetsu', 'wa', 'doko', 'desu', 'ka']),
        no('slow-densha', 'じゃあ、電車で行きます。', 'jā, densha de ikimasu.', 'Then I’ll go by train.', 'The trains have stopped (止まっています)! He said to take the subway (地下鉄).', ['jaa', 'densha', 'deWith', 'ikimasu']),
      ],
    }),
    says('way', 'hosaang', 'pointing', ['あそこの出口を出て、右です。', 'asoko no deguchi o dete, migi desu.', 'Go out of that exit there, then it’s on the right.'], {
      choices: [
        ok('way-check', '出口を出て、右ですね。', 'deguchi o dete, migi desu ne.', 'Out of the exit, then right. Right?', 'end', ['deguchi', 'o', 'migi', 'desu', 'ne']),
        ok('way-got', 'わかりました！ありがとうございます。', 'wakarimashita! arigatō gozaimasu.', 'Got it! Thank you.', 'end', ['wakarimashita', 'arigatou']),
        no('way-left', '左ですね。', 'hidari desu ne.', 'Left, right?', 'He said 右, right! If you’re not sure, check: 出口を出て、右ですね.', ['hidari', 'desu', 'ne']),
      ],
    }),
    says('end', 'hosaang', 'waving', ['はい、そうです。お気をつけて！', 'hai, sō desu. o-ki o tsukete!', 'That’s right. Take care!'], 'end'),
  ),
};

/** Bike rental (and inn): checking in with Grandma, and the wrong key (Unit 24) */
const bikesInn: WorldMission = {
  id: 'ja-bikes-inn',
  title: 'The Wrong Key',
  locationId: 'bikes',
  description: 'Inoue-san runs a little inn as well as the bikes. Check in with Grandma, and sort it out when the key doesn’t fit.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u24-l5',
  requiredVocabularyIds: ['yoyaku', 'chekkuin', 'nanpaku', 'haku', 'tsuiteimasu', 'onsen', 'kagi', 'shoushou'],
  startNodeId: 'greet',
  completionMessage: 'Enjoy the onsen! You checked in and sorted out a problem in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'leibaak', 'waving', ['いらっしゃいませ！', 'irasshaimase!', 'Welcome!'], {
      choices: [
        ok('greet-yoyaku', 'こんにちは。予約したケンです。', 'konnichiwa. yoyaku shita ken desu.', 'Hello. I’m Ken. I have a booking.', 'nights', ['konnichiwa', 'yoyaku', 'shitaDid', 'ken', 'desu']),
        ok('greet-checkin', 'チェックインお願いします。祖母も一緒です。', 'chekkuin onegai shimasu. sobo mo issho desu.', 'Check-in, please. My grandmother is with me.', 'nights', ['chekkuin', 'onegaishimasu', 'mo', 'issho', 'desu']),
        no('greet-bike', '自転車を二台ください。', 'jitensha o nidai kudasai.', 'Two bikes, please.', 'Not today! Today you’re staying at the inn. Check in: 予約したケンです.', ['o', 'kudasai']),
      ],
    }),
    says('nights', 'leibaak', 'happy', ['ケンさんとおばあ様ですね。何泊ですか？', 'ken san to obāsama desu ne. nanpaku desu ka?', 'Ken and your grandmother, yes. How many nights?'], {
      choices: [
        ok('nights-two', '二泊です。', 'nihaku desu.', 'Two nights.', 'meals', ['ni', 'haku', 'desu']),
        ok('nights-please', '二泊お願いします。', 'nihaku onegai shimasu.', 'Two nights, please.', 'meals', ['ni', 'haku', 'onegaishimasu']),
        no('nights-people', '二人です。', 'futari desu.', 'Two people.', 'He can see there are two of you! He asked how many nights (何泊): 二泊です.', ['futari', 'desu']),
      ],
    }),
    says('meals', 'leibaak', 'happy', ['朝ご飯と晩ご飯が付いています。温泉もありますよ！', 'asagohan to bangohan ga tsuite imasu. onsen mo arimasu yo!', 'Breakfast and dinner are included. And there’s a hot spring bath!'], {
      choices: [
        ok('meals-onsen', 'すごい！温泉は何時までですか？', 'sugoi! onsen wa nanji made desu ka?', 'Amazing! Until what time is the bath open?', 'key', ['sugoi', 'onsen', 'wa', 'nanji', 'made', 'desu', 'ka']),
        ok('meals-ureshii', 'わあ、うれしいです！', 'wā, ureshii desu!', 'Oh, how lovely!', 'key', ['ureshii', 'desu']),
        no('meals-asagohan', '朝ご飯は付いていますか？', 'asagohan wa tsuite imasu ka?', 'Is breakfast included?', 'He’s just told you: breakfast and dinner are included!', ['asagohan', 'wa', 'tsuiteimasu', 'ka']),
      ],
    }),
    says('key', 'leibaak', 'pointing', ['温泉は夜十一時までです。お部屋は三階です。はい、鍵です。', 'onsen wa yoru jūichi ji made desu. oheya wa sangai desu. hai, kagi desu.', 'The bath is open until eleven at night. Your room is on the third floor. Here’s the key.'], { next: 'door' }),
    narrate('door', 'You help Grandma up to the third floor, but the key won’t open the door. Then you see its tag: it’s for a different room. Back down you go.', {
      choices: [
        ok('door-chigau', 'すみません、この鍵、違います。', 'sumimasen, kono kagi, chigaimasu.', 'Excuse me, this is the wrong key.', 'fix', ['sumimasen', 'kono', 'kagi']),
        ok('door-akimasen', 'すみません、ドアが開きません。', 'sumimasen, doa ga akimasen.', 'Excuse me, the door won’t open.', 'fix', ['sumimasen', 'ga']),
        no('door-lost', '鍵が見つかりません。', 'kagi ga mitsukarimasen.', 'I can’t find the key.', 'You’ve got a key: it’s just the wrong one! Say この鍵、違います.', ['kagi', 'ga', 'mitsukarimasen']),
      ],
    }),
    says('fix', 'leibaak', 'confused', ['あっ、申し訳ありません！少々お待ちください。…はい、こちらです。', 'a, mōshiwake arimasen! shōshō omachi kudasai. …hai, kochira desu.', 'Oh, I’m terribly sorry! One moment, please. …Here you are.'], {
      choices: [
        ok('fix-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'grandma', ['arigatou']),
        ok('fix-ok', '大丈夫です。', 'daijōbu desu.', 'That’s quite all right.', 'grandma', ['daijoubu']),
        no('fix-dame', 'だめですよ！', 'dame desu yo!', 'That’s no good!', 'He’s apologised and fixed it! Be kind: 大丈夫です.', ['dame', 'desu', 'yo']),
      ],
    }),
    says('grandma', 'grandma', 'happy', ['ケン、ありがとう。じゃあ、温泉に行きましょう！', 'ken, arigatō. jā, onsen ni ikimashō!', 'Thank you, Ken. Now, let’s go to the hot spring!'], { next: 'end' }),
    says('end', 'leibaak', 'waving', ['ごゆっくりどうぞ。', 'goyukkuri dōzo.', 'Enjoy your stay.'], 'end'),
  ),
};

/** Boat pier: booking Grandma's birthday trip (Unit 23) */
const pierGrandma: WorldMission = {
  id: 'ja-pier-grandma',
  title: 'Grandma’s Birthday Trip',
  locationId: 'pier',
  description: 'Grandma turns 80 next month, and she’s always wanted to see Enoshima from the sea. Book the boat with Kobayashi-san.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u23-l5',
  requiredVocabularyIds: ['yoyaku', 'chiketto', 'mai', 'gatsu', 'nichiDate', 'raigetsu', 'katamichi', 'oufuku'],
  startNodeId: 'intro',
  completionMessage: 'Booked! You planned a trip in Japanese.',
  review: 'draft',
  nodes: nodes(
    narrate('intro', 'Grandma turns 80 next month, and she’s always wanted to see Enoshima from the sea. You go down to the pier to book.', { next: 'greet' }),
    says('greet', 'cheungsaang', 'waving', ['いらっしゃいませ！', 'irasshaimase!', 'Welcome!'], {
      choices: [
        ok('greet-yoyaku', 'チケットを予約したいです。', 'chiketto o yoyaku shitai desu.', 'I’d like to book tickets.', 'when', ['chiketto', 'o', 'yoyaku', 'shitai', 'desu']),
        ok('greet-raigetsu', '来月のチケットを予約したいです。', 'raigetsu no chiketto o yoyaku shitai desu.', 'I’d like to book tickets for next month.', 'when', ['raigetsu', 'no', 'chiketto', 'o', 'yoyaku', 'shitai', 'desu']),
        no('greet-ask', '片道ですか、往復ですか？', 'katamichi desu ka, ōfuku desu ka?', 'One way or return?', 'That’s his line! You’re the customer: チケットを予約したいです.', ['katamichi', 'desu', 'ka', 'oufuku']),
      ],
    }),
    says('when', 'cheungsaang', 'neutral', ['何月何日ですか？', 'nangatsu nannichi desu ka?', 'What date?'], {
      choices: [
        ok('when-date', '五月十五日です。', 'gogatsu jūgonichi desu.', 'The 15th of May.', 'count', ['go', 'gatsu', 'juu', 'nichiDate', 'desu']),
        ok('when-raigetsu', '来月の十五日です。', 'raigetsu no jūgonichi desu.', 'The 15th of next month.', 'count', ['raigetsu', 'no', 'juu', 'go', 'nichiDate', 'desu']),
        no('when-raishuu', '来週帰ります。', 'raishū kaerimasu.', 'I’ll be back next week.', 'He asked which date you want to go (何月何日): 五月十五日です.', ['raishuu', 'kaerimasu']),
      ],
    }),
    says('count', 'cheungsaang', 'neutral', ['何枚ですか？片道ですか、往復ですか？', 'nanmai desu ka? katamichi desu ka, ōfuku desu ka?', 'How many? One way or return?'], {
      choices: [
        ok('count-two', '往復二枚お願いします。', 'ōfuku nimai onegai shimasu.', 'Two returns, please.', 'senior', ['oufuku', 'ni', 'mai', 'onegaishimasu']),
        ok('count-nimai', '二枚です。往復でお願いします。', 'nimai desu. ōfuku de onegai shimasu.', 'Two. Return, please.', 'senior', ['ni', 'mai', 'desu', 'oufuku', 'deWith', 'onegaishimasu']),
        no('count-haku', '二泊です。', 'nihaku desu.', 'Two nights.', '泊 is for nights at a hotel. Tickets are counted with 枚: 二枚.', ['ni', 'haku', 'desu']),
      ],
    }),
    says('senior', 'cheungsaang', 'happy', ['お一人は七十歳以上ですか？シニア割引がありますよ。', 'ohitori wa nanajussai ijō desu ka? shinia waribiki ga arimasu yo.', 'Is one of you over seventy? There’s a senior discount.'], {
      choices: [
        ok('senior-yes', 'はい！祖母は来月八十歳です。', 'hai! sobo wa raigetsu hachijussai desu.', 'Yes! My grandmother turns 80 next month.', 'price', ['hai', 'wa', 'raigetsu', 'desu']),
        ok('senior-sobo', 'はい、祖母です。', 'hai, sobo desu.', 'Yes, my grandmother.', 'price', ['hai', 'desu']),
        no('senior-me', 'いいえ、私は二十五歳です。', 'iie, watashi wa nijūgo sai desu.', 'No, I’m twenty-five.', 'He means Grandma! She’s nearly 80, so she gets the discount: はい、祖母です.', ['iie', 'watashi', 'wa', 'ni', 'juu', 'go', 'sai', 'desu']),
      ],
    }),
    says('price', 'cheungsaang', 'happy', ['じゃあ、全部で三千円です。', 'jā, zenbu de sanzen en desu.', 'Then that’s 3,000 yen altogether.'], {
      choices: [
        ok('price-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'end', ['kaado', 'deWith', 'haraimasu']),
        ok('price-cash', '現金でお願いします。', 'genkin de onegai shimasu.', 'In cash, please.', 'end', ['genkin', 'deWith', 'onegaishimasu']),
        no('price-takai', '高すぎます！もっと安くしてください。', 'takasugimasu! motto yasuku shite kudasai.', 'Too expensive! Make it cheaper.', 'There’s no haggling in Japan, and with the discount it’s a good price! Pay by card or cash.', ['takasugimasu', 'motto', 'kudasai']),
      ],
    }),
    says('end', 'cheungsaang', 'waving', ['ありがとうございます。おばあ様に、お誕生日おめでとうございます！', 'arigatō gozaimasu. obāsama ni, otanjōbi omedetō gozaimasu!', 'Thank you. And happy birthday to your grandmother!'], 'end'),
  ),
};

/** Taxi: roadworks, and Kimura-san is lost (Unit 25) */
const taxiLost: WorldMission = {
  id: 'ja-taxi-lost',
  title: 'The Driver Is Lost',
  locationId: 'taxi',
  description: 'Roadworks have closed the road and Kimura-san is lost. You’re the one with the map!',
  difficulty: 'Elementary',
  recommendedLessonId: 'u25-l6',
  requiredVocabularyIds: ['mayoimashita', 'chizu', 'shingou', 'tsugi', 'kado', 'meOrdinal', 'kousaten', 'gurai'],
  startNodeId: 'intro',
  completionMessage: 'You made it! You gave directions in Japanese.',
  review: 'draft',
  nodes: nodes(
    narrate('intro', 'You’re in Kimura-san’s taxi on the way to a friend’s flat. A big sign says the road ahead is closed for roadworks, and he turns down a street he doesn’t know.', { next: 'greet' }),
    says('greet', 'laisifu', 'confused', ['あれ？ここはどこでしょう…。すみません、道に迷いました。', 'are? koko wa doko deshō…. sumimasen, michi ni mayoimashita.', 'Hmm? Where are we… Sorry, I’ve lost my way.'], {
      choices: [
        ok('greet-chizu', '大丈夫です。地図があります！', 'daijōbu desu. chizu ga arimasu!', 'It’s fine. I’ve got a map!', 'map', ['daijoubu', 'chizu', 'ga', 'arimasu']),
        ok('greet-sumaho', 'スマホの地図を見ましょう。', 'sumaho no chizu o mimashō.', 'Let’s look at the map on my phone.', 'map', ['sumaho', 'no', 'chizu', 'o']),
        no('greet-hajimete', '私も東京は初めてです。', 'watashi mo tōkyō wa hajimete desu.', 'It’s my first time in Tokyo too.', 'Maybe, but you’ve got a map on your phone! 地図があります！', ['watashi', 'mo', 'wa', 'hajimete', 'desu']),
      ],
    }),
    says('map', 'laisifu', 'neutral', ['助かります！どっちですか？', 'tasukarimasu! docchi desu ka?', 'That’s a big help! Which way?'], {
      choices: [
        ok('map-shingou', '次の信号を右に曲がってください。', 'tsugi no shingō o migi ni magatte kudasai.', 'Turn right at the next lights.', 'then', ['tsugi', 'no', 'shingou', 'o', 'migi', 'niAt', 'magatte', 'kudasai']),
        ok('map-kado', 'まっすぐ行って、次の角を右です。', 'massugu itte, tsugi no kado o migi desu.', 'Go straight on, then right at the next corner.', 'then', ['massugu', 'tsugi', 'no', 'kado', 'o', 'migi', 'desu']),
        no('map-agatte', 'どうぞ、上がってください。', 'dōzo, agatte kudasai.', 'Come on in!', 'That’s for inviting someone into your home! Give him a direction: 次の信号を右に曲がってください.', ['douzo', 'agatte', 'kudasai']),
      ],
    }),
    says('then', 'laisifu', 'neutral', ['はい、右ですね。それから？', 'hai, migi desu ne. sorekara?', 'Right, OK. And then?'], {
      choices: [
        ok('then-futatsume', '二つ目の交差点を左に曲がってください。', 'futatsume no kōsaten o hidari ni magatte kudasai.', 'Turn left at the second junction.', 'near', ['futatsu', 'meOrdinal', 'no', 'kousaten', 'o', 'hidari', 'niAt', 'magatte', 'kudasai']),
        ok('then-konbini', 'コンビニの角を左です。', 'konbini no kado o hidari desu.', 'Left at the corner with the convenience store.', 'near', ['konbini', 'no', 'kado', 'o', 'hidari', 'desu']),
        no('then-deguchi', '出口はどこですか？', 'deguchi wa doko desu ka?', 'Where’s the exit?', 'You’re in a taxi, not a station! Tell him the next turn: 二つ目の交差点を左に曲がってください.', ['deguchi', 'wa', 'doko', 'desu', 'ka']),
      ],
    }),
    says('near', 'laisifu', 'happy', ['ああ、わかりました！ここから五分ぐらいです。', 'ā, wakarimashita! koko kara go fun gurai desu.', 'Ah, now I know! It’s about five minutes from here.'], {
      choices: [
        ok('near-yokatta', 'よかった！', 'yokatta!', 'Phew, great!', 'arrive', []),
        ok('near-tasukarimasu', 'ありがとうございます。助かります。', 'arigatō gozaimasu. tasukarimasu.', 'Thank you. That’s a big help.', 'arrive', ['arigatou', 'tasukarimasu']),
        no('near-donogurai', 'どのぐらいかかりますか？', 'dono gurai kakarimasu ka?', 'How long does it take?', 'He just said: about five minutes (五分ぐらい).', ['donogurai', 'kakarimasu', 'ka']),
      ],
    }),
    narrate('arrive', 'Five minutes later, you pull up outside your friend’s flat.', { next: 'end' }),
    says('end', 'laisifu', 'happy', ['着きました！ありがとうございました。今日はケンさんが運転手さんですね！', 'tsukimashita! arigatō gozaimashita. kyō wa ken san ga untenshu san desu ne!', 'Here we are! Thank you so much. Today you were the driver!'], 'end'),
  ),
};

/** The second (and third) conversation at each place, in course order */
const MORE_MISSIONS: WorldMission[] = [
  cafeHello, cafeRegular, officeTeam, officeLunch, hikingRain, pierTyphoon, pharmacyFever, grandmaOkayu,
  parkRadio, bikesWeekend, homeDinner, restaurantWait, salonChat, marketOmiyage,
  cafeMorning, homeVisit, clothesTry, electronicsCheaper, grandmaAlbum,
  // Sections 7–8 (Units 19–25)
  stationAgain, cafeWaiting, electronicsCompare, clothesSwap, pierGrandma, bikesInn, taxiLost,
];

export const MISSIONS: WorldMission[] = [cafeCoffee, officeFirstDay, homePhoto, marketApples, parkShogi, restaurantLunch, stationAirport, clothesShirt, pharmacyCold, grandmaDinner, taxiEarly, snacksTakoyaki, cinemaTickets, electronicsPhone, salonTrim, pierBoat, seafoodLunch, bikesRental, beachKakigoori, hikingLookout, ...MORE_MISSIONS];
