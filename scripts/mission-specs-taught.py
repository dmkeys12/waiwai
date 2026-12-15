"""The Cantonese World missions, rewritten (Dec 2026) so each one only uses words Learn has taught by
its lesson (recommendedLessonId): the other person's lines and every reply you can pick.
Same outline format as scripts/mission-specs.py, plus whether the mission only happens by day:
   python3 scripts/mission-specs-taught.py     (writes src/languages/yue/missions/<file>.ts)
   node scripts/check-missions.js              (checks every mission against what Learn has taught)
Each step: (id, speaker, expression, (cantonese, jyutping, english), choices), or with a next step's id
in place of choices, or None for an ending. Each choice: (id, cantonese, jyutping, english, True,
next_step, word_ids) for a reply that fits, (id, cantonese, jyutping, english, False, feedback,
word_ids) for one that doesn't. A step's speaker may be 'narrator', with English text in place of the line.
DRAFT: all Cantonese needs checking by a native speaker (Tiffany).
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'languages', 'yue', 'missions')
M = []


def mission(*args):
    M.append(args)


def ts(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


def write(spec):
    file, name, mid, title, loc, desc, diff, lesson, req, comment, done, daytime, steps = spec
    out = ["import { WorldMission } from '@/features/world/types';", '', '/**', f' * Mission: {title}. {comment}',
           ' * DRAFT: all Cantonese here needs native-speaker review. Generated from scripts/mission-specs-taught.py.', ' */',
           f'export const {name}: WorldMission = {{', f'  id: {ts(mid)},', f'  title: {ts(title)},', f'  locationId: {ts(loc)},']
    if daytime: out.append('  daytime: true,')
    out += [f'  description: {ts(desc)},', f'  difficulty: {ts(diff)},', f'  recommendedLessonId: {ts(lesson)},',
            f'  requiredVocabularyIds: [{", ".join(ts(w) for w in req)}],', f'  startNodeId: {ts(steps[0][0])},',
            f'  completionMessage: {ts(done)},', "  review: 'draft',", '  nodes: {']
    for sid, speaker, expr, line, choices in steps:
        out += [f'    {sid if sid.isidentifier() else ts(sid)}: {{', f'      id: {ts(sid)},', f'      speakerId: {ts(speaker)},']
        if expr: out.append(f'      expression: {ts(expr)},')
        if speaker == 'narrator': out.append(f'      narration: {ts(line)},')
        else: out.append(f'      line: {{ target: {ts(line[0])}, roman: {ts(line[1])}, english: {ts(line[2])} }},')
        if isinstance(choices, str): out.append(f'      nextNodeId: {ts(choices)},')
        elif choices is None: out.append('      isTerminal: true,')
        else:
            out.append('      choices: [')
            for cid, can, jp, en, ok, nxt, words in choices:
                out += ['        {', f'          id: {ts(sid + "-" + cid)},', f'          target: {ts(can)},', f'          roman: {ts(jp)},',
                        f'          english: {ts(en)},', f'          isAppropriate: {"true" if ok else "false"},',
                        f'          {"nextNodeId" if ok else "feedback"}: {ts(nxt)},']
                if words: out.append(f'          wordIds: [{", ".join(ts(w) for w in words)}],')
                out.append('        },')
            out.append('      ],')
        out.append('    },')
    out += ['  },', '};', '']
    with open(os.path.join(OUT, f'{file}.ts'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('\n'.join(out))


mission('sayHello', 'sayHello', 'cafe-say-hello', 'Say Hello', 'cafe',
        'Greet Ling, thank her for your drink, and say goodbye.', 'Absolute beginner', 'u1-l5',
        ['zousan', 'mgoi', 'msaihaakhei', 'baaibaai', 'doze'],
        '',
        'Great job! You greeted the barista in Cantonese.', True, [
    ('greet', 'ling', 'waving', ('早晨！', 'zou2 san4!', 'Good morning!'), [
        ('zousan', '早晨！', 'zou2 san4!', 'Good morning!', True, 'served', ['zousan']),
        ('neihou', '你好！', 'nei5 hou2!', 'Hello!', True, 'served', ['neihou']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, '拜拜 means “bye”, but you’ve only just walked in! Greet her back.', ['baaibaai']),
        ('sorry', '對唔住！', 'deoi3 m4 zyu6!', 'Sorry!', False, '對唔住 means “sorry”. Nothing has gone wrong yet! She said good morning.', ['deoimzyu']),
    ]),
    ('served', 'narrator', None, 'Ling brings over your milk tea and sets it down in front of you.', [
        ('mgoi', '唔該！', 'm4 goi1!', 'Thank you! (for a service)', True, 'welcome', ['mgoi']),
        ('hou-mgoi', '好，唔該！', 'hou2, m4 goi1!', 'Great, thanks!', True, 'welcome', ['hou', 'mgoi']),
        ('doze', '多謝！', 'do1 ze6!', 'Thank you! (for a gift)', False, 'Close! 多謝 is for gifts and compliments. When someone serves you, say 唔該.', ['doze']),
        ('mhai', '唔係！', 'm4 hai6!', 'No! / It isn’t!', False, '唔係 means “no” or “it isn’t”. She’s just brought your drink, so thank her.', ['mhai']),
    ]),
    ('welcome', 'ling', 'happy', ('唔使客氣。', 'm4 sai2 haak3 hei3.', 'You’re welcome.'), 'leave'),
    ('leave', 'narrator', None, 'You finish your milk tea. Time to head off!', [
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', True, 'farewell', ['baaibaai']),
        ('mgoi-bye', '唔該，拜拜！', 'm4 goi1, baai1 baai3!', 'Thanks, bye!', True, 'farewell', ['mgoi', 'baaibaai']),
        ('zousan', '早晨！', 'zou2 san4!', 'Good morning!', False, 'You’ve already said good morning. Now it’s time to say goodbye.', ['zousan']),
        ('moumantai', '冇問題！', 'mou5 man6 tai4!', 'No problem!', False, '冇問題 means “no problem”. To leave, say goodbye.', ['moumantai']),
    ]),
    ('farewell', 'ling', 'waving', ('拜拜！', 'baai1 baai3!', 'Bye!'), None),
])

mission('orderBreakfast', 'orderBreakfast', 'cafe-order-breakfast', 'Order Breakfast', 'cafe',
        'Order milk tea and a pineapple bun, eat in or take away, and ask for the bill.', 'Beginner', 'u4-l6',
        ['jiu', 'naaicaa', 'bolobaau', 'haidou', 'lozau', 'housik', 'maaidaan', 'mgoi'],
        'Ordering milk tea and a bun from Ling, then eating in or taking away. Uses Unit 4 (Food and drink). Both "eat here" and "take away" are fine answers, so the conversation branches there and joins up again at the goodbye.',
        'Great job! You ordered breakfast in Cantonese.', True, [
    ('greet', 'ling', 'waving', ('早晨！你要咩呀？', 'zou2 san4! nei5 jiu3 me1 aa3?', 'Good morning! What would you like?'), [
        ('naaicaa', '我要奶茶，唔該。', 'ngo5 jiu3 naai5 caa4, m4 goi1.', 'I’d like a milk tea, please.', True, 'offerBun', ['ngo', 'jiu', 'naaicaa', 'mgoi']),
        ('sikfaan', '我食飯。', 'ngo5 sik6 faan6.', 'I eat rice.', False, '我食飯 means “I eat rice”, which sounds odd as an order. To order, say 我要… (I’d like…).', ['sik', 'faan']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’ve only just sat down! She’s asking what you’d like, so order something.', ['baaibaai']),
    ]),
    ('offerBun', 'ling', 'happy', ('好呀。要唔要菠蘿包呀？', 'hou2 aa3. jiu3 m4 jiu3 bo1 lo4 baau1 aa3?', 'Sure. Would you like a pineapple bun?'), [
        ('bun-yes', '好呀，唔該！', 'hou2 aa3, m4 goi1!', 'Yes, please!', True, 'hereOrAway', ['hou', 'mgoi']),
        ('bun-daantaat', '我要蛋撻，唔該。', 'ngo5 jiu3 daan6 taat1, m4 goi1.', 'I’d like an egg tart, please.', True, 'hereOrAway', ['jiu', 'daantaat', 'mgoi']),
        ('bun-gaafe', '我唔中意咖啡。', 'ngo5 m4 zung1 ji3 gaa3 fe1.', 'I don’t like coffee.', False, 'She asked about a pineapple bun (菠蘿包), not coffee. Say yes, or ask for something else to eat.', ['m', 'zungji', 'gaafe']),
    ]),
    ('hereOrAway', 'ling', 'neutral', ('喺度食定攞走呀？', 'hai2 dou6 sik6 ding6 lo2 zau2 aa3?', 'Eat here or take away?'), [
        ('here', '喺度食。', 'hai2 dou6 sik6.', 'Eat here.', True, 'served', ['haidou', 'sik']),
        ('away', '攞走，唔該。', 'lo2 zau2, m4 goi1.', 'Take away, please.', True, 'bagged', ['lozau', 'mgoi']),
        ('ding', '奶茶定咖啡？', 'naai5 caa4 ding6 gaa3 fe1?', 'Milk tea or coffee?', False, 'That asks “milk tea or coffee?”, but she’s the one asking you! Pick 喺度食 (eat here) or 攞走 (take away).', ['ding']),
    ]),
    ('served', 'narrator', None, 'You sit down at a table. Ling brings over your milk tea and your food.', [
        ('mgoi', '唔該！', 'm4 goi1!', 'Thank you! (for a service)', True, 'tasty', ['mgoi']),
        ('lozau', '攞走！', 'lo2 zau2!', 'Take away!', False, 'You’ve just said you’ll eat here, and she’s brought your food to the table. Thank her with 唔該.', ['lozau']),
    ]),
    ('tasty', 'ling', 'neutral', ('好唔好食呀？', 'hou2 m4 hou2 sik6 aa3?', 'Is it tasty?'), [
        ('yes', '好好食！', 'hou2 hou2 sik6!', 'It’s really tasty!', True, 'pleased', ['hou', 'housik']),
        ('maaidaan', '埋單！', 'maai4 daan1!', 'The bill!', False, 'You haven’t answered her yet! She asked if it’s tasty. 好好食 means “really tasty”.', ['maaidaan']),
        ('jam', '我飲茶。', 'ngo5 jam2 caa4.', 'I drink tea.', False, '我飲茶 means “I drink tea”. She asked whether your food is tasty (好食).', ['jam', 'caa']),
    ]),
    ('pleased', 'ling', 'happy', ('多謝！', 'do1 ze6!', 'Thanks!'), 'bill'),
    ('bill', 'narrator', None, 'You’ve finished your breakfast. Catch Ling’s attention and ask for the bill.', [
        ('maaidaan', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'Excuse me, the bill please!', True, 'billOk', ['mgoi', 'maaidaan']),
        ('jiu', '我要奶茶。', 'ngo5 jiu3 naai5 caa4.', 'I’d like a milk tea.', False, 'That orders another milk tea! To ask for the bill, say 唔該，埋單！', ['jiu', 'naaicaa']),
        ('doze', '多謝！', 'do1 ze6!', 'Thank you!', False, 'Polite, but she won’t know you want to pay. Ask for the bill: 唔該，埋單！', ['doze']),
    ]),
    ('billOk', 'ling', 'happy', ('好呀！', 'hou2 aa3!', 'Sure!'), 'paid'),
    ('paid', 'narrator', None, 'Ling brings the bill and you pay. Time to head off!', 'leave'),
    ('bagged', 'narrator', None, 'Ling puts your milk tea and your food in a bag. You pay at the counter, and she hands you the bag.', [
        ('mgoi', '唔該！', 'm4 goi1!', 'Thank you! (for a service)', True, 'leave', ['mgoi']),
        ('haidou', '喺度食。', 'hai2 dou6 sik6.', 'Eat here.', False, 'You asked for take-away, and she’s packed it for you. Just thank her with 唔該.', ['haidou']),
    ]),
    ('leave', 'narrator', None, 'Say goodbye to Ling.', [
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', True, 'farewell', ['baaibaai']),
        ('zousan', '早晨！', 'zou2 san4!', 'Good morning!', False, 'You said good morning when you came in. Now say goodbye.', ['zousan']),
    ]),
    ('farewell', 'ling', 'waving', ('多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!'), None),
])

mission('meetColleague', 'meetColleague', 'office-meet-colleague', 'Meet Your Colleague', 'office',
        'Say hello to Kit, tell him your name, thank him for his help, and say goodbye.', 'Absolute beginner', 'u2-l4',
        ['neihou', 'ngo', 'giu', 'aaming', 'nei', 'me', 'meng', 'mgoi', 'baaibaai'],
        '',
        'Great job! You introduced yourself to a colleague in Cantonese.', False, [
    ('greet', 'kit', 'happy', ('你好！', 'nei5 hou2!', 'Hello!'), [
        ('neihou', '你好！', 'nei5 hou2!', 'Hello!', True, 'askName', ['neihou']),
        ('intro', '你好！我叫阿明。', 'nei5 hou2! ngo5 giu3 aa3 ming4.', 'Hello! I’m Ah Ming.', True, 'introducedFirst', ['neihou', 'ngo', 'giu', 'aaming']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, '拜拜 means “bye”, but you’ve only just arrived! Say hello back.', ['baaibaai']),
        ('mgoi', '唔該！', 'm4 goi1!', 'Thank you! (for a service)', False, '唔該 is for thanking someone who helps you. He just said hello, so say hello back.', ['mgoi']),
    ]),
    ('askName', 'kit', 'neutral', ('我叫阿傑。你叫咩名呀？', 'ngo5 giu3 aa3 git6. nei5 giu3 me1 meng2 aa3?', 'I’m Kit. What’s your name?'), [
        ('name-ngo', '我叫阿明。', 'ngo5 giu3 aa3 ming4.', 'I’m Ah Ming.', True, 'niceToMeet', ['ngo', 'giu', 'aaming']),
        ('name-short', '阿明。', 'aa3 ming4.', 'Ah Ming.', True, 'niceToMeet', ['aaming']),
        ('name-ask', '你叫咩名呀？', 'nei5 giu3 me1 meng2 aa3?', 'What’s your name?', False, 'He’s already told you he’s 阿傑, and now he’s asking your name. Tell him: 我叫…', ['nei', 'giu', 'me', 'meng', 'aa']),
        ('name-keoi', '佢叫阿明。', 'keoi5 giu3 aa3 ming4.', 'He’s called Ah Ming.', False, '佢 means “he” or “she”. You’re talking about yourself, so use 我 (I).', ['keoi', 'giu', 'aaming']),
    ]),
    ('introducedFirst', 'kit', 'happy', ('你好，阿明！我叫阿傑。', 'nei5 hou2, aa3 ming4! ngo5 giu3 aa3 git6.', 'Hi, Ah Ming! I’m Kit.'), 'help'),
    ('niceToMeet', 'kit', 'happy', ('你好，阿明！', 'nei5 hou2, aa3 ming4!', 'Hi, Ah Ming!'), 'help'),
    ('help', 'narrator', None, 'Kit helps you log in to your new computer.', [
        ('mgoi', '唔該！', 'm4 goi1!', 'Thank you! (for a service)', True, 'noProblem', ['mgoi']),
        ('mgoi-nei', '唔該你呀！', 'm4 goi1 nei5 aa3!', 'Thanks!', True, 'noProblem', ['mgoi', 'nei', 'aa']),
        ('doze', '多謝！', 'do1 ze6!', 'Thank you! (for a gift)', False, 'Close! 多謝 is for gifts and compliments. When someone helps you, say 唔該.', ['doze']),
        ('sorry', '對唔住！', 'deoi3 m4 zyu6!', 'Sorry!', False, '對唔住 means “sorry”, but nothing’s gone wrong. He’s helped you, so thank him.', ['deoimzyu']),
    ]),
    ('noProblem', 'kit', 'happy', ('冇問題！', 'mou5 man6 tai4!', 'No problem!'), 'leave'),
    ('leave', 'narrator', None, 'It’s six o’clock. Time to go home!', [
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', True, 'farewell', ['baaibaai']),
        ('bye-kit', '拜拜，阿傑！', 'baai1 baai3, aa3 git6!', 'Bye, Kit!', True, 'farewell', ['baaibaai']),
        ('neihou', '你好！', 'nei5 hou2!', 'Hello!', False, 'You said hello this morning. Now you’re leaving, so say goodbye.', ['neihou']),
        ('mousi', '冇事！', 'mou5 si6!', 'It’s nothing / I’m OK!', False, '冇事 means “it’s nothing” or “I’m OK”. To leave, say goodbye.', ['mousi']),
    ]),
    ('farewell', 'kit', 'waving', ('拜拜，阿明！', 'baai1 baai3, aa3 ming4!', 'Bye, Ah Ming!'), None),
])

mission('teaWithNeighbour', 'teaWithNeighbour', 'home-tea-with-neighbour', 'Tea with a Neighbour', 'home',
        'Have a cup of tea with Ah Yan and chat about your day.', 'Beginner', 'u7-l5',
        ['jam', 'caa', 'sik', 'zo', 'mei', 'gamjat', 'heoi', 'ukkei', 'doze'],
        'Accepting a drink, answering "have you eaten yet?", saying what you\'re doing today, and thanking your host. Uses Unit 7 (Days and time).',
        'Great job! You had a chat with your neighbour in Cantonese.', False, [
    ('greet', 'ahyan', 'waving', ('你好！你嚟咗喇！', 'nei5 hou2! nei5 lai4 zo2 laa3!', 'Hi! You made it!'), [
        ('hello', '你好呀，阿欣！', 'nei5 hou2 aa3, aa3 jan1!', 'Hi, Ah Yan!', True, 'tea', ['neihou']),
        ('mgoi', '唔該！', 'm4 goi1!', 'Thank you!', True, 'tea', ['mgoi']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’ve only just arrived! She’s inviting you in, so say hello.', ['baaibaai']),
    ]),
    ('tea', 'ahyan', 'happy', ('飲唔飲茶呀？', 'jam2 m4 jam2 caa4 aa3?', 'Would you like some tea?'), [
        ('yes', '好呀，唔該！', 'hou2 aa3, m4 goi1!', 'Yes, please!', True, 'eaten', ['hou', 'mgoi']),
        ('water', '我要水，唔該。', 'ngo5 jiu3 seoi2, m4 goi1.', 'I’d like water, please.', True, 'eaten', ['jiu', 'seoi2', 'mgoi']),
        ('maaidaan', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, 'You’re a guest in her home, not in a restaurant! She offered tea. Say 好呀，唔該！', ['maaidaan']),
    ]),
    ('eaten', 'ahyan', 'neutral', ('你食咗飯未呀？', 'nei5 sik6 zo2 faan6 mei6 aa3?', 'Have you eaten yet?'), [
        ('yes', '食咗喇。', 'sik6 zo2 laa3.', 'Yes, I have.', True, 'today', ['sik', 'zo']),
        ('notyet', '未呀。', 'mei6 aa3.', 'Not yet.', True, 'bun', ['mei']),
        ('tasty', '好好食！', 'hou2 hou2 sik6!', 'It’s really tasty!', False, 'She asked whether you’ve eaten yet, not whether something is tasty. Answer 食咗喇 (I have) or 未呀 (not yet).', ['housik']),
    ]),
    ('bun', 'ahyan', 'happy', ('我有菠蘿包，你要唔要呀？', 'ngo5 jau5 bo1 lo4 baau1, nei5 jiu3 m4 jiu3 aa3?', 'I’ve got pineapple buns. Would you like one?'), [
        ('yes', '好呀，多謝！', 'hou2 aa3, do1 ze6!', 'Yes, thank you!', True, 'today', ['hou', 'doze']),
        ('no', '唔使喇，多謝。', 'm4 sai2 laa3, do1 ze6.', 'No need, thank you.', True, 'today', ['doze']),
        ('mou', '我冇菠蘿包。', 'ngo5 mou5 bo1 lo4 baau1.', 'I don’t have a pineapple bun.', False, 'She said she has some (我有), and she’s offering you one. Say yes or no thanks.', ['mou', 'bolobaau']),
    ]),
    ('today', 'ahyan', 'neutral', ('你今日去邊度呀？', 'nei5 gam1 jat6 heoi3 bin1 dou6 aa3?', 'Where are you going today?'), [
        ('work', '我去做嘢。', 'ngo5 heoi3 zou6 je5.', 'I’m going to work.', True, 'leave', ['ngo', 'heoi', 'zou', 'je']),
        ('home', '我喺屋企。', 'ngo5 hai2 uk1 kei2.', 'I’m staying at home.', True, 'leave', ['hai2', 'ukkei']),
        ('tomorrow', '聽日。', 'ting1 jat6.', 'Tomorrow.', False, '聽日 means “tomorrow”, but she asked where you’re going today (今日). Try 我去… (I’m going to…).', ['tingjat']),
    ]),
    ('leave', 'narrator', None, 'Your cup is empty and it’s time to go. Thank Ah Yan for having you, and say goodbye.', [
        ('doze', '多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!', True, 'farewell', ['doze', 'baaibaai']),
        ('zousan', '早晨！', 'zou2 san4!', 'Good morning!', False, 'That’s a greeting for when you arrive. Now you’re leaving: thank her and say bye.', ['zousan']),
    ]),
    ('farewell', 'ahyan', 'waving', ('拜拜！聽日見！', 'baai1 baai3! ting1 jat6 gin3!', 'Bye! See you tomorrow!'), None),
])

mission('buyFruit', 'buyFruit', 'market-buy-fruit', 'Buy Some Fruit', 'market',
        'Ask how much the apples are, maybe ask for a better price, and pay.', 'Beginner', 'u8-l5',
        ['geido', 'cin', 'man', 'peng', 'gwai', 'jiu', 'nigo', 'baatdaattung', 'jingam', 'mgoi'],
        'Asking Jan Je the price, paying straight away or asking for a better price, and paying by Octopus or cash. Uses Unit 8 (Shopping).',
        'Great job! You bought fruit at a Hong Kong market.', True, [
    ('greet', 'janje', 'waving', ('早晨！要咩呀？', 'zou2 san4! jiu3 me1 aa3?', 'Morning! What would you like?'), [
        ('price', '呢個幾多錢呀？', 'ni1 go3 gei2 do1 cin2 aa3?', 'How much is this one? (pointing at the apples)', True, 'price', ['nigo', 'geido', 'cin']),
        ('maaidaan', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, '埋單 is for asking for the bill in a restaurant. At a stall, start by asking the price: 呢個幾多錢呀？', ['mgoi', 'maaidaan']),
        ('sikfaan', '我食飯。', 'ngo5 sik6 faan6.', 'I eat rice.', False, '我食飯 means “I eat rice”. Point at what you want and ask how much it is: 呢個幾多錢呀？', ['sik', 'faan']),
    ]),
    ('price', 'janje', 'happy', ('呢個？十蚊一個。', 'ni1 go3? sap6 man1 jat1 go3.', 'These? Ten dollars each.'), [
        ('two', '好呀，我要兩個。', 'hou2 aa3, ngo5 jiu3 loeng5 go3.', 'OK, I’ll take two.', True, 'pay', ['hou', 'jiu', 'loeng', 'go']),
        ('haggle', '好貴呀！平少少啦。', 'hou2 gwai3 aa3! peng4 siu2 siu2 laa1.', 'That’s expensive! A little cheaper, please.', True, 'discount', ['gwai', 'peng', 'siusiu']),
        ('age', '我十歲。', 'ngo5 sap6 seoi3.', 'I’m ten years old.', False, '歲 is for your age! Say how many you’d like, like 我要兩個 (I’ll take two).', ['sap', 'seoi']),
    ]),
    ('discount', 'janje', 'happy', ('哈哈！好啦，八蚊一個啦。', 'haa1 haa1! hou2 laa1, baat3 man1 jat1 go3 laa1.', 'Ha ha! All right, eight dollars each.'), [
        ('two', '唔該！我要兩個。', 'm4 goi1! ngo5 jiu3 loeng5 go3.', 'Thanks! I’ll take two.', True, 'pay', ['mgoi', 'jiu', 'loeng', 'go']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'She’s just given you a better price! Walking off now would be rude. Say how many you’d like.', ['baaibaai']),
        ('ji', '我要二個。', 'ngo5 jiu3 ji6 go3.', 'I’ll take two. (using 二)', False, 'Close! Before a measure word like 個, “two” is 兩, not 二: 我要兩個.', ['ji', 'go']),
    ]),
    ('pay', 'janje', 'neutral', ('好！現金定八達通呀？', 'hou2! jin6 gam1 ding6 baat3 daat6 tung1 aa3?', 'OK! Cash or Octopus?'), [
        ('octopus', '八達通，唔該。', 'baat3 daat6 tung1, m4 goi1.', 'Octopus, please.', True, 'paid', ['baatdaattung', 'mgoi']),
        ('cash', '現金，唔該。', 'jin6 gam1, m4 goi1.', 'Cash, please.', True, 'paid', ['jingam', 'mgoi']),
        ('naaicaa', '我要奶茶。', 'ngo5 jiu3 naai5 caa4.', 'I’d like a milk tea.', False, 'This is a fruit stall, not a café! She asked 現金定八達通？ (cash or Octopus?). Pick one.', ['jiu', 'naaicaa']),
    ]),
    ('paid', 'narrator', None, 'You pay, and Jan Je puts two shiny red apples into a little plastic bag for you.', [
        ('mgoi', '唔該！', 'm4 goi1!', 'Thank you! (for a service)', True, 'farewell', ['mgoi']),
        ('mgoi-nei', '唔該你呀！', 'm4 goi1 nei5 aa3!', 'Thanks!', True, 'farewell', ['mgoi', 'nei']),
        ('gwai', '好貴呀！', 'hou2 gwai3 aa3!', 'That’s expensive!', False, 'You’ve already agreed the price and paid. Now just thank her: 唔該！', ['gwai']),
    ]),
    ('farewell', 'janje', 'waving', ('拜拜！聽日見呀！', 'baai1 baai3! ting1 jat6 gin3 aa3!', 'Bye! See you tomorrow!'), None),
])

mission('chessInThePark', 'chessInThePark', 'park-game-of-chess', 'A Game of Chess', 'park',
        'Say hello to Chan Baak, chat a little, and play a game of Chinese chess.', 'Beginner', 'u6-l5',
        ['sik1', 'gong', 'gwongdungwaa', 'siusiu', 'nigo', 'godou', 'doze'],
        'Saying who you are, how much Cantonese you speak, whether you can play Chinese chess, and where you live. Uses Unit 6 (Asking questions).',
        'Great job! You made friends with Chan Baak in Cantonese.', True, [
    ('greet', 'chanbaak', 'waving', ('早晨！你係邊個呀？', 'zou2 san4! nei5 hai6 bin1 go3 aa3?', 'Morning! Who are you?'), [
        ('zousan', '早晨！我叫阿明。', 'zou2 san4! ngo5 giu3 aa3 ming4.', 'Good morning! I’m Ah Ming.', True, 'cantonese', ['zousan', 'ngo', 'giu', 'aaming']),
        ('name', '我係阿明。', 'ngo5 hai6 aa3 ming4.', 'I’m Ah Ming.', True, 'cantonese', ['ngo', 'hai', 'aaming']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'He’s just asked who you are (邊個)! Tell him your name: 我叫…', ['baaibaai']),
    ]),
    ('cantonese', 'chanbaak', 'happy', ('嘩！你識講廣東話呀？', 'waa3! nei5 sik1 gong2 gwong2 dung1 waa2 aa3?', 'Wow! You can speak Cantonese?'), [
        ('little', '識少少。', 'sik1 siu2 siu2.', 'A little.', True, 'board', ['sik1', 'siusiu']),
        ('full', '我識講少少廣東話。', 'ngo5 sik1 gong2 siu2 siu2 gwong2 dung1 waa2.', 'I can speak a little Cantonese.', True, 'board', ['ngo', 'sik1', 'gong', 'siusiu', 'gwongdungwaa']),
        ('like', '我唔中意。', 'ngo5 m4 zung1 ji3.', 'I don’t like it.', False, 'That would hurt his feelings! He asked if you can speak Cantonese. Try 識少少 (a little).', ['m', 'zungji']),
    ]),
    ('board', 'narrator', None, 'Chan Baak points at the Chinese chess board on the table in front of him.', 'chess'),
    ('chess', 'chanbaak', 'neutral', ('你識唔識呢個呀？', 'nei5 sik1 m4 sik1 ni1 go3 aa3?', 'Do you know how to play this?'), [
        ('yes', '識呀！', 'sik1 aa3!', 'Yes, I do!', True, 'letsPlay', ['sik1']),
        ('no', '唔識。', 'm4 sik1.', 'No, I don’t.', True, 'teach', ['m', 'sik1']),
        ('eat', '食呀！', 'sik6 aa3!', 'Eat!', False, '食 (sik6, eat) and 識 (sik1, know how to) sound alike, but the tone is different! He asked 識唔識 (can you?). Answer 識 or 唔識.', ['sik']),
    ]),
    ('letsPlay', 'chanbaak', 'happy', ('好！你嚟呢度啦！', 'hou2! nei5 lai4 ni1 dou6 laa1!', 'Great! Come over here!'), 'where'),
    ('teach', 'chanbaak', 'happy', ('冇問題！你嚟呢度啦！', 'mou5 man6 tai4! nei5 lai4 ni1 dou6 laa1!', 'No problem! Come over here!'), 'where'),
    ('where', 'chanbaak', 'neutral', ('你屋企喺邊度呀？', 'nei5 uk1 kei2 hai2 bin1 dou6 aa3?', 'Where’s your home?'), [
        ('there', '喺嗰度。', 'hai2 go2 dou6.', 'Over there. (pointing)', True, 'game', ['hai2', 'godou']),
        ('here', '我屋企喺嗰度。', 'ngo5 uk1 kei2 hai2 go2 dou6.', 'My home is over there.', True, 'game', ['ngo', 'ukkei', 'hai2', 'godou']),
        ('name', '我係陳伯。', 'ngo5 hai6 can4 baak3.', 'I’m Chan Baak.', False, 'Ha! That says you’re Chan Baak. He asked where your home is (邊度). Answer 喺嗰度 (over there).', ['hai']),
    ]),
    ('game', 'narrator', None, 'You play a game of Chinese chess. Chan Baak wins easily, but he laughs and shows you his favourite moves. It’s time to go.', [
        ('doze', '多謝陳伯！', 'do1 ze6 can4 baak3!', 'Thank you, Chan Baak!', True, 'farewell', ['doze']),
        ('bye', '多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!', True, 'farewell', ['doze', 'baaibaai']),
        ('maaidaan', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, 'There’s no bill in the park! Thank him for the game (多謝).', ['maaidaan']),
    ]),
    ('farewell', 'chanbaak', 'waving', ('唔使客氣！拜拜！', 'm4 sai2 haak3 hei3! baai1 baai3!', 'You’re welcome! Bye!'), None),
])

mission('yumCha', 'yumCha', 'dimsum-yum-cha', 'Yum Cha', 'dimsum',
        'Get a table, choose your drinks, order dim sum and pay the bill.', 'Beginner', 'u8-l5',
        ['geido', 'jan', 'loeng', 'caa', 'jiu', 'maaidaan', 'man', 'sau', 'kaat', 'doze'],
        'Getting a table for your group, choosing drinks, ordering dim sum, and paying the bill. Uses Units 3 (Numbers), 4 (Food and drink) and 8 (Shopping).',
        'Great job! You went for yum cha in Cantonese.', True, [
    ('greet', 'leungje', 'waving', ('早晨！幾多個人呀？', 'zou2 san4! gei2 do1 go3 jan4 aa3?', 'Good morning! How many people?'), [
        ('two', '兩個人，唔該。', 'loeng5 go3 jan4, m4 goi1.', 'Two, please.', True, 'table', ['loeng', 'go', 'jan', 'mgoi']),
        ('three', '三個人，唔該。', 'saam1 go3 jan4, m4 goi1.', 'Three, please.', True, 'table', ['saam', 'go', 'jan', 'mgoi']),
        ('ji', '二個人，唔該。', 'ji6 go3 jan4, m4 goi1.', 'Two, please. (using 二)', False, 'Nearly! Before a measure word like 個, “two” is 兩: 兩個人.', ['ji', 'go', 'jan']),
        ('age', '我三十歲。', 'ngo5 saam1 sap6 seoi3.', 'I’m thirty years old.', False, 'She asked how many people (幾多個人), not how old you are! Answer 兩個人 (two people).', ['saam', 'sap', 'seoi']),
    ]),
    ('table', 'leungje', 'happy', ('好！嚟呢度啦。', 'hou2! lai4 ni1 dou6 laa1.', 'OK! Over here, please.'), 'seated'),
    ('seated', 'narrator', None, 'Leung Je shows you to a round table by the window and comes back with her notepad.', 'tea'),
    ('tea', 'leungje', 'neutral', ('飲咩呀？', 'jam2 me1 aa3?', 'What would you like to drink?'), [
        ('tea', '飲茶，唔該。', 'jam2 caa4, m4 goi1.', 'Tea, please.', True, 'order', ['jam', 'caa', 'mgoi']),
        ('water', '我要水，唔該。', 'ngo5 jiu3 seoi2, m4 goi1.', 'I’d like water, please.', True, 'order', ['jiu', 'seoi2', 'mgoi']),
        ('naaicaa', '我要奶茶。', 'ngo5 jiu3 naai5 caa4.', 'I’d like a milk tea.', False, 'Milk tea is a café drink. At yum cha you share a pot of Chinese tea: say 飲茶，唔該 (tea, please).', ['jiu', 'naaicaa']),
    ]),
    ('order', 'leungje', 'neutral', ('食咩呀？', 'sik6 me1 aa3?', 'What would you like to eat?'), [
        ('daantaat', '我要蛋撻，唔該。', 'ngo5 jiu3 daan6 taat1, m4 goi1.', 'I’d like egg tarts, please.', True, 'served', ['jiu', 'daantaat', 'mgoi']),
        ('baau', '我要包，唔該。', 'ngo5 jiu3 baau1, m4 goi1.', 'I’d like some buns, please.', True, 'served', ['jiu', 'baau', 'mgoi']),
        ('maaidaan', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, 'You haven’t eaten anything yet! Order something first: 我要蛋撻 (I’d like egg tarts).', ['maaidaan']),
    ]),
    ('served', 'narrator', None, 'The food arrives in little bamboo steamers, and it’s delicious. When you’ve finished, catch Leung Je’s eye to ask for the bill.', [
        ('maaidaan', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'Excuse me, the bill please!', True, 'bill', ['mgoi', 'maaidaan']),
        ('geiwai', '幾多個人呀？', 'gei2 do1 go3 jan4 aa3?', 'How many people?', False, 'That’s what she asked you when you came in! To pay, say 唔該，埋單！', ['geido', 'jan']),
    ]),
    ('bill', 'leungje', 'neutral', ('一百二十蚊，唔該。', 'jat1 baak3 ji6 sap6 man1, m4 goi1.', 'A hundred and twenty dollars, please.'), [
        ('card', '收唔收卡呀？', 'sau1 m4 sau1 kaat1 aa3?', 'Do you take cards?', True, 'paid', ['sau', 'kaat']),
        ('octopus', '收唔收八達通呀？', 'sau1 m4 sau1 baat3 daat6 tung1 aa3?', 'Do you take Octopus?', True, 'paid', ['sau', 'baatdaattung']),
        ('haggle', '好貴呀！平少少啦。', 'hou2 gwai3 aa3! peng4 siu2 siu2 laa1.', 'That’s expensive! A little cheaper, please.', False, 'Haggling is for market stalls, not restaurants! Just ask how you can pay: 收唔收卡呀？', ['gwai', 'peng']),
    ]),
    ('paid', 'leungje', 'happy', ('收！多謝！', 'sau1! do1 ze6!', 'Yes, we do! Thank you!'), 'leave'),
    ('leave', 'narrator', None, 'You’ve paid and it’s time to go. Say goodbye to Leung Je on the way out.', [
        ('tasty', '好好食！多謝！', 'hou2 hou2 sik6! do1 ze6!', 'It was delicious! Thank you!', True, 'farewell', ['housik', 'doze']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', True, 'farewell', ['baaibaai']),
        ('price', '幾多錢呀？', 'gei2 do1 cin2 aa3?', 'How much is it?', False, 'You’ve already paid! Thank her and say goodbye.', ['geido', 'cin']),
    ]),
    ('farewell', 'leungje', 'waving', ('多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!'), None),
])

mission('mtrDirections', 'mtrDirections', 'mtr-getting-to-central', 'Getting to the Airport', 'mtr',
        'Ask the way to the airport, find out if it’s far, and buy an Octopus card.', 'Beginner', 'u9-l5',
        ['deitit', 'daap', 'zaam', 'geicoeng', 'jyun', 'heoi', 'maai5', 'baatdaattung', 'man', 'mgoi'],
        'Telling Ho Saang where you’re going, checking if it’s far, and buying an Octopus card. Uses Unit 9 (Getting around) and Unit 8 (Shopping).',
        'Great job! You found your way on the MTR in Cantonese.', False, [
    ('greet', 'hosaang', 'waving', ('你好！去邊度呀？', 'nei5 hou2! heoi3 bin1 dou6 aa3?', 'Hello! Where are you going?'), [
        ('want', '唔該，我要去機場。', 'm4 goi1, ngo5 jiu3 heoi3 gei1 coeng4.', 'Excuse me, I need to go to the airport.', True, 'directions', ['mgoi', 'jiu', 'heoi', 'geicoeng']),
        ('short', '機場，唔該。', 'gei1 coeng4, m4 goi1.', 'The airport, please.', True, 'directions', ['geicoeng', 'mgoi']),
        ('naaicaa', '我要奶茶。', 'ngo5 jiu3 naai5 caa4.', 'I’d like a milk tea.', False, 'This is an MTR station, not a café! He asked where you’re going (去邊度). Say 我要去機場.', ['jiu', 'naaicaa']),
    ]),
    ('directions', 'hosaang', 'pointing', ('機場？搭地鐵，七個站。', 'gei1 coeng4? daap3 dei6 tit3, cat1 go3 zaam6.', 'The airport? Take the MTR, it’s seven stops.'), [
        ('far', '遠唔遠呀？', 'jyun5 m4 jyun5 aa3?', 'Is it far?', True, 'near', ['jyun']),
        ('thanks', '唔該！', 'm4 goi1!', 'Thanks!', True, 'octopus', ['mgoi']),
        ('dollars', '七蚊？', 'cat1 man1?', 'Seven dollars?', False, 'He said seven stops (七個站), not seven dollars (七蚊). 站 means a station or stop.', ['cat', 'man']),
    ]),
    ('near', 'hosaang', 'neutral', ('好遠呀！搭的士都好貴。', 'hou2 jyun5 aa3! daap3 dik1 si2 dou1 hou2 gwai3.', 'It’s far! And a taxi’s expensive too.'), 'octopus'),
    ('octopus', 'narrator', None, 'You don’t have an Octopus card yet, and you’ll need one for the gate. Ask Ho Saang if you can buy one.', [
        ('buy', '唔該，我要買八達通。', 'm4 goi1, ngo5 jiu3 maai5 baat3 daat6 tung1.', 'Excuse me, I’d like to buy an Octopus card.', True, 'amount', ['mgoi', 'jiu', 'maai5', 'baatdaattung']),
        ('sell', '你賣唔賣八達通呀？', 'nei5 maai6 m4 maai6 baat3 daat6 tung1 aa3?', 'Do you sell Octopus cards?', True, 'amount', ['maai6', 'baatdaattung']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You can’t get through the gate without a card! Ask to buy one: 我要買八達通.', ['baaibaai']),
    ]),
    ('amount', 'hosaang', 'neutral', ('好！一百五十蚊。', 'hou2! jat1 baak3 ng5 sap6 man1.', 'Sure! That’s a hundred and fifty dollars.'), [
        ('cash', '用現金，唔該。', 'jung6 jin6 gam1, m4 goi1.', 'Cash, please.', True, 'done', ['jung', 'jingam', 'mgoi']),
        ('card', '收唔收卡呀？', 'sau1 m4 sau1 kaat1 aa3?', 'Do you take cards?', True, 'done', ['sau', 'kaat']),
        ('stops', '七個站。', 'cat1 go3 zaam6.', 'Seven stops.', False, 'He’s telling you the price. Say how you’ll pay: 用現金 (cash).', ['cat', 'zaam']),
    ]),
    ('done', 'hosaang', 'happy', ('好！多謝！', 'hou2! do1 ze6!', 'OK! Thank you!'), [
        ('mgoi', '唔該你呀！', 'm4 goi1 nei5 aa3!', 'Thanks!', True, 'farewell', ['mgoi', 'nei']),
        ('bye', '唔該，拜拜！', 'm4 goi1, baai1 baai3!', 'Thanks, bye!', True, 'farewell', ['mgoi', 'baaibaai']),
        ('price', '幾多錢呀？', 'gei2 do1 cin2 aa3?', 'How much is it?', False, 'You’ve already paid! Now just thank him: 唔該！', ['geido', 'cin']),
    ]),
    ('farewell', 'hosaang', 'waving', ('唔使客氣！拜拜！', 'm4 sai2 haak3 hei3! baai1 baai3!', 'You’re welcome! Bye!'), None),
])

mission('buyTShirt', 'buyTShirt', 'clothes-new-tshirt', 'A New T-shirt', 'clothes',
        'Ask the price of a T-shirt, ask for a different size or colour, and pay.', 'Beginner', 'u8-l5',
        ['ni', 'ginItem', 'saamCloth', 'geido', 'cin', 'sai', 'haksik', 'hungsik', 'jung', 'kaat'],
        'Asking the price, asking for another size or colour, paying, and taking a compliment. Uses Unit 8 (Shopping: clothes and colours, paying).',
        'Great job! You bought a T-shirt in Cantonese.', False, [
    ('greet', 'ahsi', 'waving', ('你好！要咩呀？', 'nei5 hou2! jiu3 me1 aa3?', 'Hello! What are you after?'), [
        ('buy', '我要買衫。', 'ngo5 jiu3 maai5 saam1.', 'I’d like to buy some clothes.', True, 'browse', ['jiu', 'maai5', 'saamCloth']),
        ('hello', '你好！', 'nei5 hou2!', 'Hello!', True, 'browse', ['neihou']),
        ('maaidaan', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, '埋單 is for paying in a restaurant, and you haven’t picked anything yet! Say hello, or 我要買衫 (I’d like to buy clothes).', ['maaidaan']),
    ]),
    ('browse', 'narrator', None, 'You spot a red T-shirt you like. Ah Si holds it up for you. Ask her how much it is.', [
        ('price', '呢件衫幾多錢呀？', 'ni1 gin6 saam1 gei2 do1 cin2 aa3?', 'How much is this top?', True, 'price', ['ni', 'ginItem', 'saamCloth', 'geido', 'cin']),
        ('price-short', '呢件幾多錢呀？', 'ni1 gin6 gei2 do1 cin2 aa3?', 'How much is this one?', True, 'price', ['ni', 'ginItem', 'geido', 'cin']),
        ('nigo', '呢個幾多歲呀？', 'ni1 go3 gei2 do1 seoi3 aa3?', 'How old is this one?', False, '歲 is for asking someone’s age! For a price, use 錢: 幾多錢. And clothes use 件, not 個: 呢件.', ['nigo', 'seoi']),
    ]),
    ('price', 'ahsi', 'happy', ('一百蚊。好靚㗎！', 'jat1 baak3 man1. hou2 leng3 gaa3!', 'A hundred dollars. It’s really nice!'), [
        ('small', '有冇細件呀？', 'jau5 mou5 sai3 gin6 aa3?', 'Do you have a smaller one?', True, 'small', ['jau', 'mou', 'sai', 'ginItem']),
        ('black', '有冇黑色呀？', 'jau5 mou5 hak1 sik1 aa3?', 'Do you have it in black?', True, 'black', ['jau', 'mou', 'haksik']),
        ('haggle', '平少少啦！', 'peng4 siu2 siu2 laa1!', 'A little cheaper, please!', False, 'Shops like this have fixed prices; haggling is for market stalls. Ask for a smaller one (細件) or another colour (黑色) instead.', ['peng', 'siusiu']),
    ]),
    ('small', 'ahsi', 'happy', ('有！呢件細。', 'jau5! ni1 gin6 sai3.', 'Yes! This one’s smaller.'), 'pay'),
    ('black', 'ahsi', 'happy', ('有呀！紅色、黑色都有。', 'jau5 aa3! hung4 sik1, hak1 sik1 dou1 jau5.', 'Yes! We have it in red and in black.'), [
        ('black', '我要黑色，唔該。', 'ngo5 jiu3 hak1 sik1, m4 goi1.', 'I’ll take the black one, please.', True, 'pay', ['jiu', 'haksik', 'mgoi']),
        ('red', '我要紅色，唔該。', 'ngo5 jiu3 hung4 sik1, m4 goi1.', 'I’ll take the red one, please.', True, 'pay', ['jiu', 'hungsik', 'mgoi']),
        ('big', '好大呀！', 'hou2 daai6 aa3!', 'It’s really big!', False, 'She told you the colours it comes in. Pick one: 我要黑色 (black) or 我要紅色 (red).', ['daai']),
    ]),
    ('pay', 'ahsi', 'neutral', ('好！一百蚊，唔該。', 'hou2! jat1 baak3 man1, m4 goi1.', 'Great! That’s a hundred dollars, please.'), [
        ('card', '用卡，唔該。', 'jung6 kaat1, m4 goi1.', 'By card, please.', True, 'bag', ['jung', 'kaat', 'mgoi']),
        ('octopus', '用八達通，唔該。', 'jung6 baat3 daat6 tung1, m4 goi1.', 'By Octopus, please.', True, 'bag', ['jung', 'baatdaattung', 'mgoi']),
        ('sell', '我賣衫。', 'ngo5 maai6 saam1.', 'I sell clothes.', False, 'Careful with the tone! 賣 (maai6) is “sell”, 買 (maai5) is “buy”. Here, just say how you’ll pay: 用卡 (by card).', ['maai6', 'saamCloth']),
    ]),
    ('bag', 'ahsi', 'happy', ('多謝！你件衫好靚呀！', 'do1 ze6! nei5 gin6 saam1 hou2 leng3 aa3!', 'Thank you! The top you’re wearing is really nice!'), [
        ('thanks', '多謝！', 'do1 ze6!', 'Thank you!', True, 'farewell', ['doze']),
        ('thanks-bye', '多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!', True, 'farewell', ['doze', 'baaibaai']),
        ('mgoi', '唔該！', 'm4 goi1!', 'Thanks! (for a service)', False, 'For a compliment, say 多謝, not 唔該 (that’s for a service).', ['mgoi']),
    ]),
    ('farewell', 'ahsi', 'waving', ('拜拜！', 'baai1 baai3!', 'Bye!'), None),
])

mission('feelingUnwell', 'feelingUnwell', 'pharmacy-feeling-unwell', 'Feeling Unwell', 'pharmacy',
        'Tell the pharmacist what’s wrong, get some medicine and find out how to take it.', 'Beginner', 'u12-l4',
        ['syufuk', 'tautung', 'tou', 'tungPain', 'kamjat', 'gamjat', 'joekMed', 'ci', 'jausik', 'doze'],
        'Telling the pharmacist what\'s wrong and since when, understanding how often to take the medicine, and paying. Uses Unit 10 (Feelings) and Unit 12 (Health).',
        'Great job! You explained how you feel in Cantonese. Get well soon!', False, [
    ('greet', 'wongsaang', 'neutral', ('你好！你點呀？', 'nei5 hou2! nei5 dim2 aa3?', 'Hello! How are you doing?'), [
        ('unwell', '我唔舒服。', 'ngo5 m4 syu1 fuk6.', 'I’m not feeling well.', True, 'where', ['ngo', 'm', 'syufuk']),
        ('headache', '我頭痛。', 'ngo5 tau4 tung3.', 'I have a headache.', True, 'since', ['ngo', 'tautung']),
        ('happy', '我好開心！', 'ngo5 hou2 hoi1 sam1!', 'I’m really happy!', False, 'Lovely, but you’ve come to the pharmacy because you feel ill! Say 我唔舒服 (I’m not feeling well).', ['hoisam']),
    ]),
    ('where', 'wongsaang', 'neutral', ('邊度唔舒服呀？', 'bin1 dou6 m4 syu1 fuk6 aa3?', 'What’s wrong? (literally “where is uncomfortable?”)'), [
        ('head', '我頭痛。', 'ngo5 tau4 tung3.', 'I have a headache.', True, 'since', ['tautung']),
        ('stomach', '我肚痛。', 'ngo5 tou5 tung3.', 'I have a stomach ache.', True, 'since', ['tou', 'tungPain']),
        ('place', '我喺屋企。', 'ngo5 hai2 uk1 kei2.', 'I’m at home.', False, 'Here 邊度 (where) means which part of you feels bad, not where you are. Try 我頭痛 (headache) or 我肚痛 (stomach ache).', ['hai2', 'ukkei']),
    ]),
    ('since', 'wongsaang', 'neutral', ('幾時痛㗎？', 'gei2 si4 tung3 gaa3?', 'When did it start hurting?'), [
        ('yesterday', '琴日。', 'kam4 jat6.', 'Yesterday.', True, 'medicine', ['kamjat']),
        ('today', '今日。', 'gam1 jat6.', 'Today.', True, 'medicine', ['gamjat']),
        ('tomorrow', '聽日。', 'ting1 jat6.', 'Tomorrow.', False, '聽日 is tomorrow, which hasn’t happened yet! Did it start 琴日 (yesterday) or 今日 (today)?', ['tingjat']),
    ]),
    ('medicine', 'wongsaang', 'happy', ('食呢個藥啦，一日三次。', 'sik6 ni1 go3 joek6 laa1, jat1 jat6 saam1 ci3.', 'Take this medicine, three times a day.'), [
        ('ok', '好，唔該你！', 'hou2, m4 goi1 nei5!', 'OK, thank you!', True, 'price', ['hou', 'mgoi']),
        ('three', '一日三次，唔該。', 'jat1 jat6 saam1 ci3, m4 goi1.', 'Three times a day, thanks.', True, 'price', ['saam', 'ci', 'mgoi']),
        ('thirty', '一日三十次？', 'jat1 jat6 saam1 sap6 ci3?', 'Thirty times a day?', False, 'Thirty times would be a lot of medicine! He said 三次 (three times), not 三十次 (thirty times).', ['saam', 'sap', 'ci']),
    ]),
    ('price', 'wongsaang', 'neutral', ('五十蚊。好好休息呀！', 'ng5 sap6 man1. hou2 hou2 jau1 sik1 aa3!', 'Fifty dollars. Get plenty of rest!'), [
        ('doze', '多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!', True, 'farewell', ['doze', 'baaibaai']),
        ('rest', '好，我會休息。', 'hou2, ngo5 wui5 jau1 sik1.', 'OK, I’ll rest.', True, 'farewell', ['wui', 'jausik']),
        ('haggle', '好貴呀！平啲啦。', 'hou2 gwai3 aa3! peng4 di1 laa1.', 'That’s expensive! A bit cheaper, please.', False, 'You can’t haggle at a pharmacy! Pay, and thank him for his help: 多謝！', ['gwai', 'peng', 'di']),
    ]),
    ('farewell', 'wongsaang', 'waving', ('拜拜！快啲好返啦！', 'baai1 baai3! faai3 di1 hou2 faan1 laa1!', 'Bye! Get well soon!'), None),
])

mission('sundayDinner', 'sundayDinner', 'family-sunday-dinner', 'Sunday Dinner', 'family',
        'Have Sunday dinner with Grandma and tell her about your family.', 'Beginner', 'u5-l5',
        ['maamaa', 'baabaa', 'zeze', 'jau', 'mou', 'faan1', 'sik', 'hou', 'doze'],
        'Greeting family, accepting food, saying how your parents are, talking about brothers and sisters, and thanking your host. Uses Unit 5 (Family and home).',
        'Lovely! You had Sunday dinner with Grandma, all in Cantonese.', False, [
    ('greet', 'grandma', 'waving', ('你好呀！', 'nei5 hou2 aa3!', 'Hello, dear!'), [
        ('hello', '嫲嫲，你好！', 'maa4 maa4, nei5 hou2!', 'Hi, Grandma!', True, 'eat', ['neihou']),
        ('home', '我返屋企喇！', 'ngo5 faan1 uk1 kei2 laa3!', 'I’m home!', True, 'eat', ['faan1', 'ukkei']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’ve only just arrived! Grandma’s welcoming you, so say hello.', ['baaibaai']),
    ]),
    ('eat', 'grandma', 'happy', ('食飯啦！', 'sik6 faan6 laa1!', 'Time to eat!'), [
        ('ok', '好呀！', 'hou2 aa3!', 'OK!', True, 'parents', ['hou']),
        ('thanks', '多謝嫲嫲！', 'do1 ze6 maa4 maa4!', 'Thank you, Grandma!', True, 'parents', ['doze']),
        ('bill', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, 'This is Grandma’s home, not a restaurant! She wants you to sit and eat. Say 好呀 or thank her.', ['maaidaan']),
    ]),
    ('parents', 'grandma', 'neutral', ('你爸爸媽媽好唔好呀？', 'nei5 baa4 baa1 maa4 maa1 hou2 m4 hou2 aa3?', 'How are your mum and dad?'), [
        ('well', '佢哋好好。', 'keoi5 dei6 hou2 hou2.', 'They’re very well.', True, 'siblings', ['keoidei', 'hou']),
        ('mum', '媽媽好好，爸爸都好好。', 'maa4 maa1 hou2 hou2, baa4 baa1 dou1 hou2 hou2.', 'Mum’s fine, and Dad’s fine too.', True, 'siblings', ['maamaa', 'baabaa', 'hou']),
        ('sister', '我有一個姐姐。', 'ngo5 jau5 jat1 go3 ze4 ze1.', 'I have an older sister.', False, 'She asked how your mum and dad are (好唔好). Brothers and sisters come next! Try 佢哋好好.', ['jau', 'zeze']),
    ]),
    ('siblings', 'grandma', 'happy', ('你有冇哥哥姐姐呀？', 'nei5 jau5 mou5 go4 go1 ze4 ze1 aa3?', 'Do you have any older brothers or sisters?'), [
        ('sister', '我有一個姐姐。', 'ngo5 jau5 jat1 go3 ze4 ze1.', 'I have an older sister.', True, 'more', ['jau', 'jat', 'go', 'zeze']),
        ('none', '冇呀，我有一個妹妹。', 'mou5 aa3, ngo5 jau5 jat1 go3 mui4 mui2.', 'No, but I have a younger sister.', True, 'more', ['mou', 'jau', 'muimui']),
        ('mum', '佢係我媽媽。', 'keoi5 hai6 ngo5 maa4 maa1.', 'She’s my mum.', False, '有冇 asks whether you have something. Answer 我有… (I have…) or 冇呀 (no).', ['maamaa']),
    ]),
    ('more', 'grandma', 'happy', ('好唔好食呀？', 'hou2 m4 hou2 sik6 aa3?', 'Is it good?'), [
        ('tasty', '好好食！', 'hou2 hou2 sik6!', 'It’s delicious!', True, 'leave', ['housik']),
        ('thanks', '好好食呀，多謝嫲嫲！', 'hou2 hou2 sik6 aa3, do1 ze6 maa4 maa4!', 'It’s delicious, thank you, Grandma!', True, 'leave', ['housik', 'doze']),
        ('no', '唔好食。', 'm4 hou2 sik6.', 'It’s not tasty.', False, 'That would hurt Grandma’s feelings! Tell her it’s delicious: 好好食！', ['m', 'housik']),
    ]),
    ('leave', 'narrator', None, 'Dinner’s finished and it’s time to go home. Thank Grandma for the lovely meal, and say goodbye.', [
        ('thanks', '多謝嫲嫲！拜拜！', 'do1 ze6 maa4 maa4! baai1 baai3!', 'Thank you, Grandma! Bye!', True, 'farewell', ['doze', 'baaibaai']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'That’s a morning greeting for when you arrive. Now you’re leaving: thank her and say bye.', ['zousan']),
    ]),
    ('farewell', 'grandma', 'waving', ('唔使客氣！拜拜！', 'm4 sai2 haak3 hei3! baai1 baai3!', 'You’re welcome! Bye!'), None),
])

mission('takeATaxi', 'takeATaxi', 'taxi-take-a-taxi', 'Take a Taxi', 'taxi',
        'Tell Lai Sifu where to go, chat on the way, and pay your fare.', 'Beginner', 'u9-l5',
        ['heoi', 'geicoeng', 'ting', 'zaam', 'douArrive', 'man', 'mgoi', 'baatdaattung', 'hai2'],
        'Saying where you want to go, answering small talk, asking the driver to stop, and paying. Uses Unit 9 (Getting around).',
        'Great ride! You took a Hong Kong taxi, all in Cantonese.', False, [
    ('greet', 'laisifu', 'happy', ('去邊度呀？', 'heoi3 bin1 dou6 aa3?', 'Where to?'), [
        ('airport', '唔該去機場。', 'm4 goi1 heoi3 gei1 coeng4.', 'The airport, please.', True, 'clever', ['mgoi', 'heoi', 'geicoeng']),
        ('mtr', '唔該，我要去地鐵站。', 'm4 goi1, ngo5 jiu3 heoi3 dei6 tit3 zaam6.', 'The MTR station, please.', True, 'clever', ['mgoi', 'jiu', 'heoi', 'deitit', 'zaam']),
        ('tea', '我要奶茶。', 'ngo5 jiu3 naai5 caa4.', 'I’d like a milk tea.', False, 'He asked where you’re going (去邊度). Tell him: 唔該去… (… please).', ['jiu', 'naaicaa']),
    ]),
    ('clever', 'laisifu', 'happy', ('嘩，你識講廣東話呀？', 'waa3, nei5 sik1 gong2 gwong2 dung1 waa2 aa3?', 'Wow, you speak Cantonese?'), [
        ('little', '識少少。', 'sik1 siu2 siu2.', 'A little.', True, 'stop', ['sik1', 'siusiu']),
        ('learning', '我識講少少廣東話。', 'ngo5 sik1 gong2 siu2 siu2 gwong2 dung1 waa2.', 'I can speak a little Cantonese.', True, 'stop', ['sik1', 'gong', 'siusiu', 'gwongdungwaa']),
        ('no', '唔識。', 'm4 sik1.', 'No, I can’t.', False, 'But you’re speaking it right now! Say 識少少 (a little).', ['m', 'sik1']),
    ]),
    ('stop', 'laisifu', 'neutral', ('到喇，喺邊度停呀？', 'dou3 laa3, hai2 bin1 dou6 ting4 aa3?', 'We’re here. Where shall I stop?'), [
        ('here', '喺呢度停，唔該。', 'hai2 ni1 dou6 ting4, m4 goi1.', 'Stop here, please.', True, 'pay', ['hai2', 'nidou', 'ting', 'mgoi']),
        ('station', '喺地鐵站停，唔該。', 'hai2 dei6 tit3 zaam6 ting4, m4 goi1.', 'Stop at the MTR station, please.', True, 'pay', ['deitit', 'zaam', 'ting', 'mgoi']),
        ('clothes', '我要買衫。', 'ngo5 jiu3 maai5 saam1.', 'I want to buy clothes.', False, 'He’s asking where to stop (喺邊度停). Try 喺呢度停 (stop here).', ['maai5', 'saamCloth']),
    ]),
    ('pay', 'laisifu', 'happy', ('六十八蚊。', 'luk6 sap6 baat3 man1.', 'Sixty-eight dollars.'), [
        ('octopus', '我用八達通。', 'ngo5 jung6 baat3 daat6 tung1.', 'I’ll use my Octopus card.', True, 'bye', ['jung', 'baatdaattung']),
        ('cash', '用現金，唔該。', 'jung6 jin6 gam1, m4 goi1.', 'Cash, please.', True, 'bye', ['jung', 'jingam', 'mgoi']),
        ('ten', '十蚊。', 'sap6 man1.', 'Ten dollars.', False, 'That’s not enough! The fare is 六十八 (sixty-eight) dollars.', ['sap', 'man']),
    ]),
    ('bye', 'laisifu', 'waving', ('多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thanks! Bye!'), None),
])

mission('movieNight', 'movieNight', 'cinema-movie-night', 'Movie Night', 'cinema',
        'Buy cinema tickets from Ah Kei: pick a showing, say how many, get drinks and pay.', 'Beginner', 'u13-l4',
        ['tai', 'hei', 'tungWith', 'pangjau', 'dim', 'bun', 'loeng', 'jan', 'man', 'baatdaattung'],
        'Saying which film and who with, choosing a showing time, saying how many people, and paying. Uses Unit 7 (Days and time) and Unit 13 (Hobbies).',
        'Enjoy the film! You bought cinema tickets in Cantonese.', False, [
    ('greet', 'ahkei', 'waving', ('你好！睇戲呀？', 'nei5 hou2! tai2 hei3 aa3?', 'Hi! Here to see a film?'), [
        ('this', '係呀，我要睇呢個戲。', 'hai6 aa3, ngo5 jiu3 tai2 ni1 go3 hei3.', 'Yes, I’d like to see this film.', True, 'time', ['hai', 'jiu', 'tai', 'nigo', 'hei']),
        ('friend', '係呀，我同朋友睇戲。', 'hai6 aa3, ngo5 tung4 pang4 jau5 tai2 hei3.', 'Yes, I’m seeing a film with a friend.', True, 'time', ['hai', 'tungWith', 'pangjau', 'tai', 'hei']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'It’s evening, and she asked if you’re here for a film. Try 係呀，我要睇呢個戲.', ['zousan']),
    ]),
    ('time', 'ahkei', 'neutral', ('有七點半同九點半。', 'jau5 cat1 dim2 bun3 tung4 gau2 dim2 bun3.', 'There’s half past seven and half past nine.'), [
        ('seven', '七點半，唔該。', 'cat1 dim2 bun3, m4 goi1.', 'Half past seven, please.', True, 'howmany', ['cat', 'dim', 'bun', 'mgoi']),
        ('nine', '九點半啦。', 'gau2 dim2 bun3 laa1.', 'Let’s say half past nine.', True, 'howmany', ['gau', 'dim', 'bun']),
        ('saturday', '今日星期六。', 'gam1 jat6 sing1 kei4 luk6.', 'Today is Saturday.', False, 'She asked which time: 七點半 (7:30) or 九點半 (9:30). Choose one.', ['gamjat', 'singkei']),
    ]),
    ('howmany', 'ahkei', 'happy', ('幾多個人呀？', 'gei2 do1 go3 jan4 aa3?', 'How many people?'), [
        ('two', '兩個人，唔該。', 'loeng5 go3 jan4, m4 goi1.', 'Two, please.', True, 'drinks', ['loeng', 'go', 'jan', 'mgoi']),
        ('one', '一個人。', 'jat1 go3 jan4.', 'Just one.', True, 'drinks', ['jat', 'go', 'jan']),
        ('ji', '二個人。', 'ji6 go3 jan4.', 'Two (wrong word).', False, 'For “two of something”, Cantonese uses 兩 (loeng5), not 二: 兩個人.', ['ji', 'go', 'jan']),
    ]),
    ('drinks', 'ahkei', 'neutral', ('要唔要飲嘢呀？', 'jiu3 m4 jiu3 jam2 je5 aa3?', 'Would you like anything to drink?'), [
        ('water', '要兩杯水，唔該。', 'jiu3 loeng5 bui1 seoi2, m4 goi1.', 'Two glasses of water, please.', True, 'pay', ['jiu', 'loeng', 'bui', 'seoi2', 'mgoi']),
        ('no', '唔使，唔該。', 'm4 sai2, m4 goi1.', 'No need, thanks.', True, 'pay', ['msai', 'mgoi']),
        ('tasty', '好好食！', 'hou2 hou2 sik6!', 'It’s delicious!', False, 'You haven’t had anything yet! She asked if you’d like a drink (飲嘢). Say 要 (yes) or 唔使 (no need).', ['housik']),
    ]),
    ('pay', 'ahkei', 'happy', ('一百八十蚊。', 'jat1 baak3 baat3 sap6 man1.', 'That’s 180 dollars.'), [
        ('octopus', '用八達通，唔該。', 'jung6 baat3 daat6 tung1, m4 goi1.', 'By Octopus, please.', True, 'bye', ['jung', 'baatdaattung', 'mgoi']),
        ('card', '收唔收卡呀？', 'sau1 m4 sau1 kaat1 aa3?', 'Do you take cards?', True, 'bye', ['sau', 'kaat']),
        ('age', '我十八歲。', 'ngo5 sap6 baat3 seoi3.', 'I’m eighteen.', False, '歲 is for your age! She told you the price, 一百八十蚊 (180 dollars). Say how you’ll pay: 用八達通.', ['sap', 'baat', 'seoi']),
    ]),
    ('bye', 'ahkei', 'waving', ('多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Enjoy the film!'), None),
])

mission('streetSnacks', 'streetSnacks', 'snacks-street-snacks', 'Street Snacks', 'snacks',
        'Order a snack and a drink from Fong Je’s stall, and say where you’ll eat it.', 'Beginner', 'u4-l5',
        ['jiu', 'daantaat', 'bolobaau', 'naaicaa', 'haidou', 'lozau', 'sik', 'mgoi'],
        'Ordering food and a drink, eating here or taking away, and thanking the stallholder. Uses Unit 4 (Food and drink).',
        'Delicious! You ordered from a Hong Kong snack stall in Cantonese.', False, [
    ('greet', 'fongje', 'happy', ('食咩呀？', 'sik6 me1 aa3?', 'What’ll you have?'), [
        ('tart', '我要一個蛋撻，唔該。', 'ngo5 jiu3 jat1 go3 daan6 taat1, m4 goi1.', 'An egg tart, please.', True, 'drink', ['jiu', 'jat', 'go', 'daantaat', 'mgoi']),
        ('bun', '我要菠蘿包。', 'ngo5 jiu3 bo1 lo4 baau1.', 'I’d like a pineapple bun.', True, 'drink', ['jiu', 'bolobaau']),
        ('bill', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, 'You haven’t ordered yet! Tell her what you’d like: 我要… (I’d like…).', ['maaidaan']),
    ]),
    ('drink', 'fongje', 'neutral', ('要唔要奶茶呀？', 'jiu3 m4 jiu3 naai5 caa4 aa3?', 'Would you like a milk tea?'), [
        ('yes', '要，唔該。', 'jiu3, m4 goi1.', 'Yes, please.', True, 'eat', ['jiu', 'mgoi']),
        ('no', '唔使，唔該。', 'm4 sai2, m4 goi1.', 'No need, thanks.', True, 'eat', ['msai', 'mgoi']),
        ('age', '我五歲。', 'ngo5 ng5 seoi3.', 'I’m five years old.', False, 'She asked if you want a milk tea (要唔要奶茶). Answer 要 (yes) or 唔使 (no need).', ['ng', 'seoi']),
    ]),
    ('eat', 'fongje', 'neutral', ('喺度食定攞走呀？', 'hai2 dou6 sik6 ding6 lo2 zau2 aa3?', 'Eat here or take away?'), [
        ('away', '攞走，唔該。', 'lo2 zau2, m4 goi1.', 'Take away, please.', True, 'pay', ['lozau', 'mgoi']),
        ('here', '喺度食。', 'hai2 dou6 sik6.', 'Eat here.', True, 'pay', ['haidou', 'sik']),
        ('rice', '我食飯。', 'ngo5 sik6 faan6.', 'I eat rice.', False, 'She asked: eat here (喺度食) or take away (攞走)?', ['sik', 'faan']),
    ]),
    ('pay', 'narrator', None, 'You pay, and Fong Je hands you your food. It’s still warm!', [
        ('mgoi', '唔該！', 'm4 goi1!', 'Thanks! (for a service)', True, 'bye', ['mgoi']),
        ('mgoi-bye', '唔該，拜拜！', 'm4 goi1, baai1 baai3!', 'Thanks, bye!', True, 'bye', ['mgoi', 'baaibaai']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'You’ve already ordered and paid! Thank her with 唔該.', ['zousan']),
    ]),
    ('bye', 'fongje', 'waving', ('唔使客氣！拜拜！', 'm4 sai2 haak3 hei3! baai1 baai3!', 'You’re welcome! Bye!'), None),
])

mission('newCharger', 'newCharger', 'electronics-new-charger', 'A New Charger', 'electronics',
        'Buy a phone charger from Ah Fung, and try for a better price.', 'Beginner', 'u8-l4',
        ['maai5', 'maai6', 'daai', 'sai', 'gwai', 'peng', 'haksik', 'hungsik', 'jingam', 'baatdaattung'],
        'Asking for something in a shop, saying the size and colour, bargaining, and paying. Uses Unit 8 (Shopping).',
        'Nice bargaining! You bought a charger in Cantonese.', False, [
    ('shelf', 'narrator', None, 'Your phone charger broke this morning. You spot a new one on Ah Fung’s shelf.', 'greet'),
    ('greet', 'ahfung', 'waving', ('你好！要咩呀？', 'nei5 hou2! jiu3 me1 aa3?', 'Hi! What are you after?'), [
        ('buy', '我要買呢個。', 'ngo5 jiu3 maai5 ni1 go3.', 'I’d like to buy this one.', True, 'size', ['jiu', 'maai5', 'nigo']),
        ('have', '有冇呢個呀？', 'jau5 mou5 ni1 go3 aa3?', 'Do you have this one?', True, 'size', ['jau', 'mou', 'nigo']),
        ('sell', '我要賣呢個。', 'ngo5 jiu3 maai6 ni1 go3.', 'I’d like to sell this one.', False, 'Careful with the tone! 賣 (maai6) means “sell”. To buy, it’s 買 (maai5).', ['maai6']),
    ]),
    ('size', 'ahfung', 'neutral', ('有呀。你要大定細呀？', 'jau5 aa3. nei5 jiu3 daai6 ding6 sai3 aa3?', 'Sure. Do you want a big one or a small one?'), [
        ('big', '大，唔該。', 'daai6, m4 goi1.', 'A big one, please.', True, 'colour', ['daai', 'mgoi']),
        ('small', '我要細，唔該。', 'ngo5 jiu3 sai3, m4 goi1.', 'A small one, please.', True, 'colour', ['jiu', 'sai', 'mgoi']),
        ('black', '我要黑色。', 'ngo5 jiu3 hak1 sik1.', 'I want a black one.', False, 'He asked big (大) or small (細). The colour comes next!', ['haksik']),
    ]),
    ('colour', 'ahfung', 'happy', ('黑色定紅色呀？', 'hak1 sik1 ding6 hung4 sik1 aa3?', 'Black or red?'), [
        ('black', '黑色。', 'hak1 sik1.', 'Black.', True, 'price', ['haksik']),
        ('red', '紅色啦。', 'hung4 sik1 laa1.', 'Red, please.', True, 'price', ['hungsik']),
        ('age', '我十歲。', 'ngo5 sap6 seoi3.', 'I’m ten.', False, 'He asked which colour: 黑色 (black) or 紅色 (red).', ['sap', 'seoi']),
    ]),
    ('price', 'ahfung', 'neutral', ('一百二十蚊。', 'jat1 baak3 ji6 sap6 man1.', 'A hundred and twenty dollars.'), [
        ('cheaper', '好貴呀！平少少啦。', 'hou2 gwai3 aa3! peng4 siu2 siu2 laa1.', 'That’s expensive! A little cheaper, please.', True, 'discount', ['gwai', 'peng', 'siusiu']),
        ('take', '好，我要。', 'hou2, ngo5 jiu3.', 'OK, I’ll take it.', True, 'pay', ['hou', 'jiu']),
        ('cheap', '好平呀！平少少啦。', 'hou2 peng4 aa3! peng4 siu2 siu2 laa1.', 'It’s cheap! A little cheaper, please.', False, 'You said it’s cheap (平), then asked for cheaper! If it costs too much, say 好貴 (expensive).', ['peng']),
    ]),
    ('discount', 'ahfung', 'happy', ('好啦，一百蚊。', 'hou2 laa1, jat1 baak3 man1.', 'All right, a hundred dollars.'), [
        ('deal', '好呀，多謝！', 'hou2 aa3, do1 ze6!', 'Great, thanks!', True, 'pay', ['hou', 'doze']),
        ('ninety', '九十蚊好唔好呀？', 'gau2 sap6 man1 hou2 m4 hou2 aa3?', 'How about ninety?', True, 'final', ['gau', 'sap', 'man']),
        ('ten', '十蚊！', 'sap6 man1!', 'Ten dollars!', False, 'He’ll never sell it for ten! He offered 一百 (a hundred).', ['sap', 'man']),
    ]),
    ('final', 'ahfung', 'confused', ('一百蚊，好平㗎喇！', 'jat1 baak3 man1, hou2 peng4 gaa3 laa3!', 'A hundred is really cheap already!'), [
        ('ok', '好啦，一百蚊。', 'hou2 laa1, jat1 baak3 man1.', 'OK, a hundred dollars.', True, 'pay', ['baak', 'man']),
        ('fine', '好，冇問題。', 'hou2, mou5 man6 tai4.', 'OK, no problem.', True, 'pay', ['moumantai']),
        ('cheap', '我唔要，好平呀。', 'ngo5 m4 jiu3, hou2 peng4 aa3.', 'I don’t want it, it’s cheap.', False, '平 means “cheap”, which is good! A hundred is a fair price: 好啦！', ['peng']),
    ]),
    ('pay', 'ahfung', 'neutral', ('現金定八達通呀？', 'jin6 gam1 ding6 baat3 daat6 tung1 aa3?', 'Cash or Octopus?'), [
        ('octopus', '八達通，唔該。', 'baat3 daat6 tung1, m4 goi1.', 'Octopus, please.', True, 'bye', ['baatdaattung', 'mgoi']),
        ('cash', '現金，唔該。', 'jin6 gam1, m4 goi1.', 'Cash, please.', True, 'bye', ['jingam', 'mgoi']),
        ('where', '喺邊度呀？', 'hai2 bin1 dou6 aa3?', 'Where is it?', False, 'He asked how you’re paying: 現金 (cash) or 八達通 (Octopus)?', ['bindou']),
    ]),
    ('bye', 'ahfung', 'waving', ('多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!'), None),
])

mission('newHaircut', 'newHaircut', 'salon-new-haircut', 'A New Haircut', 'salon',
        'Tell Ah Man how you’d like your hair cut, and say whether you like it.', 'Beginner', 'u21-l6',
        ['joekMeet', 'zo', 'taufaat', 'dyun', 'coeng', 'siusiu', 'taai', 'leng', 'zungji', 'mgoi'],
        'Saying when you booked, describing a haircut, giving an opinion and asking for a change. Uses Unit 18 (Wants) and Unit 21 (Comparing).',
        'Looking good! You got a haircut, all in Cantonese.', False, [
    ('greet', 'ahman', 'waving', ('你好！你約咗幾點呀？', 'nei5 hou2! nei5 joek3 zo2 gei2 dim2 aa3?', 'Hi! What time did you book for?'), [
        ('three', '我約咗三點。', 'ngo5 joek3 zo2 saam1 dim2.', 'I booked for three o’clock.', True, 'style', ['joekMeet', 'zo', 'saam', 'dim']),
        ('short', '三點，唔該。', 'saam1 dim2, m4 goi1.', 'Three o’clock, please.', True, 'style', ['saam', 'dim', 'mgoi']),
        ('tea', '我要一杯奶茶。', 'ngo5 jiu3 jat1 bui1 naai5 caa4.', 'I’d like a milk tea.', False, 'She asked what time you booked for (約咗幾點). Answer 我約咗三點.', ['naaicaa']),
    ]),
    ('style', 'ahman', 'neutral', ('你想頭髮點呀？', 'nei5 soeng2 tau4 faat3 dim2 aa3?', 'How would you like your hair?'), [
        ('little', '短少少，唔該。', 'dyun2 siu2 siu2, m4 goi1.', 'A little shorter, please.', True, 'work', ['dyun', 'siusiu', 'mgoi']),
        ('nottoo', '我想短啲，唔好太短。', 'ngo5 soeng2 dyun2 di1, m4 hou2 taai3 dyun2.', 'I’d like it shorter, but not too short.', True, 'work', ['soengWant', 'dyun', 'di', 'mhou', 'taai']),
        ('longer', '我想長啲。', 'ngo5 soeng2 coeng4 di1.', 'I’d like it longer.', False, 'She can’t make your hair longer! Try 短少少 (a little shorter).', ['soengWant', 'coeng']),
    ]),
    ('work', 'ahman', 'happy', ('你今日唔使返工呀？', 'nei5 gam1 jat6 m4 sai2 faan1 gung1 aa3?', 'No work today?'), [
        ('saturday', '唔使，今日星期六。', 'm4 sai2, gam1 jat6 sing1 kei4 luk6.', 'No, it’s Saturday today.', True, 'check', ['msai', 'gamjat', 'singkei']),
        ('finished', '我今日放工早。', 'ngo5 gam1 jat6 fong3 gung1 zou2.', 'I finished work early today.', True, 'check', ['gamjat', 'fonggung', 'zouEarly']),
        ('name', '我叫阿明。', 'ngo5 giu3 aa3 ming4.', 'I’m Ah Ming.', False, 'She asked if you don’t have work today (唔使返工). Answer 唔使 (no need), or say you’ve finished work.', ['giu', 'aaming']),
    ]),
    ('check', 'ahman', 'neutral', ('好喇！你中唔中意呀？', 'hou2 laa3! nei5 zung1 m4 zung1 ji3 aa3?', 'All done! Do you like it?'), [
        ('love', '好靚呀！好中意！', 'hou2 leng3 aa3! hou2 zung1 ji3!', 'It looks great! I love it!', True, 'pay', ['leng', 'zungji']),
        ('shorter', '再短少少，好唔好呀？', 'zoi3 dyun2 siu2 siu2, hou2 m4 hou2 aa3?', 'A little shorter still, OK?', True, 'again', ['zoi', 'dyun', 'siusiu']),
        ('price', '幾多錢呀？', 'gei2 do1 cin2 aa3?', 'How much is it?', False, 'First she wants to know if you like it (中唔中意). Say 好中意 or ask for a change.', ['geido', 'cin']),
    ]),
    ('again', 'ahman', 'happy', ('冇問題！而家呢？', 'mou5 man6 tai4! ji4 gaa1 ne1?', 'No problem! How about now?'), [
        ('perfect', '好呀，好靚！', 'hou2 aa3, hou2 leng3!', 'Great, it looks good!', True, 'pay', ['hou', 'leng']),
        ('lovely', '好靚，多謝！', 'hou2 leng3, do1 ze6!', 'Lovely, thank you!', True, 'pay', ['leng', 'doze']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'You’ve been here a while! Tell her if it looks good: 好靚!', ['zousan']),
    ]),
    ('pay', 'ahman', 'neutral', ('二百八十蚊。', 'ji6 baak3 baat3 sap6 man1.', 'That’s 280 dollars.'), [
        ('octopus', '用八達通，唔該。', 'jung6 baat3 daat6 tung1, m4 goi1.', 'By Octopus, please.', True, 'bye', ['jung', 'baatdaattung', 'mgoi']),
        ('card', '收唔收卡呀？', 'sau1 m4 sau1 kaat1 aa3?', 'Do you take cards?', True, 'bye', ['sau', 'kaat']),
        ('cheap', '太平喇！', 'taai3 peng4 laa3!', 'That’s too cheap!', False, '太平 means “too cheap”! Just say how you’ll pay: 用八達通 (by Octopus).', ['taai', 'peng']),
    ]),
    ('bye', 'ahman', 'waving', ('多謝！下次見！', 'do1 ze6! haa6 ci3 gin3!', 'Thank you! See you next time!'), None),
])

mission('catchTheFerry', 'catchTheFerry', 'pier-catch-the-ferry', 'Catch the Ferry', 'pier',
        'Buy ferry tickets from Cheung Saang: say how many, choose a time, and pay.', 'Beginner', 'u9-l5',
        ['jan', 'loeng', 'dim', 'bun', 'daap', 'baatdaattung', 'mgoi'],
        'Saying how many people, asking about times, and paying by Octopus. Uses Unit 7 (Days and time) and Unit 9 (Getting around).',
        'All aboard! You bought ferry tickets in Cantonese.', False, [
    ('window', 'narrator', None, 'You walk up to the ticket window at the ferry pier.', 'greet'),
    ('greet', 'cheungsaang', 'neutral', ('你好！幾多個人呀？', 'nei5 hou2! gei2 do1 go3 jan4 aa3?', 'Hello! How many people?'), [
        ('one', '一個人，唔該。', 'jat1 go3 jan4, m4 goi1.', 'Just one, please.', True, 'next', ['jat', 'go', 'jan', 'mgoi']),
        ('two', '兩個人，唔該。', 'loeng5 go3 jan4, m4 goi1.', 'Two, please.', True, 'next', ['loeng', 'go', 'jan', 'mgoi']),
        ('ji', '二個人。', 'ji6 go3 jan4.', 'Two (wrong word).', False, 'For “two of something”, Cantonese uses 兩 (loeng5), not 二: 兩個人.', ['ji', 'go', 'jan']),
    ]),
    ('next', 'cheungsaang', 'happy', ('三點半，好唔好呀？', 'saam1 dim2 bun3, hou2 m4 hou2 aa3?', 'The half past three one, OK?'), [
        ('take', '好，三點半。', 'hou2, saam1 dim2 bun3.', 'OK, half past three.', True, 'pay', ['hou', 'saam', 'dim', 'bun']),
        ('earlier', '有冇兩點半呀？', 'jau5 mou5 loeng5 dim2 bun3 aa3?', 'Is there one at half past two?', True, 'earliest', ['jau', 'mou', 'loeng', 'dim', 'bun']),
        ('day', '今日星期幾呀？', 'gam1 jat6 sing1 kei4 gei2 aa3?', 'What day is it today?', False, 'He told you the time (三點半, half past three). Say whether it’s OK: 好，三點半.', ['gamjat', 'singkei']),
    ]),
    ('earliest', 'cheungsaang', 'neutral', ('冇呀，對唔住。', 'mou5 aa3, deoi3 m4 zyu6.', 'No, sorry.'), [
        ('ok', '冇問題，三點半啦。', 'mou5 man6 tai4, saam1 dim2 bun3 laa1.', 'No problem, half past three then.', True, 'pay', ['moumantai', 'saam', 'dim', 'bun']),
        ('fine', '好，三點半。', 'hou2, saam1 dim2 bun3.', 'OK, half past three.', True, 'pay', ['hou', 'dim', 'bun']),
        ('two', '兩點半啦。', 'loeng5 dim2 bun3 laa1.', 'Half past two, then.', False, 'There isn’t one at half past two! Say 冇問題，三點半啦 (no problem, half past three).', ['loeng', 'dim', 'bun']),
    ]),
    ('pay', 'cheungsaang', 'happy', ('六十蚊。', 'luk6 sap6 man1.', 'Sixty dollars.'), [
        ('octopus', '我用八達通。', 'ngo5 jung6 baat3 daat6 tung1.', 'I’ll use my Octopus card.', True, 'bye', ['jung', 'baatdaattung']),
        ('cash', '用現金，唔該。', 'jung6 jin6 gam1, m4 goi1.', 'Cash, please.', True, 'bye', ['jung', 'jingam', 'mgoi']),
        ('far', '好遠呀！', 'hou2 jyun5 aa3!', 'It’s far!', False, 'He told you the price, 六十蚊 (sixty dollars). Say how you’ll pay: 我用八達通.', ['jyun']),
    ]),
    ('bye', 'cheungsaang', 'waving', ('多謝！喺嗰度搭呀。', 'do1 ze6! hai2 go2 dou6 daap3 aa3.', 'Thanks! You board over there.'), None),
])

mission('seafoodDinner', 'seafoodDinner', 'seafood-seafood-dinner', 'Seafood by the Sea', 'seafood',
        'Choose fresh seafood with Ah Keung and enjoy dinner by the harbour.', 'Elementary', 'u27-l5',
        ['jan', 'si', 'laat', 'peng', 'ningcaa', 'zaubing', 'housik', 'maaidaan'],
        'Saying how many people, trying something new, asking if it’s spicy, asking for something cheaper, ordering drinks your way and the bill. Uses Unit 18 (Wants) and Unit 27 (What do you think?).',
        'What a feast! You ordered seafood in Cantonese.', False, [
    ('greet', 'ahkeung', 'waving', ('你好！幾多個人呀？', 'nei5 hou2! gei2 do1 go3 jan4 aa3?', 'Hello! How many people?'), [
        ('two', '兩個人，唔該。', 'loeng5 go3 jan4, m4 goi1.', 'Two, please.', True, 'fish', ['loeng', 'go', 'jan', 'mgoi']),
        ('four', '四個人。', 'sei3 go3 jan4.', 'Four.', True, 'fish', ['sei', 'go', 'jan']),
        ('time', '兩點。', 'loeng5 dim2.', 'Two o’clock.', False, 'That’s a time! He asked how many people (幾多個人): 兩個人 (two people).', ['loeng', 'dim']),
    ]),
    ('fish', 'ahkeung', 'happy', ('呢個好好食㗎！你想唔想試吓呀？', 'ni1 go3 hou2 hou2 sik6 gaa3! nei5 soeng2 m4 soeng2 si3 haa5 aa3?', 'This one’s really good! Would you like to try it? (pointing at the fish tank)'), [
        ('try', '好呀，我想試吓。', 'hou2 aa3, ngo5 soeng2 si3 haa5.', 'Sure, I’d like to try it.', True, 'price', ['soengWant', 'si', 'haaBit']),
        ('spicy', '辣唔辣㗎？', 'laat6 m4 laat6 gaa3?', 'Is it spicy?', True, 'spicy', ['laat']),
        ('coffee', '我想飲咖啡。', 'ngo5 soeng2 jam2 gaa3 fe1.', 'I’d like a coffee.', False, 'He’s showing you the seafood! Say 好呀，我想試吓 (sure, I’d like to try it).', ['jam', 'gaafe']),
    ]),
    ('spicy', 'ahkeung', 'neutral', ('唔辣，少少咸。', 'm4 laat6, siu2 siu2 haam4.', 'Not spicy, a little salty.'), 'price'),
    ('price', 'ahkeung', 'neutral', ('呢個一百五十蚊。', 'ni1 go3 jat1 baak3 ng5 sap6 man1.', 'This one’s a hundred and fifty dollars.'), [
        ('take', '好，就要呢個。', 'hou2, zau6 jiu3 ni1 go3.', 'OK, I’ll have this one.', True, 'drink', ['zau', 'jiu', 'nigo']),
        ('cheaper', '有冇平啲嘅呀？', 'jau5 mou5 peng4 di1 ge3 aa3?', 'Is there a cheaper one?', True, 'cheaper', ['jau', 'mou', 'peng', 'di']),
        ('mixed', '好貴，我好中意！', 'hou2 gwai3, ngo5 hou2 zung1 ji3!', 'It’s expensive, I love it!', False, 'That’s a bit confusing! Either take it (就要呢個) or ask for a cheaper one (有冇平啲嘅).', ['gwai', 'zungji']),
    ]),
    ('cheaper', 'ahkeung', 'happy', ('呢個一百蚊，都好好食㗎！', 'ni1 go3 jat1 baak3 man1, dou1 hou2 hou2 sik6 gaa3!', 'This one’s a hundred dollars, and it’s delicious too!'), [
        ('ok', '好，要呢個。', 'hou2, jiu3 ni1 go3.', 'OK, I’ll have this one.', True, 'drink', ['jiu', 'nigo']),
        ('great', '好呀，多謝！', 'hou2 aa3, do1 ze6!', 'Great, thanks!', True, 'drink', ['doze']),
        ('far', '好遠呀！', 'hou2 jyun5 aa3!', 'It’s so far!', False, '遠 means far. He offered a cheaper one (一百蚊). Say 好，要呢個.', ['jyun']),
    ]),
    ('drink', 'ahkeung', 'neutral', ('飲啲咩呀？', 'jam2 di1 me1 aa3?', 'What would you like to drink?'), [
        ('lemontea', '凍檸茶，走冰，唔該。', 'dung3 ning4 caa4, zau2 bing1, m4 goi1.', 'Iced lemon tea, no ice, please.', True, 'meal', ['dung', 'ningcaa', 'zaubing', 'mgoi']),
        ('tea', '一杯熱茶，唔該。', 'jat1 bui1 jit6 caa4, m4 goi1.', 'A hot tea, please.', True, 'meal', ['bui', 'jit', 'caa', 'mgoi']),
        ('tired', '我好攰。', 'ngo5 hou2 gui6.', 'I’m really tired.', False, 'He asked what you’d like to drink (飲啲咩). Try 凍檸茶 (iced lemon tea).', ['gui']),
    ]),
    ('meal', 'ahkeung', 'happy', ('好唔好食呀？', 'hou2 m4 hou2 sik6 aa3?', 'How was it?'), [
        ('tasty', '好好食，多謝！', 'hou2 hou2 sik6, do1 ze6!', 'Delicious, thank you!', True, 'bye', ['housik', 'doze']),
        ('bill', '好好食！唔該埋單。', 'hou2 hou2 sik6! m4 goi1 maai4 daan1.', 'Delicious! The bill, please.', True, 'bye', ['housik', 'maaidaan']),
        ('unwell', '我唔舒服。', 'ngo5 m4 syu1 fuk6.', 'I don’t feel well.', False, 'Hopefully not after the seafood! He asked if it was good. Say 好好食 (delicious).', ['syufuk']),
    ]),
    ('bye', 'ahkeung', 'waving', ('多謝！下次再嚟呀！', 'do1 ze6! haa6 ci3 zoi3 lai4 aa3!', 'Thank you! Come again!'), None),
])

mission('rentABike', 'rentABike', 'bikes-rent-a-bike', 'Rent a Bike', 'bikes',
        'Rent bikes from Lei Baak to explore the island.', 'Beginner', 'u14-l4',
        ['geido', 'jan', 'loeng', 'man', 'dim', 'geidak', 'dak', 'moumantai'],
        'Saying how many people, agreeing a time to come back, and paying. Uses Unit 7 (Days and time) and Unit 14 (Making plans).',
        'Off you go! You rented bikes in Cantonese.', True, [
    ('shop', 'narrator', None, 'You and a friend stop at Lei Baak’s bike hire shop. Rows of bikes stand outside.', 'greet'),
    ('greet', 'leibaak', 'waving', ('早晨！幾多個人呀？', 'zou2 san4! gei2 do1 go3 jan4 aa3?', 'Morning! How many of you?'), [
        ('two', '兩個人，唔該。', 'loeng5 go3 jan4, m4 goi1.', 'Two, please.', True, 'price', ['loeng', 'go', 'jan', 'mgoi']),
        ('price', '兩個人。幾多錢呀？', 'loeng5 go3 jan4. gei2 do1 cin2 aa3?', 'Two. How much is it?', True, 'price', ['loeng', 'jan', 'geido', 'cin']),
        ('ji', '二個人。', 'ji6 go3 jan4.', 'Two (wrong word).', False, 'For “two of something”, say 兩 (loeng5), not 二: 兩個人.', ['ji', 'go', 'jan']),
    ]),
    ('price', 'leibaak', 'happy', ('一個人三十蚊。你幾點返嚟呀？', 'jat1 go3 jan4 saam1 sap6 man1. nei5 gei2 dim2 faan1 lai4 aa3?', 'Thirty dollars each. What time will you be back?'), [
        ('five', '五點返嚟。', 'ng5 dim2 faan1 lai4.', 'Back at five.', True, 'back', ['ng', 'dim', 'faan1', 'lai']),
        ('half', '四點半，得唔得呀？', 'sei3 dim2 bun3, dak1 m4 dak1 aa3?', 'Half past four, is that OK?', True, 'back', ['sei', 'dim', 'bun', 'dak']),
        ('tomorrow', '聽日見！', 'ting1 jat6 gin3!', 'See you tomorrow!', False, 'You haven’t even left yet! He asked what time you’ll be back today (幾點返嚟).', ['tingjat', 'gin']),
    ]),
    ('back', 'leibaak', 'neutral', ('得！記得五點返嚟呀！', 'dak1! gei3 dak1 ng5 dim2 faan1 lai4 aa3!', 'OK! Remember to be back by then!'), [
        ('ok', '好，冇問題！', 'hou2, mou5 man6 tai4!', 'OK, no problem!', True, 'pay', ['hou', 'moumantai']),
        ('fine', '得！我記得。', 'dak1! ngo5 gei3 dak1.', 'OK! I’ll remember.', True, 'pay', ['dak', 'geidak']),
        ('cold', '好凍呀。', 'hou2 dung3 aa3.', 'It’s cold.', False, 'He asked you to remember to come back in time. Say 好，冇問題 (OK, no problem).', ['dung']),
    ]),
    ('pay', 'leibaak', 'happy', ('六十蚊。', 'luk6 sap6 man1.', 'Sixty dollars.'), [
        ('octopus', '用八達通，得唔得呀？', 'jung6 baat3 daat6 tung1, dak1 m4 dak1 aa3?', 'Can I pay by Octopus?', True, 'bye', ['jung', 'baatdaattung', 'dak']),
        ('cash', '用現金，唔該。', 'jung6 jin6 gam1, m4 goi1.', 'Cash, please.', True, 'bye', ['jung', 'jingam', 'mgoi']),
        ('far', '好遠呀！', 'hou2 jyun5 aa3!', 'It’s far!', False, 'He told you the price, 六十蚊 (sixty dollars). Say how you’ll pay.', ['jyun']),
    ]),
    ('bye', 'leibaak', 'waving', ('好！拜拜，一陣見！', 'hou2! baai1 baai3, jat1 zan6 gin3!', 'Great! Bye, see you later!'), None),
])

mission('hotDayBeach', 'hotDayBeach', 'beach-hot-day', 'A Hot Day at the Beach', 'beach',
        'Cool down with a drink at Ah Ching’s beach kiosk and chat about the heat.', 'Beginner', 'u11-l4',
        ['jit', 'dung', 'genghot', 'haatin', 'geidak', 'daai3', 'ze', 'zungji'],
        'Talking about the weather and how you feel, buying drinks, and taking advice. Uses Unit 10 (Feelings) and Unit 11 (Weather).',
        'Stay cool! You had a sunny chat at the beach in Cantonese.', True, [
    ('greet', 'ahching', 'waving', ('你好！今日好熱呀！', 'nei5 hou2! gam1 jat6 hou2 jit6 aa3!', 'Hi! It’s so hot today!'), [
        ('hot', '係呀，好熱！', 'hai6 aa3, hou2 jit6!', 'Yes, really hot!', True, 'drink', ['hai', 'jit']),
        ('thirsty', '係呀，我好頸渴。', 'hai6 aa3, ngo5 hou2 geng2 hot3.', 'Yes, I’m really thirsty.', True, 'drink', ['hai', 'genghot']),
        ('cold', '今日好凍呀。', 'gam1 jat6 hou2 dung3 aa3.', 'It’s cold today.', False, '凍 means cold! On a day this hot, say 好熱 (really hot).', ['dung']),
    ]),
    ('drink', 'ahching', 'happy', ('飲嘢啦！要咩呀？', 'jam2 je5 laa1! jiu3 me1 aa3?', 'Have a drink! What would you like?'), [
        ('water', '一杯凍水，唔該。', 'jat1 bui1 dung3 seoi2, m4 goi1.', 'A cold water, please.', True, 'summer', ['bui', 'dung', 'seoi2', 'mgoi']),
        ('tea', '兩杯凍奶茶。', 'loeng5 bui1 dung3 naai5 caa4.', 'Two iced milk teas.', True, 'summer', ['loeng', 'bui', 'dung', 'naaicaa']),
        ('hottea', '一杯熱奶茶。', 'jat1 bui1 jit6 naai5 caa4.', 'A hot milk tea.', False, 'A hot milk tea on a day like this? Try something cold (凍): 一杯凍水 (a cold water).', ['jit', 'naaicaa']),
    ]),
    ('summer', 'ahching', 'neutral', ('你中唔中意夏天呀？', 'nei5 zung1 m4 zung1 ji3 haa6 tin1 aa3?', 'Do you like summer?'), [
        ('yes', '中意！夏天好開心。', 'zung1 ji3! haa6 tin1 hou2 hoi1 sam1.', 'I do! Summer’s great.', True, 'sun', ['zungji', 'haatin', 'hoisam']),
        ('no', '唔中意，夏天好熱。', 'm4 zung1 ji3, haa6 tin1 hou2 jit6.', 'No, summer’s too hot.', True, 'sun', ['zungji', 'haatin', 'jit']),
        ('eaten', '我食咗飯喇。', 'ngo5 sik6 zo2 faan6 laa3.', 'I’ve eaten already.', False, 'She asked if you like summer (中唔中意夏天). Answer 中意 or 唔中意.', ['sik', 'zo']),
    ]),
    ('sun', 'ahching', 'happy', ('記得帶遮呀！好熱㗎！', 'gei3 dak1 daai3 ze1 aa3! hou2 jit6 gaa3!', 'Remember to take an umbrella for the sun! It’s really hot!'), [
        ('thanks', '好，多謝！', 'hou2, do1 ze6!', 'OK, thanks!', True, 'bye', ['doze']),
        ('have', '我帶咗遮。', 'ngo5 daai3 zo2 ze1.', 'I’ve brought one.', True, 'bye', ['daai3', 'zo', 'ze']),
        ('cold', '我好凍。', 'ngo5 hou2 dung3.', 'I’m cold.', False, '凍 means cold, not likely today! She’s reminding you to take an umbrella (遮). Say 好，多謝!', ['dung']),
    ]),
    ('bye', 'ahching', 'waving', ('拜拜！聽日見！', 'baai1 baai3! ting1 jat6 gin3!', 'Bye! See you tomorrow!'), None),
])

mission('toTheTop', 'toTheTop', 'hiking-to-the-top', 'To the Top', 'hiking',
        'Ask Mei Je the way to the top of the hill, and how far it is.', 'Beginner', 'u13-l2',
        ['haangsaan', 'zikhang', 'zyun', 'zoLeft', 'jyun', 'kan', 'gui'],
        'Asking the way, understanding directions, near and far, and saying how you feel. Uses Unit 9 (Getting around), Unit 10 (Feelings) and Unit 13 (Hobbies).',
        'You made it! You asked the way on a hiking trail in Cantonese.', True, [
    ('greet', 'meije', 'waving', ('早晨！你都嚟行山呀？', 'zou2 san4! nei5 dou1 lai4 haang4 saan1 aa3?', 'Morning! You’re out hiking too?'), [
        ('yes', '係呀！早晨！', 'hai6 aa3! zou2 san4!', 'Yes! Good morning!', True, 'way', ['hai', 'zousan']),
        ('like', '係呀，我好中意行山。', 'hai6 aa3, ngo5 hou2 zung1 ji3 haang4 saan1.', 'Yes, I love hiking.', True, 'way', ['hai', 'zungji', 'haangsaan']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’ve only just met! Say 早晨 (good morning) back.', ['baaibaai']),
    ]),
    ('way', 'meije', 'neutral', ('你去邊度呀？', 'nei5 heoi3 bin1 dou6 aa3?', 'Where are you heading?'), [
        ('top', '我去嗰度。', 'ngo5 heoi3 go2 dou6.', 'Up there. (pointing at the top)', True, 'directions', ['heoi', 'godou']),
        ('where', '我去嗰度，點去呀？', 'ngo5 heoi3 go2 dou6, dim2 heoi3 aa3?', 'Up there. How do I get there?', True, 'directions', ['heoi', 'godou', 'dimHow']),
        ('eat', '我要食飯。', 'ngo5 jiu3 sik6 faan6.', 'I want to eat.', False, 'She asked where you’re heading (去邊度). Point at the top: 我去嗰度.', ['sik', 'faan']),
    ]),
    ('directions', 'meije', 'happy', ('直行，轉左。', 'zik6 haang4, zyun3 zo2.', 'Go straight on, then turn left.'), [
        ('gotit', '直行，轉左。多謝！', 'zik6 haang4, zyun3 zo2. do1 ze6!', 'Straight on, then left. Thanks!', True, 'tired', ['zikhang', 'zyun', 'zoLeft', 'doze']),
        ('far', '遠唔遠呀？', 'jyun5 m4 jyun5 aa3?', 'Is it far?', True, 'far', ['jyun']),
        ('right', '轉右？', 'zyun3 jau6?', 'Turn right?', False, 'She said 轉左 (turn left), not 轉右 (turn right)!', ['zyun', 'jauRight']),
    ]),
    ('far', 'meije', 'neutral', ('唔係好遠。', 'm4 hai6 hou2 jyun5.', 'Not very far.'), [
        ('thanks', '好，多謝！', 'hou2, do1 ze6!', 'OK, thanks!', True, 'tired', ['doze']),
        ('close', '好呀，好近！', 'hou2 aa3, hou2 kan5!', 'Great, it’s close!', True, 'tired', ['kan']),
        ('veryfar', '好遠呀！', 'hou2 jyun5 aa3!', 'That’s so far!', False, 'She said it’s not very far (唔係好遠).', ['jyun']),
    ]),
    ('tired', 'meije', 'happy', ('你攰唔攰呀？飲水啦。', 'nei5 gui6 m4 gui6 aa3? jam2 seoi2 laa1.', 'Are you tired? Have some water.'), [
        ('little', '有少少攰，多謝！', 'jau5 siu2 siu2 gui6, do1 ze6!', 'A little tired, thanks!', True, 'bye', ['siusiu', 'gui', 'doze']),
        ('happy', '唔攰，我好開心！', 'm4 gui6, ngo5 hou2 hoi1 sam1!', 'Not tired, I’m really happy!', True, 'bye', ['gui', 'hoisam']),
        ('bill', '唔該，埋單。', 'm4 goi1, maai4 daan1.', 'The bill, please.', False, 'You’re on a hill, not in a restaurant! She asked if you’re tired (攰唔攰).', ['maaidaan']),
    ]),
    ('bye', 'meije', 'waving', ('好！嗰度見！', 'hou2! go2 dou6 gin3!', 'Great! See you up there!'), None),
])

mission('meetSomeone', 'meetSomeone', 'cafe-meet-someone', 'Meet Someone', 'cafe',
        'Ling wants to get to know her new regular. Tell her your name, and who your friend is.', 'Absolute beginner', 'u2-l2',
        ['ngo', 'nei', 'keoi', 'giu', 'me', 'meng', 'baaibaai'],
        'Giving your name, asking hers, and saying who someone else is. Uses Unit 2 (Me and you).',
        'Lovely! You and Ling are on first-name terms now.', False, [
    ('name', 'ling', 'happy', ('你好！你叫咩名呀？', 'nei5 hou2! nei5 giu3 me1 meng2 aa3?', 'Hi! What’s your name?'), [
        ('ming', '我叫阿明。', 'ngo5 giu3 aa3 ming4.', 'I’m Ah Ming.', True, 'nice', ['ngo', 'giu', 'aaming']),
        ('hello', '你好！我叫阿明。', 'nei5 hou2! ngo5 giu3 aa3 ming4.', 'Hi! I’m Ah Ming.', True, 'nice', ['neihou', 'ngo', 'giu', 'aaming']),
        ('keoi', '佢叫阿明。', 'keoi5 giu3 aa3 ming4.', 'He’s called Ah Ming.', False, '佢 means he or she. She asked about you (你): answer 我叫… (I’m called…).', ['keoi', 'giu', 'aaming']),
    ]),
    ('nice', 'ling', 'happy', ('你好，阿明！', 'nei5 hou2, aa3 ming4!', 'Hi, Ah Ming!'), [
        ('ask', '你叫咩名呀？', 'nei5 giu3 me1 meng2 aa3?', 'What’s your name?', True, 'ling', ['nei', 'giu', 'me', 'meng', 'aa']),
        ('ask-hi', '你好！你叫咩名呀？', 'nei5 hou2! nei5 giu3 me1 meng2 aa3?', 'Hi! What’s your name?', True, 'ling', ['neihou', 'nei', 'giu', 'me', 'meng']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’ve only just met! Ask her name: 你叫咩名呀？', ['baaibaai']),
    ]),
    ('ling', 'ling', 'happy', ('我叫阿玲。', 'ngo5 giu3 aa3 ling4.', 'I’m Ling.'), 'friend'),
    ('friend', 'narrator', None, 'Your colleague Kit comes in and waves at you. Ling looks at him, then at you.', 'who'),
    ('who', 'ling', 'neutral', ('佢叫咩名呀？', 'keoi5 giu3 me1 meng2 aa3?', 'What’s his name?'), [
        ('kit', '佢叫阿傑。', 'keoi5 giu3 aa3 git6.', 'He’s called Kit.', True, 'kit', ['keoi', 'giu']),
        ('kit-short', '阿傑。', 'aa3 git6.', 'Kit.', True, 'kit', []),
        ('ngo', '我叫阿傑。', 'ngo5 giu3 aa3 git6.', 'I’m called Kit.', False, '我 means I. You’re telling her about him: use 佢 (he): 佢叫阿傑。', ['ngo', 'giu']),
    ]),
    ('kit', 'ling', 'happy', ('你好，阿傑！', 'nei5 hou2, aa3 git6!', 'Hi, Kit!'), 'leave'),
    ('leave', 'narrator', None, 'You and Kit finish your drinks. Time to go!', [
        ('bye', '拜拜，阿玲！', 'baai1 baai3, aa3 ling4!', 'Bye, Ling!', True, 'bye', ['baaibaai']),
        ('mgoi-bye', '唔該，拜拜！', 'm4 goi1, baai1 baai3!', 'Thanks, bye!', True, 'bye', ['mgoi', 'baaibaai']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'You’re leaving now! Say 拜拜 (bye).', ['zousan']),
    ]),
    ('bye', 'ling', 'waving', ('拜拜！', 'baai1 baai3!', 'Bye!'), None),
])

mission('whosWho', 'whosWho', 'office-whos-who', 'Who’s Who', 'office',
        'Kit shows you around the office and introduces you to people.', 'Beginner', 'u6-l5',
        ['keoi', 'hai', 'bingo', 'sik1', 'godou', 'saisaugaan', 'neihou'],
        'Asking who someone is, greeting colleagues, and finding your way around. Uses Unit 2 (Me and you) and Unit 6 (Asking questions).',
        'Great! Now you know who’s who in the office.', False, [
    ('intro', 'kit', 'happy', ('嚟呢度啦！', 'lai4 ni1 dou6 laa1!', 'Come over here!'), [
        ('please', '好呀，唔該！', 'hou2 aa3, m4 goi1!', 'Great, thanks!', True, 'know', ['hou', 'mgoi']),
        ('ok', '好呀！', 'hou2 aa3!', 'Sure!', True, 'know', ['hou']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’re not leaving yet! He wants to show you around. Say 好呀 (sure).', ['baaibaai']),
    ]),
    ('know', 'kit', 'neutral', ('你識唔識佢呀？', 'nei5 sik1 m4 sik1 keoi5 aa3?', 'Do you know him? (nodding at a man by the window)'), [
        ('who', '唔識，佢係邊個呀？', 'm4 sik1, keoi5 hai6 bin1 go3 aa3?', 'No, who is he?', True, 'wai', ['sik1', 'keoi', 'bingo']),
        ('yes', '識呀，佢係阿偉。', 'sik1 aa3, keoi5 hai6 aa3 wai5.', 'Yes, that’s Ah Wai.', True, 'wai', ['sik1', 'keoi', 'hai']),
        ('me', '佢係我。', 'keoi5 hai6 ngo5.', 'He is me.', False, 'That says “he is me”! He asked if you know him: 識 (yes) or 唔識 (no).', ['keoi', 'ngo']),
    ]),
    ('wai', 'kit', 'happy', ('佢係阿偉。', 'keoi5 hai6 aa3 wai5.', 'That’s Ah Wai.'), [
        ('hello', '你好，阿偉！', 'nei5 hou2, aa3 wai5!', 'Hi, Ah Wai!', True, 'where', ['neihou']),
        ('me', '阿偉，你好！我叫阿明。', 'aa3 wai5, nei5 hou2! ngo5 giu3 aa3 ming4.', 'Hi, Ah Wai! I’m Ah Ming.', True, 'where', ['neihou', 'giu', 'aaming']),
        ('ling', '早晨，阿玲！', 'zou2 san4, aa3 ling4!', 'Morning, Ling!', False, 'This is Ah Wai (阿偉), not Ling! Say 你好，阿偉!', ['zousan']),
    ]),
    ('where', 'kit', 'neutral', ('洗手間喺嗰度。', 'sai2 sau2 gaan1 hai2 go2 dou6.', 'The toilets are over there.'), [
        ('thanks', '好，唔該！', 'hou2, m4 goi1!', 'OK, thanks!', True, 'bye', ['hou', 'mgoi']),
        ('there', '喺嗰度？唔該你！', 'hai2 go2 dou6? m4 goi1 nei5!', 'Over there? Thanks!', True, 'bye', ['hai2', 'godou', 'mgoi']),
        ('wai', '佢係阿偉。', 'keoi5 hai6 aa3 wai5.', 'That’s Ah Wai.', False, 'He’s showing you where the toilets are (洗手間). Thank him: 唔該!', ['keoi', 'hai']),
    ]),
    ('bye', 'kit', 'waving', ('唔使客氣！', 'm4 sai2 haak3 hei3!', 'You’re welcome!'), None),
])

mission('lunchPlans', 'lunchPlans', 'office-lunch-plans', 'Lunch Plans', 'office',
        'Decide with Kit what to have for lunch, where to go, and when to meet.', 'Beginner', 'u7-l5',
        ['sik', 'min', 'faan', 'ding', 'godou', 'dim', 'bun', 'gin'],
        'Saying whether you’ve eaten, choosing food, agreeing on a place and setting a time. Uses Unit 4 (Food and drink) and Unit 7 (Days and time).',
        'Enjoy lunch! You made plans with Kit in Cantonese.', True, [
    ('lunch', 'kit', 'happy', ('你食咗飯未呀？', 'nei5 sik6 zo2 faan6 mei6 aa3?', 'Have you had lunch yet?'), [
        ('notyet', '未呀。', 'mei6 aa3.', 'Not yet.', True, 'go', ['mei']),
        ('notyet-you', '未呀，你呢？', 'mei6 aa3, nei5 ne1?', 'Not yet. And you?', True, 'go', ['mei', 'nei']),
        ('tomorrow', '聽日見！', 'ting1 jat6 gin3!', 'See you tomorrow!', False, 'It’s only the middle of the day! He asked if you’ve eaten yet (食咗飯未). Answer 未呀 (not yet).', ['tingjat', 'gin']),
    ]),
    ('go', 'kit', 'happy', ('我都未。我哋去食飯，好唔好？', 'ngo5 dou1 mei6. ngo5 dei6 heoi3 sik6 faan6, hou2 m4 hou2?', 'Me neither. Shall we go and eat?'), [
        ('yes', '好呀！', 'hou2 aa3!', 'Sure!', True, 'food', ['hou']),
        ('where', '好呀，去邊度食呀？', 'hou2 aa3, heoi3 bin1 dou6 sik6 aa3?', 'Sure, where shall we eat?', True, 'food', ['hou', 'heoi', 'bindou', 'sik']),
        ('eaten', '我食咗喇。', 'ngo5 sik6 zo2 laa3.', 'I’ve eaten.', False, 'You’ve just told him you haven’t eaten yet! Say 好呀 (sure).', ['sik', 'zo']),
    ]),
    ('food', 'kit', 'neutral', ('你要食麵定食飯呀？', 'nei5 jiu3 sik6 min6 ding6 sik6 faan6 aa3?', 'Do you fancy noodles or rice?'), [
        ('noodles', '食麵。', 'sik6 min6.', 'Noodles.', True, 'place', ['sik', 'min']),
        ('rice', '我要食飯。', 'ngo5 jiu3 sik6 faan6.', 'I’d like rice.', True, 'place', ['jiu', 'sik', 'faan']),
        ('tea', '奶茶。', 'naai5 caa4.', 'Milk tea.', False, 'That’s a drink. He asked noodles (麵) or rice (飯).', ['naaicaa']),
    ]),
    ('place', 'kit', 'happy', ('嗰度好好食㗎！', 'go2 dou6 hou2 hou2 sik6 gaa3!', 'That place over there is really good!'), [
        ('there', '好呀，去嗰度！', 'hou2 aa3, heoi3 go2 dou6!', 'Great, let’s go there!', True, 'time', ['heoi', 'godou']),
        ('like', '我都中意嗰度！', 'ngo5 dou1 zung1 ji3 go2 dou6!', 'I like it there too!', True, 'time', ['dou', 'zungji', 'godou']),
        ('home', '我喺屋企。', 'ngo5 hai2 uk1 kei2.', 'I’m at home.', False, 'You’re at the office with him! He’s pointing at a place to eat. Say 好呀 (great).', ['hai2', 'ukkei']),
    ]),
    ('time', 'kit', 'neutral', ('十二點半去，好唔好？', 'sap6 ji6 dim2 bun3 heoi3, hou2 m4 hou2?', 'Let’s go at half past twelve, OK?'), [
        ('ok', '好，十二點半見！', 'hou2, sap6 ji6 dim2 bun3 gin3!', 'OK, see you at half past twelve!', True, 'bye', ['dim', 'bun', 'gin']),
        ('one', '一點好唔好呀？', 'jat1 dim2 hou2 m4 hou2 aa3?', 'How about one o’clock?', True, 'one', ['jat', 'dim']),
        ('tomorrow', '聽日見！', 'ting1 jat6 gin3!', 'See you tomorrow!', False, 'He means today at half past twelve, not tomorrow (聽日).', ['tingjat']),
    ]),
    ('one', 'kit', 'happy', ('好！一點見！', 'hou2! jat1 dim2 gin3!', 'OK! See you at one!'), None),
    ('bye', 'kit', 'waving', ('十二點半見！', 'sap6 ji6 dim2 bun3 gin3!', 'See you at half past twelve!'), None),
])

mission('rainOnTheTrail', 'rainOnTheTrail', 'hiking-rain-on-the-trail', 'Rain on the Trail', 'hiking',
        'Check the weather with Mei Je before you set off, and get ready for rain.', 'Beginner', 'u13-l4',
        ['haangsaan', 'tinhei', 'houtin', 'lokjyu', 'ze', 'daai3', 'geidak'],
        'Asking about the weather, talking about rain and umbrellas, and taking advice. Uses Unit 11 (Weather) and Unit 13 (Hobbies).',
        'Stay dry! You talked about the weather on the trail in Cantonese.', True, [
    ('greet', 'meije', 'waving', ('早晨！今日行山呀？', 'zou2 san4! gam1 jat6 haang4 saan1 aa3?', 'Morning! Hiking today?'), [
        ('yes', '係呀！今日天氣點呀？', 'hai6 aa3! gam1 jat6 tin1 hei3 dim2 aa3?', 'Yes! What’s the weather like today?', True, 'weather', ['hai', 'gamjat', 'tinhei', 'dimHow']),
        ('like', '係呀，我好中意行山。', 'hai6 aa3, ngo5 hou2 zung1 ji3 haang4 saan1.', 'Yes, I love hiking.', True, 'weather', ['hai', 'zungji', 'haangsaan']),
        ('noodles', '我要麵。', 'ngo5 jiu3 min6.', 'I’d like noodles.', False, 'This isn’t a noodle shop! She asked if you’re hiking (行山). Say 係呀 (yes).', ['jiu', 'min']),
    ]),
    ('weather', 'meije', 'neutral', ('而家好天，三點會落雨。', 'ji4 gaa1 hou2 tin1, saam1 dim2 wui5 lok6 jyu5.', 'It’s sunny now, but it’ll rain at three.'), [
        ('noted', '好，我記得喇。', 'hou2, ngo5 gei3 dak1 laa3.', 'OK, I’ll remember.', True, 'umbrella', ['hou', 'geidak']),
        ('ok', '好，我兩點返嚟。', 'hou2, ngo5 loeng5 dim2 faan1 lai4.', 'OK, I’ll be back by two.', True, 'umbrella', ['hou', 'loeng', 'dim', 'faan1', 'lai']),
        ('hot', '今日好熱呀。', 'gam1 jat6 hou2 jit6 aa3.', 'It’s really hot today.', False, 'She’s warning you about rain (落雨) later. Say 好，我記得喇 (OK, I’ll remember).', ['gamjat', 'jit']),
    ]),
    ('umbrella', 'meije', 'confused', ('你有冇帶遮呀？', 'nei5 jau5 mou5 daai3 ze1 aa3?', 'Did you bring an umbrella?'), [
        ('have', '有呀，我帶咗。', 'jau5 aa3, ngo5 daai3 zo2.', 'Yes, I brought one.', True, 'tip', ['jau', 'daai3', 'zo']),
        ('forgot', '冇呀，我唔記得帶。', 'mou5 aa3, ngo5 m4 gei3 dak1 daai3.', 'No, I forgot to bring one.', True, 'sell', ['mou', 'geidak', 'daai3']),
        ('wet', '我好濕。', 'ngo5 hou2 sap1.', 'I’m soaked.', False, 'It isn’t raining yet! She asked if you brought an umbrella (帶遮). Answer 有 (yes) or 冇 (no).', ['sapWet']),
    ]),
    ('sell', 'meije', 'happy', ('冇問題，我有遮賣，五十蚊。', 'mou5 man6 tai4, ngo5 jau5 ze1 maai6, ng5 sap6 man1.', 'No problem, I sell umbrellas, fifty dollars.'), [
        ('buy', '好，我買，唔該。', 'hou2, ngo5 maai5, m4 goi1.', 'Great, I’ll buy one, thanks.', True, 'tip', ['hou', 'maai5', 'mgoi']),
        ('octopus', '收唔收八達通呀？', 'sau1 m4 sau1 baat3 daat6 tung1 aa3?', 'Do you take Octopus?', True, 'tip', ['sau', 'baatdaattung']),
        ('sorry', '對唔住！', 'deoi3 m4 zyu6!', 'Sorry!', False, 'No need to apologise! She’s offering an umbrella for 五十蚊. Say 好，我買 (OK, I’ll buy one).', ['deoimzyu']),
    ]),
    ('tip', 'meije', 'neutral', ('記得帶水，好熱㗎。', 'gei3 dak1 daai3 seoi2, hou2 jit6 gaa3.', 'Remember to bring water, it’s really hot.'), [
        ('thanks', '好，多謝你！', 'hou2, do1 ze6 nei5!', 'OK, thank you!', True, 'bye', ['hou', 'doze']),
        ('water', '我帶咗水。', 'ngo5 daai3 zo2 seoi2.', 'I’ve brought water.', True, 'bye', ['daai3', 'zo', 'seoi2']),
        ('cold', '冬天好凍。', 'dung1 tin1 hou2 dung3.', 'Winter is really cold.', False, 'It isn’t winter! She’s reminding you to bring water (記得帶水). Say 好，多謝你！', ['dungtin', 'dung']),
    ]),
    ('bye', 'meije', 'waving', ('好！拜拜！', 'hou2! baai1 baai3!', 'Great! Bye!'), None),
])

mission('typhoonWarning', 'typhoonWarning', 'pier-typhoon-warning', 'Typhoon Warning', 'pier',
        'A typhoon is coming. Find out from Cheung Saang whether the ferries are running.', 'Beginner', 'u11-l3',
        ['daafung', 'fung', 'tingjat', 'houtin', 'msai', 'gung', 'ukkei'],
        'Understanding a typhoon warning, asking about tomorrow, and making a new plan. Uses Unit 11 (Weather).',
        'Stay safe! You handled a typhoon day in Cantonese.', False, [
    ('closed', 'narrator', None, 'The ferry pier is closed and the wind is howling. Cheung Saang is locking up the ticket office.', 'greet'),
    ('greet', 'cheungsaang', 'neutral', ('對唔住，今日打風呀！', 'deoi3 m4 zyu6, gam1 jat6 daa2 fung1 aa3!', 'Sorry, there’s a typhoon today! (no ferries)'), [
        ('really', '風好大呀？', 'fung1 hou2 daai6 aa3?', 'Is the wind really strong?', True, 'signal', ['fung', 'hou', 'daai']),
        ('oh', '哦，打風呀。', 'o4, daa2 fung1 aa3.', 'Oh, a typhoon.', True, 'signal', ['daafung']),
        ('clothes', '我要去買衫。', 'ngo5 jiu3 heoi3 maai5 saam1.', 'I want to go and buy clothes.', False, 'Not in a typhoon! Ask about the wind: 風好大呀？ (is the wind strong?)', ['maai5', 'saamCloth']),
    ]),
    ('signal', 'cheungsaang', 'neutral', ('係呀，好大風。', 'hai6 aa3, hou2 daai6 fung1.', 'Yes, it’s really windy.'), [
        ('tomorrow', '聽日會唔會打風呀？', 'ting1 jat6 wui5 m4 wui5 daa2 fung1 aa3?', 'Will there be a typhoon tomorrow too?', True, 'tomorrow', ['tingjat', 'wui', 'daafung']),
        ('when', '幾時停呀？', 'gei2 si4 ting4 aa3?', 'When will it stop?', True, 'tomorrow', ['geisi', 'ting']),
        ('sunny', '今日好天。', 'gam1 jat6 hou2 tin1.', 'It’s sunny today.', False, 'Not with a typhoon! Ask about tomorrow: 聽日會唔會打風呀？', ['gamjat', 'houtin']),
    ]),
    ('tomorrow', 'cheungsaang', 'happy', ('聽日會好天。', 'ting1 jat6 wui5 hou2 tin1.', 'Tomorrow will be sunny.'), [
        ('great', '好呀！我聽日嚟。', 'hou2 aa3! ngo5 ting1 jat6 lai4.', 'Great! I’ll come tomorrow.', True, 'home', ['hou', 'tingjat', 'lai']),
        ('time', '聽日幾點嚟好呀？', 'ting1 jat6 gei2 dim2 lai4 hou2 aa3?', 'What time should I come tomorrow?', True, 'home', ['tingjat', 'gei', 'dim', 'lai']),
        ('yesterday', '我琴日去咗。', 'ngo5 kam4 jat6 heoi3 zo2.', 'I went yesterday.', False, 'He’s talking about tomorrow (聽日). Say 我聽日嚟 (I’ll come tomorrow).', ['kamjat', 'zo']),
    ]),
    ('home', 'cheungsaang', 'happy', ('返屋企啦，今日唔使返工㗎！', 'faan1 uk1 kei2 laa1, gam1 jat6 m4 sai2 faan1 gung1 gaa3!', 'Go home, no work today!'), [
        ('home', '係呀，我而家返屋企。', 'hai6 aa3, ngo5 ji4 gaa1 faan1 uk1 kei2.', 'Yes, I’m going home now.', True, 'bye', ['hai', 'jigaa', 'faan1', 'ukkei']),
        ('nowork', '好呀，唔使返工！', 'hou2 aa3, m4 sai2 faan1 gung1!', 'Great, no work!', True, 'bye', ['hou', 'msai', 'gung']),
        ('airport', '我要去機場。', 'ngo5 jiu3 heoi3 gei1 coeng4.', 'I need to go to the airport.', False, 'Not in a typhoon! He says go home (返屋企). Say 我而家返屋企.', ['heoi', 'geicoeng']),
    ]),
    ('bye', 'cheungsaang', 'waving', ('拜拜！聽日見！', 'baai1 baai3! ting1 jat6 gin3!', 'Bye! See you tomorrow!'), None),
])

mission('aBadCold', 'aBadCold', 'pharmacy-bad-cold', 'A Bad Cold', 'pharmacy',
        'Tell Wong Saang about your cold, and find out how often to take the medicine.', 'Beginner', 'u12-l3',
        ['gammou', 'kat', 'faatsiu', 'laubeiseoi', 'joekMed', 'muijat', 'ci'],
        'Describing cold symptoms, buying medicine, and understanding how to take it. Uses Unit 12 (Health).',
        'Feel better soon! You bought cold medicine in Cantonese.', False, [
    ('greet', 'wongsaang', 'waving', ('你好！你要咩呀？', 'nei5 hou2! nei5 jiu3 me1 aa3?', 'Hello! What can I get you?'), [
        ('cold', '我感冒咗。', 'ngo5 gam2 mou6 zo2.', 'I’ve caught a cold.', True, 'symptoms', ['ngo', 'gammou', 'zo']),
        ('medicine', '有冇感冒藥呀？', 'jau5 mou5 gam2 mou6 joek6 aa3?', 'Do you have cold medicine?', True, 'symptoms', ['jau', 'mou', 'gammou', 'joekMed']),
        ('hello', '你好！拜拜！', 'nei5 hou2! baai1 baai3!', 'Hello! Bye!', False, 'Don’t leave yet! Tell him what’s wrong: 我感冒咗 (I’ve caught a cold).', ['neihou', 'baaibaai']),
    ]),
    ('symptoms', 'wongsaang', 'confused', ('有冇咳呀？有冇發燒呀？', 'jau5 mou5 kat1 aa3? jau5 mou5 faat3 siu1 aa3?', 'Are you coughing? Do you have a fever?'), [
        ('cough', '好咳，冇發燒。', 'hou2 kat1, mou5 faat3 siu1.', 'I’m coughing a lot, but no fever.', True, 'medicine', ['kat', 'mou', 'faatsiu']),
        ('nose', '冇咳，我流鼻水。', 'mou5 kat1, ngo5 lau4 bei6 seoi2.', 'No cough, but I have a runny nose.', True, 'medicine', ['mou', 'kat', 'laubeiseoi']),
        ('happy', '我好開心！', 'ngo5 hou2 hoi1 sam1!', 'I’m really happy!', False, 'He’s asking about a cough (咳) and a fever (發燒). Tell him how you feel: 好咳 (coughing a lot).', ['hoisam']),
    ]),
    ('medicine', 'wongsaang', 'neutral', ('食呢個藥啦，每日三次。', 'sik6 ni1 go3 joek6 laa1, mui5 jat6 saam1 ci3.', 'Take this medicine, three times a day.'), [
        ('three', '每日三次，好。', 'mui5 jat6 saam1 ci3, hou2.', 'Three times a day, OK.', True, 'pay', ['muijat', 'saam', 'ci', 'hou']),
        ('thanks', '好，唔該你！', 'hou2, m4 goi1 nei5!', 'OK, thank you!', True, 'pay', ['hou', 'mgoi']),
        ('ten', '每日十次？', 'mui5 jat6 sap6 ci3?', 'Ten times a day?', False, 'Not ten! He said 三次 (three times) a day.', ['muijat', 'sap', 'ci']),
    ]),
    ('pay', 'wongsaang', 'happy', ('六十蚊。記得飲水呀！', 'luk6 sap6 man1. gei3 dak1 jam2 seoi2 aa3!', 'Sixty dollars. Remember to drink water!'), [
        ('octopus', '好，我用八達通。', 'hou2, ngo5 jung6 baat3 daat6 tung1.', 'OK, I’ll pay by Octopus.', True, 'bye', ['hou', 'jung', 'baatdaattung']),
        ('thanks', '好，我記得。唔該！', 'hou2, ngo5 gei3 dak1. m4 goi1!', 'OK, I’ll remember. Thanks!', True, 'bye', ['geidak', 'mgoi']),
        ('shop', '我去買衫。', 'ngo5 heoi3 maai5 saam1.', 'I’m going clothes shopping.', False, 'He told you the price and reminded you to drink water (飲水). Pay, and thank him: 唔該！', ['maai5', 'saamCloth']),
    ]),
    ('bye', 'wongsaang', 'waving', ('拜拜！', 'baai1 baai3!', 'Bye!'), None),
])

mission('grandmasSoup', 'grandmasSoup', 'family-grandmas-soup', 'Grandma Looks After You', 'family',
        'Grandma can hear you coughing. Tell her how you feel, and let her look after you.', 'Beginner', 'u12-l4',
        ['kat', 'gammou', 'faatsiu', 'jausik', 'faai', 'di', 'syufuk'],
        'Saying how you feel, accepting care, and promising to rest. Uses Unit 12 (Health).',
        'You’re in good hands! You chatted with Grandma about your cold in Cantonese.', False, [
    ('greet', 'grandma', 'confused', ('你點呀？你咳呀？', 'nei5 dim2 aa3? nei5 kat1 aa3?', 'Are you all right? Is that a cough?'), [
        ('cold', '嫲嫲，我感冒咗。', 'maa4 maa4, ngo5 gam2 mou6 zo2.', 'Grandma, I’ve caught a cold.', True, 'fever', ['gammou', 'zo']),
        ('unwell', '我唔舒服。', 'ngo5 m4 syu1 fuk6.', 'I don’t feel well.', True, 'fever', ['m', 'syufuk']),
        ('eaten', '我食咗飯喇。', 'ngo5 sik6 zo2 faan6 laa3.', 'I’ve already eaten.', False, 'She asked about your cough (咳). Tell her: 我感冒咗 (I’ve caught a cold).', ['sik', 'zo', 'faan']),
    ]),
    ('fever', 'grandma', 'neutral', ('有冇發燒呀？', 'jau5 mou5 faat3 siu1 aa3?', 'Do you have a fever?'), [
        ('little', '有少少。', 'jau5 siu2 siu2.', 'A little.', True, 'water', ['jau', 'siusiu']),
        ('no', '冇呀，我好攰。', 'mou5 aa3, ngo5 hou2 gui6.', 'No, I’m just really tired.', True, 'water', ['mou', 'gui']),
        ('hand', '我手好痛。', 'ngo5 sau2 hou2 tung3.', 'My hand really hurts.', False, 'She asked about a fever (發燒), not your hand. Answer 有少少 (a little) or 冇呀 (no).', ['sauHand', 'tungPain']),
    ]),
    ('water', 'grandma', 'happy', ('飲啲熱水啦！', 'jam2 di1 jit6 seoi2 laa1!', 'Have some hot water!'), [
        ('thanks', '多謝嫲嫲！', 'do1 ze6 maa4 maa4!', 'Thank you, Grandma!', True, 'rest', ['doze']),
        ('yes', '好呀，唔該！', 'hou2 aa3, m4 goi1!', 'Yes please, thanks!', True, 'rest', ['hou', 'mgoi']),
        ('iced', '我要凍奶茶。', 'ngo5 jiu3 dung3 naai5 caa4.', 'I’d like an iced milk tea.', False, 'Not with a cold! Grandma’s bringing you hot water. Say 多謝嫲嫲！', ['jiu', 'dung', 'naaicaa']),
    ]),
    ('rest', 'grandma', 'neutral', ('你要好好休息呀！', 'nei5 jiu3 hou2 hou2 jau1 sik1 aa3!', 'You need a good rest!'), [
        ('ok', '好，我去休息。', 'hou2, ngo5 heoi3 jau1 sik1.', 'OK, I’ll go and rest.', True, 'bye', ['hou', 'heoi', 'jausik']),
        ('yes', '好，嫲嫲。', 'hou2, maa4 maa4.', 'OK, Grandma.', True, 'bye', ['hou']),
        ('shop', '我去買衫。', 'ngo5 heoi3 maai5 saam1.', 'I’m going clothes shopping.', False, 'Grandma says rest (休息)! Say 好，我去休息.', ['maai5', 'saamCloth']),
    ]),
    ('bye', 'grandma', 'happy', ('好！快啲好返啦！', 'hou2! faai3 di1 hou2 faan1 laa1!', 'Good! Get well soon!'), None),
])

mission('morningExercise', 'morningExercise', 'park-morning-exercise', 'Morning Exercise', 'park',
        'Chan Baak is doing his morning exercises. Chat about the sports and music you like.', 'Beginner', 'u13-l2',
        ['zungji', 'wandung', 'jamngok', 'zeoi', 'tekbo', 'haangsaan'],
        'Saying what you like and what you like most, and asking about other people’s hobbies. Uses Unit 13 (Hobbies).',
        'Great chat! You talked about your hobbies with Chan Baak in Cantonese.', True, [
    ('greet', 'chanbaak', 'waving', ('早晨！你都嚟做運動呀？', 'zou2 san4! nei5 dou1 lai4 zou6 wan6 dung6 aa3?', 'Morning! Are you here to exercise too?'), [
        ('yes', '係呀，我中意做運動。', 'hai6 aa3, ngo5 zung1 ji3 zou6 wan6 dung6.', 'Yes, I like doing exercise.', True, 'which', ['hai', 'zungji', 'zou', 'wandung']),
        ('music', '我嚟聽歌。', 'ngo5 lai4 teng1 go1.', 'I’ve come to listen to music.', True, 'which', ['lai', 'tenggo']),
        ('cold', '我感冒咗。', 'ngo5 gam2 mou6 zo2.', 'I’ve caught a cold.', False, 'Then you should be resting! He asked if you’re here to exercise (做運動). Say 係呀 (yes).', ['gammou']),
    ]),
    ('which', 'chanbaak', 'happy', ('你最中意咩運動呀？', 'nei5 zeoi3 zung1 ji3 me1 wan6 dung6 aa3?', 'What’s your favourite sport?'), [
        ('hiking', '我最中意行山。', 'ngo5 zeoi3 zung1 ji3 haang4 saan1.', 'Hiking is my favourite.', True, 'taichi', ['zeoi', 'zungji', 'haangsaan']),
        ('football', '我最中意踢波。', 'ngo5 zeoi3 zung1 ji3 tek3 bo1.', 'Football is my favourite.', True, 'taichi', ['zeoi', 'zungji', 'tekbo']),
        ('eggtart', '我最中意蛋撻。', 'ngo5 zeoi3 zung1 ji3 daan6 taat1.', 'Egg tarts are my favourite.', False, 'Egg tarts aren’t a sport! He asked about your favourite sport (運動). Try 我最中意行山.', ['zeoi', 'zungji', 'daantaat']),
    ]),
    ('taichi', 'chanbaak', 'neutral', ('我每日都嚟做運動。我好中意音樂！', 'ngo5 mui5 jat6 dou1 lai4 zou6 wan6 dung6. ngo5 hou2 zung1 ji3 jam1 ngok6!', 'I come and exercise every day. And I love music!'), [
        ('music', '你中意咩音樂呀？', 'nei5 zung1 ji3 me1 jam1 ngok6 aa3?', 'What music do you like?', True, 'music', ['nei', 'zungji', 'jamngok']),
        ('metoo', '我都好中意音樂！', 'ngo5 dou1 hou2 zung1 ji3 jam1 ngok6!', 'I love music too!', True, 'music', ['dou', 'zungji', 'jamngok']),
        ('weather', '今日落雨。', 'gam1 jat6 lok6 jyu5.', 'It’s raining today.', False, 'It isn’t raining, he’s out exercising! Ask about his music: 你中意咩音樂呀？', ['lokjyu']),
    ]),
    ('music', 'chanbaak', 'happy', ('你中唔中意聽歌呀？', 'nei5 zung1 m4 zung1 ji3 teng1 go1 aa3?', 'Do you like listening to music?'), [
        ('yes', '中意！我每日都聽歌。', 'zung1 ji3! ngo5 mui5 jat6 dou1 teng1 go1.', 'I do! I listen to music every day.', True, 'bye', ['zungji', 'muijat', 'tenggo']),
        ('love', '好中意！', 'hou2 zung1 ji3!', 'I love it!', True, 'bye', ['zungji']),
        ('medicine', '每日三次。', 'mui5 jat6 saam1 ci3.', 'Three times a day.', False, 'That’s how to take medicine! He asked if you like listening to music (中唔中意聽歌). Answer 中意 or 唔中意.', ['muijat', 'ci']),
    ]),
    ('bye', 'chanbaak', 'waving', ('好！聽日見！拜拜！', 'hou2! ting1 jat6 gin3! baai1 baai3!', 'Great! See you tomorrow! Bye!'), None),
])

mission('weekendRide', 'weekendRide', 'bikes-weekend-ride', 'A Weekend Ride', 'bikes',
        'Rent bikes for you and a friend, and chat with Lei Baak about your weekends.', 'Beginner', 'u13-l4',
        ['zaumut', 'sengjat', 'pangjau', 'tungWith', 'loeng', 'zungji'],
        'Talking about who you’re with, how often you do things, and what you do at weekends. Uses Unit 13 (Hobbies).',
        'Enjoy the ride! You chatted about weekends with Lei Baak in Cantonese.', False, [
    ('greet', 'leibaak', 'waving', ('你好！今日幾多個人呀？', 'nei5 hou2! gam1 jat6 gei2 do1 go3 jan4 aa3?', 'Hello! How many of you today?'), [
        ('two', '兩個人，我同朋友。', 'loeng5 go3 jan4, ngo5 tung4 pang4 jau5.', 'Two, my friend and me.', True, 'often', ['loeng', 'go', 'jan', 'tungWith', 'pangjau']),
        ('three', '三個，我同兩個朋友。', 'saam1 go3, ngo5 tung4 loeng5 go3 pang4 jau5.', 'Three, me and two friends.', True, 'often', ['saam', 'go', 'tungWith', 'pangjau']),
        ('fever', '我有發燒。', 'ngo5 jau5 faat3 siu1.', 'I have a fever.', False, 'Then don’t ride a bike! He asked how many people (幾多個人). Say 兩個人 (two people).', ['faatsiu']),
    ]),
    ('often', 'leibaak', 'happy', ('你哋成日嚟㗎？', 'nei5 dei6 seng4 jat6 lai4 gaa3?', 'Do you come here often?'), [
        ('weekends', '係呀，我哋週末成日嚟。', 'hai6 aa3, ngo5 dei6 zau1 mut6 seng4 jat6 lai4.', 'Yes, we often come at weekends.', True, 'hobbies', ['hai', 'ngodei', 'zaumut', 'sengjat', 'lai']),
        ('notoften', '唔係，我哋唔係成日嚟。', 'm4 hai6, ngo5 dei6 m4 hai6 seng4 jat6 lai4.', 'No, we don’t come often.', True, 'hobbies', ['mhai', 'ngodei', 'sengjat', 'lai']),
        ('rain', '聽日會落雨。', 'ting1 jat6 wui5 lok6 jyu5.', 'It’ll rain tomorrow.', False, 'He asked if you come here often (成日). Say 係呀，我哋週末成日嚟 (yes, we often come at weekends).', ['tingjat', 'lokjyu']),
    ]),
    ('hobbies', 'leibaak', 'neutral', ('你哋週末中意做咩呀？', 'nei5 dei6 zau1 mut6 zung1 ji3 zou6 me1 aa3?', 'What do you like doing at weekends?'), [
        ('hike', '我哋都中意行山。', 'ngo5 dei6 dou1 zung1 ji3 haang4 saan1.', 'We like hiking too.', True, 'bikes', ['ngodei', 'dou', 'zungji', 'haangsaan']),
        ('film', '我中意睇戲。', 'ngo5 zung1 ji3 tai2 hei3.', 'I like watching films.', True, 'bikes', ['zungji', 'tai', 'hei']),
        ('pharmacy', '藥房喺邊度呀？', 'joek6 fong4 hai2 bin1 dou6 aa3?', 'Where’s the pharmacy?', False, 'He asked what you like doing at weekends. Try 我中意睇戲 (I like watching films).', ['joekfong']),
    ]),
    ('bikes', 'leibaak', 'happy', ('好！一個人六十蚊。', 'hou2! jat1 go3 jan4 luk6 sap6 man1.', 'Right! Sixty dollars each.'), [
        ('ok', '好，唔該。', 'hou2, m4 goi1.', 'OK, thanks.', True, 'bye', ['hou', 'mgoi']),
        ('octopus', '用八達通，唔該。', 'jung6 baat3 daat6 tung1, m4 goi1.', 'By Octopus, please.', True, 'bye', ['jung', 'baatdaattung', 'mgoi']),
        ('free', '唔使錢？', 'm4 sai2 cin2?', 'It’s free?', False, 'Not free! It’s 六十蚊 each. Say 好，唔該 (OK, thanks).', ['msai', 'cin']),
    ]),
    ('bye', 'leibaak', 'waving', ('好！拜拜！', 'hou2! baai1 baai3!', 'Great! Have fun! Bye!'), None),
])

mission('dinnerPlans', 'dinnerPlans', 'home-dinner-plans', 'Dinner Plans', 'home',
        'Ah Yan invites you to dinner, but you’re busy. Find another day that works.', 'Beginner', 'u14-l4',
        ['dak', 'haan', 'haaci', 'goi', 'ganjiu', 'jatcai'],
        'Turning down an invitation politely, suggesting another day, and agreeing a time. Uses Unit 14 (Making plans).',
        'It’s a date! You made dinner plans with Ah Yan in Cantonese.', False, [
    ('invite', 'ahyan', 'waving', ('星期五一齊食飯，你得唔得閒呀？', 'sing1 kei4 ng5 jat1 cai4 sik6 faan6, nei5 dak1 m4 dak1 haan4 aa3?', 'Dinner together on Friday? Are you free?'), [
        ('busy', '對唔住，星期五我唔得閒。', 'deoi3 m4 zyu6, sing1 kei4 ng5 ngo5 m4 dak1 haan4.', 'Sorry, I’m busy on Friday.', True, 'change', ['deoimzyu', 'singkei', 'ng', 'm', 'dak', 'haan']),
        ('maybe', '星期五我可能要返工。', 'sing1 kei4 ng5 ngo5 ho2 nang4 jiu3 faan1 gung1.', 'I might have to work on Friday.', True, 'change', ['singkei', 'ng', 'honang', 'faan1', 'gung']),
        ('pharmacy', '每日三次。', 'mui5 jat6 saam1 ci3.', 'Three times a day.', False, 'She’s inviting you to dinner on Friday! Say 對唔住，星期五我唔得閒 (sorry, I’m busy on Friday).', ['muijat', 'ci']),
    ]),
    ('change', 'ahyan', 'neutral', ('唔緊要！改星期六得唔得呀？', 'm4 gan2 jiu3! goi2 sing1 kei4 luk6 dak1 m4 dak1 aa3?', 'Never mind! How about Saturday instead?'), [
        ('ok', '得！星期六我得閒。', 'dak1! sing1 kei4 luk6 ngo5 dak1 haan4.', 'Yes! I’m free on Saturday.', True, 'time', ['dak', 'singkei', 'luk', 'haan']),
        ('great', '好呀，星期六一齊食飯！', 'hou2 aa3, sing1 kei4 luk6 jat1 cai4 sik6 faan6!', 'Great, dinner together on Saturday!', True, 'time', ['hou', 'singkei', 'luk', 'jatcai', 'sik', 'faan']),
        ('never', '下次啦。', 'haa6 ci3 laa1.', 'Next time.', False, 'She’s already offering another day! Saturday (星期六) works, so say 得！星期六我得閒.', ['haaci', 'laa']),
    ]),
    ('time', 'ahyan', 'happy', ('好！我哋約幾點呀？', 'hou2! ngo5 dei6 joek3 gei2 dim2 aa3?', 'Great! What time shall we meet?'), [
        ('seven', '七點得唔得呀？', 'cat1 dim2 dak1 m4 dak1 aa3?', 'Is seven OK?', True, 'where', ['cat', 'dim', 'dak']),
        ('sixhalf', '六點半啦。', 'luk6 dim2 bun3 laa1.', 'Let’s say half past six.', True, 'where', ['luk', 'dim', 'bun', 'laa']),
        ('yesterday', '琴日。', 'kam4 jat6.', 'Yesterday.', False, 'Saturday hasn’t happened yet! She asked what time (幾點). Try 七點得唔得呀？', ['kamjat']),
    ]),
    ('where', 'ahyan', 'neutral', ('我喺門口等你，好唔好？', 'ngo5 hai2 mun4 hau2 dang2 nei5, hou2 m4 hou2?', 'I’ll wait for you at the entrance, OK?'), [
        ('good', '好，門口見！', 'hou2, mun4 hau2 gin3!', 'OK, see you at the entrance!', True, 'bye', ['hou', 'munhau', 'gin']),
        ('call', '好，到咗我打電話俾你。', 'hou2, dou3 zo2 ngo5 daa2 din6 waa2 bei2 nei5.', 'OK, I’ll call you when I arrive.', True, 'bye', ['hou', 'douArrive', 'zo', 'daa', 'dinwaa', 'bei']),
        ('busy2', '我唔得閒。', 'ngo5 m4 dak1 haan4.', 'I’m busy.', False, 'You just said you’re free on Saturday! Agree to meet: 好，門口見！', ['m', 'dak', 'haan']),
    ]),
    ('bye', 'ahyan', 'waving', ('好呀！星期六見！', 'hou2 aa3! sing1 kei4 luk6 gin3!', 'Great! See you on Saturday!'), None),
])

mission('bookATable', 'bookATable', 'dimsum-book-a-table', 'Book a Table', 'dimsum',
        'Phone Leung Je to book a table for yum cha with your friends.', 'Beginner', 'u23-l4',
        ['dinwaa', 'dak', 'jatzan', 'singkei', 'go', 'jan'],
        'Making a booking on the phone: the day, the time, how many people, and your name. Uses Unit 14 (Making plans).',
        'Booked! You reserved a table on the phone in Cantonese.', False, [
    ('greet', 'leungje', 'neutral', ('你好！有咩可以幫你呀？', 'nei5 hou2! jau5 me1 ho2 ji5 bong1 nei5 aa3?', 'Hello, Golden Dragon Restaurant! How can I help?'), [
        ('book', '你好，我想訂飲茶。', 'nei5 hou2, ngo5 soeng2 deng6 jam2 caa4.', 'Hello, I’d like to book for yum cha.', True, 'when', ['neihou', 'soengWant', 'deng', 'jam', 'caa']),
        ('book2', '唔該，我想訂星期日飲茶。', 'm4 goi1, ngo5 soeng2 deng6 sing1 kei4 jat6 jam2 caa4.', 'Hi, I’d like to book yum cha for Sunday.', True, 'when', ['mgoi', 'soengWant', 'deng', 'singkei', 'jam', 'caa']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You only just called! Say why: 我想訂飲茶 (I’d like to book for yum cha).', ['baaibaai']),
    ]),
    ('when', 'leungje', 'neutral', ('好呀，星期幾呀？幾點呀？', 'hou2 aa3, sing1 kei4 gei2 aa3? gei2 dim2 aa3?', 'Sure, which day? What time?'), [
        ('sunday', '星期日，十一點。', 'sing1 kei4 jat6, sap6 jat1 dim2.', 'Sunday, at eleven.', True, 'people', ['singkei', 'jatDay', 'sap', 'jat', 'dim']),
        ('saturday', '星期六，十二點半，得唔得呀？', 'sing1 kei4 luk6, sap6 ji6 dim2 bun3, dak1 m4 dak1 aa3?', 'Saturday at half past twelve, is that OK?', True, 'people', ['singkei', 'luk', 'dim', 'bun', 'dak']),
        ('yesterday', '琴日。', 'kam4 jat6.', 'Yesterday.', False, 'You can’t book for yesterday! Say a day and time, like 星期日，十一點.', ['kamjat']),
    ]),
    ('people', 'leungje', 'confused', ('幾多個人呀？', 'gei2 do1 go3 jan4 aa3?', 'How many people?'), [
        ('four', '四個人。', 'sei3 go3 jan4.', 'Four people.', True, 'name', ['sei', 'go', 'jan']),
        ('six', '六個人，唔該。', 'luk6 go3 jan4, m4 goi1.', 'Six, please.', True, 'name', ['luk', 'go', 'jan', 'mgoi']),
        ('money', '一百蚊。', 'jat1 baak3 man1.', 'A hundred dollars.', False, 'That’s a price. She asked how many people (幾多個人). Say 四個人 (four people).', ['baak', 'man']),
    ]),
    ('name', 'leungje', 'neutral', ('冇問題。你叫咩名呀？', 'mou5 man6 tai4. nei5 giu3 me1 meng2 aa3?', 'No problem. What’s your name?'), [
        ('ming', '我叫阿明。', 'ngo5 giu3 aa3 ming4.', 'I’m Ah Ming.', True, 'confirm', ['ngo', 'giu', 'aaming']),
        ('short', '阿明，唔該。', 'aa3 ming4, m4 goi1.', 'Ah Ming, thanks.', True, 'confirm', ['aaming', 'mgoi']),
        ('ask', '我問下我朋友。', 'ngo5 man6 haa5 ngo5 pang4 jau5.', 'I’ll ask my friend.', False, 'She only needs your name (咩名) for the booking. Say 我叫阿明.', ['manAsk', 'pangjau']),
    ]),
    ('confirm', 'leungje', 'happy', ('好，訂咗喇。星期日見！', 'hou2, deng6 zo2 laa3. sing1 kei4 jat6 gin3!', 'Done, you’re booked. See you on Sunday!'), [
        ('thanks', '唔該晒！拜拜！', 'm4 goi1 saai3! baai1 baai3!', 'Thanks so much! Bye!', True, 'bye', ['mgoi', 'baaibaai']),
        ('see', '好，星期日見！', 'hou2, sing1 kei4 jat6 gin3!', 'Great, see you on Sunday!', True, 'bye', ['hou', 'singkei', 'gin']),
        ('sorry', '對唔住，我唔得閒。', 'deoi3 m4 zyu6, ngo5 m4 dak1 haan4.', 'Sorry, I’m busy.', False, 'But you just booked! Say 唔該晒 (thanks so much) to finish the call.', ['deoimzyu', 'dak', 'haan']),
    ]),
    ('bye', 'leungje', 'waving', ('拜拜！', 'baai1 baai3!', 'Bye!'), None),
])

mission('salonSmallTalk', 'salonSmallTalk', 'salon-small-talk', 'Salon Small Talk', 'salon',
        'Ah Man chats while she cuts your hair: what did you do at the weekend, and how was it?', 'Beginner', 'u15-l4',
        ['zaumut', 'zo', 'gokdak', 'houwaan', 'mouliu', 'kammaan'],
        'Talking about what you did, and saying what you thought of it. Uses Unit 15 (Looking back).',
        'Looking good! You made small talk at the salon in Cantonese.', False, [
    ('greet', 'ahman', 'happy', ('你好！你週末做咗啲咩呀？', 'nei5 hou2! nei5 zau1 mut6 zou6 zo2 di1 me1 aa3?', 'Hi! What did you get up to at the weekend?'), [
        ('hiking', '我去咗行山。', 'ngo5 heoi3 zo2 haang4 saan1.', 'I went hiking.', True, 'howwas', ['heoi', 'zo', 'haangsaan']),
        ('friends', '我同朋友去咗睇戲。', 'ngo5 tung4 pang4 jau5 heoi3 zo2 tai2 hei3.', 'I went to see a film with friends.', True, 'howwas', ['tungWith', 'pangjau', 'heoi', 'zo', 'tai', 'hei']),
        ('will', '我聽日去行山。', 'ngo5 ting1 jat6 heoi3 haang4 saan1.', 'I’m going hiking tomorrow.', False, 'She asked about last weekend (做咗), so use 咗: 我去咗行山 (I went hiking).', ['tingjat', 'haangsaan']),
    ]),
    ('howwas', 'ahman', 'neutral', ('你覺得點呀？', 'nei5 gok3 dak1 dim2 aa3?', 'How was it?'), [
        ('fun', '好好玩！', 'hou2 hou2 waan2!', 'Really fun!', True, 'night', ['hou', 'houwaan']),
        ('boring', '有啲無聊。', 'jau5 di1 mou4 liu4.', 'A bit boring.', True, 'night', ['jau', 'di', 'mouliu']),
        ('food', '我要一杯咖啡。', 'ngo5 jiu3 jat1 bui1 gaa3 fe1.', 'I’d like a coffee.', False, 'She asked how your weekend was (覺得點). Say 好好玩！ (really fun!)', ['jiu', 'gaafe']),
    ]),
    ('night', 'ahman', 'happy', ('我琴晚去咗食日本嘢，好好食！你食過日本嘢未呀？', 'ngo5 kam4 maan5 heoi3 zo2 sik6 jat6 bun2 je5, hou2 hou2 sik6! nei5 sik6 gwo3 jat6 bun2 je5 mei6 aa3?', 'I had Japanese food last night, it was delicious! Have you ever had Japanese food?'), [
        ('yes', '食過！我覺得好好食。', 'sik6 gwo3! ngo5 gok3 dak1 hou2 hou2 sik6.', 'Yes! I thought it was delicious.', True, 'hair', ['sik', 'gwo', 'gokdak', 'housik']),
        ('never', '未食過呀。', 'mei6 sik6 gwo3 aa3.', 'I’ve never had it.', True, 'hair', ['mei', 'sik', 'gwo']),
        ('breakfast', '我已經食咗早餐。', 'ngo5 ji5 ging1 sik6 zo2 zou2 caan1.', 'I’ve already had breakfast.', False, 'She asked if you’ve EVER had Japanese food (食過). Answer 食過 (yes) or 未食過 (never).', ['jiging', 'zoucaan']),
    ]),
    ('hair', 'ahman', 'neutral', ('好喇！你覺得點呀？', 'hou2 laa3! nei5 gok3 dak1 dim2 aa3?', 'There, all done! What do you think? (holding up the mirror)'), [
        ('love', '好靚呀！多謝！', 'hou2 leng3 aa3! do1 ze6!', 'It looks great! Thanks!', True, 'bye', ['hou', 'leng', 'doze']),
        ('good', '我覺得好好，唔該你！', 'ngo5 gok3 dak1 hou2 hou2, m4 goi1 nei5!', 'I think it’s great, thank you!', True, 'bye', ['gokdak', 'hou', 'mgoi']),
        ('boring2', '好無聊。', 'hou2 mou4 liu4.', 'Really boring.', False, 'That’s a bit rude about a new haircut! Try 好靚呀！ (it looks great!)', ['mouliu']),
    ]),
    ('bye', 'ahman', 'waving', ('多謝！下次見！', 'do1 ze6! haa6 ci3 gin3!', 'Thanks! See you next time!'), None),
])

mission('backFromHoliday', 'backFromHoliday', 'market-back-from-holiday', 'Back from Holiday', 'market',
        'Jan Je hasn’t seen you for a while. Tell her where you’ve been.', 'Beginner', 'u15-l4',
        ['gwo', 'jatbun', 'zo', 'ci', 'soeng', 'houwaan'],
        'Saying where you went and where you’ve been before, with 咗 and 過. Uses Unit 15 (Looking back).',
        'Welcome back! You told Jan Je about your trip in Cantonese.', False, [
    ('greet', 'janje', 'waving', ('嘩，你返嚟喇！你去咗邊度呀？', 'waa3, nei5 faan1 lai4 laa3! nei5 heoi3 zo2 bin1 dou6 aa3?', 'Wow, you’re back! Where did you go?'), [
        ('japan', '我去咗日本。', 'ngo5 heoi3 zo2 jat6 bun2.', 'I went to Japan.', True, 'before', ['heoi', 'zo', 'jatbun']),
        ('uk', '上個星期我返咗英國。', 'soeng6 go3 sing1 kei4 ngo5 faan1 zo2 jing1 gwok3.', 'Last week I went back to the UK.', True, 'before', ['soeng', 'go', 'singkei', 'faan1', 'zo', 'jinggwok']),
        ('apples', '我要兩個。', 'ngo5 jiu3 loeng5 go3.', 'I’d like two of those.', False, 'She hasn’t seen you for ages and asked where you went (去咗邊度). Tell her: 我去咗日本.', ['jiu', 'loeng']),
    ]),
    ('before', 'janje', 'happy', ('好呀！你上次都去過呀？', 'hou2 aa3! nei5 soeng6 ci3 dou1 heoi3 gwo3 aa3?', 'Lovely! Had you been before?'), [
        ('twice', '去過兩次。', 'heoi3 gwo3 loeng5 ci3.', 'I’ve been twice.', True, 'howwas', ['heoi', 'gwo', 'loeng', 'ci']),
        ('first', '未去過呀。', 'mei6 heoi3 gwo3 aa3.', 'No, I’d never been.', True, 'howwas', ['mei', 'heoi', 'gwo']),
        ('tomorrow', '聽日去。', 'ting1 jat6 heoi3.', 'Going tomorrow.', False, 'You’ve just come back! She asked if you’d been before (去過). Answer 去過 or 未去過.', ['tingjat', 'heoi']),
    ]),
    ('howwas', 'janje', 'neutral', ('好唔好玩呀？', 'hou2 m4 hou2 waan2 aa3?', 'Was it fun?'), [
        ('fun', '好好玩！', 'hou2 hou2 waan2!', 'Really fun!', True, 'food', ['hou', 'houwaan']),
        ('cold', '好好玩，好凍！', 'hou2 hou2 waan2, hou2 dung3!', 'Really fun, and really cold!', True, 'food', ['houwaan', 'dung']),
        ('sick', '我感冒咗。', 'ngo5 gam2 mou6 zo2.', 'I’ve caught a cold.', False, 'Oh no! But she asked if it was fun (好唔好玩). Say 好好玩！', ['gammou']),
    ]),
    ('food', 'janje', 'happy', ('我都未去過！你今日要啲咩呀？', 'ngo5 dou1 mei6 heoi3 gwo3! nei5 gam1 jat6 jiu3 di1 me1 aa3?', 'I’ve never been! What would you like today?'), [
        ('three', '我要三個，唔該。', 'ngo5 jiu3 saam1 go3, m4 goi1.', 'Three of those, please. (pointing at the oranges)', True, 'bye', ['jiu', 'saam', 'go', 'mgoi']),
        ('this', '呢個，兩個，唔該。', 'ni1 go3, loeng5 go3, m4 goi1.', 'These, two please. (pointing at the apples)', True, 'bye', ['nigo', 'loeng', 'go', 'mgoi']),
        ('hiking', '我中意行山。', 'ngo5 zung1 ji3 haang4 saan1.', 'I like hiking.', False, 'She asked what you’d like to buy (要啲咩). Point and say 我要三個 (three of those).', ['zungji', 'haangsaan']),
    ]),
    ('bye', 'janje', 'waving', ('多謝！下次見！', 'do1 ze6! haa6 ci3 gin3!', 'Thanks! See you next time!'), None),
])

mission('morningRush', 'morningRush', 'cafe-morning-rush', 'Morning Rush', 'cafe',
        'It’s early and Ling’s café is busy. Grab a coffee and chat about your day.', 'Beginner', 'u16-l4',
        ['ziuzou', 'heisan', 'tungsoeng', 'fonggung', 'zouEarly', 'soengWant'],
        'Talking about your routine: when you get up, how you get to work, when you finish. Uses Unit 16 (My day).',
        'Have a good day! You chatted about your routine in Cantonese.', True, [
    ('greet', 'ling', 'waving', ('早晨！你今日好早呀！', 'zou2 san4! nei5 gam1 jat6 hou2 zou2 aa3!', 'Morning! You’re early today!'), [
        ('early', '係呀，我今日七點起身。', 'hai6 aa3, ngo5 gam1 jat6 cat1 dim2 hei2 san1.', 'Yes, I got up at seven today.', True, 'coffee', ['hai', 'gamjat', 'cat', 'dim', 'heisan']),
        ('always', '我朝早通常好早。', 'ngo5 ziu1 zou2 tung1 soeng4 hou2 zou2.', 'I’m usually early in the mornings.', True, 'coffee', ['ziuzou', 'tungsoeng', 'zouEarly']),
        ('night', '我夜晚瞓覺。', 'ngo5 je6 maan5 fan3 gaau3.', 'I sleep at night.', False, 'She said you’re early (好早). Say when you got up: 我七點起身.', ['jemaan', 'fangaau']),
    ]),
    ('coffee', 'ling', 'happy', ('飲咩呀？', 'jam2 me1 aa3?', 'What would you like to drink?'), [
        ('coffee', '我要一杯咖啡，攞走。', 'ngo5 jiu3 jat1 bui1 gaa3 fe1, lo2 zau2.', 'I’d like a coffee, to take away.', True, 'work', ['jiu', 'bui', 'gaafe', 'lozau']),
        ('tea', '一杯熱奶茶，唔該。', 'jat1 bui1 jit6 naai5 caa4, m4 goi1.', 'A hot milk tea, please.', True, 'work', ['bui', 'jit', 'naaicaa', 'mgoi']),
        ('bed', '我要瞓覺。', 'ngo5 jiu3 fan3 gaau3.', 'I need to sleep.', False, 'Not in the café! She asked what you’d like to drink (飲咩). Try 我要一杯咖啡.', ['jiu', 'fangaau']),
    ]),
    ('work', 'ling', 'neutral', ('你點返工㗎？', 'nei5 dim2 faan1 gung1 gaa3?', 'How do you get to work?'), [
        ('mtr', '我通常搭地鐵。', 'ngo5 tung1 soeng4 daap3 dei6 tit3.', 'I usually take the MTR.', True, 'finish', ['tungsoeng', 'daap', 'deitit']),
        ('walk', '我有時行路，有時搭巴士。', 'ngo5 jau5 si4 haang4 lou6, jau5 si4 daap3 baa1 si2.', 'Sometimes I walk, sometimes I get the bus.', True, 'finish', ['jausi', 'haanglou', 'daap', 'baasi']),
        ('seven', '七點三個字。', 'cat1 dim2 saam1 go3 zi6.', 'Quarter past seven.', False, 'That’s a time. She asked how you get to work (點返工): try 我通常搭地鐵.', ['cat', 'dim', 'ziClock']),
    ]),
    ('finish', 'ling', 'happy', ('你幾點放工呀？', 'nei5 gei2 dim2 fong3 gung1 aa3?', 'What time do you finish work?'), [
        ('six', '我六點放工。', 'ngo5 luk6 dim2 fong3 gung1.', 'I finish at six.', True, 'bye', ['luk', 'dim', 'fonggung']),
        ('late', '通常好遲，九點先放工。', 'tung1 soeng4 hou2 ci4, gau2 dim2 sin1 fong3 gung1.', 'Usually late: not until nine.', True, 'bye', ['tungsoeng', 'ciLate', 'gau', 'dim', 'fonggung']),
        ('morning', '我朝早飲咖啡。', 'ngo5 ziu1 zou2 jam2 gaa3 fe1.', 'I drink coffee in the morning.', False, 'She asked when you finish work (放工). Say a time: 我六點放工.', ['ziuzou', 'gaafe']),
    ]),
    ('bye', 'ling', 'waving', ('好！放工嚟飲杯嘢啦！拜拜！', 'hou2! fong3 gung1 lai4 jam2 bui1 je5 laa1! baai1 baai3!', 'Great! Come for a drink after work! Bye!'), None),
])

mission('showMeAround', 'showMeAround', 'home-show-me-around', 'Show Me Around', 'home',
        'Ah Yan shows you round her flat. Find out where everything is, and say what you think.', 'Beginner', 'u17-l3',
        ['zyu', 'lau', 'ge', 'fong', 'cyufong', 'gonzeng', 'zaak'],
        'Talking about homes: rooms, floors, what you like, and where you live. Uses Unit 17 (Home).',
        'What a lovely visit! You talked about homes in Cantonese.', False, [
    ('greet', 'ahyan', 'waving', ('你嚟咗喇！呢度就係我嘅屋企。', 'nei5 lai4 zo2 laa3! ni1 dou6 zau6 hai6 ngo5 ge3 uk1 kei2.', 'You’re here! This is my home.'), [
        ('lovely', '嘩，你嘅屋企好靚！', 'waa3, nei5 ge3 uk1 kei2 hou2 leng3!', 'Wow, your home is lovely!', True, 'rooms', ['ge', 'ukkei', 'leng']),
        ('clean', '好乾淨呀！', 'hou2 gon1 zeng6 aa3!', 'It’s so clean!', True, 'rooms', ['gonzeng']),
        ('bye', '我去做嘢。', 'ngo5 heoi3 zou6 je5.', 'I’m going to work.', False, 'You’ve only just arrived! Say something nice about her home: 你嘅屋企好靚!', ['heoi', 'zou', 'je']),
    ]),
    ('rooms', 'ahyan', 'happy', ('呢間係我嘅房，廚房喺嗰度。', 'ni1 gaan1 hai6 ngo5 ge3 fong2, cyu4 fong2 hai2 go2 dou6.', 'This is my room, and the kitchen is over there.'), [
        ('kitchen', '廚房好大呀！', 'cyu4 fong2 hou2 daai6 aa3!', 'The kitchen is big!', True, 'floor', ['cyufong', 'daai']),
        ('small', '廚房有啲窄。', 'cyu4 fong2 jau5 di1 zaak3.', 'The kitchen’s a bit cramped.', True, 'floor', ['cyufong', 'di', 'zaak']),
        ('hungry', '我好肚餓。', 'ngo5 hou2 tou5 ngo6.', 'I’m really hungry.', False, 'She’s showing you the rooms. Say what you think of the kitchen: 廚房好大呀!', ['tou', 'ngoHungry']),
    ]),
    ('floor', 'ahyan', 'neutral', ('你呢？你住幾樓㗎？', 'nei5 ne1? nei5 zyu6 gei2 lau2 gaa3?', 'What about you? Which floor do you live on?'), [
        ('eight', '我住八樓。', 'ngo5 zyu6 baat3 lau2.', 'I live on the eighth floor.', True, 'neighbours', ['zyu', 'baat', 'lau']),
        ('ten', '我住十樓。', 'ngo5 zyu6 sap6 lau2.', 'I live on the tenth floor.', True, 'neighbours', ['zyu', 'sap', 'lau']),
        ('address', '我冇地址。', 'ngo5 mou5 dei6 zi2.', 'I don’t have an address.', False, 'She asked which floor (幾樓). Say 我住八樓 (I live on the eighth floor).', ['mou', 'deizi']),
    ]),
    ('neighbours', 'ahyan', 'confused', ('你嘅屋企大唔大呀？', 'nei5 ge3 uk1 kei2 daai6 m4 daai6 aa3?', 'Is your home big?'), [
        ('nice', '好大，有三間房。', 'hou2 daai6, jau5 saam1 gaan1 fong2.', 'Very big, it has three rooms.', True, 'bye', ['daai', 'jau', 'saam', 'gaan', 'fong']),
        ('noisy', '唔大，有啲窄。', 'm4 daai6, jau5 di1 zaak3.', 'Not big, it’s a bit cramped.', True, 'bye', ['m', 'daai', 'di', 'zaak']),
        ('new', '我食咗早餐喇。', 'ngo5 sik6 zo2 zou2 caan1 laa3.', 'I’ve had breakfast.', False, 'She asked if your home is big (大唔大). Say 好大，有三間房 (very big, it has three rooms).', ['sik', 'zo', 'zoucaan']),
    ]),
    ('bye', 'ahyan', 'happy', ('得閒再嚟啦！', 'dak1 haan4 zoi3 lai4 laa1!', 'Come round again when you’re free!'), None),
])

mission('tryItOn', 'tryItOn', 'clothes-try-it-on', 'Try It On', 'clothes',
        'You’ve spotted a jacket at Ah Si’s shop. Try it on, and decide if it’s right.', 'Beginner', 'u18-l4',
        ['soengWant', 'si', 'daai', 'sai', 'leng', 'zanhai'],
        'Saying what you’d like, asking to try something on, and talking about size. Uses Unit 18 (Wants).',
        'Looking good! You tried clothes on in Cantonese.', False, [
    ('greet', 'ahsi', 'waving', ('你好！想睇啲咩呀？', 'nei5 hou2! soeng2 tai2 di1 me1 aa3?', 'Hello! What would you like to look at?'), [
        ('jacket', '我想睇呢件衫。', 'ngo5 soeng2 tai2 ni1 gin6 saam1.', 'I’d like to look at this top.', True, 'try', ['soengWant', 'tai', 'ni', 'ginItem', 'saamCloth']),
        ('top', '我想買件衫。', 'ngo5 soeng2 maai5 gin6 saam1.', 'I’d like to buy a top.', True, 'try', ['soengWant', 'maai5', 'ginItem', 'saamCloth']),
        ('leave', '我走喇。', 'ngo5 zau2 laa3.', 'I’m off now.', False, 'You’ve only just come in! Say what you’d like to look at: 我想睇呢件衫.', ['zauLeave']),
    ]),
    ('try', 'ahsi', 'happy', ('呢件好靚㗎！想唔想試呀？', 'ni1 gin6 hou2 leng3 gaa3! soeng2 m4 soeng2 si3 aa3?', 'This one’s really nice! Would you like to try it on?'), [
        ('yes', '好呀，我想試。', 'hou2 aa3, ngo5 soeng2 si3.', 'Yes, I’d like to try it.', True, 'fit', ['hou', 'soengWant', 'si']),
        ('where', '好，喺邊度試呀？', 'hou2, hai2 bin1 dou6 si3 aa3?', 'OK, where can I try it on?', True, 'fit', ['hou', 'hai2', 'bindou', 'si']),
        ('hungry', '我想食飯。', 'ngo5 soeng2 sik6 faan6.', 'I want to eat.', False, 'She asked if you’d like to try it on (想唔想試). Say 好呀，我想試.', ['soengWant', 'sik', 'faan']),
    ]),
    ('fit', 'ahsi', 'confused', ('點呀？你覺得點呀？', 'dim2 aa3? nei5 gok3 dak1 dim2 aa3?', 'How is it? What do you think?'), [
        ('big', '太大喇，有冇細啲㗎？', 'taai3 daai6 laa3, jau5 mou5 sai3 di1 gaa3?', 'Too big, is there a smaller one?', True, 'smaller', ['taai', 'daai', 'laaNow', 'jau', 'mou', 'sai']),
        ('small', '有啲細，有冇大啲呀？', 'jau5 di1 sai3, jau5 mou5 daai6 di1 aa3?', 'A bit small, is there a bigger one?', True, 'smaller', ['di', 'sai', 'jau', 'mou', 'daai']),
        ('cheap', '好平呀。', 'hou2 peng4 aa3.', 'It’s really cheap.', False, 'She asked what you think of it (你覺得點). Say it’s too big (太大喇) or a bit small (有啲細).', ['peng']),
    ]),
    ('smaller', 'ahsi', 'happy', ('有！試呢件啦。好靚呀！', 'jau5! si3 ni1 gin6 laa1. hou2 leng3 aa3!', 'Yes! Try this one. It looks great!'), [
        ('buy', '真係好靚，我要呢件！', 'zan1 hai6 hou2 leng3, ngo5 jiu3 ni1 gin6!', 'It really is nice, I’ll take it!', True, 'bye', ['zanhai', 'leng', 'jiu', 'ni', 'ginItem']),
        ('think', '多謝，我聽日再嚟。', 'do1 ze6, ngo5 ting1 jat6 zoi3 lai4.', 'Thanks, I’ll come back tomorrow.', True, 'bye', ['doze', 'tingjat', 'zoi', 'lai']),
        ('old', '佢好老。', 'keoi5 hou2 lou5.', 'He’s really old.', False, '老 is for old people! She says it looks great. Say 真係好靚，我要呢件!', ['lou']),
    ]),
    ('bye', 'ahsi', 'waving', ('多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!'), None),
])

mission('tooExpensive', 'tooExpensive', 'electronics-too-expensive', 'Too Expensive!', 'electronics',
        'You’d like new headphones from Ah Fung, but the price is a shock. Try for a better deal.', 'Beginner', 'u18-l2',
        ['soengWant', 'taai', 'gwai', 'peng', 'laaNow', 'man'],
        'Saying what you want, reacting to prices, and asking for a cheaper one. Uses Unit 18 (Wants).',
        'Good haggling! You bargained in Cantonese.', False, [
    ('greet', 'ahfung', 'waving', ('你好！想買啲咩呀？', 'nei5 hou2! soeng2 maai5 di1 me1 aa3?', 'Hello! What would you like?'), [
        ('headphones', '我想買呢個。', 'ngo5 soeng2 maai5 ni1 go3.', 'I’d like to buy this one.', True, 'price', ['soengWant', 'maai5', 'ni', 'go']),
        ('look', '我想睇嗰個。', 'ngo5 soeng2 tai2 go2 go3.', 'I’d like to look at that one.', True, 'price', ['soengWant', 'tai', 'go']),
        ('hello', '你好嗎？', 'nei5 hou2 maa3?', 'How are you?', False, 'He asked what you’d like to buy (想買啲咩). Point at the headphones and say 我想買呢個.', ['neihou']),
    ]),
    ('price', 'ahfung', 'happy', ('呢個好好㗎！九百蚊。', 'ni1 go3 hou2 hou2 gaa3! gau2 baak3 man1.', 'These are really good! Nine hundred dollars.'), [
        ('wow', '嘩，太貴喇！', 'waa3, taai3 gwai3 laa3!', 'Wow, that’s too expensive!', True, 'cheaper', ['taai', 'gwai', 'laaNow']),
        ('somuch', '咁貴呀？', 'gam3 gwai3 aa4?', 'That much?', True, 'cheaper', ['gam', 'gwai']),
        ('thanks', '多謝！', 'do1 ze6!', 'Thanks!', False, 'Nine hundred is a lot! React to the price: 太貴喇!', ['doze']),
    ]),
    ('cheaper', 'ahfung', 'neutral', ('咁呢個呢？三百蚊，都好好。', 'gam2 ni1 go3 ne1? saam1 baak3 man1, dou1 hou2 hou2.', 'How about these, then? Three hundred, and they’re good too.'), [
        ('try', '好呀，我想試！', 'hou2 aa3, ngo5 soeng2 si3!', 'OK, I’d like to try them!', True, 'deal', ['hou', 'soengWant', 'si']),
        ('cheaper', '有冇再平啲㗎？', 'jau5 mou5 zoi3 peng4 di1 gaa3?', 'Anything even cheaper?', True, 'deal', ['jau', 'mou', 'zoi', 'peng', 'di', 'gaa']),
        ('tall', '我好肚餓。', 'ngo5 hou2 tou5 ngo6.', 'I’m really hungry.', False, 'He’s offering cheaper headphones for 三百蚊. Say you’d like to try them: 好呀，我想試!', ['tou', 'ngoHungry']),
    ]),
    ('deal', 'ahfung', 'happy', ('好啦，兩百八十蚊俾你啦！', 'hou2 laa1, loeng5 baak3 baat3 sap6 man1 bei2 nei5 laa1!', 'OK, two hundred and eighty for you!'), [
        ('take', '好，我要！唔該！', 'hou2, ngo5 jiu3! m4 goi1!', 'OK, I’ll take them! Thanks!', True, 'bye', ['jiu', 'mgoi']),
        ('octopus', '好，我用八達通。', 'hou2, ngo5 jung6 baat3 daat6 tung1.', 'OK, I’ll pay by Octopus.', True, 'bye', ['jung', 'baatdaattung']),
        ('few', '我錢好少。', 'ngo5 cin2 hou2 siu2.', 'I don’t have much money.', False, 'That’s already a good deal! Say 好，我要！ to buy them.', ['cin', 'siuFew']),
    ]),
    ('bye', 'ahfung', 'waving', ('多謝！拜拜！', 'do1 ze6! baai1 baai3!', 'Thank you! Bye!'), None),
])

mission('photoAlbum', 'photoAlbum', 'family-photo-album', 'The Photo Album', 'family',
        'Grandma gets out the old photo album. Talk about who’s who and what they look like.', 'Beginner', 'u18-l4',
        ['gou', 'ai', 'hausaang', 'lou', 'taufaat', 'leng'],
        'Describing people: tall or short, young or old, and their hair. Uses Unit 18 (Wants) and Unit 5 (Family and home).',
        'What lovely memories! You described your family in Cantonese.', False, [
    ('greet', 'grandma', 'happy', ('你嚟咗喇！嚟睇呢啲，好舊㗎！', 'nei5 lai4 zo2 laa3! lai4 tai2 ni1 di1, hou2 gau6 gaa3!', 'You’re here! Come and look at these old photos!'), [
        ('yes', '好呀！呢個係邊個呀？', 'hou2 aa3! ni1 go3 hai6 bin1 go3 aa3?', 'Lovely! Who’s this?', True, 'grandpa', ['hou', 'nigo', 'hai', 'bingo']),
        ('wow', '嘩，好舊呀！', 'waa3, hou2 gau6 aa3!', 'Wow, they’re so old!', True, 'grandpa', ['gauOld']),
        ('busy', '我唔得閒。', 'ngo5 m4 dak1 haan4.', 'I’m busy.', False, 'Spend some time with Grandma! Ask who’s in the photo: 呢個係邊個呀?', ['dak', 'haan']),
    ]),
    ('grandpa', 'grandma', 'happy', ('呢個係你爸爸，佢好後生。', 'ni1 go3 hai6 nei5 baa4 baa1, keoi5 hou2 hau6 saang1.', 'This is your dad, he was so young!'), [
        ('tall', '爸爸好高呀！', 'baa4 baa1 hou2 gou1 aa3!', 'Dad was so tall!', True, 'you', ['baabaa', 'gou']),
        ('handsome', '佢好靚仔呀！', 'keoi5 hou2 leng3 zai2 aa3!', 'He was so handsome!', True, 'you', ['leng', 'zai']),
        ('expensive', '太貴喇！', 'taai3 gwai3 laa3!', 'Too expensive!', False, 'Nothing’s for sale! Say something about Dad: 爸爸好高呀!', ['taai', 'gwai']),
    ]),
    ('you', 'grandma', 'neutral', ('呢個女仔係邊個呀？', 'ni1 go3 neoi5 zai2 hai6 bin1 go3 aa3?', 'And who’s this girl?'), [
        ('grandma', '係你呀嫲嫲！你好靚呀！', 'hai6 nei5 aa3 maa4 maa4! nei5 hou2 leng3 aa3!', 'It’s you, Grandma! You were so pretty!', True, 'now', ['hai', 'leng']),
        ('mum', '係媽媽？佢好矮呀！', 'hai6 maa1 maa1? keoi5 hou2 ai2 aa3!', 'Is it Mum? She was so small!', True, 'now', ['maamaa', 'ai']),
        ('time', '而家三點十分。', 'ji4 gaa1 saam1 dim2 sap6 fan1.', 'It’s ten past three.', False, 'She asked who the girl is (邊個). Try 係你呀嫲嫲!', ['jigaa', 'fanMin']),
    ]),
    ('now', 'grandma', 'happy', ('哈哈，而家嫲嫲老喇！', 'haa1 haa1, ji4 gaa1 maa4 maa4 lou5 laa3!', 'Haha, Grandma’s old now!'), [
        ('young', '唔老呀，你好後生！', 'm4 lou5 aa3, nei5 hou2 hau6 saang1!', 'You’re not old, you look so young!', True, 'bye', ['m', 'lou', 'hausaang']),
        ('pretty', '你而家都好靚！', 'nei5 ji4 gaa1 dou1 hou2 leng3!', 'You’re still beautiful!', True, 'bye', ['jigaa', 'dou', 'leng']),
        ('agree', '係呀，好老。', 'hai6 aa3, hou2 lou5.', 'Yes, really old.', False, 'Be kind to Grandma! Tell her she looks young: 唔老呀，你好後生!', ['lou']),
    ]),
    ('bye', 'grandma', 'happy', ('哈哈，多謝你！得閒再嚟啦！', 'haa1 haa1, do1 ze6 nei5! dak1 haan4 zoi3 lai4 laa1!', 'Haha, thank you! Come again when you’re free!'), None),
])

mission('wrongPlatform', 'wrongPlatform', 'mtr-wrong-platform', 'No Trains Today', 'mtr',
        'The trains have stopped and the station’s noisy. Get Ho Saang to say it again until you understand.', 'Elementary', 'u19-l6',
        ['teng', 'ming', 'mhoujisi', 'maan', 'jisi', 'douResult', 'wan', 'cingco', 'ceothau'],
        'Not hearing, not understanding, asking what a word means, and reading a sign. Uses Unit 19 (Say that again?).',
        'You made it! You didn’t catch everything, but you knew how to ask.', False, [
    ('intro', 'narrator', None, 'The trains have stopped and the platform’s packed. A crackly announcement comes over the speakers.', 'hear'),
    ('hear', 'hosaang', 'neutral', ('你聽唔聽到呀？', 'nei5 teng1 m4 teng1 dou2 aa3?', 'Could you hear that?'), [
        ('no', '我聽唔到呀，好嘈！', 'ngo5 teng1 m4 dou2 aa3, hou2 cou4!', 'I couldn’t hear it, it’s so noisy!', True, 'fast', ['ngo', 'teng', 'm', 'douResult', 'cou']),
        ('dont', '我聽唔明呀。', 'ngo5 teng1 m4 ming4 aa3.', 'I didn’t understand it.', True, 'fast', ['ngo', 'teng', 'm', 'ming']),
        ('found', '搵到喇！', 'wan2 dou2 laa3!', 'Found it!', False, 'Ho Saang asked if you could hear it (聽唔聽到), not if you found something.', ['wan', 'douResult']),
    ]),
    ('fast', 'hosaang', 'neutral', ('你要去出口，搭巴士呀！', 'nei5 jiu3 heoi3 ceot1 hau2, daap3 baa1 si2 aa3!', 'You need to go to the exit and take the bus!'), [
        ('again', '唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?', True, 'slow', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
        ('got', '明喇，我去出口。', 'ming4 laa3, ngo5 heoi3 ceot1 hau2.', 'Got it, I’ll go to the exit.', True, 'choose', ['ming', 'laaNow', 'heoi', 'ceothau']),
        ('soft', '佢講嘢好細聲。', 'keoi5 gong2 je5 hou2 sai3 seng1.', 'They speak really quietly.', False, 'Talk to Ho Saang! If it was too fast, ask: 唔該你講慢啲.', ['saiseng']),
        ('slow', '唔該你講慢啲。', 'm4 goi1 nei5 gong2 maan6 di1.', 'Could you speak more slowly, please?', True, 'slow', ['mgoi', 'nei', 'gong', 'maan', 'di']),
    ]),
    ('slow', 'hosaang', 'happy', ('好，我講慢啲。你要去出口。', 'hou2, ngo5 gong2 maan6 di1. nei5 jiu3 heoi3 ceot1 hau2.', 'OK, I’ll go slower. You need to go to the exit.'), [
        ('got', '明喇，唔該！', 'ming4 laa3, m4 goi1!', 'Got it, thanks!', True, 'choose', ['ming', 'laaNow', 'mgoi']),
        ('english', '你識唔識講英文呀？', 'nei5 sik1 m4 sik1 gong2 jing1 man2 aa3?', 'Can you speak English?', False, 'You’re nearly there in Cantonese! Ask about the word you don’t know: 「出口」係咩意思呀?', ['sik1', 'gong', 'jingman']),
        ('word', '「出口」係咩意思呀？', 'ceot1 hau2 hai6 me1 ji3 si1 aa3?', 'What does 出口 mean?', True, 'word', ['ceothau', 'hai', 'me', 'jisi']),
    ]),
    ('word', 'hosaang', 'pointing', ('出口就係 exit。呢度係入口，嗰度係出口。', 'ceot1 hau2 zau6 hai6 exit. ni1 dou6 hai6 jap6 hau2, go2 dou6 hai6 ceot1 hau2.', '出口 means exit. This is the entrance, and that’s the exit.'), [
        ('exitThere', '哦，嗰度係出口！', 'o4, go2 dou6 hai6 ceot1 hau2!', 'Oh, so that’s the exit!', True, 'choose', ['godou', 'hai', 'ceothau']),
        ('got', '明喇，唔該！', 'ming4 laa3, m4 goi1!', 'Got it, thanks!', True, 'choose', ['ming', 'laaNow', 'mgoi']),
        ('entrance', '「入口」英文叫做咩呀？', 'jap6 hau2 jing1 man2 giu3 zou6 me1 aa3?', 'What’s 入口 called in English?', True, 'choose', ['japhau', 'jingman', 'giuzou', 'me']),
        ('exit', '呢度係出口。', 'ni1 dou6 hai6 ceot1 hau2.', 'This is the exit.', False, 'This one is the entrance (入口). The exit (出口) is over there.', ['nidou', 'ceothau']),
    ]),
    ('choose', 'hosaang', 'happy', ('你搭巴士定的士呀？', 'nei5 daap3 baa1 si2 ding6 dik1 si2 aa3?', 'Are you taking the bus or a taxi?'), [
        ('taxi', '我搭的士，唔該。', 'ngo5 daap3 dik1 si2, m4 goi1.', 'I’ll take a taxi, please.', True, 'train', ['ngo', 'daap', 'diksi', 'mgoi']),
        ('hike', '我想行山。', 'ngo5 soeng2 haang4 saan1.', 'I’d like to go hiking.', False, 'Choose one: 巴士 (the bus) or 的士 (a taxi).', ['haangsaan']),
        ('bus', '我搭巴士。', 'ngo5 daap3 baa1 si2.', 'I’ll take the bus.', True, 'bus', ['ngo', 'daap', 'baasi']),
    ]),
    ('train', 'hosaang', 'neutral', ('好，的士站喺樓上。', 'hou2, dik1 si2 zaam6 hai2 lau4 soeng6.', 'OK, the taxi rank is upstairs.'), [
        ('late', '我遲咗。', 'ngo5 ci4 zo2.', 'I’m late.', False, 'Ask the way first: 的士站喺邊度呀?', ['ciLate']),
        ('where', '唔好意思，的士站喺邊度呀？', 'm4 hou2 ji3 si1, dik1 si2 zaam6 hai2 bin1 dou6 aa3?', 'Excuse me, where’s the taxi rank?', True, 'stairs', ['mhoujisi', 'diksi', 'zaam', 'hai2', 'bindou']),
        ('how', '好呀！的士站點去呀？', 'hou2 aa3! dik1 si2 zaam6 dim2 heoi3 aa3?', 'Great! How do I get to the taxi rank?', True, 'stairs', ['hou', 'diksi', 'zaam', 'dimHow', 'heoi']),
    ]),
    ('stairs', 'hosaang', 'pointing', ('上樓，轉左，直行就係。', 'soeng5 lau2, zyun3 zo2, zik6 haang4 zau6 hai6.', 'Upstairs, turn left, and it’s straight ahead.'), [
        ('repeat', '上樓，轉左，直行。明喇！', 'soeng5 lau2, zyun3 zo2, zik6 haang4. ming4 laa3!', 'Upstairs, left, straight on. Got it!', True, 'trainBye', ['zyun', 'zoLeft', 'zikhang', 'ming']),
        ('right', '樓下，轉右。明喇！', 'lau4 haa6, zyun3 jau6. ming4 laa3!', 'Downstairs, turn right. Got it!', False, 'Not quite: it’s up (上樓) and left (轉左). If you’re not sure, ask to hear it again.', ['lauhaa', 'zyun', 'jauRight']),
        ('again', '唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?', True, 'stairs2', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
    ]),
    ('stairs2', 'hosaang', 'pointing', ('上樓。轉左。直行。', 'soeng5 lau2. zyun3 zo2. zik6 haang4.', 'Upstairs. Left. Straight on.'), [
        ('right', '樓下，轉右？', 'lau4 haa6, zyun3 jau6?', 'Downstairs, turn right?', False, 'It’s up (上樓) and left (轉左).', ['lauhaa', 'zyun', 'jauRight']),
        ('repeat', '上樓，轉左，直行。', 'soeng5 lau2, zyun3 zo2, zik6 haang4.', 'Upstairs, left, straight on.', True, 'trainBye', ['zyun', 'zoLeft', 'zikhang']),
        ('got', '明喇，唔該！', 'ming4 laa3, m4 goi1!', 'Got it, thanks!', True, 'trainBye', ['ming', 'laaNow', 'mgoi']),
    ]),
    ('trainBye', 'hosaang', 'waving', ('係呀！小心呀！', 'hai6 aa3! siu2 sam1 aa3!', 'That’s right! Take care!'), None),
    ('bus', 'hosaang', 'neutral', ('你要去出口，巴士站喺嗰度。', 'nei5 jiu3 heoi3 ceot1 hau2, baa1 si2 zaam6 hai2 go2 dou6.', 'You need the exit. The bus stop is out there.'), [
        ('cant', '唔好意思，我搵唔到出口。', 'm4 hou2 ji3 si1, ngo5 wan2 m4 dou2 ceot1 hau2.', 'Sorry, I can’t find the exit.', True, 'sign', ['mhoujisi', 'wan', 'douResult', 'ceothau']),
        ('where', '出口喺邊度呀？', 'ceot1 hau2 hai2 bin1 dou6 aa3?', 'Where’s the exit?', True, 'sign', ['ceothau', 'hai2', 'bindou']),
        ('smoke', '呢度禁止吸煙。', 'ni1 dou6 gam3 zi2 kap1 jin1.', 'No smoking here.', False, 'That’s a different sign! You’re looking for the exit: 出口喺邊度呀?', ['gamzi', 'kapjin']),
    ]),
    ('sign', 'hosaang', 'pointing', ('你睇，嗰度有「出口」兩個字。', 'nei5 tai2, go2 dou6 jau5 ceot1 hau2 loeng5 go3 zi6.', 'Look, the word 出口 is over there.'), [
        ('entrance', '嗰度係入口。', 'go2 dou6 hai6 jap6 hau2.', 'That’s the entrance.', False, '入口 is the way in. You want 出口, the way out.', ['japhau']),
        ('unclear', '唔好意思，我睇唔清楚。', 'm4 hou2 ji3 si1, ngo5 tai2 m4 cing1 co2.', 'Sorry, I can’t see it clearly.', True, 'sign2', ['mhoujisi', 'tai', 'm', 'cingco']),
        ('see', '我睇到喇，唔該！', 'ngo5 tai2 dou2 laa3, m4 goi1!', 'I can see it, thanks!', True, 'busBye', ['tai', 'douResult', 'laaNow', 'mgoi']),
    ]),
    ('sign2', 'hosaang', 'pointing', ('直行，轉右，出口就喺嗰度。', 'zik6 haang4, zyun3 jau6, ceot1 hau2 zau6 hai2 go2 dou6.', 'Straight on, turn right, and the exit’s right there.'), [
        ('left', '直行，轉左？', 'zik6 haang4, zyun3 zo2?', 'Straight on, then left?', False, 'Nearly! It’s 轉右 (turn right).', ['zyun', 'zoLeft']),
        ('found', '搵到喇！唔該！', 'wan2 dou2 laa3! m4 goi1!', 'Found it! Thanks!', True, 'busBye', ['wan', 'douResult', 'laaNow', 'mgoi']),
        ('repeat', '直行，轉右。明喇！', 'zik6 haang4, zyun3 jau6. ming4 laa3!', 'Straight on, then right. Got it!', True, 'busBye', ['zikhang', 'zyun', 'jauRight', 'ming']),
    ]),
    ('busBye', 'hosaang', 'waving', ('唔使客氣！小心呀！', 'm4 sai2 haak3 hei3! siu2 sam1 aa3!', 'You’re welcome! Take care!'), None),
])

mission('waitingForAhYan', 'waitingForAhYan', 'cafe-waiting-for-ah-yan', 'Waiting for Ah Yan', 'cafe',
        'It’s 33°C, Ah Yan’s stuck in traffic, and Ling’s about to turn off the air-con.', 'Elementary', 'u20-l5',
        ['ganDoing', 'douPlace', 'sakce', 'zaufaai', 'zyuOngoing', 'hoi', 'laanghei', 'ze'],
        'Saying what’s happening right now, where someone is, and that they’re nearly here. Uses Unit 20 (Right now).',
        'Ah Yan made it! You can say what’s going on right now in Cantonese.', False, [
    ('greet', 'ling', 'waving', ('你好！你等緊人呀？', 'nei5 hou2! nei5 dang2 gan2 jan4 aa4?', 'Hi! Are you waiting for someone?'), [
        ('waiting', '係呀，我等緊阿欣。', 'hai6 aa3, ngo5 dang2 gan2 aa3 jan1.', 'Yes, I’m waiting for Ah Yan.', True, 'buzz', ['hai', 'dang', 'ganDoing']),
        ('meeting', '係呀，我約咗阿欣。', 'hai6 aa3, ngo5 joek3 zo2 aa3 jan1.', 'Yes, I’m meeting Ah Yan.', True, 'buzz', ['hai', 'joekMeet', 'zo']),
        ('home', '我返緊屋企。', 'ngo5 faan1 gan2 uk1 kei2.', 'I’m on my way home.', False, 'You’ve only just sat down! Ling asked if you’re waiting (等緊) for someone.', ['faan1', 'ganDoing', 'ukkei']),
    ]),
    ('buzz', 'narrator', None, 'Your phone buzzes. It’s Ah Yan: “我喺巴士度，好塞車呀！” (I’m on the bus, the traffic’s terrible!)', 'where'),
    ('where', 'ling', 'neutral', ('阿欣喺邊度呀？', 'aa3 jan1 hai2 bin1 dou6 aa3?', 'Where’s Ah Yan?'), [
        ('cooking', '佢煮緊飯。', 'keoi5 zyu2 gan2 faan6.', 'They’re cooking.', False, 'Look at the message: 我喺巴士度. Ah Yan’s on the bus!', ['zyuCook', 'ganDoing', 'faan']),
        ('bus', '佢喺巴士度，好塞車呀。', 'keoi5 hai2 baa1 si2 dou6, hou2 sak1 ce1 aa3.', 'On the bus, and the traffic’s terrible.', True, 'air', ['hai2', 'baasi', 'douPlace', 'sakce']),
        ('coming', '佢嚟緊喇。', 'keoi5 lai4 gan2 laa3.', 'They’re on their way.', True, 'air', ['lai', 'ganDoing', 'laaNow']),
    ]),
    ('air', 'ling', 'neutral', ('咁呀… 我覺得有啲凍，唔開冷氣喇，好唔好呀？', 'gam2 aa4… ngo5 gok3 dak1 jau5 di1 dung3, m4 hoi1 laang5 hei3 laa3, hou2 m4 hou2 aa3?', 'I see… I’m a bit cold, so let’s turn the air-con off, OK?'), [
        ('on', '唔好呀！開住冷氣啦。', 'm4 hou2 aa3! hoi1 zyu6 laang5 hei3 laa1.', 'Oh, please don’t! Leave the air-con on.', True, 'when', ['m', 'hou', 'hoi', 'zyuOngoing', 'laanghei', 'laa']),
        ('hot', '唔好意思，我好熱呀。', 'm4 hou2 ji3 si1, ngo5 hou2 jit6 aa3.', 'Sorry, I’m really hot.', True, 'when', ['mhoujisi', 'jit']),
        ('umbrella', '我帶住遮。', 'ngo5 daai3 zyu6 ze1.', 'I’ve got an umbrella with me.', False, 'An umbrella won’t cool you down! Ask for it to stay on: 開住冷氣啦.', ['zyuOngoing', 'ze']),
        ('mean', '「冷氣」係咩意思呀？', 'laang5 hei3 hai6 me1 ji3 si1 aa3?', 'What does 冷氣 mean?', True, 'air2', ['laanghei', 'hai', 'me', 'jisi']),
    ]),
    ('air2', 'ling', 'happy', ('冷氣就係 air-con。我想唔開冷氣，好唔好呀？', 'laang5 hei3 zau6 hai6 air-con. ngo5 soeng2 m4 hoi1 laang5 hei3, hou2 m4 hou2 aa3?', '冷氣 means air-con. I’d like to turn it off, is that OK?'), [
        ('on', '唔好呀！開住冷氣啦。', 'm4 hou2 aa3! hoi1 zyu6 laang5 hei3 laa1.', 'Oh, please don’t! Leave the air-con on.', True, 'when', ['m', 'hou', 'hoi', 'zyuOngoing', 'laanghei', 'laa']),
        ('hot', '唔好意思，我好熱呀。', 'm4 hou2 ji3 si1, ngo5 hou2 jit6 aa3.', 'Sorry, I’m really hot.', True, 'when', ['mhoujisi', 'jit']),
        ('cold', '好呀，好凍呀。', 'hou2 aa3, hou2 dung3 aa3.', 'Sure, it’s freezing.', False, 'It’s 33°C outside! Ask for it to stay on: 開住冷氣啦.', ['dung']),
    ]),
    ('when', 'ling', 'happy', ('哈哈，好，開住啦！阿欣幾時到呀？', 'haa1 haa1, hou2, hoi1 zyu6 laa1! aa3 jan1 gei2 si4 dou3 aa3?', 'Haha, OK, it stays on! When will Ah Yan get here?'), [
        ('just', '佢啱啱到。', 'keoi5 ngaam1 ngaam1 dou3.', 'They’ve just arrived.', False, 'Ah Yan isn’t here yet! 就快到 is “nearly here”; 啱啱到 is “just arrived”.', ['ngaamngaam', 'douArrive']),
        ('nearly', '佢就快到喇。', 'keoi5 zau6 faai3 dou3 laa3.', 'They’re nearly here.', True, 'fork', ['zaufaai', 'douArrive', 'laaNow']),
        ('ten', '佢可能三點到。', 'keoi5 ho2 nang4 saam1 dim2 dou3.', 'Maybe at three.', True, 'fork', ['honang', 'saam', 'douArrive']),
    ]),
    ('fork', 'ling', 'neutral', ('咁你想食嘢先，定等佢呀？', 'gam2 nei5 soeng2 sik6 je5 sin1, ding6 dang2 keoi5 aa3?', 'So would you like to eat first, or wait for them?'), [
        ('eat', '我好肚餓，食嘢先！', 'ngo5 hou2 tou5 ngo6, sik6 je5 sin1!', 'I’m starving, I’ll eat first!', True, 'order', ['tou', 'ngoHungry', 'sik', 'je', 'sinFirst']),
        ('eating', '我食緊飯。', 'ngo5 sik6 gan2 faan6.', 'I’m eating at the moment.', False, 'There’s nothing on your table yet! Choose: 食嘢先 (eat first) or 等佢 (wait).', ['sik', 'ganDoing', 'faan']),
        ('wait', '我等佢，唔該。', 'ngo5 dang2 keoi5, m4 goi1.', 'I’ll wait, thanks.', True, 'doing', ['dang', 'mgoi']),
    ]),
    ('order', 'ling', 'happy', ('好！你想食咩呀？', 'hou2! nei5 soeng2 sik6 me1 aa3?', 'OK! What would you like?'), [
        ('bill', '埋單，唔該。', 'maai4 daan1, m4 goi1.', 'The bill, please.', False, 'You haven’t eaten yet! Order something first.', ['maaidaan']),
        ('tart', '我要蛋撻同奶茶。', 'ngo5 jiu3 daan6 taat1 tung4 naai5 caa4.', 'I’ll have an egg tart and a milk tea.', True, 'rainEat', ['jiu', 'daantaat', 'naaicaa']),
        ('bun', '一個菠蘿包，唔該。', 'jat1 go3 bo1 lo4 baau1, m4 goi1.', 'A pineapple bun, please.', True, 'rainEat', ['jat', 'go', 'bolobaau', 'mgoi']),
    ]),
    ('rainEat', 'ling', 'neutral', ('慢慢食！就快落雨喇，阿欣有冇帶遮呀？', 'maan6 maan6 sik6! zau6 faai3 lok6 jyu5 laa3, aa3 jan1 jau5 mou5 daai3 ze1 aa3?', 'Enjoy! It’s about to rain. Did Ah Yan bring an umbrella?'), [
        ('no', '佢冇帶遮，我有！', 'keoi5 mou5 daai3 ze1, ngo5 jau5!', 'No, but I’ve got one!', True, 'endEat', ['mou', 'ze', 'jau']),
        ('yes', '有，佢帶住遮。', 'jau5, keoi5 daai3 zyu6 ze1.', 'Yes, Ah Yan has one.', True, 'endEat', ['jau', 'zyuOngoing', 'ze']),
        ('glasses', '佢戴住眼鏡。', 'keoi5 daai3 zyu6 ngaan5 geng2.', 'They’re wearing glasses.', False, 'They sound the same! 帶 is “bring” and 戴 is “wear”. Ling asked about an umbrella (遮).', ['daaiWear', 'ngaangeng']),
    ]),
    ('endEat', 'ling', 'happy', ('你睇，阿欣到喇！快啲食，佢睇緊你啲嘢食呀！', 'nei5 tai2, aa3 jan1 dou3 laa3! faai3 di1 sik6, keoi5 tai2 gan2 nei5 di1 je5 sik6 aa3!', 'Look, Ah Yan’s here! Eat up, somebody’s eyeing your food!'), None),
    ('doing', 'ling', 'happy', ('好呀，飲杯茶先啦。你做緊咩呀？', 'hou2 aa3, jam2 bui1 caa4 sin1 laa1. nei5 zou6 gan2 me1 aa3?', 'Sure, have some tea while you wait. What are you up to?'), [
        ('songs', '我做緊嘢。', 'ngo5 zou6 gan2 je5.', 'I’m doing some work.', True, 'rainWait', ['zou', 'ganDoing', 'je']),
        ('shower', '我煮緊飯。', 'ngo5 zyu2 gan2 faan6.', 'I’m cooking.', False, 'In the café? Try 我睇緊書 (I’m reading).', ['zyuCook', 'ganDoing', 'faan']),
        ('read', '我睇緊書。', 'ngo5 tai2 gan2 syu1.', 'I’m reading.', True, 'rainWait', ['tai', 'ganDoing', 'syu']),
    ]),
    ('rainWait', 'ling', 'neutral', ('就快落雨喇，阿欣有冇帶遮呀？', 'zau6 faai3 lok6 jyu5 laa3, aa3 jan1 jau5 mou5 daai3 ze1 aa3?', 'It’s about to rain. Did Ah Yan bring an umbrella?'), [
        ('glasses', '佢戴住眼鏡。', 'keoi5 daai3 zyu6 ngaan5 geng2.', 'They’re wearing glasses.', False, 'They sound the same! 帶 is “bring” and 戴 is “wear”. Ling asked about an umbrella (遮).', ['daaiWear', 'ngaangeng']),
        ('yes', '有，佢帶住遮。', 'jau5, keoi5 daai3 zyu6 ze1.', 'Yes, Ah Yan has one.', True, 'endWait', ['jau', 'zyuOngoing', 'ze']),
        ('no', '佢冇帶遮，我有！', 'keoi5 mou5 daai3 ze1, ngo5 jau5!', 'No, but I’ve got one!', True, 'endWait', ['mou', 'ze', 'jau']),
    ]),
    ('endWait', 'ling', 'happy', ('你睇，阿欣到喇！佢買咗菠蘿包俾你！', 'nei5 tai2, aa3 jan1 dou3 laa3! keoi5 maai5 zo2 bo1 lo4 baau1 bei2 nei5!', 'Look, Ah Yan’s here! They’ve bought you a pineapple bun!'), None),
])

mission('twoPhones', 'twoPhones', 'electronics-two-phones', 'Two Phones', 'electronics',
        'You’ve cracked your phone. Ah Fung has a dear one and a cheap one: compare them and choose.', 'Elementary', 'u21-l6',
        ['peng', 'di', 'beiThan', 'caamdo', 'saugei', 'bou', 'dinghai', 'gaanChoose', 'hougwo'],
        'Asking for a cheaper one, comparing two things, and choosing. Uses Unit 21 (Comparing).',
        'Enjoy the new phone! You compared and chose in Cantonese.', False, [
    ('greet', 'ahfung', 'waving', ('你好！你部手機做咩呀？', 'nei5 hou2! nei5 bou6 sau2 gei1 zou6 me1 aa3?', 'Hello! What’s happened to your phone?'), [
        ('calling', '我講緊電話。', 'ngo5 gong2 gan2 din6 waa2.', 'I’m on the phone.', False, 'With a cracked phone? Tell Ah Fung it’s not working: 我部手機唔得喇.', ['ganDoing', 'dinwaa']),
        ('new', '我想買部手機。', 'ngo5 soeng2 maai5 bou6 sau2 gei1.', 'I’d like to buy a phone.', True, 'dear', ['soengWant', 'maai5', 'bou', 'saugei']),
        ('broken', '我部手機唔得喇，想買新嘅。', 'ngo5 bou6 sau2 gei1 m4 dak1 laa3, soeng2 maai5 san1 ge3.', 'It’s stopped working. I’d like to buy a new one.', True, 'dear', ['bou', 'saugei', 'm', 'dak', 'soengWant', 'maai5', 'sanNew', 'ge']),
    ]),
    ('dear', 'ahfung', 'happy', ('呢部最新、最快，九百九十蚊！', 'ni1 bou6 zeoi3 san1, zeoi3 faai3, gau2 baak3 gau2 sap6 man1!', 'This one’s the newest and the fastest. $990!'), [
        ('cheap', '太平喇！', 'taai3 peng4 laa3!', 'Too cheap!', False, '$990 is a lot! Ask for a cheaper one: 有冇平啲㗎?', ['taai', 'peng']),
        ('look', '我想睇平啲嘅。', 'ngo5 soeng2 tai2 peng4 di1 ge3.', 'I’d like to see a cheaper one.', True, 'compare', ['soengWant', 'tai', 'peng', 'di', 'ge']),
        ('cheaper', '太貴喇！有冇平啲㗎？', 'taai3 gwai3 laa3! jau5 mou5 peng4 di1 gaa3?', 'Too expensive! Is there a cheaper one?', True, 'compare', ['taai', 'gwai', 'laaNow', 'jau', 'mou', 'peng', 'di', 'gaa']),
        ('again', '唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?', True, 'dear2', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
    ]),
    ('dear2', 'ahfung', 'neutral', ('最新嗰部，九百九十蚊。', 'zeoi3 san1 go2 bou6, gau2 baak3 gau2 sap6 man1.', 'The newest one: nine hundred and ninety.'), [
        ('look', '我想睇平啲嘅。', 'ngo5 soeng2 tai2 peng4 di1 ge3.', 'I’d like to see a cheaper one.', True, 'compare', ['soengWant', 'tai', 'peng', 'di', 'ge']),
        ('cheaper', '太貴喇！有冇平啲㗎？', 'taai3 gwai3 laa3! jau5 mou5 peng4 di1 gaa3?', 'Too expensive! Is there a cheaper one?', True, 'compare', ['taai', 'gwai', 'laaNow', 'jau', 'mou', 'peng', 'di', 'gaa']),
        ('eighty', '九十九蚊？好平呀！', 'gau2 sap6 gau2 man1? hou2 peng4 aa3!', 'Ninety-nine dollars? That’s cheap!', False, 'If only! 百 is a hundred: 九百九十 is $990.', ['gau', 'sap', 'peng']),
    ]),
    ('compare', 'ahfung', 'happy', ('有！呢部比嗰部平，五百蚊。', 'jau5! ni1 bou6 bei2 go2 bou6 peng4, ng5 baak3 man1.', 'Yes! This one’s cheaper than that one: $500.'), [
        ('smaller', '呢部比嗰部細。', 'ni1 bou6 bei2 go2 bou6 sai3.', 'This one’s smaller than that one.', True, 'fast', ['ni', 'bou', 'beiThan', 'goThat', 'sai']),
        ('same', '兩部手機差唔多。', 'loeng5 bou6 sau2 gei1 caa1 m4 do1.', 'The two phones look about the same.', True, 'fast', ['loeng', 'bou', 'saugei', 'caamdo']),
        ('taller', '我比你高。', 'ngo5 bei2 nei5 gou1.', 'I’m taller than you.', False, 'Compare the phones, not the people! Try 兩部手機差唔多.', ['beiThan', 'gou']),
    ]),
    ('fast', 'ahfung', 'neutral', ('係呀，平嗰部冇貴嗰部咁快。', 'hai6 aa3, peng4 go2 bou6 mou5 gwai3 go2 bou6 gam3 faai3.', 'Yes, but the cheap one isn’t as fast as the dear one.'), [
        ('better', '平啲好過快啲。', 'peng4 di1 hou2 gwo3 faai3 di1.', 'Cheaper is better than faster.', True, 'fork', ['peng', 'di', 'hougwo', 'faai']),
        ('mtr', '巴士冇地鐵咁快。', 'baa1 si2 mou5 dei6 tit3 gam3 faai3.', 'The bus isn’t as fast as the MTR.', False, 'True, but Ah Fung’s talking about the phones! Ask if it’s slow: 慢唔慢呀?', ['baasi', 'deitit', 'gam', 'faai']),
        ('slow', '慢唔慢呀？', 'maan6 m4 maan6 aa3?', 'Is it slow?', True, 'slow', ['maan', 'm']),
    ]),
    ('slow', 'ahfung', 'happy', ('唔係，差唔多咁快。睇戲、聽歌都得！', 'm4 hai6, caa1 m4 do1 gam3 faai3. tai2 hei3, teng1 go1 dou1 dak1!', 'No, it’s nearly as fast. It’s fine for films and music!'), [
        ('cinema', '我想去睇戲。', 'ngo5 soeng2 heoi3 tai2 hei3.', 'I’d like to go to the cinema.', False, 'You can watch films on the phone! Say that’s fine: 咁就得喇.', ['soengWant', 'heoi', 'tai', 'hei']),
        ('handy', '都幾方便呀。', 'dou1 gei2 fong1 bin6 aa3.', 'That’s pretty handy.', True, 'fork', ['dou', 'fongbin']),
        ('good', '咁就得喇。', 'gam2 zau6 dak1 laa3.', 'That’s fine, then.', True, 'fork', ['zau', 'dak', 'laaNow']),
    ]),
    ('fork', 'ahfung', 'neutral', ('咁你揀貴嘅，定係平嘅呀？', 'gam2 nei5 gaan2 gwai3 ge3, ding6 hai6 peng4 ge3 aa3?', 'So will you choose the dear one, or the cheap one?'), [
        ('same', '我同你一樣高。', 'ngo5 tung4 nei5 jat1 joeng6 gou1.', 'I’m the same height as you.', False, 'Choose a phone: 貴嗰部 (the dear one) or 平嗰部 (the cheap one).', ['jatjoeng', 'gou']),
        ('cheap', '我揀平嗰部。', 'ngo5 gaan2 peng4 go2 bou6.', 'I’ll go for the cheap one.', True, 'cheapColour', ['gaanChoose', 'peng', 'goThat', 'bou']),
        ('dear', '我揀貴嗰部，最快！', 'ngo5 gaan2 gwai3 go2 bou6, zeoi3 faai3!', 'I’ll go for the dear one, it’s the fastest!', True, 'dearColour', ['gaanChoose', 'gwai', 'goThat', 'bou', 'zeoi', 'faai']),
    ]),
    ('cheapColour', 'ahfung', 'happy', ('叻呀！你要黑色定係白色呀？', 'lek1 aa3! nei5 jiu3 hak1 sik1 ding6 hai6 baak6 sik1 aa3?', 'Smart! Would you like black or white?'), [
        ('white', '我揀白色。', 'ngo5 gaan2 baak6 sik1.', 'I’ll go for white.', True, 'cheapPay', ['gaanChoose', 'baaksik']),
        ('either', '隨便啦。', 'ceoi4 bin2 laa1.', 'Either’s fine.', True, 'cheapPay', ['ceoibin', 'laa']),
        ('black', '黑色，唔該。', 'hak1 sik1, m4 goi1.', 'Black, please.', True, 'cheapPay', ['haksik', 'mgoi']),
        ('red', '我揀紅色。', 'ngo5 gaan2 hung4 sik1.', 'I’ll go for red.', False, 'There’s only black (黑色) or white (白色).', ['gaanChoose', 'hungsik']),
    ]),
    ('cheapPay', 'ahfung', 'neutral', ('五百蚊。你點俾錢呀？', 'ng5 baak3 man1. nei5 dim2 bei2 cin2 aa3?', 'That’s $500. How would you like to pay?'), [
        ('cash', '我俾現金。', 'ngo5 bei2 jin6 gam1.', 'I’ll pay cash.', True, 'cheapBye', ['bei', 'jingam']),
        ('why', '點解咁貴呀？', 'dim2 gaai2 gam3 gwai3 aa3?', 'Why’s it so expensive?', False, 'You chose the cheap one! Say how you’ll pay: 我用卡, or 我俾現金.', ['dimgaai', 'gwai']),
        ('card', '我用卡，唔該。', 'ngo5 jung6 kaat1, m4 goi1.', 'By card, please.', True, 'cheapBye', ['jung', 'kaat', 'mgoi']),
    ]),
    ('cheapBye', 'ahfung', 'waving', ('多謝！平啲好過快啲，係呀！拜拜！', 'do1 ze6! peng4 di1 hou2 gwo3 faai3 di1, hai6 aa3! baai1 baai3!', 'Thanks! Cheaper is better than faster, right! Bye!'), None),
    ('dearColour', 'ahfung', 'happy', ('嘩，好呀！你要黑色定係白色呀？', 'waa3, hou2 aa3! nei5 jiu3 hak1 sik1 ding6 hai6 baak6 sik1 aa3?', 'Wow, great! Would you like black or white?'), [
        ('red', '我揀紅色。', 'ngo5 gaan2 hung4 sik1.', 'I’ll go for red.', False, 'There’s only black (黑色) or white (白色).', ['gaanChoose', 'hungsik']),
        ('white', '我揀白色。', 'ngo5 gaan2 baak6 sik1.', 'I’ll go for white.', True, 'dearPay', ['gaanChoose', 'baaksik']),
        ('black', '黑色，唔該。', 'hak1 sik1, m4 goi1.', 'Black, please.', True, 'dearPay', ['haksik', 'mgoi']),
        ('either', '隨便啦。', 'ceoi4 bin2 laa1.', 'Either’s fine.', True, 'dearPay', ['ceoibin', 'laa']),
    ]),
    ('dearPay', 'ahfung', 'happy', ('你係我朋友，平啲啦，九百蚊！', 'nei5 hai6 ngo5 pang4 jau5, peng4 di1 laa1, gau2 baak3 man1!', 'You’re a friend, so a bit off: $900!'), [
        ('ok', '好，九百蚊，冇問題。', 'hou2, gau2 baak3 man1, mou5 man6 tai4.', 'OK, $900, no problem.', True, 'dearBye', ['hou', 'gau', 'baak', 'man', 'moumantai']),
        ('thanks', '真係？多謝晒！我用卡。', 'zan1 hai6? do1 ze6 saai3! ngo5 jung6 kaat1.', 'Really? Thanks so much! I’ll pay by card.', True, 'dearBye', ['zanhai', 'doze', 'saai', 'jung', 'kaat']),
        ('hundred', '好，九十蚊。', 'hou2, gau2 sap6 man1.', 'OK, ninety.', False, 'Nice try! 百 is a hundred, so 九百 is $900.', ['gau', 'sap', 'man']),
    ]),
    ('dearBye', 'ahfung', 'waving', ('多謝！小心啲用呀！拜拜！', 'do1 ze6! siu2 sam1 di1 jung6 aa3! baai1 baai3!', 'Thanks! Be careful with it! Bye!'), None),
])

mission('wrongSize', 'wrongSize', 'clothes-wrong-size', 'The Wrong Size', 'clothes',
        'The top you bought is too small, and you can’t remember where you put the receipt.', 'Elementary', 'u22-l6',
        ['homhoji', 'wun', 'saugeoi', 'teoicin', 'bungaa', 'haaBit', 'si', 'wan'],
        'Taking something back, swapping it, trying it on, and a sale. Uses Unit 22 (Money and errands).',
        'Sorted! You swapped something at a shop in Cantonese.', False, [
    ('greet', 'ahsi', 'waving', ('你好！有咩幫到你呀？', 'nei5 hou2! jau5 me1 bong1 dou2 nei5 aa3?', 'Hello! How can I help?'), [
        ('swap', '你好，我想換呢件衫。', 'nei5 hou2, ngo5 soeng2 wun6 ni1 gin6 saam1.', 'Hello, I’d like to swap this top.', True, 'receipt', ['neihou', 'soengWant', 'wun', 'ginItem', 'saamCloth']),
        ('small', '唔好意思，呢件太細，可唔可以換呀？', 'm4 hou2 ji3 si1, ni1 gin6 taai3 sai3, ho2 m4 ho2 ji5 wun6 aa3?', 'Excuse me, this is too small. Can I swap it?', True, 'receipt', ['mhoujisi', 'ni', 'ginItem', 'taai', 'sai', 'homhoji', 'wun']),
        ('parcel', '我想寄包裹。', 'ngo5 soeng2 gei3 baau1 gwo2.', 'I’d like to post a parcel.', False, 'That’s for the post office! Ask to swap the top: 可唔可以換呀?', ['geiSend', 'baaugwo']),
    ]),
    ('receipt', 'ahsi', 'neutral', ('冇問題。你有冇收據呀？', 'mou5 man6 tai4. nei5 jau5 mou5 sau1 geoi3 aa3?', 'No problem. Do you have the receipt?'), [
        ('card', '我有八達通。', 'ngo5 jau5 baat3 daat6 tung1.', 'I’ve got an Octopus card.', False, 'You’re not paying yet. 收據 is the receipt: do you have it?', ['baatdaattung']),
        ('lost', '唔好意思，我搵唔到。', 'm4 hou2 ji3 si1, ngo5 wan2 m4 dou2.', 'Sorry, I can’t find it.', True, 'lost', ['mhoujisi', 'wan', 'm', 'douResult']),
        ('have', '有，我搵吓。', 'jau5, ngo5 wan2 haa5.', 'Yes, let me look for it.', True, 'pocket', ['jau', 'wan', 'haaBit']),
    ]),
    ('lost', 'ahsi', 'neutral', ('冇收據唔可以換㗎。你再搵吓啦！', 'mou5 sau1 geoi3 m4 ho2 ji5 wun6 gaa3. nei5 zoi3 wan2 haa5 laa1!', 'You can’t swap it without the receipt. Have another look!'), [
        ('photo', '可唔可以幫我影相呀？', 'ho2 m4 ho2 ji5 bong1 ngo5 jing2 soeng2 aa3?', 'Could you take a photo of me?', False, 'Receipt first! Ask for help finding it: 幫我搵吓.', ['homhoji', 'bong', 'jingsoeng']),
        ('look', '好，我再搵吓。', 'hou2, ngo5 zoi3 wan2 haa5.', 'OK, I’ll look again.', True, 'pocket', ['hou', 'zoi', 'wan', 'haaBit']),
        ('help', '你可唔可以幫我搵吓呀？', 'nei5 ho2 m4 ho2 ji5 bong1 ngo5 wan2 haa5 aa3?', 'Could you help me look?', True, 'pocket', ['homhoji', 'bong', 'wan', 'haaBit']),
    ]),
    ('pocket', 'narrator', None, 'It’s not in your wallet. It’s not in your bag. Then you spot it, in the pocket of the top itself!', [
        ('here', '收據喺呢度！', 'sau1 geoi3 hai2 ni1 dou6!', 'Here’s the receipt!', True, 'swap', ['saugeoi', 'hai2', 'nidou']),
        ('cant', '我睇唔清楚。', 'ngo5 tai2 m4 cing1 co2.', 'I can’t see it clearly.', False, 'It’s right there! Tell Ah Si you’ve found it: 搵到喇!', ['tai', 'cingco']),
        ('found', '搵到喇！', 'wan2 dou2 laa3!', 'Found it!', True, 'swap', ['wan', 'douResult', 'laaNow']),
    ]),
    ('swap', 'ahsi', 'happy', ('太好喇！唔可以退錢，可以換。你要一樣嘅，定係要黑色呀？', 'taai3 hou2 laa3! m4 ho2 ji5 teoi3 cin2, ho2 ji5 wun6. nei5 jiu3 jat1 joeng6 ge3, ding6 hai6 jiu3 hak1 sik1 aa3?', 'Great! No refunds, but you can swap it. Would you like the same one, or black?'), [
        ('black', '黑色，要大碼，唔該。', 'hak1 sik1, jiu3 daai6 maa5, m4 goi1.', 'Black, in a large, please.', True, 'black', ['haksik', 'jiu', 'daai', 'maa']),
        ('same', '一樣嘅，有冇大啲嘅碼呀？', 'jat1 joeng6 ge3, jau5 mou5 daai6 di1 ge3 maa5 aa3?', 'The same one. Do you have a bigger size?', True, 'same', ['jatjoeng', 'jau', 'mou', 'daai', 'di', 'maa']),
        ('refund', '可唔可以退錢呀？', 'ho2 m4 ho2 ji5 teoi3 cin2 aa3?', 'Can I have my money back?', False, 'Ah Si just said 唔可以退錢 (no refunds). You can swap it: 一樣嘅 or 黑色?', ['homhoji', 'teoicin']),
    ]),
    ('same', 'ahsi', 'happy', ('有，呢件係大碼。', 'jau5, ni1 gin6 hai6 daai6 maa5.', 'Yes, this one’s a large.'), [
        ('want', '我想試吓，唔該。', 'ngo5 soeng2 si3 haa5, m4 goi1.', 'I’d like to try it on, please.', True, 'sameFit', ['soengWant', 'si', 'haaBit', 'mgoi']),
        ('send', '我想寄去英國。', 'ngo5 soeng2 gei3 heoi3 jing1 gwok3.', 'I’d like to post it to the UK.', False, 'Make sure it fits first! Ask to try it: 可唔可以試吓呀?', ['geiSend', 'jinggwok']),
        ('can', '可唔可以試吓呀？', 'ho2 m4 ho2 ji5 si3 haa5 aa3?', 'Can I try it on?', True, 'sameFit', ['homhoji', 'si', 'haaBit']),
    ]),
    ('sameFit', 'ahsi', 'happy', ('點呀？你覺得點呀？', 'dim2 aa3? nei5 gok3 dak1 dim2 aa3?', 'How is it? What do you think?'), [
        ('comfy', '好舒服呀，就呢件啦。', 'hou2 syu1 fuk6 aa3, zau6 ni1 gin6 laa1.', 'It’s really comfy, let’s go with this one.', True, 'samePrice', ['syufuk', 'zau', 'ni', 'ginItem']),
        ('octopus', '我想增值八達通。', 'ngo5 soeng2 zang1 zik6 baat3 daat6 tung1.', 'I’d like to top up my Octopus.', False, 'Ah Si asked what you think of it. Try 啱啱好 (just right).', ['zangzik', 'baatdaattung']),
        ('perfect', '啱啱好，我要呢件。', 'ngaam1 ngaam1 hou2, ngo5 jiu3 ni1 gin6.', 'Just right, I’ll take this one.', True, 'samePrice', ['jiu', 'ni', 'ginItem']),
    ]),
    ('samePrice', 'ahsi', 'happy', ('今日呢件半價，你可以買兩件！', 'gam1 jat6 ni1 gin6 bun3 gaa3, nei5 ho2 ji5 maai5 loeng5 gin6!', 'This one’s half price today, so you can have two!'), [
        ('dear', '好貴呀！', 'hou2 gwai3 aa3!', 'That’s so expensive!', False, '半價 is half price: two for what you paid for one!', ['gwai']),
        ('two', '好呀，我要兩件！', 'hou2 aa3, ngo5 jiu3 loeng5 gin6!', 'Great, I’ll take two!', True, 'sameBye', ['hou', 'jiu', 'loeng', 'ginItem']),
        ('wow', '真係？好平呀！', 'zan1 hai6? hou2 peng4 aa3!', 'Really? That’s so cheap!', True, 'sameBye', ['zanhai', 'peng']),
    ]),
    ('sameBye', 'ahsi', 'waving', ('多謝晒！記得帶收據呀！', 'do1 ze6 saai3! gei3 dak1 daai3 sau1 geoi3 aa3!', 'Thanks so much! Remember to bring the receipt!'), None),
    ('black', 'ahsi', 'happy', ('有，黑色好好睇。', 'jau5, hak1 sik1 hou2 hou2 tai2.', 'Yes, and it looks great in black.'), [
        ('send', '我想寄去英國。', 'ngo5 soeng2 gei3 heoi3 jing1 gwok3.', 'I’d like to post it to the UK.', False, 'Make sure it fits first! Ask to try it: 可唔可以試吓呀?', ['geiSend', 'jinggwok']),
        ('can', '可唔可以試吓呀？', 'ho2 m4 ho2 ji5 si3 haa5 aa3?', 'Can I try it on?', True, 'blackFit', ['homhoji', 'si', 'haaBit']),
        ('want', '我想試吓，唔該。', 'ngo5 soeng2 si3 haa5, m4 goi1.', 'I’d like to try it on, please.', True, 'blackFit', ['soengWant', 'si', 'haaBit', 'mgoi']),
    ]),
    ('blackFit', 'ahsi', 'happy', ('點呀？你覺得點呀？', 'dim2 aa3? nei5 gok3 dak1 dim2 aa3?', 'How is it? What do you think?'), [
        ('perfect', '啱啱好，我要呢件。', 'ngaam1 ngaam1 hou2, ngo5 jiu3 ni1 gin6.', 'Just right, I’ll take this one.', True, 'blackPrice', ['jiu', 'ni', 'ginItem']),
        ('octopus', '我想增值八達通。', 'ngo5 soeng2 zang1 zik6 baat3 daat6 tung1.', 'I’d like to top up my Octopus.', False, 'Ah Si asked what you think of it. Try 啱啱好 (just right).', ['zangzik', 'baatdaattung']),
        ('comfy', '好舒服呀，就呢件啦。', 'hou2 syu1 fuk6 aa3, zau6 ni1 gin6 laa1.', 'It’s really comfy, let’s go with this one.', True, 'blackPrice', ['syufuk', 'zau', 'ni', 'ginItem']),
    ]),
    ('blackPrice', 'ahsi', 'neutral', ('黑色貴啲，今日八折。你俾多五十蚊就得。', 'hak1 sik1 gwai3 di1, gam1 jat6 baat3 zit3. nei5 bei2 do1 ng5 sap6 man1 zau6 dak1.', 'The black one’s a bit dearer, but it’s 20% off today. You only need to pay $50 more.'), [
        ('thousand', '五千蚊？太貴喇！', 'ng5 cin1 man1? taai3 gwai3 laa3!', 'Five thousand? Too expensive!', False, 'Phew, it’s only 五十 (fifty)! 千 is a thousand.', ['cinK', 'taai', 'gwai']),
        ('octopus', '好，我用八達通。', 'hou2, ngo5 jung6 baat3 daat6 tung1.', 'OK, I’ll use my Octopus.', True, 'blackBye', ['hou', 'jung', 'baatdaattung']),
        ('fifty', '五十蚊，冇問題。', 'ng5 sap6 man1, mou5 man6 tai4.', 'Fifty dollars, no problem.', True, 'blackBye', ['ng', 'sap', 'man', 'moumantai']),
    ]),
    ('blackBye', 'ahsi', 'waving', ('多謝晒！收據喺度，小心啲呀！', 'do1 ze6 saai3! sau1 geoi3 hai2 dou6, siu2 sam1 di1 aa3!', 'Thanks so much! Here’s the receipt. Keep it safe!'), None),
])

mission('grandmasWeekend', 'grandmasWeekend', 'pier-grandmas-weekend', 'Grandma’s Weekend', 'pier',
        'Book the ferry to bring Grandma to the Island for her birthday, and make sure Cheung Saang gets it right.', 'Elementary', 'u23-l5',
        ['jyut', 'houDate', 'deng', 'zoeng', 'loiwui', 'geinoi', 'geidak', 'maanNight'],
        'Dates, booking ahead, one way or return, and spotting a mistake. Uses Unit 23 (Planning a trip).',
        'All booked! You caught the mistake, and Grandma’s going to love it.', False, [
    ('intro', 'narrator', None, 'You’d like to bring Grandma to the Island for her birthday, on 10 March. You ask about booking the ferry.', 'greet'),
    ('greet', 'cheungsaang', 'waving', ('你好！有咩幫到你呀？', 'nei5 hou2! jau5 me1 bong1 dou2 nei5 aa3?', 'Hello! How can I help?'), [
        ('grandma', '我想訂兩張，同嫲嫲嚟旅行。', 'ngo5 soeng2 deng6 loeng5 zoeng1, tung4 maa4 maa4 lai4 leoi5 hang4.', 'I’d like to book two tickets, to bring Grandma on a trip.', True, 'when', ['soengWant', 'deng', 'loeng', 'zoeng', 'tungWith', 'lai', 'leoihang']),
        ('two', '你好，我想訂兩張。', 'nei5 hou2, ngo5 soeng2 deng6 loeng5 zoeng1.', 'Hello, I’d like to book two tickets.', True, 'when', ['neihou', 'soengWant', 'deng', 'loeng', 'zoeng']),
        ('room', '我想訂酒店。', 'ngo5 soeng2 deng6 zau2 dim3.', 'I’d like to book a hotel.', False, 'Cheung Saang sells ferry tickets! Try 我想訂兩張.', ['deng', 'zaudim']),
    ]),
    ('when', 'cheungsaang', 'happy', ('好呀！你哋幾多號嚟呀？', 'hou2 aa3! nei5 dei6 gei2 do1 hou6 lai4 aa3?', 'Lovely! What date are you coming?'), [
        ('date', '三月十號。', 'saam1 jyut6 sap6 hou6.', '10 March.', True, 'full', ['saam', 'jyut', 'sap', 'houDate']),
        ('swap', '十月三號。', 'sap6 jyut6 saam1 hou6.', '3 October.', False, 'The month comes first in Cantonese: 10 March is 三月十號.', ['sap', 'jyut', 'saam', 'houDate']),
        ('birthday', '三月十號，我同嫲嫲去旅行。', 'saam1 jyut6 sap6 hou6, ngo5 tung4 maa4 maa4 heoi3 leoi5 hang4.', '10 March, Grandma and I are going on a trip.', True, 'full', ['saam', 'jyut', 'sap', 'houDate', 'tungWith', 'heoi', 'leoihang']),
    ]),
    ('full', 'cheungsaang', 'neutral', ('唔好意思，十號朝早冇喇。你哋九號嚟，定係十號夜晚六點嚟呀？', 'm4 hou2 ji3 si1, sap6 hou6 ziu1 zou2 mou5 laa3. nei5 dei6 gau2 hou6 lai4, ding6 hai6 sap6 hou6 je6 maan5 luk6 dim2 lai4 aa3?', 'Sorry, there are none left for the morning of the 10th. Will you come on the 9th, or at six in the evening on the 10th?'), [
        ('eleven', '十一號。', 'sap6 jat1 hou6.', 'The 11th.', False, 'That’s after Grandma’s birthday! Choose 九號 (the 9th) or 十號夜晚 (the evening of the 10th).', ['sap', 'jat', 'houDate']),
        ('late', '十號，夜晚六點。', 'sap6 hou6, je6 maan5 luk6 dim2.', 'The 10th, at six in the evening.', True, 'ten', ['sap', 'houDate', 'jemaan', 'luk', 'dim']),
        ('again', '唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?', True, 'full2', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
        ('early', '九號啦，我哋早啲嚟。', 'gau2 hou6 laa1, ngo5 dei6 zou2 di1 lai4.', 'Let’s say the 9th, we’ll come early.', True, 'nine', ['gau', 'houDate', 'ngodei', 'zouEarly', 'di', 'lai']),
    ]),
    ('full2', 'cheungsaang', 'happy', ('你哋九號朝早嚟，定係十號夜晚嚟呀？', 'nei5 dei6 gau2 hou6 ziu1 zou2 lai4, ding6 hai6 sap6 hou6 je6 maan5 lai4 aa3?', 'Will you come on the morning of the 9th, or the evening of the 10th?'), [
        ('eight', '八號。', 'baat3 hou6.', 'The 8th.', False, 'Choose 九號 (the 9th) or 十號夜晚 (the evening of the 10th).', ['baat', 'houDate']),
        ('early', '九號啦，我哋早啲嚟。', 'gau2 hou6 laa1, ngo5 dei6 zou2 di1 lai4.', 'Let’s say the 9th, we’ll come early.', True, 'nine', ['gau', 'houDate', 'ngodei', 'zouEarly', 'di', 'lai']),
        ('late', '十號，夜晚六點。', 'sap6 hou6, je6 maan5 luk6 dim2.', 'The 10th, at six in the evening.', True, 'ten', ['sap', 'houDate', 'jemaan', 'luk', 'dim']),
    ]),
    ('nine', 'cheungsaang', 'happy', ('好，九號。單程定係來回呀？', 'hou2, gau2 hou6. daan1 cing4 ding6 hai6 loi4 wui4 aa3?', 'OK, the 9th. One way or return?'), [
        ('return', '來回，唔該。', 'loi4 wui4, m4 goi1.', 'Return, please.', True, 'nineLong', ['loiwui', 'mgoi']),
        ('two', '兩張來回。', 'loeng5 zoeng1 loi4 wui4.', 'Two returns.', True, 'nineLong', ['loeng', 'zoeng', 'loiwui']),
        ('hours', '兩點。', 'loeng5 dim2.', 'Two o’clock.', False, 'Cheung Saang asked one way (單程) or return (來回).', ['loeng', 'dim']),
    ]),
    ('nineLong', 'cheungsaang', 'neutral', ('你哋去幾耐呀？', 'nei5 dei6 heoi3 gei2 noi6 aa3?', 'How long are you going for?'), [
        ('days', '我哋去兩日。', 'ngo5 dei6 heoi3 loeng5 jat6.', 'We’re going for two days.', True, 'nineCheck', ['ngodei', 'heoi', 'loeng', 'jatDay']),
        ('nights', '一個禮拜。', 'jat1 go3 lai5 baai3.', 'A week.', True, 'nineCheck', ['jat', 'go', 'laibaai']),
        ('tickets', '兩張機票。', 'loeng5 zoeng1 gei1 piu3.', 'Two plane tickets.', False, '幾耐 is “how long”. Say how many days: 兩日.', ['zoeng', 'geipiu']),
    ]),
    ('nineCheck', 'cheungsaang', 'neutral', ('好，我講一次：三月十號，兩張來回，係唔係呀？', 'hou2, ngo5 gong2 jat1 ci3: saam1 jyut6 sap6 hou6, loeng5 zoeng1 loi4 wui4, hai6 m4 hai6 aa3?', 'OK, let me read it back: 10 March, two returns. Is that right?'), [
        ('date', '唔係，係三月九號。', 'm4 hai6, hai6 saam1 jyut6 gau2 hou6.', 'No, it’s 9 March.', True, 'nineFixed', ['mhai', 'hai', 'saam', 'jyut', 'gau', 'houDate']),
        ('right', '係呀，十號。', 'hai6 aa3, sap6 hou6.', 'That’s right, the 10th.', False, 'The 10th was full! Which day did you choose?', ['sap', 'houDate']),
        ('nine', '唔好意思，係九號，唔係十號。', 'm4 hou2 ji3 si1, hai6 gau2 hou6, m4 hai6 sap6 hou6.', 'Sorry, it’s the 9th, not the 10th.', True, 'nineFixed', ['mhoujisi', 'hai', 'gau', 'houDate', 'mhai', 'sap']),
        ('again', '唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?', True, 'nineAgain', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
    ]),
    ('nineAgain', 'cheungsaang', 'neutral', ('三月十號。兩張來回。係唔係呀？', 'saam1 jyut6 sap6 hou6. loeng5 zoeng1 loi4 wui4. hai6 m4 hai6 aa3?', '10 March. Two returns. Is that right?'), [
        ('date', '唔係，係三月九號。', 'm4 hai6, hai6 saam1 jyut6 gau2 hou6.', 'No, it’s 9 March.', True, 'nineFixed', ['mhai', 'hai', 'saam', 'jyut', 'gau', 'houDate']),
        ('right', '係呀，十號。', 'hai6 aa3, sap6 hou6.', 'That’s right, the 10th.', False, 'The 10th was full! Which day did you choose?', ['sap', 'houDate']),
        ('nine', '唔好意思，係九號，唔係十號。', 'm4 hou2 ji3 si1, hai6 gau2 hou6, m4 hai6 sap6 hou6.', 'Sorry, it’s the 9th, not the 10th.', True, 'nineFixed', ['mhoujisi', 'hai', 'gau', 'houDate', 'mhai', 'sap']),
    ]),
    ('nineFixed', 'cheungsaang', 'happy', ('哦，九號！唔好意思呀。朝早十點出發，記得早啲到。', 'o4, gau2 hou6! m4 hou2 ji3 si1 aa3. ziu1 zou2 sap6 dim2 ceot1 faat3, gei3 dak1 zou2 di1 dou3.', 'Of course, the 9th! Sorry about that. It leaves at ten in the morning, so remember to get here early.'), [
        ('ten', '朝早十點，記得喇。', 'ziu1 zou2 sap6 dim2, gei3 dak1 laa3.', 'Ten in the morning, I’ll remember.', True, 'nineBye', ['ziuzou', 'sap', 'dim', 'geidak', 'laaNow']),
        ('early', '好，我哋早啲到。', 'hou2, ngo5 dei6 zou2 di1 dou3.', 'OK, we’ll be early.', True, 'nineBye', ['hou', 'ngodei', 'zouEarly', 'di', 'douArrive']),
        ('night', '夜晚十點？', 'je6 maan5 sap6 dim2?', 'Ten at night?', False, '朝早 is the morning; 夜晚 is the evening.', ['jemaan', 'sap', 'dim']),
    ]),
    ('nineBye', 'cheungsaang', 'waving', ('好！九號朝早見！拜拜！', 'hou2! gau2 hou6 ziu1 zou2 gin3! baai1 baai3!', 'Great! See you on the morning of the 9th! Bye!'), None),
    ('ten', 'cheungsaang', 'happy', ('好，十號夜晚。單程定係來回呀？', 'hou2, sap6 hou6 je6 maan5. daan1 cing4 ding6 hai6 loi4 wui4 aa3?', 'OK, the evening of the 10th. One way or return?'), [
        ('two', '兩張來回。', 'loeng5 zoeng1 loi4 wui4.', 'Two returns.', True, 'tenLong', ['loeng', 'zoeng', 'loiwui']),
        ('hours', '兩點。', 'loeng5 dim2.', 'Two o’clock.', False, 'Cheung Saang asked one way (單程) or return (來回).', ['loeng', 'dim']),
        ('return', '來回，唔該。', 'loi4 wui4, m4 goi1.', 'Return, please.', True, 'tenLong', ['loiwui', 'mgoi']),
    ]),
    ('tenLong', 'cheungsaang', 'neutral', ('你哋去幾耐呀？', 'nei5 dei6 heoi3 gei2 noi6 aa3?', 'How long are you going for?'), [
        ('nights', '一個禮拜。', 'jat1 go3 lai5 baai3.', 'A week.', True, 'tenCheck', ['jat', 'go', 'laibaai']),
        ('days', '我哋去兩日。', 'ngo5 dei6 heoi3 loeng5 jat6.', 'We’re going for two days.', True, 'tenCheck', ['ngodei', 'heoi', 'loeng', 'jatDay']),
        ('tickets', '兩張機票。', 'loeng5 zoeng1 gei1 piu3.', 'Two plane tickets.', False, '幾耐 is “how long”. Say how many days: 兩日.', ['zoeng', 'geipiu']),
    ]),
    ('tenCheck', 'cheungsaang', 'neutral', ('好，我講一次：三月十號，夜晚六點，一張來回，係唔係呀？', 'hou2, ngo5 gong2 jat1 ci3: saam1 jyut6 sap6 hou6, je6 maan5 luk6 dim2, jat1 zoeng1 loi4 wui4, hai6 m4 hai6 aa3?', 'OK, let me read it back: 10 March, six in the evening, one return. Is that right?'), [
        ('two', '唔係，係兩張。', 'm4 hai6, hai6 loeng5 zoeng1.', 'No, it’s two.', True, 'tenFixed', ['mhai', 'hai', 'loeng', 'zoeng']),
        ('again', '唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?', True, 'tenAgain', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
        ('right', '係呀，一張。', 'hai6 aa3, jat1 zoeng1.', 'That’s right, one.', False, 'Don’t leave Grandma behind! How many tickets do you need?', ['jat', 'zoeng']),
        ('grandma', '唔好意思，我同嫲嫲，兩張呀。', 'm4 hou2 ji3 si1, ngo5 tung4 maa4 maa4, loeng5 zoeng1 aa3.', 'Sorry, it’s me and Grandma, so two.', True, 'tenFixed', ['mhoujisi', 'tungWith', 'loeng', 'zoeng']),
    ]),
    ('tenAgain', 'cheungsaang', 'neutral', ('三月十號。夜晚六點。一張來回。係唔係呀？', 'saam1 jyut6 sap6 hou6. je6 maan5 luk6 dim2. jat1 zoeng1 loi4 wui4. hai6 m4 hai6 aa3?', '10 March. Six in the evening. One return. Is that right?'), [
        ('two', '唔係，係兩張。', 'm4 hai6, hai6 loeng5 zoeng1.', 'No, it’s two.', True, 'tenFixed', ['mhai', 'hai', 'loeng', 'zoeng']),
        ('grandma', '唔好意思，我同嫲嫲，兩張呀。', 'm4 hou2 ji3 si1, ngo5 tung4 maa4 maa4, loeng5 zoeng1 aa3.', 'Sorry, it’s me and Grandma, so two.', True, 'tenFixed', ['mhoujisi', 'tungWith', 'loeng', 'zoeng']),
        ('right', '係呀，一張。', 'hai6 aa3, jat1 zoeng1.', 'That’s right, one.', False, 'Don’t leave Grandma behind! How many tickets do you need?', ['jat', 'zoeng']),
    ]),
    ('tenFixed', 'cheungsaang', 'happy', ('哦，兩張！唔好意思呀。夜晚有啲凍，記得帶多件衫。', 'o4, loeng5 zoeng1! m4 hou2 ji3 si1 aa3. je6 maan5 jau5 di1 dung3, gei3 dak1 daai3 do1 gin6 saam1.', 'Of course, two! Sorry about that. It’s a bit cold in the evening, so remember to bring something warm.'), [
        ('tell', '好，我同嫲嫲講。', 'hou2, ngo5 tung4 maa4 maa4 gong2.', 'OK, I’ll tell Grandma.', True, 'tenBye', ['hou', 'tungWith', 'gong']),
        ('will', '好，我會記得。', 'hou2, ngo5 wui5 gei3 dak1.', 'OK, I’ll remember.', True, 'tenBye', ['hou', 'wui', 'geidak']),
        ('hot', '夜晚好熱呀。', 'je6 maan5 hou2 jit6 aa3.', 'It’s hot in the evening.', False, 'Cheung Saang just said it’s a bit cold (有啲凍). Say you’ll remember: 我會記得.', ['jemaan', 'jit']),
    ]),
    ('tenBye', 'cheungsaang', 'waving', ('夜晚好靚㗎！十號見！拜拜！', 'je6 maan5 hou2 leng3 gaa3! sap6 hou6 gin3! baai1 baai3!', 'It’s beautiful at night! See you on the 10th! Bye!'), None),
])

mission('wrongKey', 'wrongKey', 'bikes-wrong-key', 'The Wrong Key', 'bikes',
        'Lei Baak rents out rooms as well as bikes. Check in with Grandma, and sort it out when things go wrong.', 'Elementary', 'u24-l5',
        ['somsi', 'maanNight', 'munDoor', 'jitseoi', 'mougan', 'zing', 'sifu', 'wun'],
        'Checking in, asking what there is, saying what’s wrong, and asking to change rooms. Uses Unit 24 (At the hotel).',
        'Sorted! You dealt with every problem, all in Cantonese.', False, [
    ('greet', 'leibaak', 'waving', ('你好！你訂咗房未呀？', 'nei5 hou2! nei5 deng6 zo2 fong2 mei6 aa3?', 'Hello! Have you booked a room?'), [
        ('booked', '訂咗喇，兩個人。', 'deng6 zo2 laa3, loeng5 go3 jan4.', 'Yes, for two people.', True, 'nights', ['deng', 'zo', 'laaNow', 'loeng', 'go', 'jan']),
        ('grandma', '我訂咗房，我同嫲嫲住。', 'ngo5 deng6 zo2 fong2, ngo5 tung4 maa4 maa4 zyu6.', 'I’ve booked a room, for me and Grandma.', True, 'nights', ['deng', 'zo', 'fong', 'tungWith', 'zyu']),
        ('flight', '我訂咗機票。', 'ngo5 deng6 zo2 gei1 piu3.', 'I’ve booked a plane ticket.', False, 'Lei Baak asked about a room (房): 我訂咗房.', ['deng', 'zo', 'geipiu']),
    ]),
    ('nights', 'leibaak', 'happy', ('好！你哋住幾晚呀？', 'hou2! nei5 dei6 zyu6 gei2 maan5 aa3?', 'Great! How many nights are you staying?'), [
        ('two', '我哋住兩晚。', 'ngo5 dei6 zyu6 loeng5 maan5.', 'We’re staying two nights.', True, 'key', ['ngodei', 'zyu', 'loeng', 'maanNight']),
        ('beds', '兩張床，唔該。', 'loeng5 zoeng1 cong4, m4 goi1.', 'Two beds, please.', False, '幾晚 is “how many nights”. Say 兩晚.', ['zoeng', 'cong']),
        ('short', '兩晚，唔該。', 'loeng5 maan5, m4 goi1.', 'Two nights, please.', True, 'key', ['loeng', 'maanNight', 'mgoi']),
    ]),
    ('key', 'leibaak', 'neutral', ('你哋間房喺三樓，呢個係你哋嘅鎖匙。', 'nei5 dei6 gaan1 fong2 hai2 saam1 lau2, ni1 go3 hai6 nei5 dei6 ge3 so2 si4.', 'Your room’s on the third floor, and this is your key.'), [
        ('again', '唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?', True, 'key2', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
        ('towels', '間房有冇毛巾呀？', 'gaan1 fong2 jau5 mou5 mou4 gan1 aa3?', 'Are there towels in the room?', True, 'door', ['gaan', 'fong', 'jau', 'mou', 'mougan']),
        ('breakfast', '有冇早餐㗎？', 'jau5 mou5 zou2 caan1 gaa3?', 'Is breakfast included?', True, 'door', ['jau', 'mou', 'zoucaan', 'gaa']),
        ('passport', '我搵唔到護照。', 'ngo5 wan2 m4 dou2 wu6 ziu3.', 'I can’t find my passport.', False, 'Lei Baak hasn’t asked for it! Ask something about the room: 有冇早餐㗎?', ['wan', 'wuziu']),
    ]),
    ('key2', 'leibaak', 'happy', ('三樓。呢個係鎖匙。', 'saam1 lau2. ni1 go3 hai6 so2 si4.', 'Third floor. This is the key.'), [
        ('breakfast', '明喇。有冇早餐㗎？', 'ming4 laa3. jau5 mou5 zou2 caan1 gaa3?', 'Got it. Is breakfast included?', True, 'door', ['ming', 'laaNow', 'jau', 'mou', 'zoucaan', 'gaa']),
        ('bed', '我張床好細。', 'ngo5 zoeng1 cong4 hou2 sai3.', 'My bed’s very small.', False, 'You haven’t seen the room yet! Ask something about it: 有冇毛巾呀?', ['cong', 'sai']),
        ('towels', '好呀。有冇毛巾呀？', 'hou2 aa3. jau5 mou5 mou4 gan1 aa3?', 'OK. Are there any towels?', True, 'door', ['hou', 'jau', 'mou', 'mougan']),
    ]),
    ('door', 'narrator', None, '“有呀！” says Lei Baak: you get breakfast and towels. You go up to your room with Grandma, but the key won’t turn. The tag on it says 八樓 (8th floor). You come back down.', 'back'),
    ('back', 'leibaak', 'confused', ('做咩呀？', 'zou6 me1 aa3?', 'What’s the matter?'), [
        ('window', '窗開唔到。', 'coeng1 hoi1 m4 dou2.', 'The window won’t open.', False, 'You couldn’t get in at all! It’s the door: 門開唔到.', ['coengWindow', 'hoi', 'm', 'douResult']),
        ('key', '鎖匙開唔到門呀。', 'so2 si4 hoi1 m4 dou2 mun4 aa3.', 'The key won’t open the door.', True, 'which', ['somsi', 'hoi', 'm', 'douResult', 'munDoor']),
        ('door', '唔好意思，門開唔到。', 'm4 hou2 ji3 si1, mun4 hoi1 m4 dou2.', 'Sorry, the door won’t open.', True, 'which', ['mhoujisi', 'munDoor', 'hoi', 'm', 'douResult']),
    ]),
    ('which', 'leibaak', 'neutral', ('咁呀… 你間房喺幾樓呀？', 'gam2 aa4… nei5 gaan1 fong2 hai2 gei2 lau2 aa3?', 'I see… Which floor is your room on?'), [
        ('forgot', '唔好意思，我唔記得喇。', 'm4 hou2 ji3 si1, ngo5 m4 gei3 dak1 laa3.', 'Sorry, I can’t remember.', True, 'which2', ['mhoujisi', 'm', 'geidak', 'laaNow']),
        ('three', '我間房喺三樓。', 'ngo5 gaan1 fong2 hai2 saam1 lau2.', 'My room’s on the third floor.', True, 'in', ['gaan', 'fong', 'hai2', 'saam', 'lau']),
        ('but', '三樓，鎖匙係八樓嘅。', 'saam1 lau2, so2 si4 hai6 baat3 lau2 ge3.', 'The third, and the key’s for the eighth.', True, 'in', ['saam', 'lau', 'somsi', 'hai', 'baat', 'ge']),
        ('eight', '喺八樓。', 'hai2 baat3 lau2.', 'On the eighth floor.', False, 'That’s what’s on the key. Which floor did Lei Baak say? If you can’t remember, say so.', ['hai2', 'baat', 'lau']),
    ]),
    ('which2', 'leibaak', 'happy', ('唔緊要，你間房喺三樓。', 'm4 gan2 jiu3, nei5 gaan1 fong2 hai2 saam1 lau2.', 'Never mind, your room’s on the third floor.'), [
        ('got', '明喇，三樓！', 'ming4 laa3, saam1 lau2!', 'Got it, third floor!', True, 'in', ['ming', 'laaNow', 'saam', 'lau']),
        ('thirteen', '十三樓？', 'sap6 saam1 lau2?', 'Thirteenth?', False, 'Not quite: it’s 三樓.', ['sap', 'saam', 'lau']),
        ('three', '三樓，唔係八樓。', 'saam1 lau2, m4 hai6 baat3 lau2.', 'Third, not eighth.', True, 'in', ['saam', 'lau', 'mhai', 'baat']),
    ]),
    ('in', 'narrator', None, 'Lei Baak finds the right key, and you’re in! But there’s no hot water, and somebody upstairs is dancing. Down you go again.', 'problem'),
    ('problem', 'leibaak', 'neutral', ('你好！間房點呀？', 'nei5 hou2! gaan1 fong2 dim2 aa3?', 'Hello! How’s the room?'), [
        ('noisy', '樓上太嘈喇，冇熱水。', 'lau4 soeng6 taai3 cou4 laa3, mou5 jit6 seoi2.', 'Upstairs is too noisy, and there’s no hot water.', True, 'sorry', ['lausoeng', 'taai', 'cou', 'laaNow', 'mou', 'jitseoi']),
        ('light', '燈壞咗。', 'dang1 waai6 zo2.', 'The light’s broken.', False, 'The light’s fine! It’s the hot water: 冇熱水.', ['dangLight', 'waai', 'zo']),
        ('water', '唔好意思，冇熱水呀。', 'm4 hou2 ji3 si1, mou5 jit6 seoi2 aa3.', 'Sorry, there’s no hot water.', True, 'sorry', ['mhoujisi', 'mou', 'jitseoi']),
    ]),
    ('sorry', 'leibaak', 'confused', ('對唔住！師傅好快就到。你哋想等，定係換房呀？', 'deoi3 m4 zyu6! si1 fu2 hou2 faai3 zau6 dou3. nei5 dei6 soeng2 dang2, ding6 hai6 wun6 fong2 aa3?', 'I’m so sorry! The repairman will be here soon. Would you like to wait, or change rooms?'), [
        ('change', '可唔可以換房呀？', 'ho2 m4 ho2 ji5 wun6 fong2 aa3?', 'Could we change rooms?', True, 'newRoom', ['homhoji', 'wun', 'fong']),
        ('clothes', '我想換衫。', 'ngo5 soeng2 wun6 saam1.', 'I’d like to get changed.', False, 'Lei Baak asked if you’d like to wait (等) or change rooms (換房).', ['wun', 'saamCloth']),
        ('wait', '冇問題，我哋等。', 'mou5 man6 tai4, ngo5 dei6 dang2.', 'No problem, we’ll wait.', True, 'fixed', ['moumantai', 'ngodei', 'dang']),
    ]),
    ('fixed', 'leibaak', 'happy', ('師傅整好喇，有熱水喇，樓上都唔嘈喇！', 'si1 fu2 zing2 hou2 laa3, jau5 jit6 seoi2 laa3, lau4 soeng6 dou1 m4 cou4 laa3!', 'It’s fixed! There’s hot water, and it’s quiet upstairs too!'), [
        ('cold', '冇熱水呀。', 'mou5 jit6 seoi2 aa3.', 'There’s no hot water.', False, 'It’s fixed (整好喇)! Say thanks: 唔該晒!', ['mou', 'jitseoi']),
        ('fast', '好快呀，唔該晒！', 'hou2 faai3 aa3, m4 goi1 saai3!', 'That was quick, thanks so much!', True, 'fixedBye', ['faai', 'mgoi', 'saai']),
        ('clever', '師傅好叻呀！', 'si1 fu2 hou2 lek1 aa3!', 'The repairman’s brilliant!', True, 'fixedBye', ['sifu', 'lek']),
    ]),
    ('fixedBye', 'leibaak', 'waving', ('唔使客氣！聽日朝早嚟食早餐啦！', 'm4 sai2 haak3 hei3! ting1 jat6 ziu1 zou2 lai4 sik6 zou2 caan1 laa1!', 'You’re welcome! Come down for breakfast tomorrow morning!'), None),
    ('newRoom', 'leibaak', 'happy', ('可以！六樓有間房，窗好大㗎。', 'ho2 ji5! luk6 lau2 jau5 gaan1 fong2, coeng1 hou2 daai6 gaa3.', 'Of course! There’s a room on the sixth floor with a big window.'), [
        ('window', '間房有冇窗呀？', 'gaan1 fong2 jau5 mou5 coeng1 aa3?', 'Does the room have a window?', False, 'Lei Baak just said: 窗好大 (a big window)!', ['gaan', 'fong', 'coengWindow']),
        ('sea', '窗好大？太好喇！', 'coeng1 hou2 daai6? taai3 hou2 laa3!', 'A big window? Great!', True, 'newBye', ['coengWindow', 'daai', 'taai', 'hou', 'laaNow']),
        ('take', '好呀，我哋要嗰間房。', 'hou2 aa3, ngo5 dei6 jiu3 go2 gaan1 fong2.', 'Sure, we’ll take that room.', True, 'newBye', ['hou', 'ngodei', 'jiu', 'goThat', 'gaan', 'fong']),
    ]),
    ('newBye', 'leibaak', 'waving', ('呢個係鎖匙，係六樓嘅！聽日見！', 'ni1 go3 hai6 so2 si4, hai6 luk6 lau2 ge3! ting1 jat6 gin3!', 'Here’s the key: it’s for the sixth floor! See you tomorrow!'), None),
])

mission('driverIsLost', 'driverIsLost', 'taxi-driver-is-lost', 'The Driver Is Lost', 'taxi',
        'Roadworks have moved everything and Lai Sifu’s lost. You’re the one with the map!', 'Elementary', 'u25-l6',
        ['dongsatlou', 'deitou', 'loukau', 'dai', 'jinhau', 'gwoCross', 'maalou', 'fanzung', 'geinoi'],
        'Giving directions, saying how long it takes, and offering help. Uses Unit 25 (Finding your way).',
        'You got everyone there! You gave directions to a taxi driver, in Cantonese.', False, [
    ('intro', 'narrator', None, 'Back from the Island, you’re taking Grandma to a restaurant. Your map says: the second junction, turn right, next to the post office. Ten minutes.', 'greet'),
    ('greet', 'laisifu', 'waving', ('你好！去邊度呀？', 'nei5 hou2! heoi3 bin1 dou6 aa3?', 'Hello! Where to?'), [
        ('near', '我哋去飲茶，喺郵局附近。', 'ngo5 dei6 heoi3 jam2 caa4, hai2 jau4 guk2 fu6 gan6.', 'We’re going for dim sum, near the post office.', True, 'lost', ['ngodei', 'heoi', 'jam', 'caa', 'hai2', 'jaugok', 'fugan']),
        ('beside', '唔該，我哋去郵局隔籬。', 'm4 goi1, ngo5 dei6 heoi3 jau4 guk2 gaak3 lei4.', 'Next to the post office, please.', True, 'lost', ['mgoi', 'ngodei', 'heoi', 'jaugok', 'gaaklei']),
        ('airport', '去機場，唔該。', 'heoi3 gei1 coeng4, m4 goi1.', 'The airport, please.', False, 'Grandma’s hungry! You want the restaurant next to the post office (郵局).', ['heoi', 'geicoeng', 'mgoi']),
    ]),
    ('lost', 'laisifu', 'confused', ('唔好意思，我蕩失路喇！', 'm4 hou2 ji3 si1, ngo5 dong6 sat1 lou6 laa3!', 'Sorry, I’m lost!'), [
        ('me', '我都蕩失路喇。', 'ngo5 dou1 dong6 sat1 lou6 laa3.', 'I’m lost too.', False, 'But you’ve got a map! Offer to help: 我有地圖.', ['dou', 'dongsatlou']),
        ('map', '唔使驚，我有地圖！', 'm4 sai2 geng1, ngo5 jau5 dei6 tou4!', 'Don’t worry, I’ve got a map!', True, 'long', ['msai', 'geng', 'jau', 'deitou']),
        ('mean', '「蕩失路」係咩意思呀？', 'dong6 sat1 lou6 hai6 me1 ji3 si1 aa3?', 'What does 蕩失路 mean?', True, 'lost2', ['dongsatlou', 'hai', 'me', 'jisi']),
        ('help', '我可以幫你睇地圖。', 'ngo5 ho2 ji5 bong1 nei5 tai2 dei6 tou4.', 'I can help you with the map.', True, 'long', ['hoji', 'bong', 'tai', 'deitou']),
    ]),
    ('lost2', 'laisifu', 'neutral', ('蕩失路就係唔識去。我唔識去呀！', 'dong6 sat1 lou6 zau6 hai6 m4 sik1 heoi3. ngo5 m4 sik1 heoi3 aa3!', 'It means not knowing how to get there. I don’t know the way!'), [
        ('map', '唔使驚，我有地圖！', 'm4 sai2 geng1, ngo5 jau5 dei6 tou4!', 'Don’t worry, I’ve got a map!', True, 'long', ['msai', 'geng', 'jau', 'deitou']),
        ('help', '我可以幫你睇地圖。', 'ngo5 ho2 ji5 bong1 nei5 tai2 dei6 tou4.', 'I can help you with the map.', True, 'long', ['hoji', 'bong', 'tai', 'deitou']),
        ('walked', '我行路嚟嘅。', 'ngo5 haang4 lou6 lai4 ge3.', 'I came on foot.', False, 'Lai Sifu doesn’t know the way. Offer your map: 我有地圖.', ['haanglou', 'lai']),
    ]),
    ('long', 'laisifu', 'happy', ('太好喇！睇地圖，要幾耐呀？', 'taai3 hou2 laa3! tai2 dei6 tou4, jiu3 gei2 noi6 aa3?', 'Great! How long does the map say it takes?'), [
        ('ten', '要十分鐘。', 'jiu3 sap6 fan1 zung1.', 'It takes ten minutes.', True, 'turn', ['jiu', 'sap', 'fanzung']),
        ('hours', '要十個鐘頭。', 'jiu3 sap6 go3 zung1 tau4.', 'It takes ten hours.', False, 'Grandma would starve! 鐘頭 is an hour; 分鐘 is a minute.', ['sap', 'zungtau']),
        ('near', '好近，十分鐘就到。', 'hou2 kan5, sap6 fan1 zung1 zau6 dou3.', 'It’s close, we’ll be there in ten minutes.', True, 'turn', ['kan', 'sap', 'fanzung', 'zau', 'douArrive']),
    ]),
    ('turn', 'laisifu', 'neutral', ('好！喺邊度轉呀？', 'hou2! hai2 bin1 dou6 zyun3 aa3?', 'OK! Where do I turn?'), [
        ('then', '直行，然後喺第二個路口轉右。', 'zik6 haang4, jin4 hau6 hai2 dai6 ji6 go3 lou6 hau2 zyun3 jau6.', 'Straight on, then right at the second junction.', True, 'jam', ['zikhang', 'jinhau', 'hai2', 'dai', 'ji', 'go', 'loukau', 'zyun', 'jauRight']),
        ('look', '等一陣，我睇吓地圖先。', 'dang2 jat1 zan6, ngo5 tai2 haa5 dei6 tou4 sin1.', 'Hang on, let me look at the map.', True, 'map', ['dang', 'jatzan', 'tai', 'haaBit', 'deitou', 'sinFirst']),
        ('first', '喺第一個路口轉左。', 'hai2 dai6 jat1 go3 lou6 hau2 zyun3 zo2.', 'Turn left at the first junction.', False, 'That’s not what’s on your map: it’s the second (第二) junction, and right (轉右).', ['dai', 'jat', 'loukau', 'zyun', 'zoLeft']),
        ('second', '喺第二個路口轉右。', 'hai2 dai6 ji6 go3 lou6 hau2 zyun3 jau6.', 'Turn right at the second junction.', True, 'jam', ['hai2', 'dai', 'ji', 'go', 'loukau', 'zyun', 'jauRight']),
    ]),
    ('map', 'narrator', None, 'You check the map: the second junction, turn right, next to the post office.', [
        ('first', '喺第一個路口轉左。', 'hai2 dai6 jat1 go3 lou6 hau2 zyun3 zo2.', 'Turn left at the first junction.', False, 'That’s not what’s on your map: it’s the second (第二) junction, and right (轉右).', ['dai', 'jat', 'loukau', 'zyun', 'zoLeft']),
        ('then', '直行，然後喺第二個路口轉右。', 'zik6 haang4, jin4 hau6 hai2 dai6 ji6 go3 lou6 hau2 zyun3 jau6.', 'Straight on, then right at the second junction.', True, 'jam', ['zikhang', 'jinhau', 'hai2', 'dai', 'ji', 'go', 'loukau', 'zyun', 'jauRight']),
        ('second', '喺第二個路口轉右。', 'hai2 dai6 ji6 go3 lou6 hau2 zyun3 jau6.', 'Turn right at the second junction.', True, 'jam', ['hai2', 'dai', 'ji', 'go', 'loukau', 'zyun', 'jauRight']),
    ]),
    ('jam', 'laisifu', 'confused', ('明喇！嗰度好塞車呀。你哋想等，定係行路去呀？', 'ming4 laa3! go2 dou6 hou2 sak1 ce1 aa3. nei5 dei6 soeng2 dang2, ding6 hai6 haang4 lou6 heoi3 aa3?', 'Got it! There’s a terrible jam over there. Would you like to wait, or go on foot?'), [
        ('walk', '我哋行路去。', 'ngo5 dei6 haang4 lou6 heoi3.', 'We’ll walk.', True, 'walk', ['ngodei', 'haanglou', 'heoi']),
        ('wait', '我哋等啦。', 'ngo5 dei6 dang2 laa1.', 'We’ll wait.', True, 'stop', ['ngodei', 'dang', 'laa']),
        ('ferry', '我哋去機場。', 'ngo5 dei6 heoi3 gei1 coeng4.', 'We’re going to the airport.', False, 'Choose 等 (wait) or 行路去 (go on foot).', ['ngodei', 'heoi', 'geicoeng']),
    ]),
    ('stop', 'laisifu', 'happy', ('轉咗右，唔塞車喇！喺邊度停呀？', 'zyun3 zo2 jau6, m4 sak1 ce1 laa3! hai2 bin1 dou6 ting4 aa3?', 'We’ve turned right, and it’s clear now! Where shall I stop?'), [
        ('post', '喺郵局隔籬停，唔該。', 'hai2 jau4 guk2 gaak3 lei4 ting4, m4 goi1.', 'Next to the post office, please.', True, 'fare', ['hai2', 'jaugok', 'gaaklei', 'ting', 'mgoi']),
        ('mtr', '喺地鐵站停，唔該。', 'hai2 dei6 tit3 zaam6 ting4, m4 goi1.', 'At the MTR station, please.', False, 'The restaurant’s next to the post office: 喺郵局隔籬停.', ['deitit', 'zaam', 'ting']),
        ('door', '喺呢度停，唔該。', 'hai2 ni1 dou6 ting4, m4 goi1.', 'Stop here, please.', True, 'fare', ['hai2', 'nidou', 'ting', 'mgoi']),
    ]),
    ('fare', 'laisifu', 'happy', ('到喇！你幫咗我，收你半價，三十蚊！', 'dou3 laa3! nei5 bong1 zo2 ngo5, sau1 nei5 bun3 gaa3, saam1 sap6 man1!', 'Here we are! You helped me, so it’s half price, $30!'), [
        ('hundred', '三百蚊？好貴呀！', 'saam1 baak3 man1? hou2 gwai3 aa3!', 'Three hundred? That’s expensive!', False, 'It’s only 三十 (thirty), and that’s half price!', ['saam', 'baak', 'gwai']),
        ('octopus', '好呀，我用八達通。', 'hou2 aa3, ngo5 jung6 baat3 daat6 tung1.', 'Great, I’ll use my Octopus.', True, 'fareBye', ['hou', 'jung', 'baatdaattung']),
        ('thanks', '真係？多謝晒！', 'zan1 hai6? do1 ze6 saai3!', 'Really? Thanks so much!', True, 'fareBye', ['zanhai', 'doze', 'saai']),
    ]),
    ('fareBye', 'laisifu', 'waving', ('多謝你幫我！拜拜！', 'do1 ze6 nei5 bong1 ngo5! baai1 baai3!', 'Thanks for helping me! Bye!'), None),
    ('walk', 'laisifu', 'neutral', ('好，過馬路，然後直行，就見到路口。', 'hou2, gwo3 maa5 lou6, jin4 hau6 zik6 haang4, zau6 gin3 dou2 lou6 hau2.', 'OK, cross the road, then go straight on and you’ll see the junction.'), [
        ('long', '行路要幾耐呀？', 'haang4 lou6 jiu3 gei2 noi6 aa3?', 'How long does it take on foot?', True, 'five', ['haanglou', 'jiu', 'geinoi']),
        ('lift', '我哋上去先。', 'ngo5 dei6 soeng5 heoi3 sin1.', 'We’ll head up.', False, 'You’re crossing the road, not going up! Ask how long it takes: 要幾耐呀?', ['ngodei', 'heoi', 'sinFirst']),
        ('far', '遠唔遠呀？嫲嫲行路好慢。', 'jyun5 m4 jyun5 aa3? maa4 maa4 haang4 lou6 hou2 maan6.', 'Is it far? Grandma walks slowly.', True, 'five', ['jyun', 'm', 'haanglou', 'maan']),
    ]),
    ('five', 'laisifu', 'happy', ('唔遠，五分鐘就到。', 'm4 jyun5, ng5 fan1 zung1 zau6 dou3.', 'Not far, you’ll be there in five minutes.'), [
        ('repeat', '明喇！過馬路，然後直行。', 'ming4 laa3! gwo3 maa5 lou6, jin4 hau6 zik6 haang4.', 'Got it! Cross the road, then straight on.', True, 'walkBye', ['ming', 'laaNow', 'gwoCross', 'maalou', 'jinhau', 'zikhang']),
        ('thanks', '好近呀，唔該晒！', 'hou2 kan5 aa3, m4 goi1 saai3!', 'That’s close, thanks so much!', True, 'walkBye', ['kan', 'mgoi', 'saai']),
        ('hours', '五個鐘頭？', 'ng5 go3 zung1 tau4?', 'Five hours?', False, '分鐘 is a minute: only five minutes!', ['ng', 'zungtau']),
    ]),
    ('walkBye', 'laisifu', 'waving', ('唔使俾錢喇，你幫咗我！小心過馬路呀！', 'm4 sai2 bei2 cin2 laa3, nei5 bong1 zo2 ngo5! siu2 sam1 gwo3 maa5 lou6 aa3!', 'No charge, you helped me! Careful crossing the road!'), None),
])

if __name__ == '__main__':
    for s in M:
        write(s)
    print(len(M), 'missions written')
