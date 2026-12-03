import type { DialogueChoice, DialogueNode, Expression, WorldMission } from '@/features/world/types';

/**
 * Japanese World missions: one for each place in Tokyo, the neighbourhood using Units 1-4 and by the station Units 1-12.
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

/** Playable missions, in display order */
export const MISSIONS: WorldMission[] = [cafeCoffee, officeFirstDay, homePhoto, marketApples, parkShogi, restaurantLunch, stationAirport, clothesShirt, pharmacyCold, grandmaDinner];
