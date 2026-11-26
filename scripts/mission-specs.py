"""Compact outlines of World missions, turned into src/features/world/data/missions/<file>.ts by
   python scripts/mission-specs.py
Each step: (id, speaker, expression, (cantonese, jyutping, english), choices) or ending: (..., None).
Each choice: (id, cantonese, jyutping, english, True, next_step, word_ids) for a reply that fits,
             (id, cantonese, jyutping, english, False, feedback, word_ids) for one that doesn't.
A step's speaker may be 'narrator', with English text in place of the line.
DRAFT: all Cantonese needs checking by a native speaker (Tiffany).
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'features', 'world', 'data', 'missions')

M = []  # (file, export name, id, title, location, description, difficulty, lesson, required words, intro comment, completion, steps)


def mission(*args):
    M.append(args)


# ── Mong Kok ──────────────────────────────────────────────────────────
mission('takeATaxi', 'takeATaxi', 'taxi-take-a-taxi', 'Take a Taxi', 'taxi',
        'Tell Lai Sifu where to go, chat on the way, and pay your fare.', 'Beginner', 'u9-l1',
        ['heoi', 'ting', 'man', 'mgoi', 'deitit', 'baatdaattung', 'hai2'],
        'Saying where you want to go, answering small talk, asking the driver to stop, and paying. Uses Unit 9 (Getting around).',
        'Great ride! You took a Hong Kong taxi, all in Cantonese.', [
    ('greet', 'laisifu', 'happy', ('去邊度呀？', 'heoi3 bin1 dou6 aa3?', 'Where to?'), [
        ('tst', '唔該去尖沙咀。', 'm4 goi1 heoi3 zim1 saa1 zeoi2.', 'Tsim Sha Tsui, please.', True, 'tourist', ['mgoi', 'heoi']),
        ('airport', '唔該去機場。', 'm4 goi1 heoi3 gei1 coeng4.', 'The airport, please.', True, 'tourist', ['mgoi', 'heoi', 'geicoeng']),
        ('hungry', '我好肚餓。', 'ngo5 hou2 tou5 ngo6.', 'I’m really hungry.', False, 'He asked where you’re going (去邊度). Tell him: 唔該去… (… please).', ['tou']),
    ]),
    ('tourist', 'laisifu', 'neutral', ('你係咪遊客呀？', 'nei5 hai6 mai6 jau4 haak3 aa3?', 'Are you a tourist?'), [
        ('live', '唔係，我住喺香港。', 'm4 hai6, ngo5 zyu6 hai2 hoeng1 gong2.', 'No, I live in Hong Kong.', True, 'clever', ['mhai', 'hai2']),
        ('yes', '係呀，我係遊客。', 'hai6 aa3, ngo5 hai6 jau4 haak3.', 'Yes, I’m a tourist.', True, 'clever', ['hai']),
        ('price', '二十蚊。', 'ji6 sap6 man1.', 'Twenty dollars.', False, 'That’s a price. He asked if you’re a tourist: answer 係 (yes) or 唔係 (no).', ['man']),
    ]),
    ('clever', 'laisifu', 'happy', ('嘩，你識講廣東話，好叻呀！', 'waa3, nei5 sik1 gong2 gwong2 dung1 waa2, hou2 lek1 aa3!', 'Wow, you speak Cantonese, how clever!'), [
        ('learning', '多謝！我學緊廣東話。', 'do1 ze6! ngo5 hok6 gan2 gwong2 dung1 waa2.', 'Thanks! I’m learning Cantonese.', True, 'stop', ['doze', 'gwongdungwaa']),
        ('little', '少少啦。', 'siu2 siu2 laa1.', 'Just a little.', True, 'stop', ['siusiu']),
        ('mgoi', '唔該！', 'm4 goi1!', 'Thanks!', False, '唔該 is thanks for a service or favour. For a compliment, say 多謝.', ['mgoi']),
    ]),
    ('stop', 'laisifu', 'neutral', ('就到喇，喺邊度停呀？', 'zau6 dou3 laa3, hai2 bin1 dou6 ting4 aa3?', 'Nearly there. Where shall I stop?'), [
        ('ahead', '前面停得喇，唔該。', 'cin4 min6 ting4 dak1 laa3, m4 goi1.', 'Just ahead is fine, thanks.', True, 'pay', ['ting', 'mgoi']),
        ('mtr', '喺地鐵站停，唔該。', 'hai2 dei6 tit3 zaam6 ting4, m4 goi1.', 'Stop at the MTR station, please.', True, 'pay', ['deitit', 'zaam', 'ting']),
        ('clothes', '我想買衫。', 'ngo5 soeng2 maai5 saam1.', 'I want to buy clothes.', False, 'He’s asking where to stop (喺邊度停). Try 前面停得喇 (just ahead is fine).', ['maai5']),
    ]),
    ('pay', 'laisifu', 'happy', ('六十八蚊。', 'luk6 sap6 baat3 man1.', 'Sixty-eight dollars.'), [
        ('keep', '七十蚊，唔使找喇。', 'cat1 sap6 man1, m4 sai2 zaau2 laa3.', 'Seventy dollars, keep the change.', True, 'bye', ['cat', 'sap', 'man']),
        ('octopus', '我用八達通。', 'ngo5 jung6 baat3 daat6 tung1.', 'I’ll use my Octopus card.', True, 'bye', ['jung', 'baatdaattung']),
        ('ten', '十蚊。', 'sap6 man1.', 'Ten dollars.', False, 'That’s not enough! The fare is 六十八 (sixty-eight) dollars.', ['sap', 'man']),
    ]),
    ('bye', 'laisifu', 'waving', ('多謝！拜拜，小心落車呀！', 'do1 ze6! baai1 baai3, siu2 sam1 lok6 ce1 aa3!', 'Thanks! Bye, mind how you get out!'), None),
])

mission('movieNight', 'movieNight', 'cinema-movie-night', 'Movie Night', 'cinema',
        'Buy two cinema tickets from Ah Kei: pick a showing and your seats.', 'Beginner', 'u7-l3',
        ['dim', 'bun', 'loeng', 'jat', 'man', 'mgoi', 'baatdaattung'],
        'Choosing a showing time, saying how many tickets, choosing seats, and paying. Uses Unit 7 (Days and time).',
        'Enjoy the film! You bought cinema tickets in Cantonese.', [
    ('greet', 'ahkei', 'waving', ('你好！睇邊套戲呀？', 'nei5 hou2! tai2 bin1 tou3 hei3 aa3?', 'Hi! Which film are you seeing?'), [
        ('this', '我想睇呢套戲。', 'ngo5 soeng2 tai2 ni1 tou3 hei3.', 'I’d like to see this film.', True, 'time', ['ni']),
        ('comedy', '有冇喜劇呀？', 'jau5 mou5 hei2 kek6 aa3?', 'Do you have a comedy?', True, 'time', ['jau', 'mou']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'It’s evening, and she asked which film. Try 我想睇呢套戲 (I’d like to see this film).', ['zousan']),
    ]),
    ('time', 'ahkei', 'neutral', ('有七點半同九點半。', 'jau5 cat1 dim2 bun3 tung4 gau2 dim2 bun3.', 'There’s half past seven and half past nine.'), [
        ('seven', '七點半，唔該。', 'cat1 dim2 bun3, m4 goi1.', 'Half past seven, please.', True, 'howmany', ['cat', 'dim', 'bun', 'mgoi']),
        ('nine', '九點半啦。', 'gau2 dim2 bun3 laa1.', 'Let’s say half past nine.', True, 'howmany', ['gau', 'dim', 'bun']),
        ('saturday', '今日星期六。', 'gam1 jat6 sing1 kei4 luk6.', 'Today is Saturday.', False, 'She asked which time: 七點半 (7:30) or 九點半 (9:30). Choose one.', ['gamjat', 'singkei']),
    ]),
    ('howmany', 'ahkei', 'happy', ('要幾多張飛呀？', 'jiu3 gei2 do1 zoeng1 fei1 aa3?', 'How many tickets?'), [
        ('two', '兩張，唔該。', 'loeng5 zoeng1, m4 goi1.', 'Two, please.', True, 'seat', ['loeng', 'mgoi']),
        ('one', '一張就得。', 'jat1 zoeng1 zau6 dak1.', 'Just one.', True, 'seat', ['jat']),
        ('ji', '二張。', 'ji6 zoeng1.', 'Two (wrong word).', False, 'For “two of something”, Cantonese uses 兩 (loeng5), not 二: 兩張.', ['ji']),
    ]),
    ('seat', 'ahkei', 'neutral', ('你想坐前面定後面呀？', 'nei5 soeng2 co5 cin4 min6 ding6 hau6 min6 aa3?', 'Would you like to sit at the front or the back?'), [
        ('back', '後面啦，唔該。', 'hau6 min6 laa1, m4 goi1.', 'The back, please.', True, 'pay', ['mgoi']),
        ('middle', '中間最好。', 'zung1 gaan1 zeoi3 hou2.', 'The middle is best.', True, 'pay', ['hou']),
        ('tasty', '好好食！', 'hou2 hou2 sik6!', 'It’s delicious!', False, 'She asked where you’d like to sit: 前面 (front) or 後面 (back).', ['housik']),
    ]),
    ('pay', 'ahkei', 'happy', ('一共一百八十蚊。', 'jat1 gung6 jat1 baak3 baat3 sap6 man1.', 'That’s 180 dollars altogether.'), [
        ('here', '畀你，唔該。', 'bei2 nei5, m4 goi1.', 'Here you go, thanks.', True, 'bye', ['mgoi']),
        ('octopus', '可唔可以用八達通呀？', 'ho2 m4 ho2 ji5 jung6 baat3 daat6 tung1 aa3?', 'Can I use my Octopus card?', True, 'bye', ['jung', 'baatdaattung']),
        ('cheap', '太平喇！', 'taai3 peng4 laa3!', 'That’s too cheap!', False, '太平 means “too cheap”, hardly something to complain about! Just pay: 畀你 (here you go).', ['peng']),
    ]),
    ('bye', 'ahkei', 'waving', ('七號院，睇戲愉快！', 'cat1 hou6 jyun2, tai2 hei3 jyu4 faai3!', 'Cinema 7. Enjoy the film!'), None),
])

mission('streetSnacks', 'streetSnacks', 'snacks-street-snacks', 'Street Snacks', 'snacks',
        'Order curry fish balls and an egg waffle from Fong Je’s stall.', 'Beginner', 'u4-l5',
        ['jiu', 'siusiu', 'haidou', 'lozau', 'sik', 'man', 'mgoi'],
        'Ordering street food, saying how spicy, eat here or take away, and paying. Uses Unit 4 (Food and drink).',
        'Delicious! You ordered Hong Kong street snacks in Cantonese.', [
    ('greet', 'fongje', 'happy', ('食咩呀？好香㗎！', 'sik6 me1 aa3? hou2 hoeng1 gaa3!', 'What’ll you have? Smells good, doesn’t it!'), [
        ('fishballs', '一串咖喱魚蛋，唔該。', 'jat1 cyun3 gaa3 lei1 jyu4 daan2, m4 goi1.', 'A skewer of curry fish balls, please.', True, 'spicy', ['jat', 'mgoi']),
        ('waffle', '我要雞蛋仔。', 'ngo5 jiu3 gai1 daan6 zai2.', 'I’d like an egg waffle.', True, 'spicy', ['jiu']),
        ('bill', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, 'You haven’t ordered yet! Tell her what you’d like: 我要… (I’d like…).', ['maaidaan']),
    ]),
    ('spicy', 'fongje', 'neutral', ('要唔要辣呀？', 'jiu3 m4 jiu3 laat6 aa3?', 'Do you want it spicy?'), [
        ('little', '要少少辣。', 'jiu3 siu2 siu2 laat6.', 'A little spicy.', True, 'more', ['jiu', 'siusiu']),
        ('none', '唔要辣，唔該。', 'm4 jiu3 laat6, m4 goi1.', 'No spice, thanks.', True, 'more', ['jiu', 'mgoi']),
        ('teacher', '我係老師。', 'ngo5 hai6 lou5 si1.', 'I’m a teacher.', False, 'She asked if you want it spicy (要唔要辣). Answer 要 (yes) or 唔要 (no).', ['hai']),
    ]),
    ('more', 'fongje', 'happy', ('仲要唔要其他嘢呀？', 'zung6 jiu3 m4 jiu3 kei4 taa1 je5 aa3?', 'Anything else?'), [
        ('waffle', '再要一個雞蛋仔。', 'zoi3 jiu3 jat1 go3 gai1 daan6 zai2.', 'An egg waffle as well.', True, 'eat', ['jiu', 'jat', 'go']),
        ('nothanks', '唔使喇，多謝。', 'm4 sai2 laa3, do1 ze6.', 'That’s all, thanks.', True, 'eat', ['doze']),
        ('cold', '我好凍。', 'ngo5 hou2 dung3.', 'I’m cold.', False, 'She asked if you want anything else (仲要…). Say 唔使喇 (that’s all) or order more.', ['dung']),
    ]),
    ('eat', 'fongje', 'neutral', ('喺度食定攞走呀？', 'hai2 dou6 sik6 ding6 lo2 zau2 aa3?', 'Eat here or take away?'), [
        ('away', '攞走，唔該。', 'lo2 zau2, m4 goi1.', 'Take away, please.', True, 'pay', ['lozau', 'mgoi']),
        ('here', '喺度食。', 'hai2 dou6 sik6.', 'Eat here.', True, 'pay', ['haidou', 'sik']),
        ('two', '兩點。', 'loeng5 dim2.', 'Two o’clock.', False, 'That’s a time. She asked: eat here (喺度食) or take away (攞走)?', ['loeng', 'dim']),
    ]),
    ('pay', 'fongje', 'happy', ('二十五蚊。', 'ji6 sap6 ng5 man1.', 'Twenty-five dollars.'), [
        ('thirty', '畀你三十蚊。', 'bei2 nei5 saam1 sap6 man1.', 'Here’s thirty.', True, 'change', ['saam', 'sap', 'man']),
        ('exact', '二十五蚊，啱啱好。', 'ji6 sap6 ng5 man1, ngaam1 ngaam1 hou2.', 'Twenty-five, the exact amount.', True, 'bye', ['man', 'hou']),
        ('hundred', '一百蚊？', 'jat1 baak3 man1?', 'A hundred dollars?', False, 'She said 二十五 (twenty-five), not 一百 (a hundred). Listen again!', ['baak', 'man']),
    ]),
    ('change', 'fongje', 'waving', ('找你五蚊。小心熱呀，拜拜！', 'zaau2 nei5 ng5 man1. siu2 sam1 jit6 aa3, baai1 baai3!', 'Here’s five dollars change. Careful, it’s hot! Bye!'), None),
    ('bye', 'fongje', 'waving', ('多謝！小心熱呀，拜拜！', 'do1 ze6! siu2 sam1 jit6 aa3, baai1 baai3!', 'Thanks! Careful, it’s hot! Bye!'), None),
])

mission('newCharger', 'newCharger', 'electronics-new-charger', 'A New Charger', 'electronics',
        'Buy a phone charger from Ah Fung, and try for a better price.', 'Beginner', 'u8-l2',
        ['maai5', 'maai6', 'gwai', 'peng', 'haksik', 'jingam', 'baatdaattung'],
        'Asking for something in a shop, describing it, bargaining, and paying. Uses Unit 8 (Shopping).',
        'Nice bargaining! You bought a charger in Cantonese.', [
    ('greet', 'ahfung', 'waving', ('你好！想搵啲咩呀？', 'nei5 hou2! soeng2 wan2 di1 me1 aa3?', 'Hi! What are you looking for?'), [
        ('buy', '我想買叉電器。', 'ngo5 soeng2 maai5 caa1 din6 hei3.', 'I’d like to buy a charger.', True, 'length', ['maai5']),
        ('have', '有冇叉電器呀？', 'jau5 mou5 caa1 din6 hei3 aa3?', 'Do you have chargers?', True, 'length', ['jau', 'mou']),
        ('sell', '我想賣叉電器。', 'ngo5 soeng2 maai6 caa1 din6 hei3.', 'I’d like to sell a charger.', False, 'Careful with the tone! 賣 (maai6) means “sell”. To buy, it’s 買 (maai5).', ['maai6']),
    ]),
    ('length', 'ahfung', 'neutral', ('有呀。你要長線定短線呀？', 'jau5 aa3. nei5 jiu3 coeng4 sin3 ding6 dyun2 sin3 aa3?', 'Sure. Do you want a long cable or a short one?'), [
        ('long', '長線，唔該。', 'coeng4 sin3, m4 goi1.', 'A long cable, please.', True, 'colour', ['mgoi']),
        ('short', '短線就得。', 'dyun2 sin3 zau6 dak1.', 'A short one is fine.', True, 'colour', []),
        ('black', '我要黑色嘅。', 'ngo5 jiu3 hak1 sik1 ge3.', 'I want a black one.', False, 'He asked long (長) or short (短). The colour comes next!', ['haksik']),
    ]),
    ('colour', 'ahfung', 'happy', ('有黑色同白色，你鍾意邊隻色呀？', 'jau5 hak1 sik1 tung4 baak6 sik1, nei5 zung1 ji3 bin1 zek3 sik1 aa3?', 'There’s black and white. Which colour do you like?'), [
        ('black', '黑色。', 'hak1 sik1.', 'Black.', True, 'price', ['haksik']),
        ('white', '白色啦。', 'baak6 sik1 laa1.', 'White, please.', True, 'price', []),
        ('far', '好遠。', 'hou2 jyun5.', 'It’s far.', False, 'He asked which colour (邊隻色). Say 黑色 (black) or 白色 (white).', ['jyun']),
    ]),
    ('price', 'ahfung', 'neutral', ('一百二十蚊。', 'jat1 baak3 ji6 sap6 man1.', 'A hundred and twenty dollars.'), [
        ('cheaper', '太貴喇！平啲得唔得呀？', 'taai3 gwai3 laa3! peng4 di1 dak1 m4 dak1 aa3?', 'That’s too expensive! Can you do it cheaper?', True, 'discount', ['gwai', 'peng']),
        ('take', '好，我要。', 'hou2, ngo5 jiu3.', 'OK, I’ll take it.', True, 'pay', ['hou', 'jiu']),
        ('cheap', '好平呀！平啲得唔得呀？', 'hou2 peng4 aa3! peng4 di1 dak1 m4 dak1 aa3?', 'It’s cheap! Can you do it cheaper?', False, 'You said it’s cheap (平), then asked for cheaper! If it costs too much, it’s 太貴 (too expensive).', ['peng']),
    ]),
    ('discount', 'ahfung', 'happy', ('好啦，一百蚊畀你。', 'hou2 laa1, jat1 baak3 man1 bei2 nei5.', 'All right, a hundred dollars for you.'), [
        ('deal', '好呀，多謝！', 'hou2 aa3, do1 ze6!', 'Great, thanks!', True, 'pay', ['hou', 'doze']),
        ('ninety', '九十蚊得唔得呀？', 'gau2 sap6 man1 dak1 m4 dak1 aa3?', 'How about ninety?', True, 'final', ['gau', 'sap', 'man']),
        ('thousand', '一千蚊。', 'jat1 cin1 man1.', 'A thousand dollars.', False, 'That’s a thousand dollars! He offered 一百 (a hundred).', ['man']),
    ]),
    ('final', 'ahfung', 'confused', ('唔得喇，一百蚊已經好平㗎喇！', 'm4 dak1 laa3, jat1 baak3 man1 ji5 ging1 hou2 peng4 gaa3 laa3!', 'No way, a hundred is already really cheap!'), [
        ('ok', '好啦，一百蚊。', 'hou2 laa1, jat1 baak3 man1.', 'OK, a hundred dollars.', True, 'pay', ['baak', 'man']),
        ('fine', '好，冇問題。', 'hou2, mou5 man6 tai4.', 'OK, no problem.', True, 'pay', ['moumantai']),
        ('expensive', '我唔要，太平喇。', 'ngo5 m4 jiu3, taai3 peng4 laa3.', 'I don’t want it, it’s too cheap.', False, '太平 means “too cheap”! You meant 太貴 (too expensive). But a hundred is a good price: 好啦！', ['peng']),
    ]),
    ('pay', 'ahfung', 'neutral', ('你點畀錢呀？', 'nei5 dim2 bei2 cin2 aa3?', 'How would you like to pay?'), [
        ('octopus', '用八達通。', 'jung6 baat3 daat6 tung1.', 'By Octopus card.', True, 'bye', ['jung', 'baatdaattung']),
        ('cash', '我畀現金。', 'ngo5 bei2 jin6 gam1.', 'I’ll pay cash.', True, 'bye', ['jingam']),
        ('where', '喺邊度呀？', 'hai2 bin1 dou6 aa3?', 'Where is it?', False, 'He asked how you’re paying (點畀錢). Say 用八達通 (Octopus) or 現金 (cash).', ['bindou']),
    ]),
    ('bye', 'ahfung', 'waving', ('多謝晒！有咩問題再嚟搵我！', 'do1 ze6 saai3! jau5 me1 man6 tai4 zoi3 lai4 wan2 ngo5!', 'Thanks so much! Come back if there’s any problem!'), None),
])

mission('newHaircut', 'newHaircut', 'salon-new-haircut', 'A New Haircut', 'salon',
        'Tell Ah Man how you’d like your hair cut, and say whether you like it.', 'Beginner', 'u6-l4',
        ['jau', 'mou', 'jigaa', 'siusiu', 'leng', 'zungji', 'mgoi'],
        'Appointments, describing a haircut, giving an opinion and asking for a change. Uses Unit 6 (Asking questions).',
        'Looking good! You got a haircut, all in Cantonese.', [
    ('greet', 'ahman', 'waving', ('歡迎！有冇預約呀？', 'fun1 jing4! jau5 mou5 jyu6 joek3 aa3?', 'Welcome! Do you have an appointment?'), [
        ('yes', '有，我約咗三點。', 'jau5, ngo5 joek3 zo2 saam1 dim2.', 'Yes, I booked for three o’clock.', True, 'style', ['jau', 'saam', 'dim']),
        ('now', '冇呀，而家得唔得呀？', 'mou5 aa3, ji4 gaa1 dak1 m4 dak1 aa3?', 'No, can you fit me in now?', True, 'style', ['mou', 'jigaa']),
        ('tea', '我要一杯奶茶。', 'ngo5 jiu3 jat1 bui1 naai5 caa4.', 'I’d like a milk tea.', False, 'She asked if you have an appointment (有冇預約). Answer 有 (yes) or 冇 (no).', ['naaicaa']),
    ]),
    ('style', 'ahman', 'neutral', ('想點剪呀？', 'soeng2 dim2 zin2 aa3?', 'How would you like it cut?'), [
        ('little', '剪短少少，唔該。', 'zin2 dyun2 siu2 siu2, m4 goi1.', 'A little shorter, please.', True, 'wash', ['siusiu', 'mgoi']),
        ('nottoo', '剪短啲，但係唔好太短。', 'zin2 dyun2 di1, daan6 hai6 m4 hou2 taai3 dyun2.', 'Shorter, but not too short.', True, 'wash', ['mhou']),
        ('longer', '剪長啲。', 'zin2 coeng4 di1.', 'Cut it longer.', False, 'Hair can’t be cut longer! Try 剪短少少 (a little shorter).', []),
    ]),
    ('wash', 'ahman', 'happy', ('要唔要洗頭呀？', 'jiu3 m4 jiu3 sai2 tau4 aa3?', 'Would you like a hair wash?'), [
        ('yes', '要，唔該。', 'jiu3, m4 goi1.', 'Yes, please.', True, 'check', ['jiu', 'mgoi']),
        ('no', '唔使喇，多謝。', 'm4 sai2 laa3, do1 ze6.', 'No need, thanks.', True, 'check', ['doze']),
        ('tired', '我好攰。', 'ngo5 hou2 gui6.', 'I’m really tired.', False, 'That says you’re tired. She asked about a hair wash (洗頭): 要 (yes) or 唔使 (no need).', ['gui']),
    ]),
    ('check', 'ahman', 'neutral', ('剪好喇！你鍾唔鍾意呀？', 'zin2 hou2 laa3! nei5 zung1 m4 zung1 ji3 aa3?', 'All done! Do you like it?'), [
        ('love', '好靚呀！好鍾意！', 'hou2 leng3 aa3! hou2 zung1 ji3!', 'It looks great! I love it!', True, 'pay', ['leng', 'zungji']),
        ('shorter', '可唔可以再短少少呀？', 'ho2 m4 ho2 ji5 zoi3 dyun2 siu2 siu2 aa3?', 'Could it be a little shorter?', True, 'again', ['siusiu']),
        ('price', '幾多錢呀？', 'gei2 do1 cin2 aa3?', 'How much is it?', False, 'First she wants to know if you like it (鍾唔鍾意). Say 鍾意 or ask for a change.', ['geido', 'cin']),
    ]),
    ('again', 'ahman', 'happy', ('冇問題！咁樣呢？', 'mou5 man6 tai4! gam2 joeng2 ne1?', 'No problem! How about this?'), [
        ('perfect', '好呀，啱晒！', 'hou2 aa3, ngaam1 saai3!', 'Great, that’s perfect!', True, 'pay', ['hou']),
        ('lovely', '好靚，多謝！', 'hou2 leng3, do1 ze6!', 'Lovely, thank you!', True, 'pay', ['leng', 'doze']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'You’ve been here a while! Tell her if it looks good: 好靚!', ['zousan']),
    ]),
    ('pay', 'ahman', 'neutral', ('一共二百八十蚊。', 'jat1 gung6 ji6 baak3 baat3 sap6 man1.', 'That’s 280 dollars altogether.'), [
        ('here', '畀你，唔該。', 'bei2 nei5, m4 goi1.', 'Here you go, thanks.', True, 'bye', ['mgoi']),
        ('octopus', '用八達通得唔得呀？', 'jung6 baat3 daat6 tung1 dak1 m4 dak1 aa3?', 'Can I pay by Octopus?', True, 'bye', ['jung', 'baatdaattung']),
        ('cheap', '太平喇！', 'taai3 peng4 laa3!', 'That’s too cheap!', False, '太平 means “too cheap”! Just pay: 畀你 (here you go).', ['peng']),
    ]),
    ('bye', 'ahman', 'waving', ('多謝！下次見！', 'do1 ze6! haa6 ci3 gin3!', 'Thank you! See you next time!'), None),
])

# ── Island ─────────────────────────────────────────────────────────────
mission('catchTheFerry', 'catchTheFerry', 'pier-catch-the-ferry', 'Catch the Ferry', 'pier',
        'Ask Cheung Saang about the next ferry and buy a ticket back to the city.', 'Beginner', 'u7-l2',
        ['dim', 'bun', 'jat', 'baatdaattung', 'mgoi'],
        'Asking about times, choosing single or return, and paying by Octopus. Uses Unit 7 (Days and time).',
        'All aboard! You bought a ferry ticket in Cantonese.', [
    ('greet', 'cheungsaang', 'neutral', ('你好，去邊度呀？', 'nei5 hou2, heoi3 bin1 dou6 aa3?', 'Hello, where are you going?'), [
        ('central', '一張去中環嘅飛，唔該。', 'jat1 zoeng1 heoi3 zung1 waan4 ge3 fei1, m4 goi1.', 'One ticket to Central, please.', True, 'next', ['jat', 'heoi', 'mgoi']),
        ('when', '下一班船幾點開呀？', 'haa6 jat1 baan1 syun4 gei2 dim2 hoi1 aa3?', 'When does the next ferry leave?', True, 'next', ['gei', 'dim']),
        ('bill', '唔該，埋單！', 'm4 goi1, maai4 daan1!', 'The bill, please!', False, 'This is a ticket office, not a restaurant! Say where you’re going: 一張去中環嘅飛 (a ticket to Central).', ['maaidaan']),
    ]),
    ('next', 'cheungsaang', 'happy', ('下一班三點半開。', 'haa6 jat1 baan1 saam1 dim2 bun3 hoi1.', 'The next one leaves at half past three.'), [
        ('take', '好，我坐呢班。', 'hou2, ngo5 co5 ni1 baan1.', 'OK, I’ll take that one.', True, 'type', ['hou', 'ni']),
        ('earlier', '仲有冇早啲嘅呀？', 'zung6 jau5 mou5 zou2 di1 ge3 aa3?', 'Is there an earlier one?', True, 'earliest', ['jau', 'mou']),
        ('day', '今日星期幾呀？', 'gam1 jat6 sing1 kei4 gei2 aa3?', 'What day is it today?', False, 'He told you the time (三點半, half past three). Say whether you’ll take it: 好，我坐呢班.', ['gamjat', 'singkei']),
    ]),
    ('earliest', 'cheungsaang', 'neutral', ('冇喇，三點半係最早嘅喇。', 'mou5 laa3, saam1 dim2 bun3 hai6 zeoi3 zou2 ge3 laa3.', 'No, half past three is the earliest.'), [
        ('ok', '好，我坐三點半嗰班。', 'hou2, ngo5 co5 saam1 dim2 bun3 go2 baan1.', 'OK, I’ll take the half past three.', True, 'type', ['saam', 'dim', 'bun']),
        ('fine', '冇問題。', 'mou5 man6 tai4.', 'No problem.', True, 'type', ['moumantai']),
        ('two', '兩點半啦。', 'loeng5 dim2 bun3 laa1.', 'Half past two, then.', False, 'There isn’t one at half past two: 三點半 is the earliest. Say 冇問題 (no problem).', ['loeng', 'dim', 'bun']),
    ]),
    ('type', 'cheungsaang', 'neutral', ('單程定來回呀？', 'daan1 cing4 ding6 loi4 wui4 aa3?', 'Single or return?'), [
        ('return', '來回，唔該。', 'loi4 wui4, m4 goi1.', 'Return, please.', True, 'pay', ['mgoi']),
        ('single', '單程就得。', 'daan1 cing4 zau6 dak1.', 'Just a single.', True, 'pay', []),
        ('hot', '我好熱。', 'ngo5 hou2 jit6.', 'I’m really hot.', False, 'He asked single (單程) or return (來回).', ['jit']),
    ]),
    ('pay', 'cheungsaang', 'happy', ('八達通拍呢度就得。', 'baat3 daat6 tung1 paak3 ni1 dou6 zau6 dak1.', 'Just tap your Octopus card here.'), [
        ('ok', '好，唔該。', 'hou2, m4 goi1.', 'OK, thanks.', True, 'bye', ['hou', 'mgoi']),
        ('thanks', '多謝！', 'do1 ze6!', 'Thank you!', True, 'bye', ['doze']),
        ('cash', '我冇八達通。', 'ngo5 mou5 baat3 daat6 tung1.', 'I don’t have an Octopus card.', False, 'You do! It’s in your hand. Just tap it and say 好，唔該.', ['mou', 'baatdaattung']),
    ]),
    ('bye', 'cheungsaang', 'waving', ('船喺三號碼頭，一路順風！', 'syun4 hai2 saam1 hou6 maa5 tau4, jat1 lou6 seon6 fung1!', 'The ferry’s at pier three. Have a good trip!'), None),
])

mission('seafoodDinner', 'seafoodDinner', 'seafood-seafood-dinner', 'Seafood by the Sea', 'seafood',
        'Choose fresh seafood with Ah Keung and enjoy dinner by the harbour.', 'Beginner', 'u4-l4',
        ['loeng', 'sik', 'jam', 'peng', 'housik', 'maaidaan'],
        'Saying how many people, choosing food, asking for something cheaper, drinks and the bill. Uses Unit 4 (Food and drink).',
        'What a feast! You ordered seafood in Cantonese.', [
    ('greet', 'ahkeung', 'waving', ('歡迎光臨！幾多位呀？', 'fun1 jing4 gwong1 lam4! gei2 do1 wai2 aa3?', 'Welcome! How many people?'), [
        ('two', '兩位，唔該。', 'loeng5 wai2, m4 goi1.', 'Two, please.', True, 'fish', ['loeng', 'mgoi']),
        ('four', '四位。', 'sei3 wai2.', 'Four.', True, 'fish', ['sei']),
        ('time', '兩點。', 'loeng5 dim2.', 'Two o’clock.', False, 'That’s a time! He asked how many people (幾多位): 兩位 (two people).', ['loeng', 'dim']),
    ]),
    ('fish', 'ahkeung', 'happy', ('今日啲魚好新鮮㗎！想食咩呀？', 'gam1 jat6 di1 jyu2 hou2 san1 sin1 gaa3! soeng2 sik6 me1 aa3?', 'The fish is really fresh today! What would you like?'), [
        ('fish', '我想食蒸魚。', 'ngo5 soeng2 sik6 zing1 jyu2.', 'I’d like steamed fish.', True, 'price', ['sik']),
        ('prawns', '我想食蝦。', 'ngo5 soeng2 sik6 haa1.', 'I’d like prawns.', True, 'price', ['sik']),
        ('coffee', '我想飲咖啡。', 'ngo5 soeng2 jam2 gaa3 fe1.', 'I’d like a coffee.', False, 'He asked what you’d like to eat. The seafood is the star here! Try 我想食… (I’d like to eat…).', ['jam', 'gaafe']),
    ]),
    ('price', 'ahkeung', 'neutral', ('呢個一百五十蚊。', 'ni1 go3 jat1 baak3 ng5 sap6 man1.', 'This one’s a hundred and fifty dollars.'), [
        ('take', '好，就要呢個。', 'hou2, zau6 jiu3 ni1 go3.', 'OK, I’ll have this one.', True, 'drink', ['jiu', 'ni']),
        ('cheaper', '有冇平啲嘅呀？', 'jau5 mou5 peng4 di1 ge3 aa3?', 'Is there a cheaper one?', True, 'cheaper', ['peng']),
        ('mixed', '好貴，我好鍾意！', 'hou2 gwai3, ngo5 hou2 zung1 ji3!', 'It’s expensive, I love it!', False, 'That’s a bit confusing! Either take it (就要呢個) or ask for a cheaper one (有冇平啲嘅).', ['gwai']),
    ]),
    ('cheaper', 'ahkeung', 'happy', ('呢個一百蚊，都好好食㗎！', 'ni1 go3 jat1 baak3 man1, dou1 hou2 hou2 sik6 gaa3!', 'This one’s a hundred dollars, and it’s delicious too!'), [
        ('ok', '好，要呢個。', 'hou2, jiu3 ni1 go3.', 'OK, I’ll have this one.', True, 'drink', ['jiu']),
        ('great', '好呀，多謝！', 'hou2 aa3, do1 ze6!', 'Great, thanks!', True, 'drink', ['doze']),
        ('far', '好遠呀！', 'hou2 jyun5 aa3!', 'It’s so far!', False, '遠 means far. He offered a cheaper one (一百蚊). Say 好，要呢個.', ['jyun']),
    ]),
    ('drink', 'ahkeung', 'neutral', ('飲啲咩呀？', 'jam2 di1 me1 aa3?', 'What would you like to drink?'), [
        ('lemontea', '凍檸茶，唔該。', 'dung3 ning4 caa4, m4 goi1.', 'Iced lemon tea, please.', True, 'meal', ['mgoi']),
        ('beer', '一支啤酒。', 'jat1 zi1 be1 zau2.', 'A bottle of beer.', True, 'meal', ['jat']),
        ('full', '我飽喇。', 'ngo5 baau2 laa3.', 'I’m full.', False, 'You haven’t eaten yet! He asked about drinks (飲啲咩).', []),
    ]),
    ('meal', 'ahkeung', 'happy', ('食得開唔開心呀？', 'sik6 dak1 hoi1 m4 hoi1 sam1 aa3?', 'Did you enjoy your meal?'), [
        ('tasty', '好好食，多謝！', 'hou2 hou2 sik6, do1 ze6!', 'Delicious, thank you!', True, 'bye', ['housik', 'doze']),
        ('bill', '好開心，唔該埋單。', 'hou2 hoi1 sam1, m4 goi1 maai4 daan1.', 'Very much. The bill, please.', True, 'bye', ['hoisam', 'maaidaan']),
        ('unwell', '我唔舒服。', 'ngo5 m4 syu1 fuk6.', 'I don’t feel well.', False, 'Hopefully not after the seafood! He asked if you enjoyed it. Say 好好食 (delicious).', ['syufuk']),
    ]),
    ('bye', 'ahkeung', 'waving', ('多謝光臨！下次再嚟呀！', 'do1 ze6 gwong1 lam4! haa6 ci3 zoi3 lai4 aa3!', 'Thanks for coming! Come again!'), None),
])

mission('rentABike', 'rentABike', 'bikes-rent-a-bike', 'Rent a Bike', 'bikes',
        'Rent bikes from Lei Baak to explore the island.', 'Beginner', 'u8-l4',
        ['loeng', 'saam', 'sap', 'man', 'dim', 'moumantai'],
        'Asking prices, saying how long and how many, agreeing a return time, and paying. Uses Unit 8 (Shopping) and Unit 3 (Numbers).',
        'Off you go! You rented a bike in Cantonese.', [
    ('greet', 'leibaak', 'waving', ('早晨！租單車呀？', 'zou2 san4! zou1 daan1 ce1 aa3?', 'Morning! Renting a bike?'), [
        ('price', '係呀，幾多錢一個鐘呀？', 'hai6 aa3, gei2 do1 cin2 jat1 go3 zung1 aa3?', 'Yes, how much is it per hour?', True, 'price', ['hai', 'geido', 'cin']),
        ('two', '係呀，我想租兩架。', 'hai6 aa3, ngo5 soeng2 zou1 loeng5 gaa3.', 'Yes, I’d like to rent two.', True, 'price', ['hai', 'loeng']),
        ('buy', '我想買單車。', 'ngo5 soeng2 maai5 daan1 ce1.', 'I want to buy a bike.', False, 'This shop rents (租) bikes, it doesn’t sell them. Try 我想租… (I’d like to rent…).', ['maai5']),
    ]),
    ('price', 'leibaak', 'happy', ('一個鐘三十蚊，成日一百蚊。', 'jat1 go3 zung1 saam1 sap6 man1, seng4 jat6 jat1 baak3 man1.', 'Thirty dollars an hour, or a hundred for the whole day.'), [
        ('day', '我要成日。', 'ngo5 jiu3 seng4 jat6.', 'The whole day, please.', True, 'howmany', ['jiu']),
        ('hours', '兩個鐘就得。', 'loeng5 go3 zung1 zau6 dak1.', 'Two hours is enough.', True, 'howmany', ['loeng', 'go']),
        ('ji', '二個鐘。', 'ji6 go3 zung1.', 'Two hours (wrong word).', False, 'For “two of something”, say 兩 (loeng5), not 二: 兩個鐘.', ['ji']),
    ]),
    ('howmany', 'leibaak', 'neutral', ('要幾多架呀？', 'jiu3 gei2 do1 gaa3 aa3?', 'How many bikes?'), [
        ('two', '兩架，唔該。', 'loeng5 gaa3, m4 goi1.', 'Two, please.', True, 'back', ['loeng', 'mgoi']),
        ('one', '一架就得。', 'jat1 gaa3 zau6 dak1.', 'Just one.', True, 'back', ['jat']),
        ('cold', '好凍呀。', 'hou2 dung3 aa3.', 'It’s cold.', False, 'He asked how many bikes (幾多架). Say 兩架 (two) or 一架 (one).', ['dung']),
    ]),
    ('back', 'leibaak', 'neutral', ('記得五點前還車呀！', 'gei3 dak1 ng5 dim2 cin4 waan4 ce1 aa3!', 'Remember to bring them back before five!'), [
        ('ok', '好，五點前還。', 'hou2, ng5 dim2 cin4 waan4.', 'OK, back before five.', True, 'pay', ['ng', 'dim']),
        ('fine', '冇問題！', 'mou5 man6 tai4!', 'No problem!', True, 'pay', ['moumantai']),
        ('tomorrow', '聽日見！', 'ting1 jat6 gin3!', 'See you tomorrow!', False, 'Before five today (五點前)! 聽日 means tomorrow.', ['tingjat']),
    ]),
    ('pay', 'leibaak', 'happy', ('一共六十蚊。', 'jat1 gung6 luk6 sap6 man1.', 'Sixty dollars altogether.'), [
        ('here', '畀你，唔該。', 'bei2 nei5, m4 goi1.', 'Here you go, thanks.', True, 'bye', ['mgoi']),
        ('octopus', '用八達通得唔得呀？', 'jung6 baat3 daat6 tung1 dak1 m4 dak1 aa3?', 'Can I pay by Octopus?', True, 'bye', ['jung', 'baatdaattung']),
        ('cheap', '太平喇！', 'taai3 peng4 laa3!', 'That’s too cheap!', False, '太平 means “too cheap”! Just pay: 畀你 (here you go).', ['peng']),
    ]),
    ('bye', 'leibaak', 'waving', ('慢慢踩，小心啲呀！', 'maan6 maan2 caai2, siu2 sam1 di1 aa3!', 'Ride slowly, and be careful!'), None),
])

mission('hotDayBeach', 'hotDayBeach', 'beach-hot-day', 'A Hot Day at the Beach', 'beach',
        'Cool down with a drink at Ah Ching’s beach kiosk and chat about the heat.', 'Beginner', 'u10-l2',
        ['jit', 'dung', 'gui', 'seoi2', 'leng'],
        'Talking about the weather and how you feel, buying drinks, and taking advice. Uses Unit 10 (Feelings).',
        'Stay cool! You had a sunny chat at the beach in Cantonese.', [
    ('greet', 'ahching', 'waving', ('你好！今日好熱呀！', 'nei5 hou2! gam1 jat6 hou2 jit6 aa3!', 'Hi! It’s so hot today!'), [
        ('boiling', '係呀，熱死我喇！', 'hai6 aa3, jit6 sei2 ngo5 laa3!', 'Yes, I’m boiling!', True, 'drink', ['hai', 'jit']),
        ('thirsty', '係呀，我好口渴。', 'hai6 aa3, ngo5 hou2 hau2 hot3.', 'Yes, I’m really thirsty.', True, 'drink', ['hai']),
        ('cold', '今日好凍呀。', 'gam1 jat6 hou2 dung3 aa3.', 'It’s cold today.', False, '凍 means cold! On a day this hot, say 好熱 (really hot).', ['dung']),
    ]),
    ('drink', 'ahching', 'happy', ('飲啲嘢凍下啦！要咩呀？', 'jam2 di1 je5 dung3 haa5 laa1! jiu3 me1 aa3?', 'Have a drink to cool down! What would you like?'), [
        ('water', '一支水，唔該。', 'jat1 zi1 seoi2, m4 goi1.', 'A bottle of water, please.', True, 'swim', ['jat', 'seoi2', 'mgoi']),
        ('soda', '兩罐汽水。', 'loeng5 gun3 hei3 seoi2.', 'Two cans of soft drink.', True, 'swim', ['loeng']),
        ('hottea', '一杯熱奶茶。', 'jat1 bui1 jit6 naai5 caa4.', 'A hot milk tea.', False, 'A hot milk tea on a day like this? Try something cold: 一支水 (a bottle of water).', ['jit', 'naaicaa']),
    ]),
    ('swim', 'ahching', 'neutral', ('你今日落唔落水呀？', 'nei5 gam1 jat6 lok6 m4 lok6 seoi2 aa3?', 'Are you going in the water today?'), [
        ('yes', '落呀！個海好靚。', 'lok6 aa3! go3 hoi2 hou2 leng3.', 'Yes! The sea is beautiful.', True, 'sun', ['leng']),
        ('tired', '唔落喇，我好攰。', 'm4 lok6 laa3, ngo5 hou2 gui6.', 'No, I’m too tired.', True, 'sun', ['gui']),
        ('eaten', '我食咗飯喇。', 'ngo5 sik6 zo2 faan6 laa3.', 'I’ve eaten already.', False, 'She asked if you’re going in the water (落唔落水). Answer 落 (yes) or 唔落 (no).', ['sik', 'zo']),
    ]),
    ('sun', 'ahching', 'happy', ('記得搽太陽油呀！', 'gei3 dak1 caa4 taai3 joeng4 jau4 aa3!', 'Remember to put on sunscreen!'), [
        ('thanks', '好，多謝提醒！', 'hou2, do1 ze6 tai4 sing2!', 'OK, thanks for the reminder!', True, 'bye', ['doze']),
        ('sell', '你有冇太陽油賣呀？', 'nei5 jau5 mou5 taai3 joeng4 jau4 maai6 aa3?', 'Do you sell sunscreen?', True, 'bye', ['jau', 'mou', 'maai6']),
        ('cold', '我好凍。', 'ngo5 hou2 dung3.', 'I’m cold.', False, '凍 means cold, not likely today! She’s reminding you about sunscreen. Say 好，多謝!', ['dung']),
    ]),
    ('bye', 'ahching', 'waving', ('玩得開心啲呀！拜拜！', 'waan2 dak1 hoi1 sam1 di1 aa3! baai1 baai3!', 'Have fun! Bye!'), None),
])

mission('toTheTop', 'toTheTop', 'hiking-to-the-top', 'To the Top', 'hiking',
        'Ask Mei Je the way to the top of the hill, and how far it is.', 'Beginner', 'u9-l4',
        ['bindou', 'zikhang', 'zyun', 'jyun', 'kan', 'gui'],
        'Asking the way, understanding directions, near and far, and saying how you feel. Uses Unit 9 (Getting around) and Unit 10 (Feelings).',
        'You made it! You asked the way on a hiking trail in Cantonese.', [
    ('greet', 'meije', 'waving', ('早晨！你都嚟行山呀？', 'zou2 san4! nei5 dou1 lai4 haang4 saan1 aa3?', 'Morning! You’re out hiking too?'), [
        ('yes', '係呀！早晨！', 'hai6 aa3! zou2 san4!', 'Yes! Good morning!', True, 'way', ['hai', 'zousan']),
        ('first', '係呀，第一次嚟。', 'hai6 aa3, dai6 jat1 ci3 lai4.', 'Yes, it’s my first time here.', True, 'way', ['hai', 'lai']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’ve only just met! Say 早晨 (good morning) back.', ['baaibaai']),
    ]),
    ('way', 'meije', 'neutral', ('你想去邊度呀？', 'nei5 soeng2 heoi3 bin1 dou6 aa3?', 'Where are you heading?'), [
        ('top', '我想去山頂。', 'ngo5 soeng2 heoi3 saan1 deng2.', 'I want to get to the top.', True, 'directions', ['heoi']),
        ('where', '請問山頂喺邊度呀？', 'cing2 man6 saan1 deng2 hai2 bin1 dou6 aa3?', 'Excuse me, where’s the top?', True, 'directions', ['hai2', 'bindou']),
        ('eat', '我想食飯。', 'ngo5 soeng2 sik6 faan6.', 'I want to eat.', False, 'She asked where you’re heading (去邊度). Say 我想去山頂 (I want to get to the top).', ['sik', 'faan']),
    ]),
    ('directions', 'meije', 'happy', ('一直行，然後轉左。', 'jat1 zik6 haang4, jin4 hau6 zyun3 zo2.', 'Go straight on, then turn left.'), [
        ('gotit', '一直行，轉左。明白，多謝！', 'jat1 zik6 haang4, zyun3 zo2. ming4 baak6, do1 ze6!', 'Straight on, then left. Got it, thanks!', True, 'tired', ['zikhang', 'zyun', 'doze']),
        ('far', '遠唔遠呀？', 'jyun5 m4 jyun5 aa3?', 'Is it far?', True, 'far', ['jyun']),
        ('right', '轉右？', 'zyun3 jau6?', 'Turn right?', False, 'She said 轉左 (turn left), not 轉右 (turn right)!', ['zyun']),
    ]),
    ('far', 'meije', 'neutral', ('唔係好遠，行半個鐘就到。', 'm4 hai6 hou2 jyun5, haang4 bun3 go3 zung1 zau6 dou3.', 'Not very far, about half an hour’s walk.'), [
        ('thanks', '好，多謝！', 'hou2, do1 ze6!', 'OK, thanks!', True, 'tired', ['doze']),
        ('close', '半個鐘？好近呀！', 'bun3 go3 zung1? hou2 kan5 aa3!', 'Half an hour? That’s close!', True, 'tired', ['bun', 'kan']),
        ('veryfar', '好遠呀！', 'hou2 jyun5 aa3!', 'That’s so far!', False, 'She said it’s not very far (唔係好遠), just half an hour.', ['jyun']),
    ]),
    ('tired', 'meije', 'happy', ('你攰唔攰呀？飲啲水先啦。', 'nei5 gui6 m4 gui6 aa3? jam2 di1 seoi2 sin1 laa1.', 'Are you tired? Have some water first.'), [
        ('little', '有少少攰，多謝！', 'jau5 siu2 siu2 gui6, do1 ze6!', 'A little tired, thanks!', True, 'bye', ['siusiu', 'gui', 'doze']),
        ('happy', '唔攰，我好開心！', 'm4 gui6, ngo5 hou2 hoi1 sam1!', 'Not tired, I’m really happy!', True, 'bye', ['gui', 'hoisam']),
        ('bill', '唔該，埋單。', 'm4 goi1, maai4 daan1.', 'The bill, please.', False, 'You’re on a hill, not in a restaurant! She asked if you’re tired (攰唔攰).', ['maaidaan']),
    ]),
    ('bye', 'meije', 'waving', ('加油！山頂見！', 'gaa1 jau2! saan1 deng2 gin3!', 'Keep going! See you at the top!'), None),
])

# ── Original maps: the missions that were listed as coming soon ───────
mission('meetSomeone', 'meetSomeone', 'cafe-meet-someone', 'Meet Someone', 'cafe',
        'Ling wants to get to know her new regular. Tell her about yourself.', 'Absolute beginner', 'u2-l2',
        ['ngo', 'giu', 'meng', 'hai', 'mhai', 'baaibaai'],
        'Giving your name, saying nice to meet you, and answering yes/no questions about yourself. Uses Unit 2 (Me and you).',
        'Lovely! You and Ling are on first-name terms now.', [
    ('name', 'ling', 'happy', ('你好！你成日嚟，你叫咩名呀？', 'nei5 hou2! nei5 seng4 jat6 lai4, nei5 giu3 me1 meng2 aa3?', 'Hi! You come here all the time. What’s your name?'), [
        ('ming', '我叫阿明。', 'ngo5 giu3 aa3 ming4.', 'I’m Ah Ming.', True, 'nice', ['ngo', 'giu', 'aaming']),
        ('you', '我叫阿明，你呢？', 'ngo5 giu3 aa3 ming4, nei5 ne1?', 'I’m Ah Ming. And you?', True, 'nice', ['ngo', 'giu', 'aaming', 'nei']),
        ('tea', '我要奶茶。', 'ngo5 jiu3 naai5 caa4.', 'I’d like a milk tea.', False, 'She asked your name (咩名). Say 我叫… (I’m called…).', ['jiu', 'naaicaa']),
    ]),
    ('nice', 'ling', 'happy', ('我叫阿玲，好高興認識你！', 'ngo5 giu3 aa3 ling1, hou2 gou1 hing3 jing6 sik1 nei5!', 'I’m Ling. Nice to meet you!'), [
        ('metoo', '我都好高興認識你！', 'ngo5 dou1 hou2 gou1 hing3 jing6 sik1 nei5!', 'Nice to meet you too!', True, 'student', ['ngo', 'dou', 'nei']),
        ('thanks', '多謝！', 'do1 ze6!', 'Thank you!', True, 'student', ['doze']),
        ('mgoi', '唔該！', 'm4 goi1!', 'Thanks! (for a service)', False, '唔該 is thanks for a service. To “nice to meet you”, reply 我都好高興認識你 (nice to meet you too).', ['mgoi']),
    ]),
    ('student', 'ling', 'neutral', ('你係唔係學生呀？', 'nei5 hai6 m4 hai6 hok6 saang1 aa3?', 'Are you a student?'), [
        ('yes', '係呀，我係學生。', 'hai6 aa3, ngo5 hai6 hok6 saang1.', 'Yes, I’m a student.', True, 'later', ['hai', 'ngo']),
        ('no', '唔係，我係老師。', 'm4 hai6, ngo5 hai6 lou5 si1.', 'No, I’m a teacher.', True, 'later', ['mhai', 'hai', 'ngo']),
        ('keoi', '佢係學生。', 'keoi5 hai6 hok6 saang1.', 'He’s a student.', False, '佢 means he or she. She asked about you (你): answer 我係… (I am…).', ['keoi', 'hai']),
    ]),
    ('later', 'ling', 'happy', ('咁下次見啦！', 'gam2 haa6 ci3 gin3 laa1!', 'See you next time, then!'), [
        ('bye', '好呀，拜拜！', 'hou2 aa3, baai1 baai3!', 'Sure, bye!', True, 'bye', ['hou', 'baaibaai']),
        ('seeyou', '下次見！', 'haa6 ci3 gin3!', 'See you next time!', True, 'bye', ['gin']),
        ('morning', '早晨！', 'zou2 san4!', 'Good morning!', False, 'You’re leaving now! Say 拜拜 (bye) or 下次見 (see you next time).', ['zousan']),
    ]),
    ('bye', 'ling', 'waving', ('拜拜！慢慢行！', 'baai1 baai3! maan6 maan2 haang4!', 'Bye! Take care!'), None),
])

mission('whosWho', 'whosWho', 'office-whos-who', 'Who’s Who', 'office',
        'Kit introduces you to people in the office.', 'Beginner', 'u6-l1',
        ['keoi', 'hai', 'bingo', 'sik1', 'neihou'],
        'Being introduced, asking who someone is, and greeting colleagues. Uses Unit 2 (Me and you) and Unit 6 (Asking questions).',
        'Great! Now you know who’s who in the office.', [
    ('intro', 'kit', 'happy', ('嚟，我介紹啲同事畀你識。', 'lai4, ngo5 gaai3 siu6 di1 tung4 si6 bei2 nei5 sik1.', 'Come on, let me introduce you to some colleagues.'), [
        ('please', '好呀，唔該！', 'hou2 aa3, m4 goi1!', 'Great, thanks!', True, 'manager', ['hou', 'mgoi']),
        ('ok', '好呀！', 'hou2 aa3!', 'Sure!', True, 'manager', ['hou']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You’re not leaving yet! He’s offering to introduce you. Say 好呀 (sure).', ['baaibaai']),
    ]),
    ('manager', 'kit', 'neutral', ('佢係我哋經理，陳小姐。', 'keoi5 hai6 ngo5 dei6 ging1 lei5, can4 siu2 ze2.', 'She’s our manager, Miss Chan.'), [
        ('hello', '陳小姐，你好！', 'can4 siu2 ze2, nei5 hou2!', 'Hello, Miss Chan!', True, 'know', ['neihou']),
        ('really', '佢係經理呀？', 'keoi5 hai6 ging1 lei5 aa3?', 'She’s the manager?', True, 'know', ['keoi', 'hai']),
        ('mum', '佢係我媽媽。', 'keoi5 hai6 ngo5 maa4 maa1.', 'She’s my mum.', False, 'That says she’s your mum! She’s the manager (經理). Greet her: 陳小姐，你好!', ['maamaa']),
    ]),
    ('know', 'kit', 'neutral', ('你識唔識佢呀？', 'nei5 sik1 m4 sik1 keoi5 aa3?', 'Do you know him?'), [
        ('who', '唔識，佢係邊個呀？', 'm4 sik1, keoi5 hai6 bin1 go3 aa3?', 'No, who is he?', True, 'wai', ['sik1', 'keoi', 'bingo']),
        ('yes', '識呀，佢係阿偉。', 'sik1 aa3, keoi5 hai6 aa3 wai5.', 'Yes, that’s Ah Wai.', True, 'wai', ['sik1', 'keoi']),
        ('me', '佢係我。', 'keoi5 hai6 ngo5.', 'He is me.', False, 'That says “he is me”! He asked if you know him: 識 (yes) or 唔識 (no).', ['keoi', 'ngo']),
    ]),
    ('wai', 'kit', 'happy', ('佢係阿偉，佢好好人㗎。', 'keoi5 hai6 aa3 wai5, keoi5 hou2 hou2 jan4 gaa3.', 'That’s Ah Wai. He’s really nice.'), [
        ('hello', '你好，阿偉！', 'nei5 hou2, aa3 wai5!', 'Hi, Ah Wai!', True, 'bye', ['neihou']),
        ('thanks', '多謝你，阿傑！', 'do1 ze6 nei5, aa3 git6!', 'Thanks, Kit!', True, 'bye', ['doze']),
        ('ling', '早晨，阿玲！', 'zou2 san4, aa3 ling1!', 'Morning, Ling!', False, 'This is Ah Wai (阿偉), not Ling! Say 你好，阿偉!', ['zousan']),
    ]),
    ('bye', 'kit', 'waving', ('唔使客氣！有咩唔明就問我啦！', 'm4 sai2 haak3 hei3! jau5 me1 m4 ming4 zau6 man6 ngo5 laa1!', 'You’re welcome! Ask me if there’s anything you’re not sure about!'), None),
])

mission('lunchPlans', 'lunchPlans', 'office-lunch-plans', 'Lunch Plans', 'office',
        'Decide with Kit where to get lunch, and when to meet.', 'Beginner', 'u4-l4',
        ['sik', 'min', 'faan', 'housik', 'dim', 'bun'],
        'Agreeing to plans, choosing food, and setting a time. Uses Unit 4 (Food and drink) and Unit 7 (Days and time).',
        'Enjoy lunch! You made plans with Kit in Cantonese.', [
    ('lunch', 'kit', 'happy', ('一陣一齊食晏呀？', 'jat1 zan6 jat1 cai4 sik6 aan3 aa3?', 'Want to grab lunch together later?'), [
        ('yes', '好呀！', 'hou2 aa3!', 'Sure!', True, 'food', ['hou']),
        ('where', '好呀，去邊度食呀？', 'hou2 aa3, heoi3 bin1 dou6 sik6 aa3?', 'Sure, where shall we eat?', True, 'food', ['hou', 'heoi', 'bindou', 'sik']),
        ('eaten', '食咗喇。', 'sik6 zo2 laa3.', 'I’ve eaten.', False, 'It isn’t lunchtime yet! He means later (一陣). Say 好呀 (sure).', ['sik', 'zo']),
    ]),
    ('food', 'kit', 'neutral', ('你想食麵定食飯呀？', 'nei5 soeng2 sik6 min6 ding6 sik6 faan6 aa3?', 'Do you fancy noodles or rice?'), [
        ('noodles', '食麵啦。', 'sik6 min6 laa1.', 'Noodles.', True, 'place', ['sik', 'min']),
        ('rice', '食飯啦。', 'sik6 faan6 laa1.', 'Rice.', True, 'place', ['sik', 'faan']),
        ('tea', '奶茶。', 'naai5 caa4.', 'Milk tea.', False, 'That’s a drink. He asked noodles (麵) or rice (飯).', ['naaicaa']),
    ]),
    ('place', 'kit', 'happy', ('樓下茶餐廳好好食㗎！', 'lau4 haa6 caa4 caan1 teng1 hou2 hou2 sik6 gaa3!', 'The café downstairs is really good!'), [
        ('there', '好呀，去嗰度啦！', 'hou2 aa3, heoi3 go2 dou6 laa1!', 'Great, let’s go there!', True, 'time', ['heoi', 'godou']),
        ('like', '我都鍾意嗰度！', 'ngo5 dou1 zung1 ji3 go2 dou6!', 'I like it there too!', True, 'time', ['zungji', 'godou']),
        ('expensive', '好貴呀！', 'hou2 gwai3 aa3!', 'It’s so expensive!', False, 'He hasn’t said anything about the price. He said it’s really good (好好食). Say 好呀!', ['gwai']),
    ]),
    ('time', 'kit', 'neutral', ('十二點半樓下見，好唔好？', 'sap6 ji6 dim2 bun3 lau4 haa6 gin3, hou2 m4 hou2?', 'Meet downstairs at half past twelve, OK?'), [
        ('ok', '好，十二點半見！', 'hou2, sap6 ji6 dim2 bun3 gin3!', 'OK, see you at half past twelve!', True, 'bye', ['dim', 'bun', 'gin']),
        ('one', '一點得唔得呀？', 'jat1 dim2 dak1 m4 dak1 aa3?', 'How about one o’clock?', True, 'one', ['jat', 'dim']),
        ('tomorrow', '聽日見！', 'ting1 jat6 gin3!', 'See you tomorrow!', False, 'He means today at half past twelve, not tomorrow (聽日).', ['tingjat']),
    ]),
    ('one', 'kit', 'happy', ('得！咁一點見啦！', 'dak1! gam2 jat1 dim2 gin3 laa1!', 'Sure! See you at one, then!'), None),
    ('bye', 'kit', 'waving', ('一陣見！', 'jat1 zan6 gin3!', 'See you later!'), None),
])


def ts_str(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


def write(spec):
    file, name, mid, title, loc, desc, diff, lesson, req, comment, done, steps = spec
    lines = ["import { WorldMission } from '../../types';", '', '/**', f' * Mission: {title}. {comment}',
             ' * DRAFT: all Cantonese here needs native-speaker review. Generated from scripts/mission-specs.py.', ' */',
             f'export const {name}: WorldMission = {{',
             f'  id: {ts_str(mid)},', f'  title: {ts_str(title)},', f'  locationId: {ts_str(loc)},',
             f'  description: {ts_str(desc)},', f'  difficulty: {ts_str(diff)},', f'  recommendedLessonId: {ts_str(lesson)},',
             f'  requiredVocabularyIds: [{", ".join(ts_str(w) for w in req)}],', f'  startNodeId: {ts_str(steps[0][0])},',
             f'  completionMessage: {ts_str(done)},', "  review: 'draft',", '  nodes: {']
    for sid, speaker, expr, line, choices in steps:
        key = sid if sid.isidentifier() else ts_str(sid)
        lines.append(f'    {key}: {{')
        lines.append(f'      id: {ts_str(sid)},')
        lines.append(f'      speakerId: {ts_str(speaker)},')
        if expr: lines.append(f'      expression: {ts_str(expr)},')
        lines.append(f'      line: {{ cantonese: {ts_str(line[0])}, jyutping: {ts_str(line[1])}, english: {ts_str(line[2])} }},')
        if choices is None:
            lines.append('      isTerminal: true,')
        else:
            lines.append('      choices: [')
            for cid, can, jp, en, ok, nxt, words in choices:
                lines.append('        {')
                lines.append(f'          id: {ts_str(sid + "-" + cid)},')
                lines.append(f'          cantonese: {ts_str(can)},')
                lines.append(f'          jyutping: {ts_str(jp)},')
                lines.append(f'          english: {ts_str(en)},')
                lines.append(f'          isAppropriate: {"true" if ok else "false"},')
                lines.append(f'          {"nextNodeId" if ok else "feedback"}: {ts_str(nxt)},')
                if words: lines.append(f'          wordIds: [{", ".join(ts_str(w) for w in words)}],')
                lines.append('        },')
            lines.append('      ],')
        lines.append('    },')
    lines += ['  },', '};', '']
    with open(os.path.join(OUT, f'{file}.ts'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('\n'.join(lines))


if __name__ == '__main__':
    for spec in M:
        write(spec)
    print(json.dumps([[s[0], s[1], s[4]] for s in M]))
