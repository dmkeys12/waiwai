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


# ── Units 11-15: second visits at existing places ────────────────────
mission('rainOnTheTrail', 'rainOnTheTrail', 'hiking-rain-on-the-trail', 'Rain on the Trail', 'hiking',
        'Check the weather with Mei Je before you set off, and get ready for rain.', 'Beginner', 'u11-l2',
        ['tinhei', 'lokjyu', 'ze', 'daai3', 'geidak', 'houtin'],
        'Asking about the weather, talking about rain and umbrellas, and taking advice. Uses Unit 11 (Weather).',
        'Stay dry! You talked about the weather on the trail in Cantonese.', [
    ('greet', 'meije', 'waving', ('早晨！今日行山呀？', 'zou2 san4! gam1 jat6 haang4 saan1 aa3?', 'Morning! Hiking today?'), [
        ('yes', '係呀！今日天氣點呀？', 'hai6 aa3! gam1 jat6 tin1 hei3 dim2 aa3?', 'Yes! What’s the weather like today?', True, 'weather', ['hai', 'gamjat', 'tinhei', 'dimHow']),
        ('top', '係呀，我想行上山頂。', 'hai6 aa3, ngo5 soeng2 haang4 soeng5 saan1 deng2.', 'Yes, I want to walk up to the top.', True, 'weather', ['hai']),
        ('noodles', '我要一碗麵。', 'ngo5 jiu3 jat1 wun2 min6.', 'I’d like a bowl of noodles.', False, 'This isn’t a noodle shop! She asked if you’re hiking (行山). Say 係呀 (yes).', ['jiu', 'min']),
    ]),
    ('weather', 'meije', 'neutral', ('而家好天，但係晏啲會落雨。', 'ji4 gaa1 hou2 tin1, daan6 hai6 aan3 di1 wui5 lok6 jyu5.', 'It’s sunny now, but it’ll rain later.'), [
        ('really', '真係？會唔會落好大雨呀？', 'zan1 hai6? wui5 m4 wui5 lok6 hou2 daai6 jyu5 aa3?', 'Really? Will it rain hard?', True, 'umbrella', ['wui', 'lokjyu', 'daai']),
        ('ok', '好，我會早啲落山。', 'hou2, ngo5 wui5 zou2 di1 lok6 saan1.', 'OK, I’ll come down early.', True, 'umbrella', ['hou', 'wui']),
        ('hot', '今日好熱呀。', 'gam1 jat6 hou2 jit6 aa3.', 'It’s really hot today.', False, 'She’s warning you about rain (落雨) later. Ask 會唔會落好大雨呀？ (will it rain hard?)', ['gamjat', 'jit']),
    ]),
    ('umbrella', 'meije', 'confused', ('你有冇帶遮呀？', 'nei5 jau5 mou5 daai3 ze1 aa3?', 'Did you bring an umbrella?'), [
        ('have', '有呀，喺我個袋度。', 'jau5 aa3, hai2 ngo5 go3 doi2 dou6.', 'Yes, it’s in my bag.', True, 'tip', ['jau', 'hai2']),
        ('forgot', '冇呀，我唔記得帶。', 'mou5 aa3, ngo5 m4 gei3 dak1 daai3.', 'No, I forgot to bring one.', True, 'sell', ['mou', 'geidak', 'daai3']),
        ('wet', '我好濕。', 'ngo5 hou2 sap1.', 'I’m soaked.', False, 'It isn’t raining yet! She asked if you brought an umbrella (帶遮). Answer 有 (yes) or 冇 (no).', ['sapWet']),
    ]),
    ('sell', 'meije', 'happy', ('唔緊要，我呢度有遮賣，五十蚊。', 'm4 gan2 jiu3, ngo5 ni1 dou6 jau5 ze1 maai6, ng5 sap6 man1.', 'Never mind, I sell umbrellas here, fifty dollars.'), [
        ('buy', '好，我買一把，唔該。', 'hou2, ngo5 maai5 jat1 baa2, m4 goi1.', 'Great, I’ll buy one, thanks.', True, 'tip', ['hou', 'maai5', 'mgoi']),
        ('octopus', '用八達通得唔得呀？', 'jung6 baat3 daat6 tung1 dak1 m4 dak1 aa3?', 'Can I pay with Octopus?', True, 'tip', ['jung', 'baatdaattung']),
        ('sorry', '對唔住！', 'deoi3 m4 zyu6!', 'Sorry!', False, 'No need to apologise! She’s offering an umbrella for 五十蚊. Say 好，我買一把 (OK, I’ll buy one).', ['deoimzyu']),
    ]),
    ('tip', 'meije', 'neutral', ('記得帶多啲水，山頂好熱㗎。', 'gei3 dak1 daai3 do1 di1 seoi2, saan1 deng2 hou2 jit6 gaa3.', 'Remember to bring plenty of water, it’s hot at the top.'), [
        ('thanks', '好，多謝你！', 'hou2, do1 ze6 nei5!', 'OK, thank you!', True, 'bye', ['hou', 'doze']),
        ('twobottles', '我帶咗兩支水。', 'ngo5 daai3 zo2 loeng5 zi1 seoi2.', 'I’ve brought two bottles of water.', True, 'bye', ['daai3', 'zo', 'loeng', 'seoi2']),
        ('cold', '冬天好凍。', 'dung1 tin1 hou2 dung3.', 'Winter is really cold.', False, 'It isn’t winter! She’s reminding you to bring water (記得帶水). Say 好，多謝你！', ['dungtin', 'dung']),
    ]),
    ('bye', 'meije', 'waving', ('小心啲呀！拜拜！', 'siu2 sam1 di1 aa3! baai1 baai3!', 'Take care! Bye!'), None),
])

mission('typhoonWarning', 'typhoonWarning', 'pier-typhoon-warning', 'Typhoon Warning', 'pier',
        'A typhoon is coming. Find out from Cheung Saang whether the ferries are running.', 'Beginner', 'u11-l3',
        ['daafung', 'fung', 'tingjat', 'msai', 'gung', 'ukkei'],
        'Understanding a typhoon warning, asking about tomorrow, and making a new plan. Uses Unit 11 (Weather).',
        'Stay safe! You handled a typhoon day in Cantonese.', [
    ('greet', 'cheungsaang', 'neutral', ('對唔住，今日冇船喇，打風呀！', 'deoi3 m4 zyu6, gam1 jat6 mou5 syun4 laa3, daa2 fung1 aa3!', 'Sorry, no ferries today, there’s a typhoon!'), [
        ('really', '真係？風好大呀？', 'zan1 hai6? fung1 hou2 daai6 aa3?', 'Really? Is the wind really strong?', True, 'signal', ['fung', 'hou', 'daai']),
        ('oh', '哦，打風呀。', 'o4, daa2 fung1 aa3.', 'Oh, a typhoon.', True, 'signal', ['daafung']),
        ('ticket', '我要兩張飛。', 'ngo5 jiu3 loeng5 zoeng1 fei1.', 'I’d like two tickets.', False, 'There are no ferries today (冇船)! Ask about the typhoon instead: 風好大呀？', ['jiu', 'loeng']),
    ]),
    ('signal', 'cheungsaang', 'neutral', ('係呀，掛咗八號風球。', 'hai6 aa3, gwaa3 zo2 baat3 hou6 fung1 kau4.', 'Yes, the Number 8 signal is up.'), [
        ('tomorrow', '聽日有冇船呀？', 'ting1 jat6 jau5 mou5 syun4 aa3?', 'Will there be ferries tomorrow?', True, 'tomorrow', ['tingjat', 'jau', 'mou']),
        ('when', '幾時停風呀？', 'gei2 si4 ting4 fung1 aa3?', 'When will the wind stop?', True, 'tomorrow', ['geisi', 'ting', 'fung']),
        ('sunny', '今日好天。', 'gam1 jat6 hou2 tin1.', 'It’s sunny today.', False, 'Not with a Number 8 typhoon signal! Ask about tomorrow: 聽日有冇船呀？', ['gamjat', 'houtin']),
    ]),
    ('tomorrow', 'cheungsaang', 'happy', ('聽日應該好返，有船㗎。', 'ting1 jat6 jing1 goi1 hou2 faan1, jau5 syun4 gaa3.', 'It should be better tomorrow, there’ll be ferries.'), [
        ('great', '好呀！我聽日再嚟。', 'hou2 aa3! ngo5 ting1 jat6 zoi3 lai4.', 'Great! I’ll come back tomorrow.', True, 'home', ['hou', 'tingjat', 'lai']),
        ('time', '聽日幾點有船呀？', 'ting1 jat6 gei2 dim2 jau5 syun4 aa3?', 'What time are the ferries tomorrow?', True, 'home', ['tingjat', 'gei', 'dim', 'jau']),
        ('yesterday', '我琴日去咗。', 'ngo5 kam4 jat6 heoi3 zo2.', 'I went yesterday.', False, 'He’s talking about tomorrow (聽日). Say 我聽日再嚟 (I’ll come back tomorrow).', ['kamjat', 'zo']),
    ]),
    ('home', 'cheungsaang', 'happy', ('快啲返屋企啦，今日唔使返工㗎！', 'faai3 di1 faan1 uk1 kei2 laa1, gam1 jat6 m4 sai2 faan1 gung1 gaa3!', 'Hurry home, no work today!'), [
        ('home', '係呀，我而家返屋企。', 'hai6 aa3, ngo5 ji4 gaa1 faan1 uk1 kei2.', 'Yes, I’m going home now.', True, 'bye', ['hai', 'jigaa', 'faan1', 'ukkei']),
        ('nowork', '好呀，唔使返工！', 'hou2 aa3, m4 sai2 faan1 gung1!', 'Great, no work!', True, 'bye', ['hou', 'msai', 'gung']),
        ('beach', '我想去沙灘。', 'ngo5 soeng2 heoi3 saa1 taan1.', 'I want to go to the beach.', False, 'Not in a typhoon! He says go home (返屋企). Say 我而家返屋企.', ['heoi']),
    ]),
    ('bye', 'cheungsaang', 'waving', ('小心呀！聽日見！', 'siu2 sam1 aa3! ting1 jat6 gin3!', 'Be careful! See you tomorrow!'), None),
])

mission('aBadCold', 'aBadCold', 'pharmacy-bad-cold', 'A Bad Cold', 'pharmacy',
        'Tell Wong Saang about your cold, and find out how often to take the medicine.', 'Beginner', 'u12-l3',
        ['gammou', 'kat', 'faatsiu', 'joekMed', 'muijat', 'ci'],
        'Describing cold symptoms, buying medicine, and understanding how to take it. Uses Unit 12 (Health).',
        'Feel better soon! You bought cold medicine in Cantonese.', [
    ('greet', 'wongsaang', 'waving', ('你好！有咩幫到你呀？', 'nei5 hou2! jau5 me1 bong1 dou2 nei5 aa3?', 'Hello! How can I help?'), [
        ('cold', '我感冒咗。', 'ngo5 gam2 mou6 zo2.', 'I’ve caught a cold.', True, 'symptoms', ['ngo', 'gammou', 'zo']),
        ('medicine', '有冇感冒藥呀？', 'jau5 mou5 gam2 mou6 joek6 aa3?', 'Do you have cold medicine?', True, 'symptoms', ['jau', 'mou', 'gammou', 'joekMed']),
        ('hello', '你好！拜拜！', 'nei5 hou2! baai1 baai3!', 'Hello! Bye!', False, 'Don’t leave yet! Tell him what’s wrong: 我感冒咗 (I’ve caught a cold).', ['neihou', 'baaibaai']),
    ]),
    ('symptoms', 'wongsaang', 'confused', ('有冇咳呀？有冇發燒呀？', 'jau5 mou5 kat1 aa3? jau5 mou5 faat3 siu1 aa3?', 'Are you coughing? Do you have a fever?'), [
        ('cough', '好咳，但係冇發燒。', 'hou2 kat1, daan6 hai6 mou5 faat3 siu1.', 'I’m coughing a lot, but no fever.', True, 'medicine', ['kat', 'mou', 'faatsiu']),
        ('nose', '冇咳，但係我流鼻水。', 'mou5 kat1, daan6 hai6 ngo5 lau4 bei6 seoi2.', 'No cough, but I have a runny nose.', True, 'medicine', ['mou', 'kat', 'laubeiseoi']),
        ('happy', '我好開心！', 'ngo5 hou2 hoi1 sam1!', 'I’m really happy!', False, 'He’s asking about a cough (咳) and a fever (發燒). Tell him how you feel: 好咳 (coughing a lot).', ['hoisam']),
    ]),
    ('medicine', 'wongsaang', 'neutral', ('食呢隻藥啦，每日三次，食飯之後食。', 'sik6 ni1 zek3 joek6 laa1, mui5 jat6 saam1 ci3, sik6 faan6 zi1 hau6 sik6.', 'Take this medicine, three times a day, after meals.'), [
        ('three', '每日三次，好。', 'mui5 jat6 saam1 ci3, hou2.', 'Three times a day, OK.', True, 'pay', ['muijat', 'saam', 'ci', 'hou']),
        ('how', '一次食幾多粒呀？', 'jat1 ci3 sik6 gei2 do1 nap1 aa3?', 'How many tablets each time?', True, 'pay', ['jat', 'ci', 'sik', 'geido']),
        ('ten', '每日十次？', 'mui5 jat6 sap6 ci3?', 'Ten times a day?', False, 'Not ten! He said 三次 (three times) a day.', ['muijat', 'sap', 'ci']),
    ]),
    ('pay', 'wongsaang', 'happy', ('六十蚊。記得多啲休息呀！', 'luk6 sap6 man1. gei3 dak1 do1 di1 jau1 sik1 aa3!', 'Sixty dollars. Remember to get plenty of rest!'), [
        ('octopus', '好，我用八達通。', 'hou2, ngo5 jung6 baat3 daat6 tung1.', 'OK, I’ll pay by Octopus.', True, 'bye', ['hou', 'jung', 'baatdaattung']),
        ('thanks', '知道，唔該晒！', 'zi1 dou3, m4 goi1 saai3!', 'Got it, thanks so much!', True, 'bye', ['mgoi']),
        ('run', '我去踢波。', 'ngo5 heoi3 tek3 bo1.', 'I’m going to play football.', False, 'He just told you to rest (休息)! Say 唔該晒 and pay.', ['tekbo']),
    ]),
    ('bye', 'wongsaang', 'waving', ('拜拜！快啲好返啦！', 'baai1 baai3! faai3 di1 hou2 faan1 laa1!', 'Bye! Get well soon!'), None),
])

mission('grandmasSoup', 'grandmasSoup', 'family-grandmas-soup', 'Grandma’s Soup', 'family',
        'Grandma can hear you coughing. Tell her how you feel, and let her look after you.', 'Beginner', 'u12-l4',
        ['kat', 'gammou', 'jausik', 'faai', 'di', 'syufuk'],
        'Saying how you feel, accepting care, and saying you’re getting better. Uses Unit 12 (Health).',
        'You’re in good hands! You chatted with Grandma about your cold in Cantonese.', [
    ('greet', 'grandma', 'confused', ('乖孫，你做咩咳成咁呀？', 'gwaai1 syun1, nei5 zou6 me1 kat1 seng4 gam3 aa3?', 'Sweetheart, why are you coughing so much?'), [
        ('cold', '嫲嫲，我感冒咗。', 'maa4 maa4, ngo5 gam2 mou6 zo2.', 'Grandma, I’ve caught a cold.', True, 'fever', ['gammou', 'zo']),
        ('unwell', '我唔舒服。', 'ngo5 m4 syu1 fuk6.', 'I don’t feel well.', True, 'fever', ['m', 'syufuk']),
        ('hungry', '我食咗飯喇。', 'ngo5 sik6 zo2 faan6 laa3.', 'I’ve already eaten.', False, 'She asked about your cough (咳). Tell her: 我感冒咗 (I’ve caught a cold).', ['sik', 'zo', 'faan']),
    ]),
    ('fever', 'grandma', 'neutral', ('有冇發燒呀？等嫲嫲摸下。', 'jau5 mou5 faat3 siu1 aa3? dang2 maa4 maa4 mo2 haa5.', 'Do you have a fever? Let Grandma feel.'), [
        ('little', '有少少。', 'jau5 siu2 siu2.', 'A little.', True, 'soup', ['jau', 'siusiu']),
        ('no', '冇呀，只係好攰。', 'mou5 aa3, zi2 hai6 hou2 gui6.', 'No, I’m just really tired.', True, 'soup', ['mou', 'gui']),
        ('hand', '我隻手好痛。', 'ngo5 zek3 sau2 hou2 tung3.', 'My hand really hurts.', False, 'She asked about a fever (發燒), not your hand. Answer 有少少 (a little) or 冇呀 (no).', ['sauHand', 'tungPain']),
    ]),
    ('soup', 'grandma', 'happy', ('嫲嫲煲咗湯，飲碗湯先啦！', 'maa4 maa4 bou1 zo2 tong1, jam2 wun2 tong1 sin1 laa1!', 'Grandma’s made soup, have a bowl first!'), [
        ('thanks', '多謝嫲嫲！好香呀！', 'do1 ze6 maa4 maa4! hou2 hoeng1 aa3!', 'Thank you, Grandma! It smells great!', True, 'rest', ['doze']),
        ('yum', '好呀，好好飲！', 'hou2 aa3, hou2 hou2 jam2!', 'Yes please, it’s delicious!', True, 'rest', ['hou', 'jam']),
        ('iced', '我要凍奶茶。', 'ngo5 jiu3 dung3 naai5 caa4.', 'I’d like an iced milk tea.', False, 'Not with a cold! Grandma made you soup. Say 多謝嫲嫲！', ['jiu', 'dung', 'naaicaa']),
    ]),
    ('rest', 'grandma', 'neutral', ('飲完湯就去休息，唔好玩電話喇！', 'jam2 jyun4 tong1 zau6 heoi3 jau1 sik1, m4 hou2 waan2 din6 waa2 laa3!', 'After your soup, go and rest. No playing on your phone!'), [
        ('ok', '好，我去休息。', 'hou2, ngo5 heoi3 jau1 sik1.', 'OK, I’ll go and rest.', True, 'bye', ['hou', 'heoi', 'jausik']),
        ('better', '我已經好返啲喇。', 'ngo5 ji5 ging1 hou2 faan1 di1 laa3.', 'I’m already a bit better.', True, 'bye', ['hou', 'faan1', 'di']),
        ('football', '我想去踢波。', 'ngo5 soeng2 heoi3 tek3 bo1.', 'I want to go and play football.', False, 'Grandma says rest (休息)! Say 好，我去休息.', ['tekbo']),
    ]),
    ('bye', 'grandma', 'happy', ('乖！快啲好返啦！', 'gwaai1! faai3 di1 hou2 faan1 laa1!', 'Good! Get well soon!'), None),
])

mission('morningExercise', 'morningExercise', 'park-morning-exercise', 'Morning Exercise', 'park',
        'Chan Baak is doing his morning exercises. Chat about the sports and music you like.', 'Beginner', 'u13-l2',
        ['zungji', 'wandung', 'jamngok', 'zeoi', 'tekbo', 'haangsaan'],
        'Saying what you like and what you like most, and asking about other people’s hobbies. Uses Unit 13 (Hobbies).',
        'Great chat! You talked about your hobbies with Chan Baak in Cantonese.', [
    ('greet', 'chanbaak', 'waving', ('早晨！你都嚟做運動呀？', 'zou2 san4! nei5 dou1 lai4 zou6 wan6 dung6 aa3?', 'Morning! Are you here to exercise too?'), [
        ('yes', '係呀，我中意做運動。', 'hai6 aa3, ngo5 zung1 ji3 zou6 wan6 dung6.', 'Yes, I like doing exercise.', True, 'which', ['hai', 'zungji', 'zou', 'wandung']),
        ('walk', '我嚟行下。', 'ngo5 lai4 haang4 haa5.', 'I’ve come for a walk.', True, 'which', ['lai']),
        ('cold', '我感冒咗。', 'ngo5 gam2 mou6 zo2.', 'I’ve caught a cold.', False, 'Then you should be resting! He asked if you’re here to exercise (做運動). Say 係呀 (yes).', ['gammou']),
    ]),
    ('which', 'chanbaak', 'happy', ('你最中意咩運動呀？', 'nei5 zeoi3 zung1 ji3 me1 wan6 dung6 aa3?', 'What’s your favourite sport?'), [
        ('hiking', '我最中意行山。', 'ngo5 zeoi3 zung1 ji3 haang4 saan1.', 'Hiking is my favourite.', True, 'taichi', ['zeoi', 'zungji', 'haangsaan']),
        ('football', '我最中意踢波。', 'ngo5 zeoi3 zung1 ji3 tek3 bo1.', 'Football is my favourite.', True, 'taichi', ['zeoi', 'zungji', 'tekbo']),
        ('eggtart', '我最中意蛋撻。', 'ngo5 zeoi3 zung1 ji3 daan6 taat1.', 'Egg tarts are my favourite.', False, 'Egg tarts aren’t a sport! He asked about your favourite sport (運動). Try 我最中意行山.', ['zeoi', 'zungji', 'daantaat']),
    ]),
    ('taichi', 'chanbaak', 'neutral', ('我每朝都打太極，聽住音樂打。', 'ngo5 mui5 ziu1 dou1 daa2 taai3 gik6, teng1 zyu6 jam1 ngok6 daa2.', 'I do tai chi every morning, listening to music.'), [
        ('music', '你中意咩音樂呀？', 'nei5 zung1 ji3 me1 jam1 ngok6 aa3?', 'What music do you like?', True, 'music', ['nei', 'zungji', 'jamngok']),
        ('clever', '你好叻呀！', 'nei5 hou2 lek1 aa3!', 'You’re so good at it!', True, 'music', ['hou', 'lek']),
        ('weather', '今日落雨。', 'gam1 jat6 lok6 jyu5.', 'It’s raining today.', False, 'It isn’t raining, he’s out exercising! Ask about his music: 你中意咩音樂呀？', ['lokjyu']),
    ]),
    ('music', 'chanbaak', 'happy', ('我中意粵曲！你識唔識唱歌呀？', 'ngo5 zung1 ji3 jyut6 kuk1! nei5 sik1 m4 sik1 coeng3 go1 aa3?', 'I love Cantonese opera! Can you sing?'), [
        ('no', '我唔識唱歌，但係我中意聽歌。', 'ngo5 m4 sik1 coeng3 go1, daan6 hai6 ngo5 zung1 ji3 teng1 go1.', 'I can’t sing, but I like listening to music.', True, 'bye', ['m', 'sik1', 'coenggo', 'tenggo']),
        ('little', '識少少。', 'sik1 siu2 siu2.', 'A little.', True, 'bye', ['sik1', 'siusiu']),
        ('medicine', '每日三次。', 'mui5 jat6 saam1 ci3.', 'Three times a day.', False, 'That’s how to take medicine! He asked if you can sing (識唔識唱歌). Answer 識 or 唔識.', ['muijat', 'ci']),
    ]),
    ('bye', 'chanbaak', 'waving', ('聽朝一齊做運動啦！拜拜！', 'ting1 ziu1 jat1 cai4 zou6 wan6 dung6 laa1! baai1 baai3!', 'Let’s exercise together tomorrow morning! Bye!'), None),
])

mission('weekendRide', 'weekendRide', 'bikes-weekend-ride', 'A Weekend Ride', 'bikes',
        'Rent bikes for you and a friend, and chat with Lei Baak about your weekends.', 'Beginner', 'u13-l4',
        ['zaumut', 'sengjat', 'pangjau', 'tungWith', 'loeng', 'zungji'],
        'Talking about who you’re with, how often you do things, and what you do at weekends. Uses Unit 13 (Hobbies).',
        'Enjoy the ride! You chatted about weekends with Lei Baak in Cantonese.', [
    ('greet', 'leibaak', 'waving', ('又係你呀！今日幾多位呀？', 'jau6 hai6 nei5 aa3! gam1 jat6 gei2 do1 wai2 aa3?', 'You again! How many of you today?'), [
        ('two', '兩個人，我同朋友。', 'loeng5 go3 jan4, ngo5 tung4 pang4 jau5.', 'Two, my friend and me.', True, 'often', ['loeng', 'go', 'jan', 'tungWith', 'pangjau']),
        ('three', '三個，我同兩個朋友。', 'saam1 go3, ngo5 tung4 loeng5 go3 pang4 jau5.', 'Three, me and two friends.', True, 'often', ['saam', 'go', 'tungWith', 'pangjau']),
        ('fever', '我有發燒。', 'ngo5 jau5 faat3 siu1.', 'I have a fever.', False, 'Then don’t ride a bike! He asked how many people (幾多位). Say 兩個人 (two people).', ['faatsiu']),
    ]),
    ('often', 'leibaak', 'happy', ('你哋成日踩單車㗎？', 'nei5 dei6 seng4 jat6 caai2 daan1 ce1 gaa3?', 'Do you often go cycling?'), [
        ('weekends', '係呀，我哋週末成日嚟。', 'hai6 aa3, ngo5 dei6 zau1 mut6 seng4 jat6 lai4.', 'Yes, we often come at weekends.', True, 'hobbies', ['hai', 'ngodei', 'zaumut', 'sengjat', 'lai']),
        ('first', '唔係，第一次嚟。', 'm4 hai6, dai6 jat1 ci3 lai4.', 'No, it’s our first time.', True, 'hobbies', ['mhai', 'jat', 'ci', 'lai']),
        ('rain', '聽日會落雨。', 'ting1 jat6 wui5 lok6 jyu5.', 'It’ll rain tomorrow.', False, 'He asked if you often cycle (成日). Say 係呀，我哋週末成日嚟 (yes, we often come at weekends).', ['tingjat', 'lokjyu']),
    ]),
    ('hobbies', 'leibaak', 'neutral', ('週末除咗踩單車，仲中意做咩呀？', 'zau1 mut6 ceoi4 zo2 caai2 daan1 ce1, zung6 zung1 ji3 zou6 me1 aa3?', 'Apart from cycling, what else do you like doing at weekends?'), [
        ('hike', '我哋都中意行山。', 'ngo5 dei6 dou1 zung1 ji3 haang4 saan1.', 'We like hiking too.', True, 'bikes', ['ngodei', 'dou', 'zungji', 'haangsaan']),
        ('film', '我中意睇戲。', 'ngo5 zung1 ji3 tai2 hei3.', 'I like watching films.', True, 'bikes', ['zungji', 'tai', 'hei']),
        ('pharmacy', '藥房喺邊度呀？', 'joek6 fong4 hai2 bin1 dou6 aa3?', 'Where’s the pharmacy?', False, 'He asked what else you like doing at weekends. Try 我中意睇戲 (I like watching films).', ['joekfong']),
    ]),
    ('bikes', 'leibaak', 'happy', ('好！兩架單車，一個鐘六十蚊。', 'hou2! loeng5 gaa3 daan1 ce1, jat1 go3 zung1 luk6 sap6 man1.', 'Right! Two bikes, sixty dollars an hour.'), [
        ('two', '好，我哋要兩個鐘。', 'hou2, ngo5 dei6 jiu3 loeng5 go3 zung1.', 'OK, we’ll have them for two hours.', True, 'bye', ['hou', 'ngodei', 'jiu', 'loeng']),
        ('octopus', '用八達通，唔該。', 'jung6 baat3 daat6 tung1, m4 goi1.', 'By Octopus, please.', True, 'bye', ['jung', 'baatdaattung', 'mgoi']),
        ('free', '唔使錢？', 'm4 sai2 cin2?', 'It’s free?', False, 'Not free! It’s 六十蚊 an hour. Say how long you want: 我哋要兩個鐘.', ['msai', 'cin']),
    ]),
    ('bye', 'leibaak', 'waving', ('玩得開心啲！拜拜！', 'waan2 dak1 hoi1 sam1 di1! baai1 baai3!', 'Have fun! Bye!'), None),
])

mission('dinnerPlans', 'dinnerPlans', 'home-dinner-plans', 'Dinner Plans', 'home',
        'Ah Yan invites you to dinner, but you’re busy. Find another day that works.', 'Beginner', 'u14-l3',
        ['dak', 'haan', 'haaci', 'goi', 'ganjiu', 'jatcai'],
        'Turning down an invitation politely, suggesting another day, and agreeing a time. Uses Unit 14 (Making plans).',
        'It’s a date! You made dinner plans with Ah Yan in Cantonese.', [
    ('invite', 'ahyan', 'waving', ('喂！星期五一齊食飯，得唔得閒呀？', 'wai3! sing1 kei4 ng5 jat1 cai4 sik6 faan6, dak1 m4 dak1 haan4 aa3?', 'Hey! Dinner together on Friday, are you free?'), [
        ('busy', '對唔住，星期五我唔得閒。', 'deoi3 m4 zyu6, sing1 kei4 ng5 ngo5 m4 dak1 haan4.', 'Sorry, I’m busy on Friday.', True, 'change', ['deoimzyu', 'singkei', 'ng', 'm', 'dak', 'haan']),
        ('maybe', '星期五我可能要返工。', 'sing1 kei4 ng5 ngo5 ho2 nang4 jiu3 faan1 gung1.', 'I might have to work on Friday.', True, 'change', ['singkei', 'ng', 'honang', 'faan1', 'gung']),
        ('pharmacy', '每日三次。', 'mui5 jat6 saam1 ci3.', 'Three times a day.', False, 'She’s inviting you to dinner on Friday! Say 對唔住，星期五我唔得閒 (sorry, I’m busy on Friday).', ['muijat', 'ci']),
    ]),
    ('change', 'ahyan', 'neutral', ('唔緊要！咁改星期六得唔得呀？', 'm4 gan2 jiu3! gam2 goi2 sing1 kei4 luk6 dak1 m4 dak1 aa3?', 'Never mind! How about Saturday instead?'), [
        ('ok', '得！星期六我得閒。', 'dak1! sing1 kei4 luk6 ngo5 dak1 haan4.', 'Yes! I’m free on Saturday.', True, 'time', ['dak', 'singkei', 'luk', 'haan']),
        ('great', '好呀，星期六一齊食飯！', 'hou2 aa3, sing1 kei4 luk6 jat1 cai4 sik6 faan6!', 'Great, dinner together on Saturday!', True, 'time', ['hou', 'singkei', 'luk', 'jatcai', 'sik', 'faan']),
        ('never', '下次啦。', 'haa6 ci3 laa1.', 'Next time.', False, 'She’s already offering another day! Saturday (星期六) works, so say 得！星期六我得閒.', ['haaci', 'laa']),
    ]),
    ('time', 'ahyan', 'happy', ('好！我哋約幾點呀？', 'hou2! ngo5 dei6 joek3 gei2 dim2 aa3?', 'Great! What time shall we meet?'), [
        ('seven', '七點得唔得呀？', 'cat1 dim2 dak1 m4 dak1 aa3?', 'Is seven OK?', True, 'where', ['cat', 'dim', 'dak']),
        ('sixhalf', '六點半啦。', 'luk6 dim2 bun3 laa1.', 'Let’s say half past six.', True, 'where', ['luk', 'dim', 'bun', 'laa']),
        ('yesterday', '琴日。', 'kam4 jat6.', 'Yesterday.', False, 'Saturday hasn’t happened yet! She asked what time (幾點). Try 七點得唔得呀？', ['kamjat']),
    ]),
    ('where', 'ahyan', 'neutral', ('我喺樓下門口等你，好唔好？', 'ngo5 hai2 lau4 haa6 mun4 hau2 dang2 nei5, hou2 m4 hou2?', 'I’ll wait for you at the entrance downstairs, OK?'), [
        ('good', '好，門口見！', 'hou2, mun4 hau2 gin3!', 'OK, see you at the entrance!', True, 'bye', ['hou', 'munhau', 'gin']),
        ('call', '好，到咗我打俾你。', 'hou2, dou3 zo2 ngo5 daa2 bei2 nei5.', 'OK, I’ll call you when I arrive.', True, 'bye', ['hou', 'douArrive', 'zo', 'daa', 'bei']),
        ('busy2', '我唔得閒。', 'ngo5 m4 dak1 haan4.', 'I’m busy.', False, 'You just said you’re free on Saturday! Agree to meet: 好，門口見！', ['m', 'dak', 'haan']),
    ]),
    ('bye', 'ahyan', 'waving', ('好呀！星期六見！', 'hou2 aa3! sing1 kei4 luk6 gin3!', 'Great! See you on Saturday!'), None),
])

mission('bookATable', 'bookATable', 'dimsum-book-a-table', 'Book a Table', 'dimsum',
        'Phone Leung Je to book a table for yum cha with your friends.', 'Beginner', 'u14-l4',
        ['dinwaa', 'dak', 'jatzan', 'singkei', 'go', 'jan'],
        'Making a booking on the phone: the day, the time, how many people, and your name. Uses Unit 14 (Making plans).',
        'Booked! You reserved a table on the phone in Cantonese.', [
    ('greet', 'leungje', 'neutral', ('喂，你好，金龍酒樓。', 'wai2, nei5 hou2, gam1 lung4 zau2 lau4.', 'Hello, Golden Dragon Restaurant.'), [
        ('book', '你好，我想訂枱。', 'nei5 hou2, ngo5 soeng2 deng6 toi2.', 'Hello, I’d like to book a table.', True, 'when', ['neihou']),
        ('book2', '唔該，我想訂位飲茶。', 'm4 goi1, ngo5 soeng2 deng6 wai2 jam2 caa4.', 'Hi, I’d like to book for yum cha.', True, 'when', ['mgoi', 'jam', 'caa']),
        ('bye', '拜拜！', 'baai1 baai3!', 'Bye!', False, 'You only just called! Say why: 我想訂枱 (I’d like to book a table).', ['baaibaai']),
    ]),
    ('when', 'leungje', 'neutral', ('好呀，邊日呀？幾點呀？', 'hou2 aa3, bin1 jat6 aa3? gei2 dim2 aa3?', 'Sure, which day? What time?'), [
        ('sunday', '星期日，十一點。', 'sing1 kei4 jat6, sap6 jat1 dim2.', 'Sunday, at eleven.', True, 'people', ['singkei', 'jatDay', 'sap', 'jat', 'dim']),
        ('saturday', '星期六，十二點半，得唔得呀？', 'sing1 kei4 luk6, sap6 ji6 dim2 bun3, dak1 m4 dak1 aa3?', 'Saturday at half past twelve, is that OK?', True, 'people', ['singkei', 'luk', 'dim', 'bun', 'dak']),
        ('yesterday', '琴日。', 'kam4 jat6.', 'Yesterday.', False, 'You can’t book for yesterday! Say a day and time, like 星期日，十一點.', ['kamjat']),
    ]),
    ('people', 'leungje', 'confused', ('幾多位呀？', 'gei2 do1 wai2 aa3?', 'How many people?'), [
        ('four', '四個人。', 'sei3 go3 jan4.', 'Four people.', True, 'name', ['sei', 'go', 'jan']),
        ('six', '六位，唔該。', 'luk6 wai2, m4 goi1.', 'Six, please.', True, 'name', ['luk', 'mgoi']),
        ('money', '一百蚊。', 'jat1 baak3 man1.', 'A hundred dollars.', False, 'That’s a price. She asked how many people (幾多位). Say 四個人 (four people).', ['baak', 'man']),
    ]),
    ('name', 'leungje', 'neutral', ('冇問題。你貴姓呀？', 'mou5 man6 tai4. nei5 gwai3 sing3 aa3?', 'No problem. What’s your surname?'), [
        ('chan', '我姓陳。', 'ngo5 sing3 can4.', 'My surname is Chan.', True, 'confirm', ['ngo']),
        ('wong', '姓黃，唔該。', 'sing3 wong4, m4 goi1.', 'Wong, thanks.', True, 'confirm', ['mgoi']),
        ('ask', '我問下我朋友。', 'ngo5 man6 haa5 ngo5 pang4 jau5.', 'I’ll ask my friend.', False, 'She only needs your surname (貴姓) for the booking. Say 我姓陳 (my surname is Chan).', ['manAsk', 'pangjau']),
    ]),
    ('confirm', 'leungje', 'happy', ('好，幫你訂咗喇。到時見！', 'hou2, bong1 nei5 deng6 zo2 laa3. dou3 si4 gin3!', 'Done, you’re booked. See you then!'), [
        ('thanks', '唔該晒！拜拜！', 'm4 goi1 saai3! baai1 baai3!', 'Thanks so much! Bye!', True, 'bye', ['mgoi', 'baaibaai']),
        ('see', '好，到時見！', 'hou2, dou3 si4 gin3!', 'Great, see you then!', True, 'bye', ['hou', 'gin']),
        ('sorry', '對唔住，我唔得閒。', 'deoi3 m4 zyu6, ngo5 m4 dak1 haan4.', 'Sorry, I’m busy.', False, 'But you just booked! Say 唔該晒 (thanks so much) to finish the call.', ['deoimzyu', 'dak', 'haan']),
    ]),
    ('bye', 'leungje', 'waving', ('拜拜！', 'baai1 baai3!', 'Bye!'), None),
])

mission('salonSmallTalk', 'salonSmallTalk', 'salon-small-talk', 'Salon Small Talk', 'salon',
        'Ah Man chats while she cuts your hair: what did you do at the weekend, and how was it?', 'Beginner', 'u15-l4',
        ['zaumut', 'zo', 'gokdak', 'houwaan', 'mouliu', 'kammaan'],
        'Talking about what you did, and saying what you thought of it. Uses Unit 15 (Looking back).',
        'Looking good! You made small talk at the salon in Cantonese.', [
    ('greet', 'ahman', 'happy', ('坐低啦！你週末做咗啲咩呀？', 'co5 dai1 laa1! nei5 zau1 mut6 zou6 zo2 di1 me1 aa3?', 'Have a seat! What did you get up to at the weekend?'), [
        ('hiking', '我去咗行山。', 'ngo5 heoi3 zo2 haang4 saan1.', 'I went hiking.', True, 'howwas', ['heoi', 'zo', 'haangsaan']),
        ('friends', '我同朋友去咗睇戲。', 'ngo5 tung4 pang4 jau5 heoi3 zo2 tai2 hei3.', 'I went to see a film with friends.', True, 'howwas', ['tungWith', 'pangjau', 'heoi', 'zo', 'tai', 'hei']),
        ('will', '我聽日去行山。', 'ngo5 ting1 jat6 heoi3 haang4 saan1.', 'I’m going hiking tomorrow.', False, 'She asked about last weekend (做咗), so use 咗: 我去咗行山 (I went hiking).', ['tingjat', 'haangsaan']),
    ]),
    ('howwas', 'ahman', 'neutral', ('你覺得點呀？', 'nei5 gok3 dak1 dim2 aa3?', 'How was it?'), [
        ('fun', '好好玩！', 'hou2 hou2 waan2!', 'Really fun!', True, 'night', ['hou', 'houwaan']),
        ('boring', '有啲無聊。', 'jau5 di1 mou4 liu4.', 'A bit boring.', True, 'night', ['jau', 'di', 'mouliu']),
        ('short', '剪短啲，唔該。', 'zin2 dyun2 di1, m4 goi1.', 'A bit shorter, please.', False, 'She’s not asking about your hair yet! She asked how your weekend was (覺得點). Say 好好玩！', ['di', 'mgoi']),
    ]),
    ('night', 'ahman', 'happy', ('我琴晚去咗食火鍋，食到好飽！你食過火鍋未呀？', 'ngo5 kam4 maan5 heoi3 zo2 sik6 fo2 wo1, sik6 dou3 hou2 baau2! nei5 sik6 gwo3 fo2 wo1 mei6 aa3?', 'I had hotpot last night, I’m so full! Have you ever had hotpot?'), [
        ('yes', '食過！我覺得好好食。', 'sik6 gwo3! ngo5 gok3 dak1 hou2 hou2 sik6.', 'Yes! I thought it was delicious.', True, 'hair', ['sik', 'gwo', 'gokdak', 'housik']),
        ('never', '未食過呀。', 'mei6 sik6 gwo3 aa3.', 'I’ve never had it.', True, 'hair', ['mei', 'sik', 'gwo']),
        ('breakfast', '我已經食咗早餐。', 'ngo5 ji5 ging1 sik6 zo2 zou2 caan1.', 'I’ve already had breakfast.', False, 'She asked if you’ve EVER had hotpot (食過). Answer 食過 (yes) or 未食過 (never).', ['jiging', 'zoucaan']),
    ]),
    ('hair', 'ahman', 'neutral', ('好，剪好喇！你覺得點呀？', 'hou2, zin2 hou2 laa3! nei5 gok3 dak1 dim2 aa3?', 'There, all done! What do you think?'), [
        ('love', '好靚呀！多謝！', 'hou2 leng3 aa3! do1 ze6!', 'It looks great! Thanks!', True, 'bye', ['hou', 'leng', 'doze']),
        ('good', '我覺得好好，唔該晒！', 'ngo5 gok3 dak1 hou2 hou2, m4 goi1 saai3!', 'I think it’s great, thanks so much!', True, 'bye', ['gokdak', 'hou', 'mgoi']),
        ('boring2', '好無聊。', 'hou2 mou4 liu4.', 'Really boring.', False, 'That’s a bit rude about a new haircut! Try 好靚呀！ (it looks great!)', ['mouliu']),
    ]),
    ('bye', 'ahman', 'waving', ('多謝！下次見！', 'do1 ze6! haa6 ci3 gin3!', 'Thanks! See you next time!'), None),
])

mission('backFromHoliday', 'backFromHoliday', 'market-back-from-holiday', 'Back from Holiday', 'market',
        'Jan Je hasn’t seen you for a while. Tell her where you’ve been.', 'Beginner', 'u15-l2',
        ['gwo', 'jatbun', 'zo', 'ci', 'soeng', 'houwaan'],
        'Saying where you went and where you’ve been before, with 咗 and 過. Uses Unit 15 (Looking back).',
        'Welcome back! You told Jan Je about your trip in Cantonese.', [
    ('greet', 'janje', 'waving', ('嘩，好耐冇見！你去咗邊度呀？', 'waa3, hou2 noi6 mou5 gin3! nei5 heoi3 zo2 bin1 dou6 aa3?', 'Wow, long time no see! Where did you go?'), [
        ('japan', '我去咗日本。', 'ngo5 heoi3 zo2 jat6 bun2.', 'I went to Japan.', True, 'before', ['heoi', 'zo', 'jatbun']),
        ('uk', '上個星期我返咗英國。', 'soeng6 go3 sing1 kei4 ngo5 faan1 zo2 jing1 gwok3.', 'Last week I went back to the UK.', True, 'before', ['soeng', 'go', 'singkei', 'faan1', 'zo', 'jinggwok']),
        ('apples', '我要兩個蘋果。', 'ngo5 jiu3 loeng5 go3 ping4 gwo2.', 'I’d like two apples.', False, 'She hasn’t seen you for ages and asked where you went (去咗邊度). Tell her: 我去咗日本.', ['jiu', 'loeng']),
    ]),
    ('before', 'janje', 'happy', ('好呀！你以前去過未呀？', 'hou2 aa3! nei5 ji5 cin4 heoi3 gwo3 mei6 aa3?', 'Lovely! Had you been before?'), [
        ('twice', '去過兩次。', 'heoi3 gwo3 loeng5 ci3.', 'I’ve been twice.', True, 'howwas', ['heoi', 'gwo', 'loeng', 'ci']),
        ('first', '未去過，第一次。', 'mei6 heoi3 gwo3, dai6 jat1 ci3.', 'Never, it was my first time.', True, 'howwas', ['mei', 'heoi', 'gwo', 'jat', 'ci']),
        ('tomorrow', '聽日去。', 'ting1 jat6 heoi3.', 'Going tomorrow.', False, 'You’ve just come back! She asked if you’d been before (去過). Answer 去過 or 未去過.', ['tingjat', 'heoi']),
    ]),
    ('howwas', 'janje', 'neutral', ('好唔好玩呀？', 'hou2 m4 hou2 waan2 aa3?', 'Was it fun?'), [
        ('fun', '好好玩！', 'hou2 hou2 waan2!', 'Really fun!', True, 'food', ['hou', 'houwaan']),
        ('cold', '好玩，但係好凍！', 'hou2 waan2, daan6 hai6 hou2 dung3!', 'Fun, but really cold!', True, 'food', ['houwaan', 'dung']),
        ('sick', '我感冒咗。', 'ngo5 gam2 mou6 zo2.', 'I’ve caught a cold.', False, 'Oh no! But she asked if it was fun (好唔好玩). Say 好好玩！', ['gammou']),
    ]),
    ('food', 'janje', 'happy', ('我都未去過！你今日要啲咩呀？', 'ngo5 dou1 mei6 heoi3 gwo3! nei5 gam1 jat6 jiu3 di1 me1 aa3?', 'I’ve never been! What would you like today?'), [
        ('oranges', '我要三個橙，唔該。', 'ngo5 jiu3 saam1 go3 caang2, m4 goi1.', 'Three oranges, please.', True, 'bye', ['jiu', 'saam', 'go', 'mgoi']),
        ('apples', '兩個蘋果，唔該。', 'loeng5 go3 ping4 gwo2, m4 goi1.', 'Two apples, please.', True, 'bye', ['loeng', 'go', 'mgoi']),
        ('hiking', '我中意行山。', 'ngo5 zung1 ji3 haang4 saan1.', 'I like hiking.', False, 'She asked what you’d like to buy (要啲咩). Try 我要三個橙 (three oranges).', ['zungji', 'haangsaan']),
    ]),
    ('bye', 'janje', 'waving', ('多謝！下次再講日本嘅嘢俾我聽呀！', 'do1 ze6! haa6 ci3 zoi3 gong2 jat6 bun2 ge3 je5 bei2 ngo5 teng1 aa3!', 'Thanks! Tell me more about Japan next time!'), None),
])


# ── Units 16-18 (Section 6, Day to day) ────────────────────────────
mission('morningRush', 'morningRush', 'cafe-morning-rush', 'Morning Rush', 'cafe',
        'It’s early and Ling’s café is busy. Grab a coffee and chat about your day.', 'Beginner', 'u16-l4',
        ['ziuzou', 'heisan', 'tungsoeng', 'fonggung', 'zouEarly', 'soengWant'],
        'Talking about your routine: when you get up, how you get to work, when you finish. Uses Unit 16 (My day).',
        'Have a good day! You chatted about your routine in Cantonese.', [
    ('greet', 'ling', 'waving', ('早晨！咁早嘅？', 'zou2 san4! gam3 zou2 ge2?', 'Morning! You’re early!'), [
        ('early', '係呀，我今日七點起身。', 'hai6 aa3, ngo5 gam1 jat6 cat1 dim2 hei2 san1.', 'Yes, I got up at seven today.', True, 'coffee', ['hai', 'gamjat', 'cat', 'dim', 'heisan']),
        ('always', '我朝早通常好早。', 'ngo5 ziu1 zou2 tung1 soeng4 hou2 zou2.', 'I’m usually early in the mornings.', True, 'coffee', ['ziuzou', 'tungsoeng', 'zouEarly']),
        ('night', '我夜晚瞓覺。', 'ngo5 je6 maan5 fan3 gaau3.', 'I sleep at night.', False, 'She said you’re early (咁早). Say when you got up: 我七點起身.', ['jemaan', 'fangaau']),
    ]),
    ('coffee', 'ling', 'happy', ('想飲咩呀？', 'soeng2 jam2 me1 aa3?', 'What would you like to drink?'), [
        ('coffee', '我想要一杯咖啡，攞走。', 'ngo5 soeng2 jiu3 jat1 bui1 gaa3 fe1, lo2 zau2.', 'I’d like a coffee, to take away.', True, 'work', ['soengWant', 'jiu', 'bui', 'gaafe', 'lozau']),
        ('tea', '一杯熱奶茶，唔該。', 'jat1 bui1 jit6 naai5 caa4, m4 goi1.', 'A hot milk tea, please.', True, 'work', ['bui', 'jit', 'naaicaa', 'mgoi']),
        ('bed', '我想瞓覺。', 'ngo5 soeng2 fan3 gaau3.', 'I want to go to sleep.', False, 'Not in the café! She asked what you’d like to drink (飲咩). Try 我想要一杯咖啡.', ['soengWant', 'fangaau']),
    ]),
    ('work', 'ling', 'neutral', ('你點樣返工㗎？', 'nei5 dim2 joeng2 faan1 gung1 gaa3?', 'How do you get to work?'), [
        ('mtr', '我通常搭地鐵。', 'ngo5 tung1 soeng4 daap3 dei6 tit3.', 'I usually take the MTR.', True, 'finish', ['tungsoeng', 'daap', 'deitit']),
        ('walk', '我有時行路，有時搭巴士。', 'ngo5 jau5 si4 haang4 lou6, jau5 si4 daap3 baa1 si2.', 'Sometimes I walk, sometimes I get the bus.', True, 'finish', ['jausi', 'haanglou', 'daap', 'baasi']),
        ('seven', '七點三個字。', 'cat1 dim2 saam1 go3 zi6.', 'Quarter past seven.', False, 'That’s a time. She asked how you get to work (點樣返工): try 我通常搭地鐵.', ['cat', 'dim', 'ziClock']),
    ]),
    ('finish', 'ling', 'happy', ('你幾點放工呀？', 'nei5 gei2 dim2 fong3 gung1 aa3?', 'What time do you finish work?'), [
        ('six', '我六點放工。', 'ngo5 luk6 dim2 fong3 gung1.', 'I finish at six.', True, 'bye', ['luk', 'dim', 'fonggung']),
        ('late', '通常好遲，九點先放工。', 'tung1 soeng4 hou2 ci4, gau2 dim2 sin1 fong3 gung1.', 'Usually late: not until nine.', True, 'bye', ['tungsoeng', 'ciLate', 'gau', 'dim', 'fonggung']),
        ('morning', '我朝早飲咖啡。', 'ngo5 ziu1 zou2 jam2 gaa3 fe1.', 'I drink coffee in the morning.', False, 'She asked when you finish work (放工). Say a time: 我六點放工.', ['ziuzou', 'gaafe']),
    ]),
    ('bye', 'ling', 'waving', ('咁晏啲見！放工嚟飲杯嘢啦！', 'gam2 aan3 di1 gin3! fong3 gung1 lai4 jam2 bui1 je5 laa1!', 'See you later then! Come for a drink after work!'), None),
])

mission('showMeAround', 'showMeAround', 'home-show-me-around', 'Show Me Around', 'home',
        'Ah Yan shows you round her flat. Find out where everything is, and say what you think.', 'Beginner', 'u17-l3',
        ['zyu', 'lau', 'ge', 'fong', 'cyufong', 'gonzeng', 'zaak'],
        'Talking about homes: rooms, floors, what you like, and where you live. Uses Unit 17 (Home).',
        'What a lovely visit! You talked about homes in Cantonese.', [
    ('greet', 'ahyan', 'waving', ('入嚟啦！呢度就係我嘅屋企。', 'jap6 lai4 laa1! ni1 dou6 zau6 hai6 ngo5 ge3 uk1 kei2.', 'Come in! This is my home.'), [
        ('lovely', '嘩，你嘅屋企好靚！', 'waa3, nei5 ge3 uk1 kei2 hou2 leng3!', 'Wow, your home is lovely!', True, 'rooms', ['ge', 'ukkei', 'leng']),
        ('clean', '好乾淨呀！', 'hou2 gon1 zeng6 aa3!', 'It’s so clean!', True, 'rooms', ['gonzeng']),
        ('bye', '我走喇。', 'ngo5 zau2 laa3.', 'I’m off now.', False, 'You’ve only just arrived! Say something nice about her home: 你嘅屋企好靚!', ['zauLeave', 'laaNow']),
    ]),
    ('rooms', 'ahyan', 'happy', ('呢間係我嘅房，廚房喺嗰度。', 'ni1 gaan1 hai6 ngo5 ge3 fong2, cyu4 fong2 hai2 go2 dou6.', 'This is my room, and the kitchen is over there.'), [
        ('kitchen', '廚房好大呀！', 'cyu4 fong2 hou2 daai6 aa3!', 'The kitchen is big!', True, 'floor', ['cyufong', 'daai']),
        ('small', '廚房有啲窄。', 'cyu4 fong2 jau5 di1 zaak3.', 'The kitchen’s a bit cramped.', True, 'floor', ['cyufong', 'di', 'zaak']),
        ('hungry', '我好肚餓。', 'ngo5 hou2 tou5 ngo6.', 'I’m really hungry.', False, 'She’s showing you the rooms. Say what you think of the kitchen: 廚房好大呀!', ['tou', 'ngoHungry']),
    ]),
    ('floor', 'ahyan', 'neutral', ('你呢？你住幾樓㗎？', 'nei5 ne1? nei5 zyu6 gei2 lau2 gaa3?', 'What about you? Which floor do you live on?'), [
        ('eight', '我住八樓。', 'ngo5 zyu6 baat3 lau2.', 'I live on the eighth floor.', True, 'neighbours', ['zyu', 'baat', 'lau']),
        ('ten', '我住十樓，好高㗎！', 'ngo5 zyu6 sap6 lau2, hou2 gou1 gaa3!', 'The tenth floor, it’s really high up!', True, 'neighbours', ['zyu', 'sap', 'lau', 'gou', 'gaa']),
        ('address', '我冇地址。', 'ngo5 mou5 dei6 zi2.', 'I don’t have an address.', False, 'She asked which floor (幾樓). Say 我住八樓 (I live on the eighth floor).', ['mou', 'deizi']),
    ]),
    ('neighbours', 'ahyan', 'confused', ('你嘅鄰居好唔好呀？', 'nei5 ge3 leon4 geoi1 hou2 m4 hou2 aa3?', 'Are your neighbours nice?'), [
        ('nice', '好好，佢哋好好人。', 'hou2 hou2, keoi5 dei6 hou2 hou2 jan4.', 'Very nice, they’re lovely people.', True, 'bye', ['keoidei', 'jan']),
        ('noisy', '麻麻哋，樓上好嘈！', 'maa4 maa4 dei2, lau4 soeng6 hou2 cou4!', 'So-so: it’s really noisy upstairs!', True, 'bye', ['maamaadei', 'lausoeng', 'cou']),
        ('new', '我部電話好新。', 'ngo5 bou6 din6 waa2 hou2 san1.', 'My phone is really new.', False, 'She asked about your neighbours (鄰居). Say what they’re like: 樓上好嘈!', ['dinwaa', 'sanNew']),
    ]),
    ('bye', 'ahyan', 'happy', ('得閒再嚟坐啦！', 'dak1 haan4 zoi3 lai4 co5 laa1!', 'Come round again when you’re free!'), None),
])

mission('tryItOn', 'tryItOn', 'clothes-try-it-on', 'Try It On', 'clothes',
        'You’ve spotted a jacket at Ah Si’s shop. Try it on, and decide if it’s right.', 'Beginner', 'u18-l1',
        ['soengWant', 'si', 'daai', 'sai', 'leng', 'zanhai'],
        'Saying what you’d like, asking to try something on, and talking about size. Uses Unit 18 (Wants).',
        'Looking good! You tried clothes on in Cantonese.', [
    ('greet', 'ahsi', 'waving', ('歡迎！想睇啲咩呀？', 'fun1 jing4! soeng2 tai2 di1 me1 aa3?', 'Welcome! What are you looking for?'), [
        ('jacket', '我想睇嗰件褸。', 'ngo5 soeng2 tai2 go2 gin6 lau1.', 'I’d like to look at that jacket.', True, 'try', ['soengWant', 'tai', 'ginItem']),
        ('top', '我想買件衫。', 'ngo5 soeng2 maai5 gin6 saam1.', 'I’d like to buy a top.', True, 'try', ['soengWant', 'maai5', 'ginItem', 'saamCloth']),
        ('leave', '我走喇。', 'ngo5 zau2 laa3.', 'I’m off now.', False, 'You’ve only just come in! Say what you’d like to look at: 我想睇嗰件褸.', ['zauLeave']),
    ]),
    ('try', 'ahsi', 'happy', ('呢件好靚㗎！想唔想試吓？', 'ni1 gin6 hou2 leng3 gaa3! soeng2 m4 soeng2 si3 haa5?', 'This one’s really nice! Would you like to try it on?'), [
        ('yes', '好呀，我想試吓。', 'hou2 aa3, ngo5 soeng2 si3 haa5.', 'Yes, I’d like to try it.', True, 'fit', ['hou', 'soengWant', 'si']),
        ('where', '好，試身室喺邊度呀？', 'hou2, si3 san1 sat1 hai2 bin1 dou6 aa3?', 'OK, where’s the fitting room?', True, 'fit', ['hou', 'hai2', 'bindou']),
        ('hungry', '我想食飯。', 'ngo5 soeng2 sik6 faan6.', 'I want to eat.', False, 'She asked if you’d like to try it on (想唔想試吓). Say 好呀，我想試吓.', ['soengWant', 'sik', 'faan']),
    ]),
    ('fit', 'ahsi', 'confused', ('點呀？啱唔啱身呀？', 'dim2 aa3? ngaam1 m4 ngaam1 san1 aa3?', 'How is it? Does it fit?'), [
        ('big', '太大喇，有冇細啲㗎？', 'taai3 daai6 laa3, jau5 mou5 sai3 di1 gaa3?', 'Too big, is there a smaller one?', True, 'smaller', ['taai', 'daai', 'laaNow', 'jau', 'mou', 'sai']),
        ('small', '有啲細，有冇大啲呀？', 'jau5 di1 sai3, jau5 mou5 daai6 di1 aa3?', 'A bit small, is there a bigger one?', True, 'smaller', ['di', 'sai', 'jau', 'mou', 'daai']),
        ('cheap', '好平呀。', 'hou2 peng4 aa3.', 'It’s really cheap.', False, 'She asked if it fits (啱唔啱身). Say it’s too big (太大喇) or a bit small (有啲細).', ['peng']),
    ]),
    ('smaller', 'ahsi', 'happy', ('有！試吓呢件啦。你著好靚！', 'jau5! si3 haa5 ni1 gin6 laa1. nei5 zoek3 hou2 leng3!', 'Yes! Try this one. It looks great on you!'), [
        ('buy', '真係好靚，我要呢件！', 'zan1 hai6 hou2 leng3, ngo5 jiu3 ni1 gin6!', 'It really is nice, I’ll take it!', True, 'bye', ['zanhai', 'leng', 'jiu', 'ni', 'ginItem']),
        ('think', '多謝，我再諗吓。', 'do1 ze6, ngo5 zoi3 nam2 haa5.', 'Thanks, I’ll think about it.', True, 'bye', ['doze', 'zoi']),
        ('old', '佢好老。', 'keoi5 hou2 lou5.', 'He’s really old.', False, '老 is for old people! She says it looks great on you. Say 真係好靚，我要呢件!', ['lou']),
    ]),
    ('bye', 'ahsi', 'waving', ('多謝晒！拜拜！', 'do1 ze6 saai3! baai1 baai3!', 'Thank you so much! Bye!'), None),
])

mission('tooExpensive', 'tooExpensive', 'electronics-too-expensive', 'Too Expensive!', 'electronics',
        'You’d like new headphones from Ah Fung, but the price is a shock. Try for a better deal.', 'Beginner', 'u18-l2',
        ['soengWant', 'taai', 'gwai', 'peng', 'laaNow', 'man'],
        'Saying what you want, reacting to prices, and asking for a cheaper one. Uses Unit 18 (Wants).',
        'Good haggling! You bargained in Cantonese.', [
    ('greet', 'ahfung', 'waving', ('你好！想買啲咩呀？', 'nei5 hou2! soeng2 maai5 di1 me1 aa3?', 'Hello! What would you like?'), [
        ('headphones', '我想買耳筒。', 'ngo5 soeng2 maai5 ji5 tung2.', 'I’d like some headphones.', True, 'price', ['soengWant', 'maai5']),
        ('look', '我想睇吓耳筒。', 'ngo5 soeng2 tai2 haa5 ji5 tung2.', 'I’d like to have a look at headphones.', True, 'price', ['soengWant', 'tai']),
        ('hello', '你好嗎？', 'nei5 hou2 maa3?', 'How are you?', False, 'He asked what you’d like to buy (想買啲咩). Say 我想買耳筒.', ['neihou']),
    ]),
    ('price', 'ahfung', 'happy', ('呢對好正㗎！一千二百蚊。', 'ni1 deoi3 hou2 zeng3 gaa3! jat1 cin1 ji6 baak3 man1.', 'These are great! Twelve hundred dollars.'), [
        ('wow', '嘩，太貴喇！', 'waa3, taai3 gwai3 laa3!', 'Wow, that’s too expensive!', True, 'cheaper', ['taai', 'gwai', 'laaNow']),
        ('somuch', '咁貴呀？', 'gam3 gwai3 aa4?', 'That much?', True, 'cheaper', ['gam', 'gwai']),
        ('thanks', '多謝晒！', 'do1 ze6 saai3!', 'Thanks so much!', False, 'Twelve hundred is a lot! React to the price: 太貴喇!', ['doze', 'saai']),
    ]),
    ('cheaper', 'ahfung', 'neutral', ('咁呢對呢？三百蚊，都好好用。', 'gam2 ni1 deoi3 ne1? saam1 baak3 man1, dou1 hou2 hou2 jung6.', 'How about these, then? Three hundred, and they’re good too.'), [
        ('try', '我可唔可以試吓呀？', 'ngo5 ho2 m4 ho2 ji5 si3 haa5 aa3?', 'Can I try them?', True, 'deal', ['si']),
        ('cheaper', '有冇再平啲㗎？', 'jau5 mou5 zoi3 peng4 di1 gaa3?', 'Anything even cheaper?', True, 'deal', ['jau', 'mou', 'zoi', 'peng', 'di', 'gaa']),
        ('tall', '佢好高。', 'keoi5 hou2 gou1.', 'He’s really tall.', False, 'He’s offering cheaper headphones for 三百蚊. Ask to try them: 我可唔可以試吓呀?', ['gou']),
    ]),
    ('deal', 'ahfung', 'happy', ('好啦，兩百八十蚊俾你，唔可以再平喇！', 'hou2 laa1, loeng5 baak3 baat3 sap6 man1 bei2 nei5, m4 ho2 ji5 zoi3 peng4 laa3!', 'OK, two hundred and eighty for you, and that’s my lowest!'), [
        ('take', '好，我要！唔該晒！', 'hou2, ngo5 jiu3! m4 goi1 saai3!', 'OK, I’ll take them! Thanks so much!', True, 'bye', ['jiu', 'mgoi', 'saai']),
        ('octopus', '好，我用八達通。', 'hou2, ngo5 jung6 baat3 daat6 tung1.', 'OK, I’ll pay by Octopus.', True, 'bye', ['jung', 'baatdaattung']),
        ('few', '我錢好少。', 'ngo5 cin2 hou2 siu2.', 'I don’t have much money.', False, 'That’s already a good deal! Say 好，我要！ to buy them.', ['cin', 'siuFew']),
    ]),
    ('bye', 'ahfung', 'waving', ('多謝幫襯！拜拜！', 'do1 ze6 bong1 can3! baai1 baai3!', 'Thanks for your custom! Bye!'), None),
])

mission('photoAlbum', 'photoAlbum', 'family-photo-album', 'The Photo Album', 'family',
        'Grandma gets out the old photo album. Talk about who’s who and what they look like.', 'Beginner', 'u18-l4',
        ['gou', 'ai', 'hausaang', 'lou', 'taufaat', 'leng'],
        'Describing people: tall or short, young or old, and their hair. Uses Unit 18 (Wants) and Unit 5 (Family and home).',
        'What lovely memories! You described your family in Cantonese.', [
    ('greet', 'grandma', 'happy', ('乖孫，嚟睇吓啲舊相！', 'gwaai1 syun1, lai4 tai2 haa5 di1 gau6 soeng2!', 'Sweetheart, come and look at these old photos!'), [
        ('yes', '好呀！呢個係邊個呀？', 'hou2 aa3! ni1 go3 hai6 bin1 go3 aa3?', 'Lovely! Who’s this?', True, 'grandpa', ['hou', 'nigo', 'hai', 'bingo']),
        ('wow', '嘩，好舊呀！', 'waa3, hou2 gau6 aa3!', 'Wow, they’re so old!', True, 'grandpa', ['gauOld']),
        ('busy', '我唔得閒。', 'ngo5 m4 dak1 haan4.', 'I’m busy.', False, 'Spend some time with Grandma! Ask who’s in the photo: 呢個係邊個呀?', ['dak', 'haan']),
    ]),
    ('grandpa', 'grandma', 'happy', ('呢個係爺爺，嗰陣時佢好後生。', 'ni1 go3 hai6 je4 je2, go2 zan6 si4 keoi5 hou2 hau6 saang1.', 'This is Grandpa, he was so young then.'), [
        ('tall', '爺爺好高呀！', 'je4 je2 hou2 gou1 aa3!', 'Grandpa was so tall!', True, 'you', ['gou']),
        ('handsome', '佢好靚仔呀！', 'keoi5 hou2 leng3 zai2 aa3!', 'He was so handsome!', True, 'you', ['leng', 'zai']),
        ('expensive', '太貴喇！', 'taai3 gwai3 laa3!', 'Too expensive!', False, 'Nothing’s for sale! Say something about Grandpa: 爺爺好高呀!', ['taai', 'gwai']),
    ]),
    ('you', 'grandma', 'neutral', ('呢個細路女係邊個，你估吓？', 'ni1 go3 sai3 lou6 neoi2 hai6 bin1 go3, nei5 gwaa2 haa5?', 'And who’s this little girl, can you guess?'), [
        ('grandma', '係你呀嫲嫲！你頭髮好長！', 'hai6 nei5 aa3 maa4 maa4! nei5 tau4 faat3 hou2 coeng4!', 'It’s you, Grandma! Your hair was so long!', True, 'now', ['hai', 'taufaat']),
        ('mum', '係媽媽？佢好矮呀！', 'hai6 maa1 maa1? keoi5 hou2 ai2 aa3!', 'Is it Mum? She was so small!', True, 'now', ['maamaa', 'ai']),
        ('time', '而家三點十分。', 'ji4 gaa1 saam1 dim2 sap6 fan1.', 'It’s ten past three.', False, 'She wants you to guess who the girl is (你估吓). Try 係你呀嫲嫲!', ['jigaa', 'fanMin']),
    ]),
    ('now', 'grandma', 'happy', ('哈哈，而家嫲嫲老喇！', 'haa1 haa1, ji4 gaa1 maa4 maa4 lou5 laa3!', 'Haha, Grandma’s old now!'), [
        ('young', '唔老呀，你好後生！', 'm4 lou5 aa3, nei5 hou2 hau6 saang1!', 'You’re not old, you look so young!', True, 'bye', ['m', 'lou', 'hausaang']),
        ('pretty', '你而家都好靚！', 'nei5 ji4 gaa1 dou1 hou2 leng3!', 'You’re still beautiful!', True, 'bye', ['jigaa', 'dou', 'leng']),
        ('agree', '係呀，好老。', 'hai6 aa3, hou2 lou5.', 'Yes, really old.', False, 'Be kind to Grandma! Tell her she looks young: 唔老呀，你好後生!', ['lou']),
    ]),
    ('bye', 'grandma', 'happy', ('乖孫，你把口真係好甜！', 'gwaai1 syun1, nei5 baa2 hau2 zan1 hai6 hou2 tim4!', 'Sweetheart, you’re such a sweet talker!'), None),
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
        if speaker == 'narrator':
            lines.append(f'      narration: {ts_str(line)},')
        else:
            lines.append(f'      line: {{ cantonese: {ts_str(line[0])}, jyutping: {ts_str(line[1])}, english: {ts_str(line[2])} }},')
        if isinstance(choices, str):
            lines.append(f'      nextNodeId: {ts_str(choices)},')
        elif choices is None:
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
