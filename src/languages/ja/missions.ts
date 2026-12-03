import type { DialogueChoice, DialogueNode, Expression, WorldMission } from '@/features/world/types';

/**
 * Japanese World missions: one for each place in Tokyo, the neighbourhood using Units 1-4, by the station Units 1-12,
 * and downtown and Enoshima Units 13-18.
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
export const MISSIONS: WorldMission[] = [cafeCoffee, officeFirstDay, homePhoto, marketApples, parkShogi, restaurantLunch, stationAirport, clothesShirt, pharmacyCold, grandmaDinner, taxiEarly, snacksTakoyaki, cinemaTickets, electronicsPhone, salonTrim, pierBoat, seafoodLunch, bikesRental, beachKakigoori, hikingLookout];
