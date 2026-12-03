import type { DialogueChoice, DialogueNode, Expression, WorldMission } from '@/features/world/types';

/**
 * Japanese World missions: one for each place in the Tokyo neighbourhood, using Units 1-4.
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
        no('served-welcome', 'どういたしまして。', 'dō itashimashite.', 'You’re welcome.', 'That’s “you’re welcome”: what she’d say after you thank her.', ['douitashimashite']),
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
    narrate('pay', 'You finish your coffee. Time to pay, so you point at your cup.', {
      choices: [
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
  description: 'Meet Takumi on your first day: tell him your name, say you’re new, and thank him for his help.',
  difficulty: 'Absolute beginner',
  recommendedLessonId: 'u2-l4',
  requiredVocabularyIds: ['ohayou', 'onamae', 'ken', 'desu', 'shinjin', 'hai', 'arigatou'],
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
    says('name', 'kit', 'happy', ['たくみです。お名前は何ですか？', 'takumi desu. onamae wa nan desu ka?', 'I’m Takumi. What’s your name?'], {
      choices: [
        ok('name-ken', 'ケンです。', 'ken desu.', 'I’m Ken.', 'new', ['ken', 'desu']),
        ok('name-watashi', '私はケンです。', 'watashi wa ken desu.', 'My name is Ken.', 'new', ['watashi', 'wa', 'ken', 'desu']),
        no('name-ask', 'お名前は何ですか？', 'onamae wa nan desu ka?', 'What’s your name?', 'That asks him his name, and he’s just told you! Tell him yours: ケンです.', ['onamae', 'wa', 'nan', 'desu', 'ka']),
        no('name-takumi', 'たくみです。', 'takumi desu.', 'I’m Takumi.', 'That’s his name! Say yours: ケンです.', ['desu']),
      ],
    }),
    says('new', 'kit', 'neutral', ['新人ですか？', 'shinjin desu ka?', 'Are you new?'], {
      choices: [
        ok('new-yes', 'はい、新人です。', 'hai, shinjin desu.', 'Yes, I’m new.', 'metoo', ['hai', 'shinjin', 'desu']),
        ok('new-watashi', 'はい、私は新人です。', 'hai, watashi wa shinjin desu.', 'Yes, I’m new here.', 'metoo', ['hai', 'watashi', 'wa', 'shinjin', 'desu']),
        no('new-no', 'いいえ。', 'iie.', 'No.', 'It’s your very first day, so you are new! Say はい.', ['iie']),
        no('new-he', '彼も新人です。', 'kare mo shinjin desu.', 'He’s new too.', 'That says “he’s new too”. Takumi is asking about you.', ['kare', 'mo', 'shinjin', 'desu']),
      ],
    }),
    says('metoo', 'kit', 'happy', ['私も新人です！', 'watashi mo shinjin desu!', 'I’m new too!'], { next: 'help' }),
    narrate('help', 'Takumi shows you the coffee machine, finds you a desk and logs you in to your computer.', {
      choices: [
        ok('help-thanks', 'ありがとうございます！', 'arigatō gozaimasu!', 'Thank you!', 'welcome', ['arigatou']),
        ok('help-sumimasen', 'すみません、ありがとうございます。', 'sumimasen, arigatō gozaimasu.', 'Sorry for the trouble, thank you.', 'welcome', ['sumimasen', 'arigatou']),
        no('help-welcome', 'どういたしまして。', 'dō itashimashite.', 'You’re welcome.', 'That’s “you’re welcome”: what he’d say after you thank him.', ['douitashimashite']),
        no('help-sorry', 'ごめんなさい！', 'gomen nasai!', 'Sorry!', 'Nothing has gone wrong. He’s helped you, so thank him.', ['gomennasai']),
      ],
    }),
    says('welcome', 'kit', 'waving', ['どういたしまして！', 'dō itashimashite!', 'You’re welcome!'], 'end'),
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
  requiredVocabularyIds: ['konnichiwa', 'onegaishimasu', 'kare', 'kanojo', 'no', 'onamae', 'gomennasai', 'arigatou'],
  startNodeId: 'greet',
  completionMessage: 'Great! You asked about her family and said sorry nicely.',
  review: 'draft',
  nodes: nodes(
    says('greet', 'ahyan', 'waving', ['こんにちは！', 'konnichiwa!', 'Hello!'], {
      choices: [
        ok('greet-hello', 'こんにちは！', 'konnichiwa!', 'Hello!', 'tea', ['konnichiwa']),
        no('greet-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just arrived! Say hello back.', ['sayounara']),
        no('greet-welcome', 'どういたしまして。', 'dō itashimashite.', 'You’re welcome.', 'That’s “you’re welcome”. She said hello.', ['douitashimashite']),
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
        ok('photo-him', '彼のお名前は何ですか？', 'kare no onamae wa nan desu ka?', 'What’s his name?', 'him', ['kare', 'no', 'onamae', 'wa', 'nan', 'desu', 'ka']),
        ok('photo-her', '彼女のお名前は何ですか？', 'kanojo no onamae wa nan desu ka?', 'What’s her name?', 'her', ['kanojo', 'no', 'onamae', 'wa', 'nan', 'desu', 'ka']),
        no('photo-me', '私はケンです。', 'watashi wa ken desu.', 'My name is Ken.', 'She knows your name already! Ask about the people in the photo.', ['watashi', 'wa', 'ken', 'desu']),
        no('photo-bye', 'さようなら！', 'sayōnara!', 'Goodbye!', 'You’ve only just sat down! Ask her who’s in the photo.', ['sayounara']),
      ],
    }),
    says('him', 'ahyan', 'happy', ['彼はだいきです。', 'kare wa daiki desu.', 'He’s Daiki.'], { next: 'spill' }),
    says('her', 'ahyan', 'happy', ['おばあちゃんです。百歳です！', 'obāchan desu. hyaku sai desu!', 'That’s my grandma. She’s a hundred!'], { next: 'spill' }),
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
    says('end', 'ahyan', 'waving', ['どういたしまして！', 'dō itashimashite!', 'You’re welcome!'], 'end'),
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

/** Playable missions, in display order */
export const MISSIONS: WorldMission[] = [cafeCoffee, officeFirstDay, homePhoto, marketApples, parkShogi];
