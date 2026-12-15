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
        ok('pay-kaikei', 'すみません、いくらですか？', 'sumimasen, ikura desu ka?', 'Excuse me, how much is it?', 'price', ['sumimasen', 'ikura', 'desu', 'ka']),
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
    says('bye', 'ling', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'end'),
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
        no('tea-like', 'お茶を飲みますか？', 'ocha o nomimasu ka?', 'Do you drink tea?', 'That asks if she drinks tea. She’s offering you some: yes please, or no thank you?', ['ocha', 'o', 'nomimasu', 'ka']),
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
    says('greet', 'janje', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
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
    says('bag', 'janje', 'happy', ['これは？', 'kore wa?', 'And this? (She holds up a bag.)'], {
      choices: [
        ok('bag-yes', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'thanks', ['hai', 'onegaishimasu']),
        ok('bag-no', 'いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.', 'thanks', ['iie', 'kekkou']),
        no('bag-sorry', 'ごめんなさい。', 'gomen nasai.', 'Sorry.', 'She’s asking if you want a bag: はい、お願いします, or いいえ、結構です.', ['gomennasai']),
      ],
    }),
    says('thanks', 'janje', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you very much!'], 'end'),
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
        no('age-yen', '三人です。', 'sannin desu.', 'It’s three people.', 'That counts people! He asked how old you are: add 歳 to the number.', ['sannin', 'desu']),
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
    says('play', 'chanbaak', 'happy', ['二？', 'ni?', 'Game two? (He grins and points at the board.)'], {
      choices: [
        ok('play-yes', 'はい、お願いします！', 'hai, onegai shimasu!', 'Yes, please!', 'end', ['hai', 'onegaishimasu']),
        ok('play-no', 'いいえ、結構です。ありがとうございます！', 'iie, kekkō desu. arigatō gozaimasu!', 'No, thank you. Thanks for the game!', 'end', ['iie', 'kekkou', 'arigatou']),
        no('play-age', '十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.', 'You’ve told him that already! He’s asking if you want another game.', ['juu', 'kyuu', 'sai', 'desu']),
      ],
    }),
    says('end', 'chanbaak', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you for the game!'], 'end'),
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
    says('bye', 'hosaang', 'waving', ['いえいえ。さようなら！', 'ie ie. sayōnara!', 'Not at all. Goodbye!'], 'end'),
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
    says('greet', 'ahsi', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'want', ['konnichiwa']),
        no('greet-irasshai', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'Nothing has gone wrong! Just say hello back.', ['gomennasai']),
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
        ok('price-takai-ne', 'とても高いです。', 'totemo takai desu.', 'It’s very expensive.', 'cheaper', ['totemo', 'takai', 'desu']),
        no('price-yasui', '安いです！', 'yasui desu!', 'It’s cheap!', 'You think it costs too much! Say it’s a bit expensive: 少し高いです.', ['yasui', 'desu']),
        no('price-ookii', '大きいです。', 'ōkii desu.', 'It’s big.', 'That’s about the size. You’d like to say the price is a bit much: 少し高いです.', ['ookii', 'desu']),
      ],
    }),
    says('cheaper', 'ahsi', 'happy', ['これは二千円です。', 'kore wa nisen en desu.', 'This one is two thousand yen.'], {
      choices: [
        ok('cheaper-buy', '安いです！これを買います。', 'yasui desu! kore o kaimasu.', 'That’s cheap! I’ll buy this.', 'pay', ['yasui', 'desu', 'kore', 'o', 'kaimasu']),
        ok('cheaper-buy2', 'このシャツを買います。', 'kono shatsu o kaimasu.', 'I’ll buy this shirt.', 'pay', ['kono', 'shatsu', 'o', 'kaimasu']),
        no('cheaper-takai', '高いです。', 'takai desu.', 'It’s expensive.', 'Two thousand yen is cheaper! Tell her you’ll buy it: これを買います.', ['takai', 'desu']),
      ],
    }),
    says('pay', 'ahsi', 'neutral', ['カードですか？現金ですか？', 'kādo desu ka? genkin desu ka?', 'Card or cash?'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-color', '青いです。', 'aoi desu.', 'It’s blue.', 'She’s asking how you’ll pay: by card (カードで) or in cash (現金で)?', ['aoi', 'desu']),
      ],
    }),
    says('bye', 'ahsi', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you very much!'], 'end'),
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
    says('greet', 'wongsaang', 'neutral', ['こんにちは。気分が悪いですか？', 'konnichiwa. kibun ga warui desu ka?', 'Hello. Not feeling well?'], {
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
    says('medicine', 'wongsaang', 'happy', ['この薬を一日三回飲みます。', 'kono kusuri o ichinichi sankai nomimasu.', 'You take this medicine three times a day.'], {
      choices: [
        ok('medicine-three', '一日三回ですね。', 'ichinichi sankai desu ne.', 'Three times a day, right?', 'rest', ['ichinichi', 'san', 'kai', 'desu']),
        ok('medicine-ok', 'はい。ありがとうございます。', 'hai. arigatō gozaimasu.', 'OK. Thank you.', 'rest', ['hai', 'arigatou']),
        no('medicine-once', '一日一回ですね。', 'ichinichi ikkai desu ne.', 'Once a day, right?', 'He said 三回: three times a day.', ['ichinichi', 'ichi', 'kai', 'desu']),
      ],
    }),
    says('rest', 'wongsaang', 'happy', ['今日はゆっくり休みますか？', 'kyō wa yukkuri yasumimasu ka?', 'Will you get some rest today?'], {
      choices: [
        ok('rest-thanks', 'はい！ありがとうございます！', 'hai! arigatō gozaimasu!', 'Yes! Thank you!', 'bye', ['hai', 'arigatou']),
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
    says('greet', 'leungje', 'waving', ['こんにちは！何名様ですか？', 'konnichiwa! nanmei-sama desu ka?', 'Hello! How many of you?'], {
      choices: [
        ok('greet-one', '一人です。', 'hitori desu.', 'Just one.', 'seat', ['hitori', 'desu']),
        no('greet-two', '二人です。', 'futari desu.', 'Two of us.', 'You’re on your own today! Say 一人です.', ['futari', 'desu']),
        no('greet-age', '十九歳です。', 'jū kyū sai desu.', 'I’m nineteen.', 'That’s your age! She’s asking how many people: 一人です.', ['juu', 'kyuu', 'sai', 'desu']),
      ],
    }),
    says('seat', 'leungje', 'happy', ['こちらです。ご注文は？', 'kochira desu. gochūmon wa?', 'This way, please. What would you like?'], {
      choices: [
        ok('seat-ramen', 'ラーメンを一つください。', 'rāmen o hitotsu kudasai.', 'One ramen, please.', 'drink', ['raamen', 'o', 'hitotsu', 'kudasai']),
        ok('seat-ramen2', 'ラーメンをください。', 'rāmen o kudasai.', 'Ramen, please.', 'drink', ['raamen', 'o', 'kudasai']),
        no('seat-hungry', 'お腹がすきました。', 'onaka ga sukimashita.', 'I’m hungry.', 'She can tell! She’s asking what you’d like: name it and add をください.', ['onaka', 'ga', 'sukimashita']),
        no('seat-shatsu', 'シャツを買います。', 'shatsu o kaimasu.', 'I’ll buy a shirt.', 'Wrong shop! Order something to eat: ラーメンをください.', ['shatsu', 'o', 'kaimasu']),
      ],
    }),
    says('drink', 'leungje', 'neutral', ['何を飲みますか？', 'nani o nomimasu ka?', 'And what will you drink?'], {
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
    says('bye', 'leungje', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you very much!'], 'end'),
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
    says('greet', 'grandma', 'waving', ['こんにちは！元気ですか？', 'konnichiwa! genki desu ka?', 'Hello! How are you?'], {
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
    says('bye', 'grandma', 'happy', ['また日曜日に！', 'mata nichiyōbi ni!', 'See you next Sunday!'], {
      choices: [
        ok('bye-mata', 'また日曜日に！', 'mata nichiyōbi ni!', 'See you on Sunday!', 'end', ['mata', 'nichiyoubi', 'niTime']),
        ok('bye-thanks', 'ありがとうございます、おばあちゃん！', 'arigatō gozaimasu, obāchan!', 'Thank you, Grandma!', 'end', ['arigatou']),
        no('bye-hajimemashite', 'はじめまして。', 'hajimemashite.', 'Nice to meet you.', 'You only say that when you meet someone for the first time. This is your grandma!'),
      ],
    }),
    says('end', 'grandma', 'waving', ['はい、また！', 'hai, mata!', 'Yes, see you!'], 'end'),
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
    says('greet', 'laisifu', 'waving', ['おはようございます！どこまでですか？', 'ohayō gozaimasu! doko made desu ka?', 'Good morning! Where to?'], {
      choices: [
        ok('greet-eki', '駅までお願いします。', 'eki made onegai shimasu.', 'To the station, please.', 'early', ['eki', 'made', 'onegaishimasu']),
        ok('greet-tokyo', '京都駅まで、お願いします。', 'kyōto eki made, onegai shimasu.', 'To Kyoto Station, please.', 'early', ['kyouto', 'eki', 'made', 'onegaishimasu']),
        no('greet-kara', '駅からです。', 'eki kara desu.', 'From the station.', 'から is “from”. He wants to know where you’re going: 駅までお願いします.', ['eki', 'kara', 'desu']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just got in! Tell him where you’re going.', ['sayounara']),
      ],
    }),
    says('early', 'laisifu', 'happy', ['朝、早いですね。いつも何時に起きますか？', 'asa, hayai desu ne. itsumo nanji ni okimasu ka?', 'You’re up early. What time do you usually get up?'], {
      choices: [
        ok('early-six', '六時に起きます。', 'roku ji ni okimasu.', 'I get up at six.', 'work', ['roku', 'ji', 'niTime', 'okimasu']),
        ok('early-five', 'いつもは七時です。でも、今日は五時半です。', 'itsumo wa shichi ji desu. demo, kyō wa go ji han desu.', 'Usually seven. But today it was half past five.', 'work', ['itsumo', 'wa', 'nana', 'ji', 'desu', 'demo', 'kyou', 'go', 'han', 'niTime']),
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
        ok('soon-hayai', '早いですね！ありがとうございます。', 'hayai desu ne! arigatō gozaimasu.', 'That’s quick! Thank you.', 'pay', ['hayai', 'desu', 'ne', 'arigatou']),
        ok('soon-ii', 'いいですね。ありがとうございます。', 'ii desu ne. arigatō gozaimasu.', 'That’s good. Thank you.', 'pay', ['ii', 'desu', 'ne', 'arigatou']),
        no('soon-late', '十分遅れます。', 'juppun okuremasu.', 'I’ll be ten minutes late.', 'That’s what you’d say on the phone if you were running late. He’s telling you you’ll arrive in ten minutes.', ['juppun', 'okuremasu']),
        no('soon-odaiji', 'お大事に。', 'odaiji ni.', 'Get well soon.', 'お大事に is for someone who’s unwell. Just thank him!', ['odaijini']),
      ],
    }),
    says('pay', 'laisifu', 'neutral', ['はい、駅です。千五百円です。', 'hai, eki desu. sen gohyaku en desu.', 'Here’s the station. That’s 1,500 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-takai', 'とても高いです！', 'totemo takai desu!', 'That’s very expensive!', 'The meter decides the fare, so there’s no haggling in a taxi. Just pay: カードで払います.', ['totemo', 'takai', 'desu']),
      ],
    }),
    says('bye', 'laisifu', 'happy', ['はい、ありがとうございます！', 'hai, arigatō gozaimasu!', 'Thank you!'], {
      choices: [
        ok('bye-jaa', 'ありがとうございます！じゃあ、また！', 'arigatō gozaimasu! jā, mata!', 'Thank you! See you!', 'end', ['arigatou', 'jaa', 'mata']),
        ok('bye-thanks', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.', 'end', ['arigatou']),
        no('bye-konnichiwa', 'こんにちは！', 'konnichiwa!', 'Hello!', 'こんにちは is for arriving. You’re leaving: say thank you!', ['konnichiwa']),
      ],
    }),
    says('end', 'laisifu', 'waving', ['じゃあ、さようなら！', 'jā, sayōnara!', 'Bye, then!'], 'end'),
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
    says('greet', 'fongje', 'waving', ['こんにちは！何にしますか？', 'konnichiwa! nani ni shimasu ka?', 'Hello! What will you have?'], {
      choices: [
        ok('greet-tako', 'これにします！', 'kore ni shimasu!', 'I’ll have these!', 'count', ['kore', 'nishimasu']),
        ok('greet-tabetai', 'これが食べたいです。', 'kore ga tabetai desu.', 'I’d like to eat these.', 'count', ['kore', 'ga', 'tabetai', 'desu']),
        no('greet-nani', '何にしますか？', 'nani ni shimasu ka?', 'What will you have?', 'That’s her question to you! Answer with what you want and にします.', ['nani', 'nishimasu', 'ka']),
        no('greet-jouzu', 'これが上手です。', 'kore ga jōzu desu.', 'I’m good at these.', '上手 is “good at”. To order, point and say これにします.', ['kore', 'ga', 'jouzu', 'desu']),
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
    says('careful', 'fongje', 'neutral', ['はい、おいしいですよ！', 'hai, oishii desu yo!', 'Here you go, they’re good!'], {
      choices: [
        ok('careful-itadakimasu', 'いいですね！ありがとうございます！', 'ii desu ne! arigatō gozaimasu!', 'Lovely! Thank you!', 'taste', ['ii', 'desu', 'ne', 'arigatou']),
        ok('careful-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'taste', ['arigatou']),
        no('careful-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'She’s just handed you piping-hot food! Thank her: ありがとうございます.', ['samui', 'desu', 'ne']),
      ],
    }),
    says('taste', 'fongje', 'happy', ['どうですか？', 'dō desu ka?', 'How is it?'], {
      choices: [
        ok('taste-oishii', 'とてもおいしいです！', 'totemo oishii desu!', 'It’s really delicious!', 'more', ['totemo', 'oishii', 'desu']),
        ok('taste-ichiban', 'おいしい！これが一番好きです。', 'oishii! kore ga ichiban suki desu.', 'Delicious! These are my favourite.', 'more', ['oishii', 'kore', 'ga', 'ichiban', 'suki', 'desu']),
        no('taste-takai', '高すぎます。', 'takasugimasu.', 'It’s too expensive.', 'She’s asking how it tastes, not about the price!', ['takasugimasu']),
      ],
    }),
    says('more', 'fongje', 'happy', ['おにぎりも食べたいですか？', 'onigiri mo tabetai desu ka?', 'Would you like a rice ball too?'], {
      choices: [
        ok('more-yes', 'はい、食べたいです！', 'hai, tabetai desu!', 'Yes, I would!', 'pay', ['hai', 'tabetai', 'desu']),
        ok('more-no', 'いいえ、大丈夫です。ありがとうございます。', 'iie, daijōbu desu. arigatō gozaimasu.', 'No, I’m fine, thank you.', 'pay', ['iie', 'daijoubu', 'arigatou']),
        no('more-nomitai', 'はい、おにぎりが上手です。', 'hai, onigiri ga jōzu desu.', 'Yes, I’m good at rice balls.', '上手 is “good at”. She’s offering food: 食べたいです.', ['hai', 'onigiri', 'ga', 'jouzu', 'desu']),
      ],
    }),
    says('pay', 'fongje', 'neutral', ['八百円です。', 'happyaku en desu.', 'That’s 800 yen.'], {
      choices: [
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'Little street stalls usually only take cash. Pay with 現金.', ['kaado', 'deWith', 'haraimasu']),
        no('pay-yasui', 'まあまあです。', 'māmā desu.', 'It’s so-so.', 'She told you the price, not asked your opinion! Just pay: 現金で払います.', ['maamaa', 'desu']),
      ],
    }),
    says('bye', 'fongje', 'waving', ['ありがとうございます！またね！', 'arigatō gozaimasu! mata ne!', 'Thank you! See you again!'], 'end'),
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
        no('greet-mimashita', 'はい、音楽を聞きます。', 'hai, ongaku o kikimasu.', 'Yes, I listen to music.', 'She asked if you’re here to see a film (映画を見ますか). Say はい、映画を見ます.', ['hai', 'ongaku', 'o', 'kikimasu']),
      ],
    }),
    says('kind', 'ahkei', 'happy', ['どんな映画が好きですか？', 'donna eiga ga suki desu ka?', 'What kind of films do you like?'], {
      choices: [
        ok('kind-anime', '日本の映画が一番好きです。', 'nihon no eiga ga ichiban suki desu.', 'I like Japanese films best.', 'recommend', ['nihon', 'no', 'eiga', 'ga', 'ichiban', 'suki', 'desu']),
        ok('kind-funny', 'スポーツの映画が好きです。', 'supōtsu no eiga ga suki desu.', 'I like sports films.', 'recommend', ['supootsu', 'no', 'eiga', 'ga', 'suki', 'desu']),
        no('kind-ongaku', '音楽を聞きます。', 'ongaku o kikimasu.', 'I listen to music.', 'She asked what kind of films you like: …が好きです.', ['ongaku', 'o', 'kikimasu']),
      ],
    }),
    says('recommend', 'ahkei', 'happy', ['この映画はとてもいいですよ。七時からです。', 'kono eiga wa totemo ii desu yo. shichi ji kara desu.', 'This one’s really good. It starts at seven.'], {
      choices: [
        ok('recommend-sore', 'じゃあ、それにします！', 'jā, sore ni shimasu!', 'Then I’ll go for that one!', 'time', ['jaa', 'sore', 'nishimasu']),
        ok('recommend-ichimai', 'じゃあ、それをください。', 'jā, sore o kudasai.', 'That one, then, please.', 'time', ['jaa', 'sore', 'o', 'kudasai']),
        no('recommend-okimasu', '七時に帰ります。', 'shichi ji ni kaerimasu.', 'I go home at seven.', 'She said the film starts at seven. Tell her you’ll take a ticket: それにします.', ['nana', 'ji', 'niTime', 'kaerimasu']),
      ],
    }),
    says('time', 'ahkei', 'neutral', ['今、六時半です。三十分ありますよ。', 'ima, roku ji han desu. sanjuppun arimasu yo.', 'It’s half past six now. You’ve got thirty minutes.'], {
      choices: [
        ok('time-popcorn', 'じゃあ、お茶を買います！', 'jā, ocha o kaimasu!', 'Then I’ll buy some tea!', 'plans', ['jaa', 'ocha', 'o', 'kaimasu']),
        ok('time-ii', 'はい！ありがとうございます。', 'hai! arigatō gozaimasu.', 'Great! Thank you.', 'plans', ['hai', 'arigatou']),
        no('time-late', '遅れます！', 'okuremasu!', 'I’ll be late!', 'You have thirty minutes, so you won’t be late!', ['okuremasu']),
      ],
    }),
    says('plans', 'ahkei', 'happy', ['私も週末にこの映画を見ます。', 'watashi mo shūmatsu ni kono eiga o mimasu.', 'I’m going to see this film at the weekend too.'], {
      choices: [
        ok('plans-issho', 'じゃあ、今度一緒に行きましょう！', 'jā, kondo issho ni ikimashō!', 'Then let’s go together next time!', 'yes', ['jaa', 'kondo', 'issho', 'ikimashou']),
        ok('plans-hima', '土曜日は暇ですか？一緒に行きましょう！', 'doyōbi wa hima desu ka? issho ni ikimashō!', 'Are you free on Saturday? Let’s go together!', 'yes', ['doyoubi', 'wa', 'hima', 'desu', 'ka', 'issho', 'ikimashou']),
        no('plans-youji', 'ちょっと用事があります。', 'chotto yōji ga arimasu.', 'I’ve got something on.', 'That turns down an invitation, but she hasn’t invited you yet! Why not invite her: 一緒に行きましょう！', ['chotto', 'youji', 'ga', 'arimasu']),
      ],
    }),
    says('yes', 'ahkei', 'happy', ['いいですね！ぜひ！', 'ii desu ne! zehi!', 'Sounds great! I’d love to!'], { next: 'end' }),
    says('end', 'ahkei', 'waving', ['じゃあ、また今度！', 'jā, mata kondo!', 'See you next time, then! Enjoy the film!'], 'end'),
  ),
};

/** Electronics: a new phone from Shōta */
const electronicsPhone: WorldMission = {
  id: 'ja-electronics-phone',
  title: 'A New Phone',
  locationId: 'electronics',
  description: 'Tell Shōta what you want, react to the price, think it over and choose.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u22-l6',
  requiredVocabularyIds: ['sumaho', 'hoshii', 'atarashii', 'takasugimasu', 'kangaemasu', 'yappari', 'nishimasu', 'furui', 'demo'],
  startNodeId: 'greet',
  completionMessage: 'Great choice! You shopped for a phone in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahfung', 'waving', ['こんにちは！何が欲しいですか？', 'konnichiwa! nani ga hoshii desu ka?', 'Hello! What are you after?'], {
      choices: [
        ok('greet-sumaho', '新しいスマホが欲しいです。', 'atarashii sumaho ga hoshii desu.', 'I want a new smartphone.', 'show', ['atarashii', 'sumaho', 'ga', 'hoshii', 'desu']),
        ok('greet-tokei', 'スマホが欲しいです。時計も欲しいです。', 'sumaho ga hoshii desu. tokei mo hoshii desu.', 'I want a smartphone. And a watch.', 'show', ['sumaho', 'ga', 'hoshii', 'desu', 'tokei', 'mo']),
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
        ok('price-takai', '高すぎます！', 'takasugimasu!', 'That’s too expensive!', 'cheaper', ['takasugimasu']),
        ok('price-chotto', 'ちょっと高いですね…', 'chotto takai desu ne…', 'It’s a bit expensive…', 'cheaper', ['chotto', 'takai', 'desu', 'ne']),
        no('price-yasui', '安いですね！', 'yasui desu ne!', 'That’s cheap!', '120,000 yen isn’t cheap! If it’s too much, say 高すぎます.', ['yasui', 'desu', 'ne']),
      ],
    }),
    says('cheaper', 'ahfung', 'happy', ['じゃあ、これはどうですか？少し古いです。でも、六万円ですよ。', 'jā, kore wa dō desu ka? sukoshi furui desu. demo, rokuman en desu yo.', 'Then how about this one? It’s a little older. But it’s only 60,000 yen.'], {
      choices: [
        ok('cheaper-this', 'じゃあ、これにします！', 'jā, kore ni shimasu!', 'Then I’ll take this one!', 'case', ['jaa', 'kore', 'nishimasu']),
        ok('cheaper-think', 'ちょっと考えます。', 'chotto kangaemasu.', 'Let me think about it.', 'think', ['chotto', 'kangaemasu']),
        no('cheaper-ookii', '大きすぎます。', 'ookisugimasu.', 'It’s too big.', 'It’s the same size as the other one! Take it, or say you’ll think about it: ちょっと考えます.', ['ookisugimasu']),
      ],
    }),
    narrate('think', 'You walk round the shop, look at the watches, and come back to the counter. Shōta smiles.', {
      choices: [
        ok('think-yappari', 'やっぱり、これにします！', 'yappari, kore ni shimasu!', 'I’ll take this one after all!', 'case', ['yappari', 'kore', 'nishimasu']),
        no('think-kangaemasu', 'ちょっと考えます。', 'chotto kangaemasu.', 'Let me think about it.', 'You’ve already thought about it! Decide: やっぱり、これにします.', ['chotto', 'kangaemasu']),
      ],
    }),
    says('case', 'ahfung', 'happy', ['ありがとうございます！時計も欲しいですか？', 'arigatō gozaimasu! tokei mo hoshii desu ka?', 'Thank you! Would you like a watch too?'], {
      choices: [
        ok('case-yes', 'はい、黒い時計をください。', 'hai, kuroi tokei o kudasai.', 'Yes, a black watch, please.', 'end', ['hai', 'kuroi', 'tokei', 'o', 'kudasai']),
        ok('case-no', 'いいえ、大丈夫です。', 'iie, daijōbu desu.', 'No, I’m fine.', 'end', ['iie', 'daijoubu']),
        no('case-nomitai', 'はい、食べたいです。', 'hai, tabetai desu.', 'Yes, I want to eat it.', 'Crunchy again! He’s offering a watch: はい、時計をください or いいえ、大丈夫です.', ['hai', 'tabetai', 'desu']),
      ],
    }),
    says('end', 'ahfung', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'end'),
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
    says('greet', 'ahman', 'waving', ['こんにちは！今日はどうしますか？', 'konnichiwa! kyō wa dō shimasu ka?', 'Hello! What are we doing today?'], {
      choices: [
        ok('greet-sukoshi', '少し、お願いします。', 'sukoshi, onegai shimasu.', 'Just a little off, please.', 'cut', ['sukoshi', 'onegaishimasu']),
        ok('greet-mijikaku', 'すみません、少しお願いします。', 'sumimasen, sukoshi onegai shimasu.', 'Just a trim, please.', 'cut', ['sumimasen', 'sukoshi', 'onegaishimasu']),
        no('greet-nagai', '今日は暑いです。', 'kyō wa atsui desu.', 'It’s hot today.', 'True, but tell her what you’d like: 少し、お願いします.', ['kyou', 'wa', 'atsui', 'desu']),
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
        ok('fun-heta', 'はい！でも、私はカラオケが下手です。', 'hai! demo, watashi wa karaoke ga heta desu.', 'Yes! But I’m terrible at karaoke.', 'mirror', ['hai', 'demo', 'watashi', 'wa', 'karaoke', 'ga', 'heta', 'desu']),
        no('fun-tanoshii', 'はい、カラオケです。', 'hai, karaoke desu.', 'Yes, it’s karaoke.', 'She asked if it was fun: はい、楽しかったです！', ['hai', 'karaoke', 'desu']),
      ],
    }),
    says('home', 'ahman', 'happy', ['いいですね。私も週末はずっと家にいました。', 'ii desu ne. watashi mo shūmatsu wa zutto ie ni imashita.', 'That sounds nice. I stayed in all weekend too.'], { next: 'mirror' }),
    narrate('mirror', 'Mai finishes, brushes off your shoulders and holds up a mirror behind you.', { next: 'look' }),
    says('look', 'ahman', 'neutral', ['どうですか？', 'dō desu ka?', 'What do you think?'], {
      choices: [
        ok('look-sugoi', 'いいですね！ありがとうございます！', 'ii desu ne! arigatō gozaimasu!', 'Looks great! Thank you!', 'bye', ['ii', 'desu', 'ne', 'arigatou']),
        ok('look-ii', 'とてもいいです！', 'totemo ii desu!', 'It’s really good!', 'bye', ['totemo', 'ii', 'desu']),
        no('look-nagai', '少し高いです。', 'sukoshi takai desu.', 'It’s a bit expensive.', 'She’s asking about your hair, not the price! Tell her what you think: とてもいいです！', ['sukoshi', 'takai', 'desu']),
      ],
    }),
    says('bye', 'ahman', 'waving', ['ありがとうございます！また今度！', 'arigatō gozaimasu! mata kondo!', 'Thank you! See you next time!'], 'end'),
  ),
};

/** Boat pier: tickets for a trip round Enoshima with Kobayashi-san */
const pierBoat: WorldMission = {
  id: 'ja-pier-boat',
  title: 'Round the Island',
  locationId: 'pier',
  description: 'Buy a ticket for the sightseeing boat, find out when it leaves, and chat with Kobayashi-san.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u15-l5',
  requiredVocabularyIds: ['nanji', 'ichido', 'itta', 'koto', 'arimasu', 'kinou', 'ame', 'deshita', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'All aboard! You bought your boat ticket and chatted about your travels.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'cheungsaang', 'waving', ['こんにちは！何名様ですか？', 'konnichiwa! nanmei-sama desu ka?', 'Hello! How many for the boat?'], {
      choices: [
        ok('greet-hitori', 'はい、一人、お願いします。', 'hai, hitori, onegai shimasu.', 'Yes, one person, please.', 'next', ['hai', 'hitori', 'onegaishimasu']),
        ok('greet-nanji', '一人です。何時からですか？', 'hitori desu. nanji kara desu ka?', 'Just me. What time does it go?', 'next', ['hitori', 'desu', 'nanji', 'kara', 'ka']),
        no('greet-hitotsu', 'はい、一つください。', 'hai, hitotsu kudasai.', 'Yes, one thing, please.', 'For people, count with 一人, 二人: 一人、お願いします.', ['hai', 'hitotsu', 'kudasai']),
      ],
    }),
    says('next', 'cheungsaang', 'neutral', ['十時半からです。', 'jū ji han kara desu.', 'The next boat leaves at half past ten.'], {
      choices: [
        ok('next-ok', 'はい。ありがとうございます。', 'hai. arigatō gozaimasu.', 'OK. Thank you.', 'first', ['hai', 'arigatou']),
        ok('next-ii', 'いいですね！', 'ii desu ne!', 'Great!', 'first', ['ii', 'desu', 'ne']),
        no('next-okimasu', '十時半に帰ります。', 'jū ji han ni kaerimasu.', 'I go home at half past ten.', 'The boat leaves at half past ten. Just say はい: “OK.”', ['juu', 'ji', 'han', 'niTime', 'kaerimasu']),
      ],
    }),
    says('first', 'cheungsaang', 'happy', ['京都に行ったことがありますか？', 'kyōto ni itta koto ga arimasu ka?', 'Have you ever been to Kyoto? (He’s from there.)'], {
      choices: [
        ok('first-yes', 'いいえ、ありません。', 'iie, arimasen.', 'No, I haven’t.', 'weather', ['iie', 'arimasen']),
        ok('first-ichido', 'はい、一度行ったことがあります。', 'hai, ichido itta koto ga arimasu.', 'Yes, I’ve been once.', 'weather', ['hai', 'ichido', 'itta', 'koto', 'ga', 'arimasu']),
        no('first-kyoto', '京都に行きます。', 'kyōto ni ikimasu.', 'I’m going to Kyoto.', 'He asked if you’ve ever been: 行ったことがあります, or いいえ、ありません.', ['kyouto', 'niAt', 'ikimasu']),
      ],
    }),
    says('weather', 'cheungsaang', 'happy', ['今日はいい天気ですね！', 'kyō wa ii tenki desu ne!', 'Lovely weather today!'], {
      choices: [
        ok('weather-kinou', 'はい！昨日は雨でしたね。', 'hai! kinō wa ame deshita ne.', 'It is! It rained yesterday, didn’t it?', 'pay', ['hai', 'kinou', 'wa', 'ame', 'deshita', 'ne']),
        ok('weather-ii', 'はい、とてもいい天気です！', 'hai, totemo ii tenki desu!', 'Yes, it’s really lovely!', 'pay', ['hai', 'totemo', 'ii', 'tenki', 'desu']),
        no('weather-ame', 'はい、雨が降ります。', 'hai, ame ga furimasu.', 'Yes, it’s going to rain.', 'He said it’s lovely weather! Agree with him: はい、いい天気です！', ['hai', 'ame', 'ga', 'furimasu']),
      ],
    }),
    says('pay', 'cheungsaang', 'neutral', ['千二百円です。', 'sen nihyaku en desu.', 'That’s 1,200 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-mada', 'まだです。', 'mada desu.', 'Not yet.', 'まだです means you haven’t done something yet. Just pay: カードで払います.', ['mada', 'desu']),
      ],
    }),
    says('bye', 'cheungsaang', 'waving', ['じゃあ、十時半に！', 'jā, jū ji han ni!', 'See you at half past ten, then!'], 'end'),
  ),
};

/** Seafood: lunch by the sea with Daiki */
const seafoodLunch: WorldMission = {
  id: 'ja-seafood-lunch',
  title: 'Lunch by the Sea',
  locationId: 'seafood',
  description: 'Get a table, order the house ramen, and chat with Daiki about where you live.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['hitori', 'nishimasu', 'tabetai', 'ocha', 'oishii', 'doko', 'sundeimasu', 'chikai'],
  startNodeId: 'greet',
  completionMessage: 'Gochisōsama! A lovely seafood lunch, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahkeung', 'waving', ['こんにちは！何名様ですか？', 'konnichiwa! nanmeisama desu ka?', 'Hello! How many of you?'], {
      choices: [
        ok('greet-hitori', '一人です。', 'hitori desu.', 'Just me.', 'menu', ['hitori', 'desu']),
        no('greet-hitotsu', '一つです。', 'hitotsu desu.', 'One thing.', '一つ counts things. For people, it’s 一人.', ['hitotsu', 'desu']),
        no('greet-nanmei', '何名様ですか？', 'nanmeisama desu ka?', 'How many of you?', 'That’s his question! Answer it: 一人です.', ['nanmeisama', 'desu', 'ka']),
      ],
    }),
    says('menu', 'ahkeung', 'happy', ['ここはラーメンがおいしいですよ。', 'koko wa rāmen ga oishii desu yo.', 'The ramen here is really good.'], {
      choices: [
        ok('menu-shirasu', 'じゃあ、ラーメンにします！', 'jā, rāmen ni shimasu!', 'Then I’ll have the ramen!', 'drink', ['jaa', 'raamen', 'nishimasu']),
        ok('menu-tabetai', 'ラーメンが食べたいです！', 'rāmen ga tabetai desu!', 'I want to try the ramen!', 'drink', ['raamen', 'ga', 'tabetai', 'desu']),
        no('menu-heta', 'ラーメンが下手です。', 'rāmen ga heta desu.', 'I’m bad at ramen.', '下手 is “bad at” something. To order, say ラーメンにします.', ['raamen', 'ga', 'heta', 'desu']),
      ],
    }),
    says('drink', 'ahkeung', 'neutral', ['何を飲みますか？', 'nani o nomimasu ka?', 'What will you drink?'], {
      choices: [
        ok('drink-ocha', 'お茶をください。', 'ocha o kudasai.', 'Green tea, please.', 'served', ['ocha', 'o', 'kudasai']),
        ok('drink-mizu', '水をお願いします。', 'mizu o onegai shimasu.', 'Water, please.', 'served', ['mizu', 'o', 'onegaishimasu']),
        no('drink-nomimashita', 'お茶が好きですか？', 'ocha ga suki desu ka?', 'Do you like tea?', 'He asked what you’ll drink! Order: お茶をください.', ['ocha', 'ga', 'suki', 'desu', 'ka']),
      ],
    }),
    narrate('served', 'A big steaming bowl of ramen arrives, topped with tiny white fish from the bay and a little spring onion. The sea sparkles outside the window.', { next: 'taste' }),
    says('taste', 'ahkeung', 'happy', ['どうですか？', 'dō desu ka?', 'How is it?'], {
      choices: [
        ok('taste-oishii', 'とてもおいしいです！', 'totemo oishii desu!', 'It’s really delicious!', 'live', ['totemo', 'oishii', 'desu']),
        ok('taste-sugoi', 'おいしい！ラーメンが一番好きです！', 'oishii! rāmen ga ichiban suki desu!', 'Delicious! Ramen’s my favourite!', 'live', ['oishii', 'raamen', 'ga', 'ichiban', 'suki', 'desu']),
        no('taste-maamaa', 'まあまあです。', 'māmā desu.', 'It’s so-so.', 'Ouch! That would hurt his feelings. Tell him it’s delicious.', ['maamaa', 'desu']),
      ],
    }),
    says('live', 'ahkeung', 'neutral', ['どこに住んでいますか？', 'doko ni sunde imasu ka?', 'Where do you live?'], {
      choices: [
        ok('live-tokyo', '駅の近くに住んでいます。', 'eki no chikaku ni sunde imasu.', 'I live near the station.', 'near', ['eki', 'no', 'chikaku', 'niAt', 'sundeimasu']),
        ok('live-yokohama', '京都に住んでいます。', 'kyōto ni sunde imasu.', 'I live in Kyoto.', 'near', ['kyouto', 'niAt', 'sundeimasu']),
        no('live-ikimashita', '京都に行きました。', 'kyōto ni ikimashita.', 'I went to Kyoto.', 'He asked where you live: …に住んでいます.', ['kyouto', 'niAt', 'ikimashita']),
      ],
    }),
    says('near', 'ahkeung', 'happy', ['いいですね！また今度！', 'ii desu ne! mata kondo!', 'Nice! Come again some time!'], {
      choices: [
        ok('near-gochisou', 'はい！ありがとうございます！', 'hai! arigatō gozaimasu!', 'I will! Thank you!', 'end', ['hai', 'arigatou']),
        ok('near-mata', 'はい、また来ます！', 'hai, mata kimasu!', 'Yes, I’ll come again!', 'end', ['hai', 'mata', 'kimasu']),
        no('near-itadakimasu', 'こんにちは！', 'konnichiwa!', 'Hello!', 'That’s for arriving. You’re leaving: thank him!', ['konnichiwa']),
      ],
    }),
    says('end', 'ahkeung', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'end'),
  ),
};

/** Bike rental: Inoue-san's bikes */
const bikesRental: WorldMission = {
  id: 'ja-bikes-rental',
  title: 'Along the Coast',
  locationId: 'bikes',
  description: 'Rent a bike from Inoue-san for the afternoon, pick one, and chat about where you live.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u17-l5',
  requiredVocabularyIds: ['gogo', 'made', 'akai', 'aoi', 'nishimasu', 'kara', 'kirei', 'shinsetsu'],
  startNodeId: 'greet',
  completionMessage: 'Off you go! You rented a bike and got a local’s tip, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'leibaak', 'waving', ['こんにちは！何名様ですか？', 'konnichiwa! nanmeisama desu ka?', 'Hello! How many of you?'], {
      choices: [
        ok('greet-one', '一人です。お願いします。', 'hitori desu. onegai shimasu.', 'Just me, please.', 'hours', ['hitori', 'desu', 'onegaishimasu']),
        ok('greet-hitori', '一人です！', 'hitori desu!', 'Just one!', 'hours', ['hitori', 'desu']),
        no('greet-time', '二時です。', 'ni ji desu.', 'It’s two o’clock.', 'He asked how many people (何名様): 一人です.', ['ni', 'ji', 'desu']),
      ],
    }),
    says('hours', 'leibaak', 'neutral', ['何時までですか？', 'nanji made desu ka?', 'Until what time?'], {
      choices: [
        ok('hours-five', '午後五時までお願いします。', 'gogo go ji made onegai shimasu.', 'Until five p.m., please.', 'colour', ['gogo', 'go', 'ji', 'made', 'onegaishimasu']),
        ok('hours-four', '四時までです。', 'yo ji made desu.', 'Until four.', 'colour', ['yon', 'ji', 'made', 'desu']),
        no('hours-kara', '二時からです。', 'ni ji kara desu.', 'From two o’clock.', 'から is “from”. He asked until when: …までお願いします.', ['ni', 'ji', 'kara', 'desu']),
      ],
    }),
    says('colour', 'leibaak', 'happy', ['これは赤いです。あれは青いです。', 'kore wa akai desu. are wa aoi desu.', 'This one’s red. That one’s blue.'], {
      choices: [
        ok('colour-red', 'これをお願いします！', 'kore o onegai shimasu!', 'This one, please!', 'from', ['kore', 'o', 'onegaishimasu']),
        ok('colour-blue', 'あれをお願いします。', 'are o onegai shimasu.', 'That one, please.', 'from', ['are', 'o', 'onegaishimasu']),
        no('colour-white', '白いですか？', 'shiroi desu ka?', 'Is it white?', 'He only has red and blue! Choose one: これをお願いします.', ['shiroi', 'desu', 'ka']),
      ],
    }),
    says('from', 'leibaak', 'happy', ['どこに住んでいますか？', 'doko ni sunde imasu ka?', 'Where do you live?'], {
      choices: [
        ok('from-tokyo', '京都に住んでいます。', 'kyōto ni sunde imasu.', 'I live in Kyoto.', 'tip', ['kyouto', 'niAt', 'sundeimasu']),
        ok('from-near', '駅の近くのアパートに住んでいます。', 'eki no chikaku no apāto ni sunde imasu.', 'In a flat near the station.', 'tip', ['eki', 'no', 'chikaku', 'apaato', 'niAt', 'sundeimasu']),
        no('from-sumitai', '駅に行きます。', 'eki ni ikimasu.', 'I’m going to the station.', 'He asked where you live: …に住んでいます.', ['eki', 'niAt', 'ikimasu']),
      ],
    }),
    says('tip', 'leibaak', 'neutral', ['この近くは、とてもきれいですよ。', 'kono chikaku wa, totemo kirei desu yo.', 'It’s really pretty round here.'], {
      choices: [
        ok('tip-shinsetsu', 'ありがとうございます！親切ですね。', 'arigatō gozaimasu! shinsetsu desu ne.', 'Thank you! That’s kind of you.', 'bye', ['arigatou', 'shinsetsu', 'desu', 'ne']),
        ok('tip-ikimasu', 'じゃあ、そこに行きます！', 'jā, soko ni ikimasu!', 'Then that’s where I’ll go!', 'bye', ['jaa', 'soko', 'niAt', 'ikimasu']),
        no('tip-urusai', 'うるさいです。', 'urusai desu.', 'It’s noisy / Be quiet.', 'Careful: うるさい can sound like “shut up!” He’s helping you, so thank him.', ['urusai', 'desu']),
      ],
    }),
    says('bye', 'leibaak', 'waving', ['じゃあ、また五時に！', 'jā, mata go ji ni!', 'See you at five, then!'], 'end'),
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
    says('greet', 'ahching', 'waving', ['こんにちは！暑いですね！', 'konnichiwa! atsui desu ne!', 'Hello! Hot, isn’t it?'], {
      choices: [
        ok('greet-sou', 'はい！とても暑いです。', 'hai! totemo atsui desu.', 'Yes! It’s really hot.', 'order', ['hai', 'totemo', 'atsui', 'desu']),
        ok('greet-atsui', 'はい、暑いですね！', 'hai, atsui desu ne!', 'Yes, it’s hot!', 'order', ['hai', 'atsui', 'desu', 'ne']),
        no('greet-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'On a summer beach? She said it’s hot: はい、暑いですね！', ['samui', 'desu', 'ne']),
      ],
    }),
    says('order', 'ahching', 'happy', ['何を飲みますか？', 'nani o nomimasu ka?', 'What would you like to drink?'], {
      choices: [
        ok('order-kakigoori', '水をください！', 'mizu o kudasai!', 'Water, please!', 'often', ['mizu', 'o', 'kudasai']),
        ok('order-ocha', 'お茶をください。', 'ocha o kudasai.', 'A green tea, please.', 'often', ['ocha', 'o', 'kudasai']),
        no('order-shawaa', 'カラオケが好きです。', 'karaoke ga suki desu.', 'I like karaoke.', 'Fun, but she’s asking what you’d like to drink!', ['karaoke', 'ga', 'suki', 'desu']),
      ],
    }),
    says('often', 'ahching', 'neutral', ['毎日ここに来ますか？', 'mainichi koko ni kimasu ka?', 'Do you come here every day?'], {
      choices: [
        ok('often-tokidoki', 'いいえ、週末に来ます。', 'iie, shūmatsu ni kimasu.', 'No, I come at weekends.', 'hobby', ['iie', 'shuumatsu', 'niTime', 'kimasu']),
        ok('often-amari', 'はい、毎日来ます！', 'hai, mainichi kimasu!', 'Yes, every day!', 'hobby', ['hai', 'mainichi', 'kimasu']),
        no('often-kinou', '寒いです。', 'samui desu.', 'I’m cold.', 'On a hot beach? She asked if you come here every day (毎日).', ['samui', 'desu']),
      ],
    }),
    says('hobby', 'ahching', 'happy', ['趣味は何ですか？', 'shumi wa nan desu ka?', 'What do you do for fun?'], {
      choices: [
        ok('hobby-ryouri', '料理です。', 'ryōri desu.', 'Cooking.', 'music', ['ryouri', 'desu']),
        ok('hobby-supootsu', 'スポーツが好きです。', 'supōtsu ga suki desu.', 'I like sport.', 'music', ['supootsu', 'ga', 'suki', 'desu']),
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
    says('answer', 'ahching', 'happy', ['日本の音楽が一番好きです。', 'nihon no ongaku ga ichiban suki desu.', 'I like Japanese music best.'], { next: 'bye' }),
    says('bye', 'ahching', 'waving', ['いいですね！また週末に！', 'ii desu ne! mata shūmatsu ni!', 'Lovely! See you at the weekend!'], 'end'),
  ),
};

/** Hiking trail: Katō-san at the lookout */
const hikingLookout: WorldMission = {
  id: 'ja-hiking-lookout',
  title: 'The View from the Top',
  locationId: 'hiking',
  description: 'Meet Katō-san at the lookout, take in the view, ask about her day, and get directions back to the station.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u16-l5',
  requiredVocabularyIds: ['tenki', 'sugoi', 'kirei', 'mainichi', 'nanji', 'okimasu', 'hayai', 'massugu', 'shinsetsu'],
  startNodeId: 'greet',
  completionMessage: 'What a view! You chatted with a fellow walker all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'meije', 'waving', ['こんにちは！いい天気ですね。', 'konnichiwa! ii tenki desu ne.', 'Hello! Lovely weather, isn’t it?'], {
      choices: [
        ok('greet-sou', 'こんにちは！いい天気ですね！', 'konnichiwa! ii tenki desu ne!', 'Hello! It is lovely!', 'fuji', ['konnichiwa', 'ii', 'tenki', 'desu', 'ne']),
        ok('greet-ii', 'はい、とてもいい天気です！', 'hai, totemo ii tenki desu!', 'Yes, it’s really lovely!', 'fuji', ['hai', 'totemo', 'ii', 'tenki', 'desu']),
        no('greet-ame', '雨ですね。', 'ame desu ne.', 'It’s raining, isn’t it?', 'Look at that blue sky! Agree with her: いい天気ですね！', ['ame', 'desu', 'ne']),
      ],
    }),
    says('fuji', 'meije', 'happy', ['あそこを見ますか？', 'asoko o mimasu ka?', 'Do you see that, over there?'], {
      choices: [
        ok('fuji-ookii', 'はい！大きいですね！', 'hai! ōkii desu ne!', 'Yes! It’s huge!', 'every', ['hai', 'ookii', 'desu', 'ne']),
        ok('fuji-takai', 'とても高いですね！', 'totemo takai desu ne!', 'It’s so high!', 'every', ['totemo', 'takai', 'desu', 'ne']),
        no('fuji-chiisai', '小さいですね。', 'chiisai desu ne.', 'It’s small, isn’t it?', 'That’s a whole mountain! Try 大きいですね！', ['chiisai', 'desu', 'ne']),
      ],
    }),
    says('every', 'meije', 'neutral', ['私は毎日ここを歩きます。', 'watashi wa mainichi koko o arukimasu.', 'I walk up here every day.'], {
      choices: [
        ok('every-nanji', '毎日ですか！何時に起きますか？', 'mainichi desu ka! nanji ni okimasu ka?', 'Every day! What time do you get up?', 'time', ['mainichi', 'desu', 'ka', 'nanji', 'niTime', 'okimasu']),
        ok('every-sugoi', 'いいですね！いつも何時に起きますか？', 'ii desu ne! itsumo nanji ni okimasu ka?', 'That’s nice! What time do you usually get up?', 'time', ['ii', 'desu', 'ne', 'itsumo', 'nanji', 'niTime', 'okimasu']),
        no('every-copy', '私は毎日ここを歩きます。', 'watashi wa mainichi koko o arukimasu.', 'I walk up here every day.', 'That’s what she just told you about herself! Ask her about it: 何時に起きますか？', ['watashi', 'wa', 'mainichi', 'koko', 'o', 'arukimasu']),
      ],
    }),
    says('time', 'meije', 'happy', ['朝、五時に起きますよ！', 'asa, go ji ni okimasu yo!', 'I get up at five in the morning!'], {
      choices: [
        ok('time-hayai', 'はい、早いですね！私は七時に起きます。', 'hai, hayai desu ne! watashi wa shichi ji ni okimasu.', 'Yes, that’s early! I get up at seven.', 'shrine', ['hai', 'hayai', 'desu', 'ne', 'watashi', 'wa', 'nana', 'ji', 'niTime', 'okimasu']),
        ok('time-totemo', 'とても早いです！', 'totemo hayai desu!', 'Very early!', 'shrine', ['totemo', 'hayai', 'desu']),
        no('time-neru', '私は五時に寝ます。', 'watashi wa go ji ni nemasu.', 'I go to bed at five.', '寝ます is “go to bed”: at five, that would be quite a night! Say it’s early: 早いですね！', ['watashi', 'wa', 'go', 'ji', 'niTime', 'nemasu']),
      ],
    }),
    says('shrine', 'meije', 'neutral', ['駅はここからまっすぐ、それから右に曲がってください。', 'eki wa koko kara massugu, sorekara migi ni magatte kudasai.', 'For the station, go straight from here, then turn right.'], {
      choices: [
        ok('shrine-migi', 'まっすぐ、それから右ですね。ありがとうございます！', 'massugu, sorekara migi desu ne. arigatō gozaimasu!', 'Straight, then right. Thank you!', 'bye', ['massugu', 'sorekara', 'migi', 'desu', 'ne', 'arigatou']),
        ok('shrine-ikimasu', 'じゃあ、行きます！ありがとうございます。', 'jā, ikimasu! arigatō gozaimasu.', 'Then I’ll go! Thank you.', 'bye', ['jaa', 'ikimasu', 'arigatou']),
        no('shrine-hidari', '左ですか？', 'hidari desu ka?', 'Left?', 'She said 右: right. Just thank her!', ['hidari', 'desu', 'ka']),
      ],
    }),
    says('bye', 'meije', 'waving', ['じゃあ、さようなら！', 'jā, sayōnara!', 'Bye, then!'], 'end'),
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
  description: 'Pop into Sakura’s café: say hello, thank her for the water, say sorry for a spill, and say goodbye.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u1-l5',
  requiredVocabularyIds: ['konnichiwa', 'arigatou', 'sumimasen', 'daijoubu', 'kinishinaide'],
  startNodeId: 'greet',
  completionMessage: 'Your first conversation in Japanese! Hello, thank you, sorry and goodbye.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'water', ['konnichiwa']),
        no('greet-irasshaimase', 'さようなら！', 'sayōnara!', 'Goodbye!', 'さようなら is “goodbye”, but you’ve only just come in! Say こんにちは.', ['sayounara']),
        no('greet-sumimasen', 'すみません！', 'sumimasen!', 'Excuse me!', 'すみません is how you call staff over, or say sorry. She’s just said hello: say こんにちは.', ['sumimasen']),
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
        ok('leave-sayounara', 'さようなら！', 'sayōnara!', 'Goodbye!', 'bye', ['sayounara']),
        ok('leave-arigatou', 'ありがとうございます。さようなら！', 'arigatō gozaimasu. sayōnara!', 'Thank you. Goodbye!', 'bye', ['arigatou', 'sayounara']),
        no('leave-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'That’s for arriving! When you leave, say さようなら.', ['konnichiwa']),
      ],
    }),
    says('bye', 'ling', 'waving', ['ありがとうございます！さようなら！', 'arigatō gozaimasu! sayōnara!', 'Thank you! Goodbye!'], 'end'),
  ),
};

/** Café: Sakura gets to know her new regular */
const cafeRegular: WorldMission = {
  id: 'ja-cafe-regular',
  title: 'A New Regular',
  locationId: 'cafe',
  daytime: true,
  description: 'You come to Sakura’s café a lot now. Tell her your name, learn hers, and meet another regular.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u2-l4',
  requiredVocabularyIds: ['onamae', 'ken', 'desu', 'hajimemashite', 'yoroshiku', 'kochirakoso', 'hai', 'iie'],
  startNodeId: 'greet',
  completionMessage: 'Now Sakura knows your name! You introduced yourself in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'happy', ['こんにちは！ありがとうございます！', 'konnichiwa! arigatō gozaimasu!', 'Hello! Thanks for coming in again!'], {
      choices: [
        ok('greet-ieie', 'いえいえ！', 'ie ie!', 'Not at all!', 'name', ['ieie']),
        ok('greet-konnichiwa', 'こんにちは！', 'konnichiwa!', 'Hello!', 'name', ['konnichiwa']),
        no('greet-sayounara', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just come in! She’s thanking you for coming: answer いえいえ.', ['sayounara']),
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
    says('student', 'ling', 'happy', ['ケンさん、こちらはたくみさんです。', 'ken san, kochira wa takumi san desu.', 'Ken, this is Takumi. (A man with a laptop waves from the next table.)'], {
      choices: [
        ok('student-yes', 'はじめまして。ケンです。よろしくお願いします。', 'hajimemashite. ken desu. yoroshiku onegai shimasu.', 'Nice to meet you. I’m Ken.', 'me', ['hajimemashite', 'ken', 'desu', 'yoroshiku']),
        ok('student-no', 'たくみさん、はじめまして！', 'takumi san, hajimemashite!', 'Nice to meet you, Takumi!', 'me', ['takumi', 'sanHonorific', 'hajimemashite']),
        no('student-sakura', 'さくらさんです。', 'sakura san desu.', 'It’s Sakura.', 'That’s Sakura! She’s introducing Takumi: say はじめまして.', ['sanHonorific', 'desu']),
      ],
    }),
    says('me', 'kit', 'happy', ['はじめまして。たくみです。ケンさんも、よろしくお願いします！', 'hajimemashite. takumi desu. ken san mo, yoroshiku onegai shimasu!', 'Nice to meet you. I’m Takumi. Good to meet you too, Ken!'], {
      choices: [
        ok('me-kochira', 'こちらこそ、よろしくお願いします。', 'kochira koso, yoroshiku onegai shimasu.', 'Nice to meet you too.', 'bye', ['kochirakoso', 'yoroshiku']),
        ok('me-arigatou', 'ありがとうございます、さくらさん。', 'arigatō gozaimasu, sakura san.', 'Thank you, Sakura.', 'bye', ['arigatou', 'sanHonorific']),
        no('me-ken', 'たくみです。', 'takumi desu.', 'I’m Takumi.', 'That’s his name, not yours! Answer with こちらこそ, よろしくお願いします.', ['takumi', 'desu']),
      ],
    }),
    says('bye', 'ling', 'waving', ['ケンさん、さようなら！', 'ken san, sayōnara!', 'Goodbye, Ken!'], 'end'),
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
    says('come', 'kit', 'happy', ['ケンさん、こちらです。', 'ken san, kochira desu.', 'Ken, this way.'], {
      choices: [
        ok('come-hai', 'はい！', 'hai!', 'OK!', 'boss', ['hai']),
        no('come-iie', 'いいえ。', 'iie.', 'No.', 'That sounds like you won’t go with him! Say はい and follow him.', ['iie']),
      ],
    }),
    says('boss', 'kit', 'pointing', ['こちらは田中さんです。', 'kochira wa tanaka san desu.', 'This is Tanaka-san, our manager.'], {
      choices: [
        ok('boss-hajime', 'はじめまして。ケンです。よろしくお願いします。', 'hajimemashite. ken desu. yoroshiku onegai shimasu.', 'How do you do. I’m Ken. Nice to meet you.', 'card', ['hajimemashite', 'ken', 'desu', 'yoroshiku']),
        no('boss-tanaka', '田中さんですか？', 'tanaka san desu ka?', 'Are you Tanaka-san?', 'Takumi has just told you who she is! Introduce yourself: はじめまして…', ['sanHonorific', 'desu', 'ka']),
        no('boss-hi', 'こんにちは、田中！', 'konnichiwa, tanaka!', 'Hi, Tanaka!', 'Never drop the さん, especially for your manager! And a first meeting starts with はじめまして.', ['konnichiwa']),
      ],
    }),
    narrate('card', 'Tanaka-san bows slightly and holds out her business card (meishi) with both hands.', {
      choices: [
        ok('card-thanks', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you. (Take it with both hands and a small bow.)', 'man', ['arigatou']),
        ok('card-sumimasen', 'すみません、ありがとうございます。', 'sumimasen, arigatō gozaimasu.', 'Oh, thank you very much.', 'man', ['sumimasen', 'arigatou']),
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
    says('yamamoto', 'kit', 'happy', ['山本さんです。', 'yamamoto san desu.', 'That’s Yamamoto-san.'], {
      choices: [
        ok('yamamoto-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'bye', ['arigatou']),
        no('yamamoto-sorry', 'ごめんなさい。', 'gomen nasai.', 'Sorry.', 'Nothing to say sorry for! He’s helped you: thank him.', ['gomennasai']),
      ],
    }),
    says('bye', 'kit', 'waving', ['いえいえ！', 'ie ie!', 'Not at all!'], 'end'),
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
        ok('lunch-madatabete', 'まだです。', 'mada desu.', 'Not yet.', 'which', ['mada', 'desu']),
        no('lunch-asa', '朝ご飯を食べます。', 'asagohan o tabemasu.', 'I eat breakfast.', 'He asked about lunch (昼ご飯), and whether you’ve had it yet: まだです.', ['asagohan', 'o', 'tabemasu']),
      ],
    }),
    says('which', 'kit', 'neutral', ['ラーメンですか？おにぎりですか？', 'rāmen desu ka? onigiri desu ka?', 'Ramen? Or rice balls?'], {
      choices: [
        ok('which-ramen', 'ラーメンを食べます！', 'rāmen o tabemasu!', 'Ramen!', 'ramen', ['raamen', 'o', 'tabemasu']),
        ok('which-onigiri', 'おにぎりを食べます。', 'onigiri o tabemasu.', 'Rice balls.', 'konbini', ['onigiri', 'o', 'tabemasu']),
        no('which-hai', 'はい。', 'hai.', 'Yes.', 'He’s asking which one! Choose: ラーメンを食べます, or おにぎりを食べます.', ['hai']),
      ],
    }),
    says('ramen', 'kit', 'happy', ['あそこのラーメンはとてもおいしいですよ。', 'asoko no rāmen wa totemo oishii desu yo.', 'The ramen over there is really good.'], { next: 'time' }),
    says('konbini', 'kit', 'happy', ['おにぎりも、とてもおいしいですよ！', 'onigiri mo, totemo oishii desu yo!', 'Rice balls are really good too!'], { next: 'time' }),
    says('time', 'kit', 'neutral', ['何時に行きますか？', 'nanji ni ikimasu ka?', 'What time shall we go?'], {
      choices: [
        ok('time-twelve', '十二時半に行きます。', 'jūni ji han ni ikimasu.', 'Let’s go at half past twelve.', 'bye', ['juu', 'ni', 'ji', 'han', 'niTime', 'ikimasu']),
        ok('time-one', '一時に行きますか？', 'ichi ji ni ikimasu ka?', 'Shall we go at one?', 'one', ['ichi', 'ji', 'niTime', 'ikimasu', 'ka']),
        no('time-kinou', '朝ご飯を食べました。', 'asagohan o tabemashita.', 'I had breakfast.', 'He’s asking what time you’ll go. Pick a time: 十二時半に行きます.', ['asagohan', 'o', 'tabemashita']),
      ],
    }),
    says('one', 'kit', 'happy', ['はい！一時に！', 'hai! ichi ji ni!', 'Sure! One o’clock, then!'], 'end'),
    says('bye', 'kit', 'waving', ['はい、十二時半に！', 'hai, jūni ji han ni!', 'OK, half past twelve, then!'], 'end'),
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
    says('greet', 'meije', 'waving', ['おはようございます！今日はどこに行きますか？', 'ohayō gozaimasu! kyō wa doko ni ikimasu ka?', 'Good morning! Where are you off to today?'], {
      choices: [
        ok('greet-hai', 'あそこに行きます！', 'asoko ni ikimasu!', 'Up there! (You point at the mountain.)', 'weather', ['asoko', 'niAt', 'ikimasu']),
        ok('greet-tenki', 'はい！いい天気ですね。', 'hai! ii tenki desu ne.', 'Yes! Lovely weather, isn’t it?', 'weather', ['hai', 'ii', 'tenki', 'desu', 'ne']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just met her! Tell her where you’re going.', ['sayounara']),
      ],
    }),
    says('weather', 'meije', 'neutral', ['今は晴れですね。でも、一時から雨が降りますよ。', 'ima wa hare desu ne. demo, ichi ji kara ame ga furimasu yo.', 'It’s sunny now. But it’ll rain from one o’clock.'], {
      choices: [
        ok('weather-hontou', '今日は雨ですか？', 'kyō wa ame desu ka?', 'Rain today?', 'umbrella', ['kyou', 'wa', 'ame', 'desu', 'ka']),
        ok('weather-ee', '雨ですか？', 'ame desu ka?', 'Rain?', 'umbrella', ['ame', 'desu', 'ka']),
        no('weather-hare', 'いい天気ですね！', 'ii tenki desu ne!', 'Lovely weather!', 'She’s just told you it’ll rain later (雨が降ります)! Sound a bit worried.', ['ii', 'tenki', 'desu', 'ne']),
      ],
    }),
    says('umbrella', 'meije', 'neutral', ['傘はありますか？', 'kasa wa arimasu ka?', 'Have you got an umbrella?'], {
      choices: [
        ok('umbrella-yes', 'はい、あります。', 'hai, arimasu.', 'Yes, I have.', 'tip', ['hai', 'arimasu']),
        ok('umbrella-no', 'いいえ…', 'iie…', 'No…', 'lend', ['iie']),
        no('umbrella-kaze', '風が強いです。', 'kaze ga tsuyoi desu.', 'It’s windy.', 'She asked if you have an umbrella: はい、あります, or いいえ.', ['kaze', 'ga', 'tsuyoi', 'desu']),
      ],
    }),
    says('lend', 'meije', 'happy', ['私は傘が二つあります。一つ、ケンさんに！', 'watashi wa kasa ga futatsu arimasu. hitotsu, ken san ni!', 'I’ve got two umbrellas. One’s for you, Ken!'], {
      choices: [
        ok('lend-thanks', 'すみません、ありがとうございます！', 'sumimasen, arigatō gozaimasu!', 'That’s so kind, thank you!', 'tip', ['sumimasen', 'arigatou']),
        no('lend-kekkou', 'いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.', 'You’ll get soaked! In Japan people often refuse once to be polite, but take it: すみません、ありがとうございます.', ['iie', 'kekkou']),
      ],
    }),
    says('tip', 'meije', 'neutral', ['あそこは暑いですよ。水を持って行きますか？', 'asoko wa atsui desu yo. mizu o motte ikimasu ka?', 'It’s hot up there. Are you taking water?'], {
      choices: [
        ok('tip-wakarimashita', 'はい、水を持って行きます。', 'hai, mizu o motte ikimasu.', 'Yes, I’m taking water.', 'bye', ['hai', 'mizu', 'o', 'motteikimasu']),
        ok('tip-arimasu', '水は二つあります。大丈夫です！', 'mizu wa futatsu arimasu. daijōbu desu!', 'I’ve got two bottles of water. I’ll be fine!', 'bye', ['mizu', 'wa', 'arimasu', 'daijoubu']),
        no('tip-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'She said it’s hot (暑い) at the top! Tell her you’ll take water.', ['samui', 'desu', 'ne']),
      ],
    }),
    says('bye', 'meije', 'waving', ['さようなら！', 'sayōnara!', 'Goodbye, and take care!'], 'end'),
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
    says('greet', 'cheungsaang', 'neutral', ['すみません、今日は台風です。休みです。', 'sumimasen, kyō wa taifū desu. yasumi desu.', 'Sorry, there’s a typhoon today. No boats: we’re closed.'], {
      choices: [
        ok('greet-hontou', '今日は休みですか？', 'kyō wa yasumi desu ka?', 'Closed today?', 'wind', ['kyou', 'wa', 'yasumi', 'desu', 'ka']),
        ok('greet-taifuu', '台風ですか！', 'taifū desu ka!', 'A typhoon!', 'wind', ['taifuu', 'desu', 'ka']),
        no('greet-ticket', '一つください。', 'hitotsu kudasai.', 'One ticket, please.', 'There are no boats today because of the typhoon (台風)! React to the news first.', ['kudasai']),
      ],
    }),
    says('wind', 'cheungsaang', 'neutral', ['はい。今から風がとても強いです。', 'hai. ima kara kaze ga totemo tsuyoi desu.', 'Yes. The wind is getting very strong from now on.'], {
      choices: [
        ok('wind-ashita', '明日は大丈夫ですか？', 'ashita wa daijōbu desu ka?', 'Will it be OK tomorrow?', 'tomorrow', ['ashita', 'wa', 'daijoubu', 'ka']),
        ok('wind-ashita-fune', '明日も休みですか？', 'ashita mo yasumi desu ka?', 'Are you closed tomorrow too?', 'tomorrow', ['ashita', 'mo', 'yasumi', 'desu', 'ka']),
        no('wind-umi', '今からあそこに行きます！', 'ima kara asoko ni ikimasu!', 'I’m going out there now!', 'Not in a typhoon! Ask about tomorrow instead: 明日は大丈夫ですか？', ['ima', 'kara', 'asoko', 'niAt', 'ikimasu']),
      ],
    }),
    says('tomorrow', 'cheungsaang', 'happy', ['明日は晴れですよ。九時からです。', 'ashita wa hare desu yo. ku ji kara desu.', 'It’ll be sunny tomorrow. Boats run from nine.'], {
      choices: [
        ok('tomorrow-yokatta', 'ありがとうございます！明日また来ます。', 'arigatō gozaimasu! ashita mata kimasu.', 'Thank you! I’ll come back tomorrow.', 'home', ['arigatou', 'ashita', 'mata', 'kimasu']),
        ok('tomorrow-kuji', '九時からですか。ありがとうございます。', 'ku ji kara desu ka. arigatō gozaimasu.', 'From nine. Thank you.', 'home', ['kyuu', 'ji', 'kara', 'desu', 'ka', 'arigatou']),
        no('tomorrow-ame', '明日は雨ですね。', 'ashita wa ame desu ne.', 'It’ll rain tomorrow, then.', 'He said tomorrow will be sunny (晴れ)!', ['ashita', 'wa', 'ame', 'desu', 'ne']),
      ],
    }),
    says('home', 'cheungsaang', 'neutral', ['今日はすぐ家に帰りますか？', 'kyō wa sugu ie ni kaerimasu ka?', 'Are you heading straight home today?'], {
      choices: [
        ok('home-kaerimasu', 'はい、すぐ帰ります。', 'hai, sugu kaerimasu.', 'Yes, I’ll go straight home.', 'bye', ['hai', 'sugu', 'kaerimasu']),
        ok('home-thanks', 'ありがとうございます。小林さんも！', 'arigatō gozaimasu. kobayashi san mo!', 'Thank you. You too, Kobayashi-san!', 'bye', ['arigatou', 'sanHonorific', 'mo']),
        no('home-karaoke', 'いいえ、あそこに行きます！', 'iie, asoko ni ikimasu!', 'No, I’m going over there!', 'Everyone stays in when a typhoon comes. Tell him you’ll go home: すぐ帰ります.', ['iie', 'asoko', 'niAt', 'ikimasu']),
      ],
    }),
    says('bye', 'cheungsaang', 'waving', ['はい、また明日！', 'hai, mata ashita!', 'OK, see you tomorrow!'], 'end'),
  ),
};

/** Pharmacy: a bad cold, and how to take the medicine */
const pharmacyFever: WorldMission = {
  id: 'ja-pharmacy-fever',
  title: 'A Bad Cold',
  locationId: 'pharmacy',
  description: 'Tell Takahashi-san about your cough and fever, and find out how often to take the medicine.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u12-l5',
  requiredVocabularyIds: ['kazeCold', 'hikimashita', 'netsu', 'seki', 'demasu', 'kusuri', 'ichinichi', 'kai', 'odaijini'],
  startNodeId: 'greet',
  completionMessage: 'Get well soon! You explained what was wrong, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'wongsaang', 'neutral', ['こんにちは。気分が悪いですか？', 'konnichiwa. kibun ga warui desu ka?', 'Hello. Not feeling well?'], {
      choices: [
        ok('greet-kaze', '風邪をひきました。', 'kaze o hikimashita.', 'I’ve caught a cold.', 'symptoms', ['kazeCold', 'o', 'hikimashita']),
        ok('greet-atama', '頭が痛いです。', 'atama ga itai desu.', 'I’ve got a headache.', 'symptoms', ['atama', 'ga', 'itai', 'desu']),
        no('greet-genki', '元気です！', 'genki desu!', 'I’m fine!', 'Then why are you at the pharmacy? Tell him what’s wrong.', ['genki', 'desu']),
      ],
    }),
    says('symptoms', 'wongsaang', 'neutral', ['せきは出ますか？熱は？', 'seki wa demasu ka? netsu wa?', 'Have you got a cough? A temperature?'], {
      choices: [
        ok('symptoms-both', 'はい、せきが出ます。熱もあります。', 'hai, seki ga demasu. netsu mo arimasu.', 'Yes, I’m coughing. I’ve got a temperature too.', 'medicine', ['hai', 'seki', 'ga', 'demasu', 'netsu', 'mo', 'arimasu']),
        ok('symptoms-cough', 'はい、せきが出ます。', 'hai, seki ga demasu.', 'Yes, I’m coughing.', 'medicine', ['hai', 'seki', 'ga', 'demasu']),
        no('symptoms-ii', '頭がいいです。', 'atama ga ii desu.', 'I’m clever.', 'Careful! 頭がいい means “clever”. A headache is 頭が痛い. And he asked about a cough and fever.', ['atama', 'ga', 'ii', 'desu']),
      ],
    }),
    says('medicine', 'wongsaang', 'neutral', ['この薬を一日三回飲みます。', 'kono kusuri o ichinichi sankai nomimasu.', 'You take this medicine three times a day.'], {
      choices: [
        ok('medicine-ok', '一日三回ですね。', 'ichinichi sankai desu ne.', 'Three times a day, right.', 'pay', ['ichinichi', 'san', 'kai', 'desu', 'ne']),
        ok('medicine-shokugo', '三回ですね。ありがとうございます。', 'sankai desu ne. arigatō gozaimasu.', 'Three times. Thank you.', 'pay', ['san', 'kai', 'desu', 'ne', 'arigatou']),
        no('medicine-taberu', '薬を三回食べます。', 'kusuri o sankai tabemasu.', 'I’ll eat the medicine three times.', 'In Japanese you “drink” medicine, even pills: 薬を飲みます.', ['kusuri', 'o', 'tabemasu']),
      ],
    }),
    says('pay', 'wongsaang', 'neutral', ['千二百円です。', 'sen nihyaku en desu.', 'That’s 1,200 yen.'], {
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
    says('greet', 'grandma', 'neutral', ['せきが出ますね。風邪？', 'seki ga demasu ne. kaze?', 'You’re coughing. Have you got a cold?'], {
      choices: [
        ok('greet-kaze', 'はい、風邪をひきました。', 'hai, kaze o hikimashita.', 'Yes, I’ve caught a cold.', 'fever', ['hai', 'kazeCold', 'o', 'hikimashita']),
        ok('greet-chotto', '少し気分が悪いです。', 'sukoshi kibun ga warui desu.', 'I feel a bit unwell.', 'fever', ['sukoshi', 'kibun', 'ga', 'warui', 'desu']),
        no('greet-genki', 'いいえ、元気です！', 'iie, genki desu!', 'No, I’m fine!', 'You can’t fool Grandma: she can hear you coughing! Tell her: 風邪をひきました.', ['iie', 'genki', 'desu']),
      ],
    }),
    says('fever', 'grandma', 'neutral', ['熱は？', 'netsu wa?', 'Have you got a temperature?'], {
      choices: [
        ok('fever-sukoshi', '少しあります。', 'sukoshi arimasu.', 'A little.', 'okayu', ['sukoshi', 'arimasu']),
        ok('fever-atama', 'いいえ。でも、頭が痛いです。', 'iie. demo, atama ga itai desu.', 'No. But I’ve got a headache.', 'okayu', ['iie', 'atama', 'ga', 'itai', 'desu']),
        no('fever-atsui', '暑いですね。', 'atsui desu ne.', 'It’s hot, isn’t it?', '暑い is hot weather. She asked about a temperature: 熱.', ['atsui', 'desu', 'ne']),
      ],
    }),
    says('okayu', 'grandma', 'happy', ['ご飯ですよ。食べますか？', 'gohan desu yo. tabemasu ka?', 'Here’s some rice porridge. Will you have some?'], {
      choices: [
        ok('okayu-itadakimasu', 'はい、食べます！', 'hai, tabemasu!', 'Yes, please!', 'eat', ['hai', 'tabemasu']),
        ok('okayu-thanks', 'ありがとうございます、おばあちゃん。', 'arigatō gozaimasu, obāchan.', 'Thanks, Grandma.', 'eat', ['arigatou']),
        no('okayu-gochisou', 'いいえ、結構です。', 'iie, kekkō desu.', 'No, thank you.', 'Grandma made it just for you! Say はい、食べます.', ['iie', 'kekkou']),
      ],
    }),
    narrate('eat', 'Grandma’s okayu is soft and warm, with a red pickled plum (umeboshi) on top: what every Japanese grandma makes for a cold.', {
      choices: [
        ok('eat-gochisou', 'とてもおいしいです！ありがとうございます。', 'totemo oishii desu! arigatō gozaimasu.', 'It’s really delicious! Thank you.', 'rest', ['totemo', 'oishii', 'desu', 'arigatou']),
        no('eat-itadakimasu', 'まあまあです。', 'māmā desu.', 'It’s so-so.', 'Ouch! That would hurt her feelings. Tell her it’s delicious: おいしいです.', ['maamaa', 'desu']),
      ],
    }),
    says('rest', 'grandma', 'neutral', ['今日はゆっくり休みますか？', 'kyō wa yukkuri yasumimasu ka?', 'Will you have a good rest today?'], {
      choices: [
        ok('rest-hai', 'はい、ゆっくり休みます。', 'hai, yukkuri yasumimasu.', 'Yes, I’ll have a good rest.', 'bye', ['hai', 'yukkuri', 'yasumimasu']),
        no('rest-karaoke', '今から駅に行きます！', 'ima kara eki ni ikimasu!', 'I’m off to the station now!', 'With a cold? Grandma won’t like that! Tell her you’ll rest: ゆっくり休みます.', ['ima', 'kara', 'eki', 'niAt', 'ikimasu']),
      ],
    }),
    says('bye', 'grandma', 'happy', ['お大事に。', 'odaiji ni.', 'Get well soon.'], 'end'),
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
    says('greet', 'chanbaak', 'waving', ['おはようございます！ケンさんもしますか？', 'ohayō gozaimasu! ken san mo shimasu ka?', 'Morning! Joining in the radio exercises too, Ken?'], {
      choices: [
        ok('greet-hai', 'はい！お願いします。', 'hai! onegai shimasu.', 'Yes! Count me in.', 'exercise', ['hai', 'onegaishimasu']),
        ok('greet-issho', 'はい、します！', 'hai, shimasu!', 'Yes, I’ll join in!', 'exercise', ['hai', 'shimasu']),
        no('greet-konbanwa', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just arrived! Say おはようございます, or just answer はい.', ['sayounara']),
      ],
    }),
    narrate('exercise', 'A cheerful piano tune comes from a little radio on the bench, and everyone stretches and swings their arms in time. People all over Japan have done these same exercises every morning since 1928.', { next: 'sport' }),
    says('sport', 'chanbaak', 'happy', ['ケンさんは、スポーツが好きですか？', 'ken san wa, supōtsu ga suki desu ka?', 'Do you like sport, Ken?'], {
      choices: [
        ok('sport-soccer', 'はい、スポーツが好きです。', 'hai, supōtsu ga suki desu.', 'Yes, I like sport.', 'music', ['hai', 'supootsu', 'ga', 'suki', 'desu']),
        ok('sport-amari', 'いいえ、スポーツは下手です。', 'iie, supōtsu wa heta desu.', 'No, I’m bad at sport.', 'music', ['iie', 'supootsu', 'wa', 'heta', 'desu']),
        no('sport-ryouri', '料理が上手です。', 'ryōri ga jōzu desu.', 'I’m good at cooking.', 'Nice, but he asked if you like sport: はい or いいえ.', ['ryouri', 'ga', 'jouzu', 'desu']),
      ],
    }),
    says('music', 'chanbaak', 'happy', ['私は日本の音楽を聞きます。ケンさんはどんな音楽を聞きますか？', 'watashi wa nihon no ongaku o kikimasu. ken san wa donna ongaku o kikimasu ka?', 'I listen to Japanese music. What kind of music do you listen to?'], {
      choices: [
        ok('music-anime', '私も日本の音楽を聞きます。', 'watashi mo nihon no ongaku o kikimasu.', 'I listen to Japanese music too.', 'karaoke', ['watashi', 'mo', 'nihon', 'no', 'ongaku', 'o', 'kikimasu']),
        ok('music-amari', '映画の音楽が好きです。', 'eiga no ongaku ga suki desu.', 'I like film music.', 'karaoke', ['eiga', 'no', 'ongaku', 'ga', 'suki', 'desu']),
        no('music-eiga', '映画を見ます。', 'eiga o mimasu.', 'I watch films.', 'He asked about music (音楽) you listen to: …を聞きます.', ['eiga', 'o', 'mimasu']),
      ],
    }),
    says('karaoke', 'chanbaak', 'happy', ['カラオケは好きですか？上手ですか？', 'karaoke wa suki desu ka? jōzu desu ka?', 'Do you like karaoke? Are you a good singer?'], {
      choices: [
        ok('karaoke-madamada', 'いいえ、まだまだです。', 'iie, madamada desu.', 'Oh no, not really.', 'bye', ['iie', 'madamada']),
        ok('karaoke-heta', '好きです！でも、下手です。', 'suki desu! demo, heta desu.', 'I love it! But I’m terrible.', 'bye', ['suki', 'desu', 'demo', 'heta']),
        no('karaoke-jouzu', 'はい、とても上手です！', 'hai, totemo jōzu desu!', 'Yes, I’m very good!', 'In Japanese, saying you’re very good at something sounds like showing off. Be modest: まだまだです.', ['hai', 'totemo', 'jouzu', 'desu']),
      ],
    }),
    says('bye', 'chanbaak', 'waving', ['はい、また明日！', 'hai, mata ashita!', 'OK, see you tomorrow!'], 'end'),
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
    says('greet', 'leibaak', 'waving', ['こんにちは！今日は何名様ですか？', 'konnichiwa! kyō wa nanmei-sama desu ka?', 'Hello! How many of you today?'], {
      choices: [
        ok('greet-futari', '二人です。', 'futari desu.', 'Two of us.', 'often', ['futari', 'desu']),
        ok('greet-tomodachi', '友だちと二人です。', 'tomodachi to futari desu.', 'Two: me and a friend.', 'often', ['tomodachi', 'to', 'futari', 'desu']),
        no('greet-futatsu', '二つです。', 'futatsu desu.', 'Two (things).', '二つ counts things. For people, use 一人, 二人.', ['futatsu', 'desu']),
      ],
    }),
    says('often', 'leibaak', 'neutral', ['週末は、何をしますか？', 'shūmatsu wa, nani o shimasu ka?', 'What do you do at weekends?'], {
      choices: [
        ok('often-yoku', '友だちとカラオケに行きます。', 'tomodachi to karaoke ni ikimasu.', 'I go to karaoke with friends.', 'hobby', ['tomodachi', 'to', 'karaoke', 'niAt', 'ikimasu']),
        ok('often-hajimete', '映画を見ます。', 'eiga o mimasu.', 'I watch films.', 'hobby', ['eiga', 'o', 'mimasu']),
        no('often-getsuyou', '週末は月曜日です。', 'shūmatsu wa getsuyōbi desu.', 'The weekend is Monday.', 'Not quite: Monday isn’t the weekend! He’s asking what you do at weekends.', ['shuumatsu', 'wa', 'getsuyoubi', 'desu']),
      ],
    }),
    says('hobby', 'leibaak', 'happy', ['いいですね。趣味は何ですか？', 'ii desu ne. shumi wa nan desu ka?', 'Nice. What are your hobbies?'], {
      choices: [
        ok('hobby-ryouri', '料理です。週末に料理をします。', 'ryōri desu. shūmatsu ni ryōri o shimasu.', 'Cooking. I cook at weekends.', 'price', ['ryouri', 'desu', 'shuumatsu', 'o', 'shimasu']),
        ok('hobby-eiga', '音楽です。毎日聞きます。', 'ongaku desu. mainichi kikimasu.', 'Music. I listen every day.', 'price', ['ongaku', 'desu', 'mainichi', 'kikimasu']),
        no('hobby-hai', 'はい、趣味です。', 'hai, shumi desu.', 'Yes, it’s a hobby.', 'He asked what your hobbies are (何ですか), so はい doesn’t answer it. Name one: 料理です.', ['hai', 'shumi', 'desu']),
      ],
    }),
    says('price', 'leibaak', 'happy', ['いいですね！二人で千円です。', 'ii desu ne! futari de sen en desu.', 'Nice! For two of you, that’s 1,000 yen.'], {
      choices: [
        ok('price-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('price-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('price-takai', '高いです！', 'takai desu!', 'That’s expensive!', 'The prices are on the board, and shops in Japan don’t haggle. Just pay: カードで払います.', ['takai', 'desu']),
      ],
    }),
    says('bye', 'leibaak', 'waving', ['ありがとうございます！さようなら！', 'arigatō gozaimasu! sayōnara!', 'Thank you! Have a good ride!'], 'end'),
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
    says('invite', 'ahyan', 'happy', ['ケンさん、金曜日、暇ですか？一緒にご飯はどう？', 'ken san, kinyōbi, hima desu ka? issho ni gohan wa dō?', 'Ken, are you free on Friday? How about dinner together?'], {
      choices: [
        ok('invite-chotto', 'すみません、金曜日はちょっと…', 'sumimasen, kinyōbi wa chotto…', 'Sorry, Friday’s a bit…', 'change', ['sumimasen', 'kinyoubi', 'wa', 'chotto']),
        ok('invite-youji', '金曜日はちょっと用事があります。', 'kinyōbi wa chotto yōji ga arimasu.', 'I’ve got something on on Friday.', 'change', ['kinyoubi', 'wa', 'chotto', 'youji', 'ga', 'arimasu']),
        no('invite-ikimasen', 'いいえ、行きません。', 'iie, ikimasen.', 'No, I won’t go.', 'That sounds very cold in Japanese! A polite no trails off: 金曜日はちょっと…', ['iie', 'ikimasen']),
      ],
    }),
    says('change', 'ahyan', 'neutral', ['残念。じゃあ、土曜日はどう？', 'zannen. jā, doyōbi wa dō?', 'What a shame. How about Saturday, then?'], {
      choices: [
        ok('change-zehi', '土曜日は大丈夫です。ぜひ！', 'doyōbi wa daijōbu desu. zehi!', 'Saturday’s fine. I’d love to!', 'time', ['doyoubi', 'wa', 'daijoubu', 'zehi']),
        ok('change-ii', 'いいですね！土曜日、行きましょう。', 'ii desu ne! doyōbi, ikimashō.', 'Sounds good! Let’s go on Saturday.', 'time', ['ii', 'desu', 'ne', 'doyoubi', 'ikimashou']),
        no('change-zannen', '残念です。', 'zannen desu.', 'What a shame.', 'She’s offering another day! Answer about Saturday: 土曜日は大丈夫です.', ['zannen', 'desu']),
      ],
    }),
    says('time', 'ahyan', 'happy', ['何時に会いましょうか？', 'nanji ni aimashō ka?', 'What time shall we meet?'], {
      choices: [
        ok('time-seven', '七時はどうですか？', 'shichi ji wa dō desu ka?', 'How about seven?', 'where', ['nana', 'ji', 'wa', 'dou', 'desu', 'ka']),
        ok('time-sixhalf', '六時半に会いましょう。', 'roku ji han ni aimashō.', 'Let’s meet at half past six.', 'where', ['roku', 'ji', 'han', 'niTime', 'aimashou']),
        no('time-okimasu', '七時に帰ります。', 'shichi ji ni kaerimasu.', 'I go home at seven.', 'That’s when you go home! She’s asking when to meet for dinner.', ['nana', 'ji', 'niTime', 'kaerimasu']),
      ],
    }),
    says('where', 'ahyan', 'neutral', ['じゃあ、駅の前で会いましょう。', 'jā, eki no mae de aimashō.', 'Let’s meet in front of the station, then.'], {
      choices: [
        ok('where-kaisatsu', '駅の前ですね。はい！', 'eki no mae desu ne. hai!', 'In front of the station. OK!', 'bye', ['eki', 'no', 'mae', 'desu', 'ne', 'hai']),
        ok('where-hai', 'はい、いいですよ。', 'hai, ii desu yo.', 'Yes, sure.', 'bye', ['hai', 'ii', 'desu', 'yo']),
        no('where-okuremasu', '十分遅れます。', 'juppun okuremasu.', 'I’ll be ten minutes late.', 'You haven’t even set off yet! Agree to meet in front of the station.', ['juppun', 'okuremasu']),
      ],
    }),
    says('bye', 'ahyan', 'waving', ['じゃあ、土曜日に！', 'jā, doyōbi ni!', 'See you on Saturday, then!'], 'end'),
  ),
};

/** Restaurant: no booking, so your name goes on the list */
const restaurantWait: WorldMission = {
  id: 'ja-restaurant-wait',
  title: 'A Table for Two',
  locationId: 'dimsum',
  description: 'The restaurant is full and you haven’t booked. Tell Satō-san how many you are, and wait your turn.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u24-l5',
  requiredVocabularyIds: ['nanmeisama', 'futari', 'juppun', 'daijoubu', 'onamae', 'onegaishimasu', 'arigatou'],
  startNodeId: 'greet',
  completionMessage: 'Worth the wait! You got a table at a busy Tokyo restaurant.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'leungje', 'waving', ['こんにちは！何名様ですか？', 'konnichiwa! nanmeisama desu ka?', 'Hello! How many of you?'], {
      choices: [
        ok('greet-futari', '二人です。', 'futari desu.', 'Two.', 'booking', ['futari', 'desu']),
        ok('greet-nimei', '友だちと二人です。', 'tomodachi to futari desu.', 'Two: me and a friend.', 'booking', ['tomodachi', 'to', 'futari', 'desu']),
        no('greet-futatsu', '二つです。', 'futatsu desu.', 'Two (things).', 'People aren’t counted with つ. Say 二人.', ['futatsu', 'desu']),
      ],
    }),
    says('booking', 'leungje', 'neutral', ['予約はありますか？', 'yoyaku wa arimasu ka?', 'Do you have a booking?'], {
      choices: [
        ok('booking-no', 'いいえ、ありません。', 'iie, arimasen.', 'No, we don’t.', 'full', ['iie', 'arimasen']),
        ok('booking-sumimasen', 'すみません、予約はありません。', 'sumimasen, yoyaku wa arimasen.', 'Sorry, we haven’t booked.', 'full', ['sumimasen', 'yoyaku', 'wa', 'arimasen']),
        no('booking-ramen', 'はい、ラーメンです。', 'hai, rāmen desu.', 'Yes, ramen.', 'She’s asking about a booking (予約), not your order. You haven’t booked: いいえ、ありません.', ['hai', 'raamen', 'desu']),
      ],
    }),
    says('full', 'leungje', 'neutral', ['すみません。今、ちょっと…。三十分待ちますが、大丈夫ですか？', 'sumimasen. ima, chotto…. sanjuppun machimasu ga, daijōbu desu ka?', 'I’m terribly sorry, we’re full right now. It’s about a thirty-minute wait. Is that all right?'], {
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
    says('seat', 'leungje', 'happy', ['ケンさん、どうぞ！こちらです。', 'ken san, dōzo! kochira desu.', 'Ken, come on in! This way, please.'], {
      choices: [
        ok('seat-thanks', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.', 'bye', ['arigatou']),
        no('seat-itadakimasu', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'Nothing’s gone wrong! Thank her for showing you in.', ['gomennasai']),
      ],
    }),
    says('bye', 'leungje', 'happy', ['ゆっくりどうぞ。', 'yukkuri dōzo.', 'Please take your time and enjoy.'], 'end'),
  ),
};

/** Hair salon: Mai's monjayaki, and things you've done */
const salonChat: WorldMission = {
  id: 'ja-salon-chat',
  title: 'Have You Ever…?',
  locationId: 'salon',
  description: 'Mai chats while she cuts your hair: places you’ve been, how your weekend was, and karaoke.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u15-l5',
  requiredVocabularyIds: ['koto', 'arimasu', 'ichido', 'arimasen', 'tanoshikatta', 'ikimashita', 'kinou', 'shuumatsu'],
  startNodeId: 'greet',
  completionMessage: 'Looking good! You talked about things you’ve done, all in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahman', 'happy', ['昨日、京都に行きました！ケンさんは京都に行ったことがありますか？', 'kinō, kyōto ni ikimashita! ken san wa kyōto ni itta koto ga arimasu ka?', 'I went to Kyoto yesterday! Have you ever been to Kyoto?'], {
      choices: [
        ok('greet-ichido', 'はい、一度あります！', 'hai, ichido arimasu!', 'Yes, once!', 'weekend', ['hai', 'ichido', 'arimasu']),
        ok('greet-nai', 'いいえ、ありません。', 'iie, arimasen.', 'No, I haven’t.', 'weekend', ['iie', 'arimasen']),
        no('greet-tabemasu', 'はい、行きます。', 'hai, ikimasu.', 'Yes, I’m going.', 'She asked if you’ve ever been (行ったことがありますか). Answer with あります or ありません.', ['hai', 'ikimasu']),
      ],
    }),
    says('weekend', 'ahman', 'happy', ['ケンさんの週末はどうでしたか？', 'ken san no shūmatsu wa dō deshita ka?', 'How was your weekend?'], {
      choices: [
        ok('weekend-kyoto', '友だちと映画を見ました。楽しかったです！', 'tomodachi to eiga o mimashita. tanoshikatta desu!', 'I saw a film with friends. It was great!', 'onsen', ['tomodachi', 'to', 'eiga', 'o', 'mimashita', 'tanoshikatta', 'desu']),
        ok('weekend-nanimo', '何もしませんでした。ずっと家にいました。', 'nanimo shimasen deshita. zutto ie ni imashita.', 'I didn’t do anything. I was at home all weekend.', 'onsen', ['nanimo', 'shimasendeshita', 'zutto', 'ie', 'niAt', 'imashita']),
        no('weekend-tanoshii', '友だちと映画を見ます。', 'tomodachi to eiga o mimasu.', 'I’m going to see a film with friends.', 'The weekend is over, so use the past: 見ました.', ['tomodachi', 'to', 'eiga', 'o', 'mimasu']),
      ],
    }),
    says('onsen', 'ahman', 'neutral', ['カラオケに行ったことがありますか？', 'karaoke ni itta koto ga arimasu ka?', 'Have you ever been to karaoke?'], {
      choices: [
        ok('onsen-yes', 'はい、一度行ったことがあります。', 'hai, ichido itta koto ga arimasu.', 'Yes, I’ve been once.', 'done', ['hai', 'ichido', 'itta', 'koto', 'ga', 'arimasu']),
        ok('onsen-mada', 'いいえ、まだありません。', 'iie, mada arimasen.', 'Not yet.', 'done', ['iie', 'mada', 'arimasen']),
        no('onsen-jouzu', 'カラオケが上手です。', 'karaoke ga jōzu desu.', 'I’m good at karaoke.', 'That sounds like showing off, and she asked if you’ve ever been! Answer with あります or ありません.', ['karaoke', 'ga', 'jouzu', 'desu']),
      ],
    }),
    says('done', 'ahman', 'happy', ['はい！どうですか？', 'hai! dō desu ka?', 'There, all done! What do you think?'], {
      choices: [
        ok('done-ii', 'いいですね！ありがとうございます。', 'ii desu ne! arigatō gozaimasu.', 'Great! Thank you.', 'bye', ['ii', 'desu', 'ne', 'arigatou']),
        ok('done-sugoi', 'とてもいいです！', 'totemo ii desu!', 'It’s really good!', 'bye', ['totemo', 'ii', 'desu']),
        no('done-oishii', 'おいしいです！', 'oishii desu!', 'It’s delicious!', 'おいしい is only for food! For your hair, say いいですね.', ['oishii', 'desu']),
      ],
    }),
    says('bye', 'ahman', 'waving', ['ありがとうございます！また今度！', 'arigatō gozaimasu! mata kondo!', 'Thank you! See you next time!'], 'end'),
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
    says('greet', 'janje', 'happy', ['ケンさん！こんにちは！', 'ken san! konnichiwa!', 'Ken! Hello! (She hasn’t seen you for weeks.)'], {
      choices: [
        ok('greet-hisashiburi', 'こんにちは！', 'konnichiwa!', 'Hello!', 'where', ['konnichiwa']),
        no('greet-hajimemashite', 'はじめまして。', 'hajimemashite.', 'Nice to meet you.', 'はじめまして is only for the very first time you meet someone. You know her! Say こんにちは.', ['hajimemashite']),
      ],
    }),
    says('where', 'janje', 'neutral', ['どこに行きましたか？', 'doko ni ikimashita ka?', 'Where did you go?'], {
      choices: [
        ok('where-hokkaido', '友だちと京都に行きました。', 'tomodachi to kyōto ni ikimashita.', 'I went to Kyoto with friends.', 'before', ['tomodachi', 'to', 'kyouto', 'niAt', 'ikimashita']),
        ok('where-kyoto', '京都に行きました。', 'kyōto ni ikimashita.', 'I went to Kyoto.', 'before', ['kyouto', 'niAt', 'ikimashita']),
        no('where-ashita', '明日行きます。', 'ashita ikimasu.', 'I’m going tomorrow.', 'You’re already back! Use the past: …に行きました.', ['ashita', 'ikimasu']),
      ],
    }),
    says('before', 'janje', 'neutral', ['前にも行ったことがありますか？', 'mae ni mo itta koto ga arimasu ka?', 'Had you been before?'], {
      choices: [
        ok('before-first', 'いいえ、ありません。', 'iie, arimasen.', 'No, I hadn’t.', 'gift', ['iie', 'arimasen']),
        ok('before-ichido', 'はい、一度行ったことがあります。', 'hai, ichido itta koto ga arimasu.', 'Yes, I’d been once before.', 'gift', ['hai', 'ichido', 'itta', 'koto', 'ga', 'arimasu']),
        no('before-ikitai', '京都に行きます。', 'kyōto ni ikimasu.', 'I’m going to Kyoto.', 'You’ve just been! She’s asking if you’d been before this trip.', ['kyouto', 'niAt', 'ikimasu']),
      ],
    }),
    narrate('gift', 'You take a small box out of your bag: green tea from your trip. In Japan, you always bring back a little souvenir (omiyage) for the people you see every day.', {
      choices: [
        ok('gift-douzo', '中村さんに、京都のお茶です！', 'nakamura san ni, kyōto no ocha desu!', 'Some tea from Kyoto, for you!', 'thanks', ['sanHonorific', 'niAt', 'kyouto', 'no', 'ocha', 'desu']),
        no('gift-ikura', 'これはいくらですか？', 'kore wa ikura desu ka?', 'How much is this?', 'It’s a present, not something to sell! Hand it over: 中村さんに、京都のお茶です.', ['kore', 'wa', 'ikura', 'desu', 'ka']),
      ],
    }),
    says('thanks', 'janje', 'happy', ['ありがとうございます！京都は楽しかったですか？', 'arigatō gozaimasu! kyōto wa tanoshikatta desu ka?', 'Oh, thank you! Did you have a good time in Kyoto?'], {
      choices: [
        ok('thanks-tanoshikatta', 'はい、とても楽しかったです！', 'hai, totemo tanoshikatta desu!', 'Yes, it was great fun!', 'bye', ['hai', 'totemo', 'tanoshikatta', 'desu']),
        ok('thanks-omoshirokatta', 'はい、おもしろかったです。', 'hai, omoshirokatta desu.', 'Yes, it was really interesting.', 'bye', ['hai', 'omoshirokatta', 'desu']),
        no('thanks-tanoshii', 'はい、お茶です。', 'hai, ocha desu.', 'Yes, it’s tea.', 'She asked if Kyoto was fun: 楽しかったです!', ['hai', 'ocha', 'desu']),
      ],
    }),
    says('bye', 'janje', 'happy', ['じゃあ、りんごを一つ、ケンさんに！', 'jā, ringo o hitotsu, ken san ni!', 'Then here’s an apple for you, Ken!'], 'end'),
  ),
};

/** Café: an early coffee to go, and your day */
const cafeMorning: WorldMission = {
  id: 'ja-cafe-morning',
  title: 'Coffee to Go',
  locationId: 'cafe',
  daytime: true,
  description: 'You’re in early. Get a coffee to take away, and tell Sakura how you get to work and when you start.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u16-l5',
  requiredVocabularyIds: ['hayai', 'okimasu', 'koohii', 'kudasai', 'densha', 'deWith', 'ikimasu', 'shigoto', 'nanji'],
  startNodeId: 'greet',
  completionMessage: 'Off to work! You chatted about your day over a morning coffee.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'happy', ['おはようございます！今日は早いですね！', 'ohayō gozaimasu! kyō wa hayai desu ne!', 'Good morning! You’re early today!'], {
      choices: [
        ok('greet-six', 'はい、朝六時に起きます。', 'hai, asa roku ji ni okimasu.', 'Yes, I get up at six in the morning.', 'order', ['hai', 'asa', 'roku', 'ji', 'niTime', 'okimasu']),
        ok('greet-ohayou', 'おはようございます！', 'ohayō gozaimasu!', 'Good morning!', 'order', ['ohayou']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just come in! Say おはようございます.', ['sayounara']),
      ],
    }),
    says('order', 'ling', 'neutral', ['ご注文は？', 'gochūmon wa?', 'What would you like?'], {
      choices: [
        ok('order-coffee', 'コーヒーをください。', 'kōhī o kudasai.', 'A coffee, please.', 'takeaway', ['koohii', 'o', 'kudasai']),
        ok('order-hot', 'コーヒーを一つ、お願いします。', 'kōhī o hitotsu, onegai shimasu.', 'One coffee, please.', 'takeaway', ['koohii', 'o', 'hitotsu', 'onegaishimasu']),
        no('order-ask', 'ご注文は？', 'gochūmon wa?', 'What would you like?', 'That’s her question! Tell her what you’d like: コーヒーをください.', ['gochuumon', 'wa']),
      ],
    }),
    says('takeaway', 'ling', 'neutral', ['ここで飲みますか？持って行きますか？', 'koko de nomimasu ka? motte ikimasu ka?', 'Will you drink it here, or take it with you?'], {
      choices: [
        ok('takeaway-motte', '持って行きます。', 'motte ikimasu.', 'I’ll take it with me.', 'work', ['motteikimasu']),
        ok('takeaway-koko', 'ここで飲みます。', 'koko de nomimasu.', 'I’ll drink it here.', 'work', ['koko', 'nomimasu']),
        no('takeaway-ie', '家に帰ります。', 'ie ni kaerimasu.', 'I’m going home.', 'That just says you’re going home! For a takeaway, say 持って行きます: “I’ll take it with me”.', ['ie', 'niAt', 'kaerimasu']),
      ],
    }),
    says('work', 'ling', 'happy', ['仕事は電車で行きますか？', 'shigoto wa densha de ikimasu ka?', 'Do you go to work by train?'], {
      choices: [
        ok('work-densha', 'はい、電車で行きます。', 'hai, densha de ikimasu.', 'Yes, I go by train.', 'finish', ['hai', 'densha', 'deWith', 'ikimasu']),
        ok('work-aruki', 'いいえ、いつも歩きます。近いです。', 'iie, itsumo arukimasu. chikai desu.', 'No, I always walk. It’s close.', 'finish', ['iie', 'itsumo', 'arukimasu', 'chikai', 'desu']),
        no('work-hachi', '八時に行きます。', 'hachi ji ni ikimasu.', 'I go at eight.', 'She asked if you go by train, not when. Answer はい or いいえ.', ['hachi', 'ji', 'niTime', 'ikimasu']),
      ],
    }),
    says('finish', 'ling', 'neutral', ['仕事は何時に始まりますか？', 'shigoto wa nanji ni hajimarimasu ka?', 'What time does work start?'], {
      choices: [
        ok('finish-nine', '午前九時に始まります。', 'gozen ku ji ni hajimarimasu.', 'It starts at nine in the morning.', 'off', ['gozen', 'kyuu', 'ji', 'niTime', 'hajimarimasu']),
        ok('finish-halfeight', '八時半です。', 'hachi ji han desu.', 'Half past eight.', 'off', ['hachi', 'ji', 'han', 'desu']),
        no('finish-neru', '十一時に寝ます。', 'jūichi ji ni nemasu.', 'I go to bed at eleven.', '寝ます is “go to bed”. She asked when work starts (始まります).', ['ji', 'niTime', 'nemasu']),
      ],
    }),
    says('off', 'ling', 'happy', ['はい、コーヒーです。じゃあ、また明日！', 'hai, kōhī desu. jā, mata ashita!', 'Here’s your coffee. See you tomorrow!'], {
      choices: [
        ok('off-thanks', 'ありがとうございます！また明日！', 'arigatō gozaimasu! mata ashita!', 'Thank you! See you tomorrow!', 'end', ['arigatou', 'mata', 'ashita']),
        no('off-ohayou', 'おはようございます！', 'ohayō gozaimasu!', 'Good morning!', 'That’s a greeting for arriving. You’re leaving: thank her and say また明日！', ['ohayou']),
      ],
    }),
    says('end', 'ling', 'waving', ['はい、さようなら！', 'hai, sayōnara!', 'Bye!'], 'end'),
  ),
};

/** Apartment: a look round Aoi's flat */
const homeVisit: WorldMission = {
  id: 'ja-home-visit',
  title: 'Come On In',
  locationId: 'home',
  description: 'Aoi shows you round her flat. Say hello, see the rooms, and talk about where you live.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u17-l5',
  requiredVocabularyIds: ['heya', 'daidokoro', 'kirei', 'sundeimasu', 'apaato', 'tonari', 'hito', 'shinsetsu', 'shizuka'],
  startNodeId: 'door',
  completionMessage: 'What a lovely visit! You were the perfect Japanese guest.',
  review: 'draft',
  nodes: nodes(
    says('door', 'ahyan', 'waving', ['こんにちは！ここが私のアパートです。', 'konnichiwa! koko ga watashi no apāto desu.', 'Hello! This is my flat.'], {
      choices: [
        ok('door-ojama', 'こんにちは！新しいアパートですね！', 'konnichiwa! atarashii apāto desu ne!', 'Hello! It’s a new building!', 'shoes', ['konnichiwa', 'atarashii', 'apaato', 'desu', 'ne']),
        no('door-tadaima', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just arrived! Say こんにちは.', ['sayounara']),
        no('door-semai', '古いアパートですね。', 'furui apāto desu ne.', 'It’s an old building, isn’t it?', 'Not the nicest thing to say as a guest! Start with こんにちは.', ['furui', 'apaato', 'desu', 'ne']),
      ],
    }),
    narrate('shoes', 'Inside the door is a little step down (the genkan). You take your shoes off there and step into the slippers Aoi has set out for you.', { next: 'rooms' }),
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
        ok('floor-sangai', 'このアパートの近くです。', 'kono apāto no chikaku desu.', 'Near this building.', 'neighbours', ['kono', 'apaato', 'no', 'chikaku', 'desu']),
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
    says('bye', 'ahyan', 'happy', ['ケンさん、また今度ね！', 'ken san, mata kondo ne!', 'Come again some time, Ken!'], {
      choices: [
        ok('bye-ojama', 'ありがとうございます。また今度！', 'arigatō gozaimasu. mata kondo!', 'Thank you. See you next time!', 'end', ['arigatou', 'mata', 'kondo']),
        no('bye-konnichiwa', 'こんにちは！', 'konnichiwa!', 'Hello!', 'That’s for arriving. You’re leaving: thank her!', ['konnichiwa']),
      ],
    }),
    says('end', 'ahyan', 'waving', ['またね！', 'mata ne!', 'See you!'], 'end'),
  ),
};

/** Clothes shop: trying on a jacket with Miki */
const clothesTry: WorldMission = {
  id: 'ja-clothes-try',
  title: 'The Right Size',
  locationId: 'clothes',
  description: 'You’d like a new shirt. Look at one with Miki, ask for another size, and decide.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['hoshii', 'ookisugimasu', 'chiisai', 'nishimasu', 'kuroi', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'Looking sharp! You tried on and bought a jacket in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahsi', 'waving', ['こんにちは！何が欲しいですか？', 'konnichiwa! nani ga hoshii desu ka?', 'Hello! What are you after?'], {
      choices: [
        ok('greet-hoshii', 'シャツが欲しいです。', 'shatsu ga hoshii desu.', 'I’d like a shirt.', 'try', ['shatsu', 'ga', 'hoshii', 'desu']),
        ok('greet-kuroi', '黒いシャツが欲しいです。', 'kuroi shatsu ga hoshii desu.', 'I’d like a black shirt.', 'try', ['kuroi', 'shatsu', 'ga', 'hoshii', 'desu']),
        no('greet-ikura', 'いくらですか？', 'ikura desu ka?', 'How much is it?', 'How much is what? Tell her what you’re looking for first: シャツが欲しいです.', ['ikura', 'desu', 'ka']),
      ],
    }),
    says('try', 'ahsi', 'pointing', ['これはどうですか？', 'kore wa dō desu ka?', 'How about this one?'], {
      choices: [
        ok('try-hai', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'fit', ['hai', 'onegaishimasu']),
        ok('try-ii', 'いいですね！', 'ii desu ne!', 'That’s nice!', 'fit', ['ii', 'desu', 'ne']),
        no('try-tabemasu', 'はい、食べます。', 'hai, tabemasu.', 'Yes, I’ll eat it.', 'It’s a shirt! Say you like it: いいですね！', ['hai', 'tabemasu']),
      ],
    }),
    says('fit', 'ahsi', 'neutral', ['どうですか？大きいですか？', 'dō desu ka? ōkii desu ka?', 'How is it? Is it big?'], {
      choices: [
        ok('fit-big', 'ちょっと大きすぎます。', 'chotto ōkisugimasu.', 'It’s a bit too big.', 'smaller', ['chotto', 'ookisugimasu']),
        ok('fit-chiisai', 'もう少し小さいのはありますか？', 'mō sukoshi chiisai no wa arimasu ka?', 'Do you have a slightly smaller one?', 'smaller', ['sukoshi', 'chiisai', 'arimasu', 'ka']),
        no('fit-oishii', 'おいしいです。', 'oishii desu.', 'It’s delicious.', 'おいしい is only for food! It’s a bit big: ちょっと大きすぎます.', ['oishii', 'desu']),
      ],
    }),
    says('smaller', 'ahsi', 'happy', ['じゃあ、これはどうですか？…いいですね！', 'jā, kore wa dō desu ka? … ii desu ne!', 'Then how about this one? …That looks good!'], {
      choices: [
        ok('smaller-nishimasu', 'じゃあ、これにします！', 'jā, kore ni shimasu!', 'Then I’ll take this one!', 'pay', ['jaa', 'kore', 'nishimasu']),
        ok('smaller-yappari', 'やっぱり黒いのにします。', 'yappari kuroi no ni shimasu.', 'Hmm, actually I’ll go with the black one.', 'pay', ['yappari', 'kuroi', 'nishimasu']),
        no('smaller-big', 'ちょっと大きすぎます。', 'chotto ōkisugimasu.', 'It’s a bit too big.', 'This one’s a size smaller! Decide: これにします.', ['chotto', 'ookisugimasu']),
      ],
    }),
    says('pay', 'ahsi', 'neutral', ['ありがとうございます。三千五百円です。', 'arigatō gozaimasu. sanzen gohyaku en desu.', 'Thank you. That’s 3,500 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
        no('pay-yasui', 'まあまあです。', 'māmā desu.', 'It’s so-so.', 'She told you the price, not asked your opinion! Just pay: カードで払います.', ['maamaa', 'desu']),
      ],
    }),
    says('bye', 'ahsi', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'end'),
  ),
};

/** Electronics: earphones that cost too much, and a points card */
const electronicsCheaper: WorldMission = {
  id: 'ja-electronics-cheaper',
  title: 'Something Cheaper',
  locationId: 'electronics',
  description: 'The watch Shōta shows you costs too much. Ask for something cheaper (no haggling!), and pick a colour.',
  difficulty: 'Beginner',
  recommendedLessonId: 'u18-l5',
  requiredVocabularyIds: ['hoshii', 'takasugimasu', 'yasui', 'nishimasu', 'kangaemasu', 'yappari', 'kaado', 'haraimasu'],
  startNodeId: 'greet',
  completionMessage: 'A good buy! You found something cheaper, the Japanese way.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahfung', 'waving', ['こんにちは！何が欲しいですか？', 'konnichiwa! nani ga hoshii desu ka?', 'Hello! What are you after?'], {
      choices: [
        ok('greet-hoshii', '時計が欲しいです。', 'tokei ga hoshii desu.', 'I’d like a watch.', 'price', ['tokei', 'ga', 'hoshii', 'desu']),
        ok('greet-sagashite', '新しい時計が欲しいです。', 'atarashii tokei ga hoshii desu.', 'I’d like a new watch.', 'price', ['atarashii', 'tokei', 'ga', 'hoshii', 'desu']),
        no('greet-tokei', '時計が上手です。', 'tokei ga jōzu desu.', 'I’m good at watches.', '上手 is for skills. Tell him what you want: 時計が欲しいです.', ['tokei', 'ga', 'jouzu', 'desu']),
      ],
    }),
    says('price', 'ahfung', 'pointing', ['これはとてもいいですよ。九千円です。', 'kore wa totemo ii desu yo. kyūsen en desu.', 'This one’s really good. It’s 9,000 yen.'], {
      choices: [
        ok('price-cheaper', 'もう少し安いのはありますか？', 'mō sukoshi yasui no wa arimasu ka?', 'Do you have anything a bit cheaper?', 'cheaper', ['sukoshi', 'yasui', 'arimasu', 'ka']),
        ok('price-takai', 'ちょっと高すぎます…', 'chotto takasugimasu…', 'That’s a bit too expensive…', 'cheaper', ['chotto', 'takasugimasu']),
        no('price-haggle', '五千円で、お願いします！', 'gosen en de, onegai shimasu!', 'Let me have it for 5,000!', 'In Japanese shops the price is the price: haggling isn’t really done. Ask for a cheaper one: もう少し安いのはありますか？', ['go', 'sen', 'en', 'onegaishimasu']),
      ],
    }),
    says('cheaper', 'ahfung', 'happy', ['じゃあ、これはどうですか？三千円です。これもいいですよ。', 'jā, kore wa dō desu ka? sanzen en desu. kore mo ii desu yo.', 'Then how about this one? 3,000 yen. It’s good too.'], {
      choices: [
        ok('cheaper-nishimasu', 'いいですね。これにします！', 'ii desu ne. kore ni shimasu!', 'Great. I’ll take it!', 'points', ['ii', 'desu', 'ne', 'kore', 'nishimasu']),
        ok('cheaper-kangaemasu', 'ちょっと考えます。', 'chotto kangaemasu.', 'I’ll think about it.', 'later', ['chotto', 'kangaemasu']),
        no('cheaper-takai', '高すぎます！', 'takasugimasu!', 'Too expensive!', '3,000 yen is a third of the price! Take it, or say you’ll think about it.', ['takasugimasu']),
      ],
    }),
    says('later', 'ahfung', 'neutral', ['はい、また今度。', 'hai, mata kondo.', 'Of course. Another time.'], {
      choices: [
        ok('later-yappari', 'やっぱり、これにします！', 'yappari, kore ni shimasu!', 'Actually, I’ll take it!', 'points', ['yappari', 'kore', 'nishimasu']),
        ok('later-bye', 'ありがとうございます。', 'arigatō gozaimasu.', 'Thank you.', 'bye', ['arigatou']),
      ],
    }),
    says('points', 'ahfung', 'neutral', ['これは黒いです。白いのもありますよ。', 'kore wa kuroi desu. shiroi no mo arimasu yo.', 'This one’s black. There’s a white one too.'], {
      choices: [
        ok('points-no', '黒いのにします。', 'kuroi no ni shimasu.', 'I’ll take the black one.', 'pay', ['kuroi', 'nishimasu']),
        ok('points-yes', '白いのにします。', 'shiroi no ni shimasu.', 'I’ll take the white one.', 'pay', ['shiroi', 'nishimasu']),
        no('points-pay', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'Not yet! Pick a colour first: 黒いのにします or 白いのにします.', ['kaado', 'deWith', 'haraimasu']),
      ],
    }),
    says('pay', 'ahfung', 'neutral', ['三千円です。', 'sanzen en desu.', 'That’s 3,000 yen.'], {
      choices: [
        ok('pay-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'bye', ['kaado', 'deWith', 'haraimasu']),
        ok('pay-cash', '現金で払います。', 'genkin de haraimasu.', 'I’ll pay in cash.', 'bye', ['genkin', 'deWith', 'haraimasu']),
      ],
    }),
    says('bye', 'ahfung', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'end'),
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
    says('greet', 'grandma', 'happy', ['ケン、これを見ますか？私の家族ですよ。', 'ken, kore o mimasu ka? watashi no kazoku desu yo.', 'Ken, want to see these? It’s my family.'], {
      choices: [
        ok('greet-mitai', 'はい！見ます。', 'hai! mimasu.', 'Yes! Let me see.', 'grandpa', ['hai', 'mimasu']),
        ok('greet-zehi', 'ぜひ！', 'zehi!', 'I’d love to!', 'grandpa', ['zehi']),
        no('greet-isogashii', '今、ちょっと用事があります。', 'ima, chotto yōji ga arimasu.', 'I’ve got something on right now.', 'Grandma’s so excited to show you! Sit down with her: はい！見ます.', ['ima', 'chotto', 'youji', 'arimasu']),
      ],
    }),
    says('grandpa', 'grandma', 'pointing', ['この人は、ケンのお母さんの父ですよ。', 'kono hito wa, ken no okāsan no chichi desu yo.', 'This is your mum’s dad: your grandpa.'], {
      choices: [
        ok('grandpa-se', '背が高いですね！', 'se ga takai desu ne!', 'He was tall!', 'girl', ['se', 'ga', 'takai', 'desu', 'ne']),
        ok('grandpa-kakkoii', 'すごいですね！', 'sugoi desu ne!', 'Amazing!', 'girl', ['sugoi', 'desu', 'ne']),
        no('grandpa-furui', 'この人は古いですね。', 'kono hito wa furui desu ne.', 'This person is old (like a thing).', '古い is for things, not people! Say something nice: 背が高いですね！', ['kono', 'hito', 'wa', 'furui', 'desu', 'ne']),
      ],
    }),
    says('girl', 'grandma', 'happy', ['じゃあ、これは誰ですか？', 'jā, kore wa dare desu ka?', 'And who’s this little one?'], {
      choices: [
        ok('girl-watashi', '私ですか？', 'watashi desu ka?', 'Is it me?', 'you', ['watashi', 'desu', 'ka']),
        ok('girl-okaasan', 'お母さんですか？', 'okāsan desu ka?', 'Is it Mum?', 'you', ['okaasan', 'desu', 'ka']),
        no('girl-nanji', '何時ですか？', 'nanji desu ka?', 'What time is it?', 'She’s asking who (誰) the child is! Have a guess: 私ですか？', ['nanji', 'desu', 'ka']),
      ],
    }),
    says('you', 'grandma', 'happy', ['ケンですよ！三歳でした。', 'ken desu yo! sansai deshita.', 'It’s you! You were three.'], {
      choices: [
        ok('you-kami', '髪が長いですね！', 'kami ga nagai desu ne!', 'My hair was long!', 'now', ['kami', 'ga', 'nagai', 'desu', 'ne']),
        ok('you-hazukashii', 'すごい！小さいですね！', 'sugoi! chiisai desu ne!', 'Wow! I was tiny!', 'now', ['sugoi', 'chiisai', 'desu', 'ne']),
        no('you-dare', 'あの人は誰ですか？', 'ano hito wa dare desu ka?', 'Who’s that?', 'She’s just told you: it’s you! Say something about the photo.', ['anohito', 'wa', 'dare', 'desu', 'ka']),
      ],
    }),
    says('now', 'grandma', 'neutral', ['おばあちゃんの髪は、今は白いですね。', 'obāchan no kami wa, ima wa shiroi desu ne.', 'Grandma’s hair is all white now, isn’t it.'], {
      choices: [
        ok('now-kirei', 'いいえ、おばあちゃんは今もきれいです！', 'iie, obāchan wa ima mo kirei desu!', 'No, you’re still beautiful!', 'bye', ['iie', 'wa', 'ima', 'mo', 'kirei', 'desu']),
        ok('now-yasashii', 'おばあちゃんは、いつも優しいです。', 'obāchan wa, itsumo yasashii desu.', 'You’re always so kind, Grandma.', 'bye', ['wa', 'itsumo', 'yasashii', 'desu']),
        no('now-hai', 'はい、白いですね。', 'hai, shiroi desu ne.', 'Yes, it is white.', 'Ouch! Grandma was hoping for something kind. Tell her she’s still beautiful.', ['hai', 'shiroi', 'desu', 'ne']),
      ],
    }),
    says('bye', 'grandma', 'happy', ['ケンは優しいですね！', 'ken wa yasashii desu ne!', 'You’re so sweet, Ken!'], 'end'),
  ),
};

/** Electronics: a cracked screen, and two phones to compare (Unit 21) */
const electronicsCompare: WorldMission = {
  id: 'ja-electronics-compare',
  title: 'Two Phones',
  locationId: 'electronics',
  description: 'Your phone is getting old. Shōta has a black one and a white one: compare them and choose.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u21-l6',
  requiredVocabularyIds: ['docchi', 'hou', 'yori', 'onaji', 'daitai', 'noOne', 'nishimasu', 'docchidemo'],
  startNodeId: 'greet',
  completionMessage: 'Enjoy the new phone! You compared and chose in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahfung', 'waving', ['こんにちは、ケンさん！どうしましたか？', 'konnichiwa, ken san! dō shimashita ka?', 'Hello, Ken! What’s up?'], {
      choices: [
        ok('greet-gamen', '私のスマホは、とても古いです…', 'watashi no sumaho wa, totemo furui desu…', 'My phone is really old…', 'two', ['watashi', 'no', 'sumaho', 'wa', 'totemo', 'furui', 'desu']),
        ok('greet-new', '新しいスマホが欲しいです。', 'atarashii sumaho ga hoshii desu.', 'I want a new phone.', 'two', ['atarashii', 'sumaho', 'ga', 'hoshii', 'desu']),
        no('greet-motto', 'もっと大きいのはありますか？', 'motto ōkii no wa arimasu ka?', 'Do you have a bigger one?', 'He hasn’t shown you anything yet! First say what you need: 新しいスマホが欲しいです.', ['motto', 'ookii', 'noOne', 'wa', 'arimasu', 'ka']),
      ],
    }),
    says('two', 'ahfung', 'pointing', ['じゃあ、この二つはどうですか？黒いのは白いのより高いです。', 'jā, kono futatsu wa dō desu ka? kuroi no wa shiroi no yori takai desu.', 'Then how about these two? The black one is 80,000 yen, the white one 50,000.'], {
      choices: [
        ok('two-docchi', 'どっちがいいですか？', 'docchi ga ii desu ka?', 'Which one is better?', 'camera', ['docchi', 'ga', 'ii', 'desu', 'ka']),
        ok('two-yasui', '白いほうが安いですね。', 'shiroi hō ga yasui desu ne.', 'The white one’s cheaper, then.', 'camera', ['shiroi', 'hou', 'ga', 'yasui', 'desu', 'ne']),
        no('two-wrong', '黒いのは白いのより安いですね。', 'kuroi no wa shiroi no yori yasui desu ne.', 'The black one is cheaper than the white one.', 'It’s the other way round! He said the black one is dearer: 白いほうが安いです.', ['kuroi', 'noOne', 'wa', 'shiroi', 'yori', 'yasui', 'desu', 'ne']),
      ],
    }),
    says('camera', 'ahfung', 'neutral', ['黒いほうが速いです。でも、白いのもいいですよ。', 'kuroi hō ga hayai desu. demo, shiroi no mo ii desu yo.', 'The black one’s faster. But the white one’s good too.'], {
      choices: [
        ok('camera-amari', 'だいたい同じですか？', 'daitai onaji desu ka?', 'Are they about the same?', 'size', ['daitai', 'onaji', 'desu', 'ka']),
        ok('camera-size', '大きいのはどっちですか？', 'ōkii no wa docchi desu ka?', 'Which one is bigger?', 'size', ['ookii', 'noOne', 'wa', 'docchi', 'desu', 'ka']),
        no('camera-yori', '黒いのは白いのほど速くないです。', 'kuroi no wa shiroi no hodo hayakunai desu.', 'The black one isn’t as fast as the white one.', 'The other way round! He said the black one is faster (速い).', ['kuroi', 'noOne', 'wa', 'shiroi', 'hodo', 'hayakunai', 'desu']),
      ],
    }),
    says('size', 'ahfung', 'happy', ['だいたい同じです。白いほうがちょっと短いですよ。', 'daitai onaji desu. shiroi hō ga chotto mijikai desu yo.', 'They’re about the same. The white one’s a bit shorter.'], {
      choices: [
        ok('size-shiroi', 'じゃあ、白いのにします！', 'jā, shiroi no ni shimasu!', 'Then I’ll take the white one!', 'case', ['jaa', 'shiroi', 'noOne', 'nishimasu']),
        ok('size-yappari', 'やっぱり、白いほうがいいです。', 'yappari, shiroi hō ga ii desu.', 'The white one’s better, after all.', 'case', ['yappari', 'shiroi', 'hou', 'ga', 'ii', 'desu']),
        no('size-kuroi', '黒いのにします。白いほうが高いですから。', 'kuroi no ni shimasu. shiroi hō ga takai desu kara.', 'I’ll take the black one, because the white one is dearer.', 'The white one is the cheaper one! Choose again: 白いのにします.', ['kuroi', 'noOne', 'nishimasu', 'shiroi', 'hou', 'ga', 'takai', 'desu']),
      ],
    }),
    says('case', 'ahfung', 'happy', ['ありがとうございます！カードと現金、どっちがいいですか？', 'arigatō gozaimasu! kādo to genkin, docchi ga ii desu ka?', 'Thank you! Card or cash, which would you like?'], {
      choices: [
        ok('case-kuroi', 'カードでお願いします。', 'kādo de onegai shimasu.', 'By card, please.', 'end', ['kaado', 'deWith', 'onegaishimasu']),
        ok('case-either', 'どっちでもいいです。', 'docchi demo ii desu.', 'Either is fine.', 'end', ['docchidemo', 'ii', 'desu']),
        no('case-hai', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'It’s a どっち question: he wants you to pick one. カードでお願いします.', ['hai', 'onegaishimasu']),
      ],
    }),
    says('end', 'ahfung', 'waving', ['ありがとうございます！新しいスマホ、いいですね！', 'arigatō gozaimasu! atarashii sumaho, ii desu ne!', 'Thank you! Enjoy the new phone!'], 'end'),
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
    says('greet', 'ahsi', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
      choices: [
        ok('greet-koukan', 'すみません、これ、交換できますか？', 'sumimasen, kore, kōkan dekimasu ka?', 'Excuse me, can I swap this?', 'receipt', ['sumimasen', 'kore', 'koukan', 'dekimasu', 'ka']),
        ok('greet-small', 'このシャツはちょっと小さいです。', 'kono shatsu wa chotto chiisai desu.', 'This shirt is a bit small.', 'receipt', ['kono', 'shatsu', 'wa', 'chotto', 'chiisai', 'desu']),
        no('greet-shichaku', '試着してもいいですか？', 'shichaku shite mo ii desu ka?', 'May I try it on?', 'You’ve already bought it! Ask to swap it: 交換できますか？', ['shichaku', 'shitemo', 'ii', 'desu', 'ka']),
      ],
    }),
    says('receipt', 'ahsi', 'neutral', ['はい。レシートはありますか？', 'hai. reshīto wa arimasu ka?', 'Sure. Do you have the receipt?'], {
      choices: [
        ok('receipt-lost', 'すみません、レシートが見つかりません…', 'sumimasen, reshīto ga mitsukarimasen…', 'Sorry, I can’t find the receipt…', 'tag', ['sumimasen', 'reshiito', 'ga', 'mitsukarimasen']),
        ok('receipt-found', 'ちょっと…はい、ありました！', 'chotto… hai, arimashita!', 'Just a moment… Yes, here it is!', 'size', ['chotto', 'hai', 'arimashita']),
        no('receipt-price', '五千円でした。', 'gosen en deshita.', 'It was 5,000 yen.', 'She asked for the receipt (レシート), not the price. Have a look for it!', ['go', 'sen', 'en', 'deshita']),
      ],
    }),
    says('tag', 'ahsi', 'confused', ['じゃあ…カードでしたか？', 'jā… kādo deshita ka?', 'Hmm… Did you pay by card?'], {
      choices: [
        ok('tag-yes', 'はい、カードでした！', 'hai, kādo deshita!', 'Yes, it was by card!', 'ok', ['hai', 'kaado', 'deshita']),
        ok('tag-kitenai', 'はい、このカードです。', 'hai, kono kādo desu.', 'Yes, this card.', 'ok', ['hai', 'kono', 'kaado', 'desu']),
        no('tag-broken', 'はい、チャージしたいです。', 'hai, chāji shitai desu.', 'Yes, I’d like to top up.', 'She’s asking if you paid by card, so she can find the sale: はい、カードでした.', ['hai', 'chaaji', 'shitai', 'desu']),
      ],
    }),
    says('ok', 'ahsi', 'happy', ['じゃあ、大丈夫ですよ。交換できます。', 'jā, daijōbu desu yo. kōkan dekimasu.', 'Then that’s fine. You can swap it.'], { next: 'size' }),
    says('size', 'ahsi', 'pointing', ['もっと大きいのはどうですか？', 'motto ōkii no wa dō desu ka?', 'How about a bigger one?'], {
      choices: [
        ok('size-please', 'はい、お願いします。', 'hai, onegai shimasu.', 'Yes, please.', 'try', ['hai', 'onegaishimasu']),
        ok('size-motto', 'はい、大きいのをお願いします。', 'hai, ōkii no o onegai shimasu.', 'Yes, a bigger one, please.', 'try', ['hai', 'ookii', 'noOne', 'o', 'onegaishimasu']),
        no('size-small', 'もっと小さいのはありますか？', 'motto chiisai no wa arimasu ka?', 'Do you have a smaller one?', 'It’s already too small! You want a bigger one: 大きいのをお願いします.', ['motto', 'chiisai', 'noOne', 'wa', 'arimasu', 'ka']),
      ],
    }),
    says('try', 'ahsi', 'happy', ['はい、どうぞ。試着してもいいですよ。', 'hai, dōzo. shichaku shite mo ii desu yo.', 'Here you are. Feel free to try it on.'], { next: 'fits' }),
    narrate('fits', 'You try it on in the fitting room. This time it fits perfectly.', {
      choices: [
        ok('fits-choudo', 'はい、これはいいです！', 'hai, kore wa ii desu!', 'Yes, this one’s good!', 'end', ['hai', 'kore', 'wa', 'ii', 'desu']),
        ok('fits-kore', 'これにします。ありがとうございます！', 'kore ni shimasu. arigatō gozaimasu!', 'I’ll take this one. Thank you!', 'end', ['kore', 'nishimasu', 'arigatou']),
        no('fits-small', 'ちょっと小さいです。', 'chotto chiisai desu.', 'It’s a bit small.', 'It fits perfectly this time! Tell her: これはいいです！', ['chotto', 'chiisai', 'desu']),
      ],
    }),
    says('end', 'ahsi', 'waving', ['ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!'], 'end'),
  ),
};

/** Café: a hot day, and Aoi stuck on the bus (Unit 20) */
const cafeWaiting: WorldMission = {
  id: 'ja-cafe-waiting',
  title: 'Waiting for Aoi',
  locationId: 'cafe',
  description: 'It’s a scorcher, Aoi is stuck in traffic, and the café’s air-con is off. Tell Sakura what’s happening right now.',
  difficulty: 'Elementary',
  recommendedLessonId: 'u20-l5',
  requiredVocabularyIds: ['matteimasu', 'eakon', 'tsukete', 'kondeimasu', 'mousugu', 'tsukimasu', 'tsukimashita'],
  startNodeId: 'greet',
  completionMessage: 'Aoi made it! You talked about right now in Japanese.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ling', 'waving', ['こんにちは！ケンさん、今日は一人ですか？', 'konnichiwa! ken san, kyō wa hitori desu ka?', 'Hello! Are you on your own today, Ken?'], {
      choices: [
        ok('greet-matte', 'いいえ、あおいさんを待っています。', 'iie, aoi san o matte imasu.', 'No, I’m waiting for Aoi.', 'hot', ['iie', 'sanHonorific', 'o', 'matteimasu']),
        ok('greet-tomodachi', '友だちを待っています。', 'tomodachi o matte imasu.', 'I’m waiting for a friend.', 'hot', ['tomodachi', 'o', 'matteimasu']),
        no('greet-tabete', '今、ご飯を食べています。', 'ima, gohan o tabete imasu.', 'I’m eating right now.', 'You’ve only just walked in! Say who you’re waiting for: 友だちを待っています.', ['ima', 'gohan', 'o', 'tabeteimasu']),
      ],
    }),
    says('hot', 'ling', 'happy', ['今日はとても暑いですね！何にしますか？', 'kyō wa totemo atsui desu ne! nani ni shimasu ka?', 'Isn’t it hot today! What would you like?'], {
      choices: [
        ok('hot-eakon', 'すみません、エアコンをつけてください！', 'sumimasen, eakon o tsukete kudasai!', 'Excuse me, could you turn on the air-con?', 'aircon', ['sumimasen', 'eakon', 'o', 'tsukete', 'kudasai']),
        ok('hot-ice', 'コーヒーにします。', 'kōhī ni shimasu.', 'I’ll have a coffee.', 'buzz', ['koohii', 'nishimasu']),
        no('hot-samui', '寒いですね。', 'samui desu ne.', 'It’s cold, isn’t it?', 'It’s boiling today! It’s hot (暑い), not cold.', ['samui', 'desu', 'ne']),
      ],
    }),
    says('aircon', 'ling', 'happy', ['すみません！今、エアコンをつけています。何にしますか？', 'sumimasen! ima, eakon o tsukete imasu. nani ni shimasu ka?', 'Sorry! I’m turning it on now. What would you like?'], {
      choices: [
        ok('aircon-ice', 'コーヒーをお願いします。', 'kōhī o onegai shimasu.', 'A coffee, please.', 'buzz', ['koohii', 'o', 'onegaishimasu']),
        ok('aircon-mizu', '水をください。暑いです！', 'mizu o kudasai. atsui desu!', 'Some water, please. I’m so hot!', 'buzz', ['mizu', 'o', 'kudasai', 'atsui', 'desu']),
        no('aircon-tsukete', 'エアコンをつけてください。', 'eakon o tsukete kudasai.', 'Please turn on the air-con.', 'She’s turning it on! Now she wants your order: コーヒーをお願いします.', ['eakon', 'o', 'tsukete', 'kudasai']),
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
    says('when', 'ling', 'neutral', ['いつ着きますか？', 'itsu tsukimasu ka?', 'When will she get here?'], {
      choices: [
        ok('when-mousugu', 'もうすぐ着きます。', 'mō sugu tsukimasu.', 'She’s nearly here.', 'arrive', ['mousugu', 'tsukimasu']),
        ok('when-juppun', '十分で着きます。', 'juppun de tsukimasu.', 'She’ll be here in ten minutes.', 'arrive', ['juppun', 'deWith', 'tsukimasu']),
        no('when-tsukimashita', '今、着きました。', 'ima, tsukimashita.', 'She’s just arrived.', 'She’s still on the bus! Say she’s nearly here: もうすぐ着きます.', ['ima', 'tsukimashita']),
      ],
    }),
    narrate('arrive', 'Ten minutes later the door opens, and Aoi rushes in, fanning herself.', { next: 'aoi' }),
    says('aoi', 'ahyan', 'waving', ['ケンさん、ごめんなさい！', 'ken san, gomen nasai!', 'Ken, I’m so sorry!'], {
      choices: [
        ok('aoi-ok', '大丈夫ですよ！私も今、着きました。', 'daijōbu desu yo! watashi mo ima, tsukimashita.', 'That’s fine! I’ve only just got here too.', 'end', ['daijoubu', 'yo', 'watashi', 'mo', 'ima', 'tsukimashita']),
        ok('aoi-atsui', '大丈夫です。暑いですね！', 'daijōbu desu. atsui desu ne!', 'No problem. Isn’t it hot!', 'end', ['daijoubu', 'atsui', 'desu', 'ne']),
        no('aoi-dame', '電話をしています。', 'denwa o shite imasu.', 'I’m on the phone.', 'You’re not! It was the traffic, not her fault. Say 大丈夫ですよ！', ['denwa', 'o', 'shiteimasu']),
      ],
    }),
    says('end', 'ling', 'happy', ['あおいさん、こんにちは！エアコン、つけていますよ。', 'aoi san, konnichiwa! eakon, tsukete imasu yo.', 'Hello, Aoi! The air-con’s on.'], 'end'),
  ),
};

/** Station: an announcement you can't catch (Unit 19) */
const stationAgain: WorldMission = {
  id: 'ja-station-again',
  title: 'Say That Again',
  locationId: 'mtr',
  description: 'The trains aren’t running and the station is noisy. Ask Suzuki-san to say it again until you understand.',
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
        ok('greet-announce', 'すみません、よく聞こえませんでした。', 'sumimasen, yoku kikoemasen deshita.', 'Sorry, I couldn’t hear it properly.', 'fast', ['sumimasen', 'yokuWell']),
        ok('greet-wakarimasen', '電車がありません。わかりません…', 'densha ga arimasen. wakarimasen…', 'My train isn’t there. I don’t understand…', 'fast', ['densha', 'ga', 'arimasen', 'wakarimasen']),
        no('greet-wakarimashita', 'はい、わかりました。', 'hai, wakarimashita.', 'OK, got it.', 'You didn’t get it, that’s the trouble! Tell him: わかりません.', ['hai', 'wakarimashita']),
      ],
    }),
    says('fast', 'hosaang', 'neutral', ['今、電車はありません。地下鉄はどうですか？地下鉄の入口は、出口から右です。', 'ima, densha wa arimasen. chikatetsu wa dō desu ka? chikatetsu no iriguchi wa, deguchi kara migi desu.', 'The trains have stopped, so please take the subway. The entrance is out of the exit, on the right.'], {
      choices: [
        ok('fast-again', 'すみません、もう一度言ってください。', 'sumimasen, mō ichido itte kudasai.', 'Sorry, please say it again.', 'slow', ['sumimasen', 'mouichido', 'itte', 'kudasai']),
        ok('fast-slow', 'もう少しゆっくりお願いします。', 'mō sukoshi yukkuri onegai shimasu.', 'A bit slower, please.', 'slow', ['mousukoshi', 'yukkuri', 'onegaishimasu']),
        no('fast-got', 'わかりました！ありがとうございます。', 'wakarimashita! arigatō gozaimasu.', 'Got it! Thank you.', 'Really? That was a lot, and fast. If you didn’t catch it, ask: もう一度言ってください.', ['wakarimashita', 'arigatou']),
      ],
    }),
    says('slow', 'hosaang', 'happy', ['はい。電車は、ありません。地下鉄は、どうですか？', 'hai. densha wa, arimasen. chikatetsu wa, dō desu ka?', 'OK. There are no trains. How about, the subway?'], {
      choices: [
        ok('slow-where', '地下鉄の入口はどこですか？', 'chikatetsu no iriguchi wa doko desu ka?', 'Where’s the subway entrance?', 'way', ['chikatetsu', 'no', 'iriguchi', 'wa', 'doko', 'desu', 'ka']),
        ok('slow-chikatetsu', 'わかりました。地下鉄はどこですか？', 'wakarimashita. chikatetsu wa doko desu ka?', 'I see. Where’s the subway?', 'way', ['wakarimashita', 'chikatetsu', 'wa', 'doko', 'desu', 'ka']),
        no('slow-densha', 'じゃあ、電車で行きます。', 'jā, densha de ikimasu.', 'Then I’ll go by train.', 'There are no trains (電車はありません)! He suggested the subway (地下鉄).', ['jaa', 'densha', 'deWith', 'ikimasu']),
      ],
    }),
    says('way', 'hosaang', 'pointing', ['あそこの出口から、右です。', 'asoko no deguchi kara, migi desu.', 'From that exit there, it’s on the right.'], {
      choices: [
        ok('way-check', '出口から、右ですね。', 'deguchi kara, migi desu ne.', 'From the exit, then right. Right?', 'end', ['deguchi', 'kara', 'migi', 'desu', 'ne']),
        ok('way-got', 'わかりました！ありがとうございます。', 'wakarimashita! arigatō gozaimasu.', 'Got it! Thank you.', 'end', ['wakarimashita', 'arigatou']),
        no('way-left', '左ですね。', 'hidari desu ne.', 'Left, right?', 'He said 右, right! If you’re not sure, check: 出口から、右ですね.', ['hidari', 'desu', 'ne']),
      ],
    }),
    says('end', 'hosaang', 'waving', ['はい、右です！じゃあ、さようなら！', 'hai, migi desu! jā, sayōnara!', 'Yes, to the right! Goodbye, then!'], 'end'),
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
    says('greet', 'leibaak', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
      choices: [
        ok('greet-yoyaku', 'こんにちは。予約したケンです。', 'konnichiwa. yoyaku shita ken desu.', 'Hello. I’m Ken. I have a booking.', 'nights', ['konnichiwa', 'yoyaku', 'shitaDid', 'ken', 'desu']),
        ok('greet-checkin', 'チェックインお願いします。おばあちゃんと二人です。', 'chekkuin onegai shimasu. obāchan to futari desu.', 'Check-in, please. It’s me and my grandma.', 'nights', ['chekkuin', 'onegaishimasu', 'to', 'futari', 'desu']),
        no('greet-bike', 'お会計をお願いします。', 'okaikei o onegai shimasu.', 'The bill, please.', 'You’ve only just arrived! Check in first: 予約したケンです.', ['okaikei', 'o', 'onegaishimasu']),
      ],
    }),
    says('nights', 'leibaak', 'happy', ['ケンさんとおばあちゃんですね。何泊ですか？', 'ken san to obāchan desu ne. nanpaku desu ka?', 'Ken and your grandmother, yes. How many nights?'], {
      choices: [
        ok('nights-two', '二泊です。', 'nihaku desu.', 'Two nights.', 'meals', ['ni', 'haku', 'desu']),
        ok('nights-please', '二泊お願いします。', 'nihaku onegai shimasu.', 'Two nights, please.', 'meals', ['ni', 'haku', 'onegaishimasu']),
        no('nights-people', '二人です。', 'futari desu.', 'Two people.', 'He can see there are two of you! He asked how many nights (何泊): 二泊です.', ['futari', 'desu']),
      ],
    }),
    says('meals', 'leibaak', 'happy', ['朝ご飯が付いています。温泉もありますよ！', 'asagohan ga tsuite imasu. onsen mo arimasu yo!', 'Breakfast is included. And there’s a hot spring bath!'], {
      choices: [
        ok('meals-onsen', 'すごい！温泉は何時までですか？', 'sugoi! onsen wa nanji made desu ka?', 'Amazing! Until what time is the bath open?', 'key', ['sugoi', 'onsen', 'wa', 'nanji', 'made', 'desu', 'ka']),
        ok('meals-ureshii', 'うれしいです！', 'ureshii desu!', 'Oh, how lovely!', 'key', ['ureshii', 'desu']),
        no('meals-asagohan', '朝ご飯は付いていますか？', 'asagohan wa tsuite imasu ka?', 'Is breakfast included?', 'He’s just told you: breakfast is included!', ['asagohan', 'wa', 'tsuiteimasu', 'ka']),
      ],
    }),
    says('key', 'leibaak', 'pointing', ['温泉は夜十一時までです。はい、部屋の鍵です。', 'onsen wa yoru jūichi ji made desu. hai, heya no kagi desu.', 'The bath is open until eleven at night. Here’s your room key.'], { next: 'door' }),
    narrate('door', 'You help Grandma up to the third floor, but the key won’t open the door. Then you see its tag: it’s for a different room. Back down you go.', {
      choices: [
        ok('door-chigau', 'すみません、この鍵は、だめです。', 'sumimasen, kono kagi wa, dame desu.', 'Excuse me, this key doesn’t work.', 'fix', ['sumimasen', 'kono', 'kagi', 'wa', 'dame', 'desu']),
        ok('door-akimasen', 'すみません、鍵を替えてもいいですか？', 'sumimasen, kagi o kaete mo ii desu ka?', 'Excuse me, could I swap the key?', 'fix', ['sumimasen', 'kagi', 'o', 'kaetemo', 'ii', 'desu', 'ka']),
        no('door-lost', '鍵が見つかりません。', 'kagi ga mitsukarimasen.', 'I can’t find the key.', 'You’ve got a key: it’s just the wrong one! Say この鍵は、だめです.', ['kagi', 'ga', 'mitsukarimasen']),
      ],
    }),
    says('fix', 'leibaak', 'confused', ['すみません！少々お待ちください。…はい、こちらです。', 'sumimasen! shōshō omachi kudasai. …hai, kochira desu.', 'I’m so sorry! One moment, please. …Here you are.'], {
      choices: [
        ok('fix-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'grandma', ['arigatou']),
        ok('fix-ok', '大丈夫です。', 'daijōbu desu.', 'That’s quite all right.', 'grandma', ['daijoubu']),
        no('fix-dame', 'だめですよ！', 'dame desu yo!', 'That’s no good!', 'He’s apologised and fixed it! Be kind: 大丈夫です.', ['dame', 'desu', 'yo']),
      ],
    }),
    says('grandma', 'grandma', 'happy', ['じゃあ、ケン、温泉に行きましょう！', 'jā, ken, onsen ni ikimashō!', 'Right then, Ken, let’s go to the hot spring!'], { next: 'end' }),
    says('end', 'leibaak', 'waving', ['ゆっくりどうぞ。', 'yukkuri dōzo.', 'Enjoy your stay.'], 'end'),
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
    says('greet', 'cheungsaang', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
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
        no('count-haku', '二時です。', 'ni ji desu.', 'Two o’clock.', 'He asked how many tickets (何枚): 二枚.', ['ni', 'ji', 'desu']),
      ],
    }),
    says('senior', 'cheungsaang', 'happy', ['七十歳の人はいますか？安いチケットがありますよ。', 'nanajussai no hito wa imasu ka? yasui chiketto ga arimasu yo.', 'Is either of you seventy or over? There’s a cheaper ticket.'], {
      choices: [
        ok('senior-yes', 'はい！おばあちゃんは来月八十歳です。', 'hai! obāchan wa raigetsu hachijussai desu.', 'Yes! My grandma turns 80 next month.', 'price', ['hai', 'wa', 'raigetsu', 'desu']),
        ok('senior-sobo', 'はい、おばあちゃんです。', 'hai, obāchan desu.', 'Yes, my grandma.', 'price', ['hai', 'desu']),
        no('senior-me', 'いいえ、私は二十五歳です。', 'iie, watashi wa nijūgo sai desu.', 'No, I’m twenty-five.', 'He means Grandma! She’s nearly 80, so she gets the cheaper ticket: はい、おばあちゃんです.', ['iie', 'watashi', 'wa', 'ni', 'juu', 'go', 'sai', 'desu']),
      ],
    }),
    says('price', 'cheungsaang', 'happy', ['じゃあ、全部で三千円です。', 'jā, zenbu de sanzen en desu.', 'Then that’s 3,000 yen altogether.'], {
      choices: [
        ok('price-card', 'カードで払います。', 'kādo de haraimasu.', 'I’ll pay by card.', 'end', ['kaado', 'deWith', 'haraimasu']),
        ok('price-cash', '現金でお願いします。', 'genkin de onegai shimasu.', 'In cash, please.', 'end', ['genkin', 'deWith', 'onegaishimasu']),
        no('price-takai', '高すぎます！', 'takasugimasu!', 'Too expensive!', 'There’s no haggling in Japan, and with the discount it’s a good price! Pay by card or cash.', ['takasugimasu']),
      ],
    }),
    says('end', 'cheungsaang', 'waving', ['ありがとうございます。いい旅行を！', 'arigatō gozaimasu. ii ryokō o!', 'Thank you. Have a lovely trip!'], 'end'),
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
    says('greet', 'laisifu', 'confused', ['あれ？ここはどこですか…。すみません、道に迷いました。', 'are? koko wa doko desu ka…. sumimasen, michi ni mayoimashita.', 'Hmm? Where are we… Sorry, I’ve lost my way.'], {
      choices: [
        ok('greet-chizu', '大丈夫です。地図があります！', 'daijōbu desu. chizu ga arimasu!', 'It’s fine. I’ve got a map!', 'map', ['daijoubu', 'chizu', 'ga', 'arimasu']),
        ok('greet-sumaho', 'スマホに地図がありますよ。', 'sumaho ni chizu ga arimasu yo.', 'There’s a map on my phone.', 'map', ['sumaho', 'niAt', 'chizu', 'ga', 'arimasu', 'yo']),
        no('greet-hajimete', '私もここは初めてです。', 'watashi mo koko wa hajimete desu.', 'It’s my first time here too.', 'Maybe, but you’ve got a map on your phone! 地図があります！', ['watashi', 'mo', 'koko', 'wa', 'hajimete', 'desu']),
      ],
    }),
    says('map', 'laisifu', 'neutral', ['助かります！どっちですか？', 'tasukarimasu! docchi desu ka?', 'That’s a big help! Which way?'], {
      choices: [
        ok('map-shingou', '次の信号を右に曲がってください。', 'tsugi no shingō o migi ni magatte kudasai.', 'Turn right at the next lights.', 'then', ['tsugi', 'no', 'shingou', 'o', 'migi', 'niAt', 'magatte', 'kudasai']),
        ok('map-kado', 'まっすぐ、それから次の角を右です。', 'massugu, sorekara tsugi no kado o migi desu.', 'Straight on, then right at the next corner.', 'then', ['massugu', 'sorekara', 'tsugi', 'no', 'kado', 'o', 'migi', 'desu']),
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
    says('near', 'laisifu', 'happy', ['はい、わかりました！ここから五分ぐらいです。', 'hai, wakarimashita! koko kara go fun gurai desu.', 'OK, now I know! It’s about five minutes from here.'], {
      choices: [
        ok('near-yokatta', 'じゃあ、大丈夫ですね！', 'jā, daijōbu desu ne!', 'Great, we’re fine then!', 'arrive', ['jaa', 'daijoubu', 'desu', 'ne']),
        ok('near-tasukarimasu', 'ありがとうございます。助かります。', 'arigatō gozaimasu. tasukarimasu.', 'Thank you. That’s a big help.', 'arrive', ['arigatou', 'tasukarimasu']),
        no('near-donogurai', 'どのぐらいかかりますか？', 'dono gurai kakarimasu ka?', 'How long does it take?', 'He just said: about five minutes (五分ぐらい).', ['donogurai', 'kakarimasu', 'ka']),
      ],
    }),
    narrate('arrive', 'Five minutes later, you pull up outside your friend’s flat.', { next: 'end' }),
    says('end', 'laisifu', 'happy', ['着きました！ありがとうございます。ケンさん、地図が上手ですね！', 'tsukimashita! arigatō gozaimasu. ken san, chizu ga jōzu desu ne!', 'Here we are! Thank you. You’re great with a map, Ken!'], 'end'),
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
