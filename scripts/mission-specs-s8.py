"""Section 8's World conversations, a weekend with Grandma (docs/section-8-conversations-plan.md):
   python scripts/mission-specs-s8.py
Same form as mission-specs-s7.py, and only writes these files. Each has something to remember from earlier on.
DRAFT: all Cantonese needs checking by a native speaker (Tiffany).
"""
import importlib.util, os, random

spec = importlib.util.spec_from_file_location('specs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mission-specs.py'))
specs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(specs)
specs.M.clear()
mission = specs.mission

AGAIN = ('唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?')
AGAIN_IDS = ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']

WHICH_DAY = [
    ('early', '九號啦，我哋早啲嚟。', 'gau2 hou6 laa1, ngo5 dei6 zou2 di1 lai4.', 'Let’s say the 9th, we’ll come early.', True, 'nine', ['gau', 'houDate', 'ngodei', 'zouEarly', 'di', 'lai']),
    ('late', '十號，夜晚六點。', 'sap6 hou6, je6 maan5 luk6 dim2.', 'The 10th, at six in the evening.', True, 'ten', ['sap', 'houDate', 'jemaan', 'luk', 'dim']),
]
RETURN = lambda nxt: [
    ('return', '來回，唔該。', 'loi4 wui4, m4 goi1.', 'Return, please.', True, nxt, ['loiwui', 'mgoi']),
    ('two', '兩張來回。', 'loeng5 zoeng1 loi4 wui4.', 'Two returns.', True, nxt, ['loeng', 'zoeng', 'loiwui']),
    ('hours', '兩個鐘頭。', 'loeng5 go3 zung1 tau4.', 'Two hours.', False, 'Cheung Saang asked one way (單程) or return (來回).', ['zungtau']),
]
LONG = lambda nxt: [
    ('days', '我哋去兩日。', 'ngo5 dei6 heoi3 loeng5 jat6.', 'We’re going for two days.', True, nxt, ['ngodei', 'heoi', 'loeng', 'jatDay']),
    ('nights', '住兩晚。', 'zyu6 loeng5 maan5.', 'We’re staying two nights.', True, nxt, ['zyu', 'loeng', 'maanNight']),
    ('tickets', '兩張機票。', 'loeng5 zoeng1 gei1 piu3.', 'Two plane tickets.', False, '幾耐 is “how long”. Say how many days: 兩日.', ['zoeng', 'geipiu']),
]
NINE = [
    ('date', '唔啱，係三月九號。', 'm4 ngaam1, hai6 saam1 jyut6 gau2 hou6.', 'No, it’s 9 March.', True, 'nineFixed', ['m', 'hai', 'saam', 'jyut', 'gau', 'houDate']),
    ('nine', '唔好意思，係九號，唔係十號。', 'm4 hou2 ji3 si1, hai6 gau2 hou6, m4 hai6 sap6 hou6.', 'Sorry, it’s the 9th, not the 10th.', True, 'nineFixed', ['mhoujisi', 'hai', 'gau', 'houDate', 'mhai', 'sap']),
    ('right', '啱喇，十號。', 'ngaam1 laa3, sap6 hou6.', 'That’s right, the 10th.', False, 'The 10th was full! Which day did you choose?', ['sap', 'houDate']),
]
TEN = [
    ('two', '唔啱，係兩張。', 'm4 ngaam1, hai6 loeng5 zoeng1.', 'No, it’s two.', True, 'tenFixed', ['m', 'hai', 'loeng', 'zoeng']),
    ('grandma', '唔好意思，我同嫲嫲，兩張呀。', 'm4 hou2 ji3 si1, ngo5 tung4 maa4 maa4, loeng5 zoeng1 aa3.', 'Sorry, it’s me and Grandma, so two.', True, 'tenFixed', ['mhoujisi', 'tungWith', 'loeng', 'zoeng']),
    ('right', '啱喇，一張。', 'ngaam1 laa3, jat1 zoeng1.', 'That’s right, one.', False, 'Don’t leave Grandma behind! How many tickets do you need?', ['jat', 'zoeng']),
]

mission('grandmasWeekend', 'grandmasWeekend', 'pier-grandmas-weekend', 'Grandma’s Weekend', 'pier',
        'Book the ferry to bring Grandma to the Island for her birthday, and make sure Cheung Saang gets it right.', 'Elementary', 'u23-l5',
        ['jyut', 'houDate', 'deng', 'zoeng', 'loiwui', 'geinoi', 'geidak', 'maanNight'],
        'Dates, booking ahead, one way or return, and spotting a mistake. Uses Unit 23 (Planning a trip).',
        'All booked! You caught the mistake, and Grandma’s going to love it.', [
    ('intro', 'narrator', None, 'You’d like to bring Grandma to the Island for her birthday, on 10 March. You ask about booking the ferry.', 'greet'),
    ('greet', 'cheungsaang', 'waving', ('你好！有咩幫到你呀？', 'nei5 hou2! jau5 me1 bong1 dou2 nei5 aa3?', 'Hello! How can I help?'), [
        ('grandma', '我想訂兩張船飛，帶嫲嫲嚟玩。', 'ngo5 soeng2 deng6 loeng5 zoeng1 syun4 fei1, daai3 maa4 maa4 lai4 waan2.', 'I’d like to book two ferry tickets, to bring Grandma for a trip.', True, 'when', ['soengWant', 'deng', 'loeng', 'zoeng', 'daai3', 'lai']),
        ('two', '你好，我想訂兩張飛。', 'nei5 hou2, ngo5 soeng2 deng6 loeng5 zoeng1 fei1.', 'Hello, I’d like to book two tickets.', True, 'when', ['neihou', 'soengWant', 'deng', 'loeng', 'zoeng']),
        ('room', '我想訂酒店。', 'ngo5 soeng2 deng6 zau2 dim3.', 'I’d like to book a hotel.', False, 'Cheung Saang sells ferry tickets! Try 我想訂兩張飛.', ['deng', 'zaudim']),
    ]),
    ('when', 'cheungsaang', 'happy', ('好呀！你哋幾多號嚟呀？', 'hou2 aa3! nei5 dei6 gei2 do1 hou6 lai4 aa3?', 'Lovely! What date are you coming?'), [
        ('date', '三月十號。', 'saam1 jyut6 sap6 hou6.', '10 March.', True, 'full', ['saam', 'jyut', 'sap', 'houDate']),
        ('birthday', '三月十號，嗰日係嫲嫲生日。', 'saam1 jyut6 sap6 hou6, go2 jat6 hai6 maa4 maa4 saang1 jat6.', '10 March, it’s Grandma’s birthday.', True, 'full', ['saam', 'jyut', 'sap', 'houDate', 'goThat', 'hai']),
        ('swap', '十月三號。', 'sap6 jyut6 saam1 hou6.', '3 October.', False, 'The month comes first in Cantonese: 10 March is 三月十號.', ['sap', 'jyut', 'saam', 'houDate']),
    ]),
    ('full', 'cheungsaang', 'neutral', ('哎呀，十號朝早冇飛喇。你哋可以九號嚟，或者十號夜晚六點嚟。', 'aai1 jaa3, sap6 hou6 ziu1 zou2 mou5 fei1 laa3. nei5 dei6 ho2 ji5 gau2 hou6 lai4, waak6 ze2 sap6 hou6 je6 maan5 luk6 dim2 lai4.', 'Oh dear, there are no tickets left for the morning of the 10th. You could come on the 9th, or at six in the evening on the 10th.'), WHICH_DAY + [
        ('again', *AGAIN, True, 'full2', AGAIN_IDS),
        ('eleven', '十一號。', 'sap6 jat1 hou6.', 'The 11th.', False, 'That’s after Grandma’s birthday! Choose 九號 (the 9th) or 十號夜晚 (the evening of the 10th).', ['sap', 'jat', 'houDate']),
    ]),
    ('full2', 'cheungsaang', 'happy', ('你哋可以九號朝早嚟，或者十號夜晚嚟。', 'nei5 dei6 ho2 ji5 gau2 hou6 ziu1 zou2 lai4, waak6 ze2 sap6 hou6 je6 maan5 lai4.', 'You could come on the morning of the 9th, or the evening of the 10th.'), WHICH_DAY + [
        ('eight', '八號。', 'baat3 hou6.', 'The 8th.', False, 'Choose 九號 (the 9th) or 十號夜晚 (the evening of the 10th).', ['baat', 'houDate']),
    ]),
    ('nine', 'cheungsaang', 'happy', ('好，九號。單程定係來回呀？', 'hou2, gau2 hou6. daan1 cing4 ding6 hai6 loi4 wui4 aa3?', 'OK, the 9th. One way or return?'), RETURN('nineLong')),
    ('nineLong', 'cheungsaang', 'neutral', ('你哋去幾耐呀？', 'nei5 dei6 heoi3 gei2 noi6 aa3?', 'How long are you going for?'), LONG('nineCheck')),
    ('nineCheck', 'cheungsaang', 'neutral', ('好，我講一次：三月十號，兩張來回，啱唔啱呀？', 'hou2, ngo5 gong2 jat1 ci3: saam1 jyut6 sap6 hou6, loeng5 zoeng1 loi4 wui4, ngaam1 m4 ngaam1 aa3?', 'OK, let me read it back: 10 March, two returns. Is that right?'), NINE + [
        ('again', *AGAIN, True, 'nineAgain', AGAIN_IDS),
    ]),
    ('nineAgain', 'cheungsaang', 'neutral', ('三月十號。兩張來回。啱唔啱呀？', 'saam1 jyut6 sap6 hou6. loeng5 zoeng1 loi4 wui4. ngaam1 m4 ngaam1 aa3?', '10 March. Two returns. Is that right?'), NINE),
    ('nineFixed', 'cheungsaang', 'happy', ('係喎，九號！唔好意思呀。朝早十點開船，記得早啲到。', 'hai6 wo3, gau2 hou6! m4 hou2 ji3 si1 aa3. ziu1 zou2 sap6 dim2 hoi1 syun4, gei3 dak1 zou2 di1 dou3.', 'Of course, the 9th! Sorry about that. It leaves at ten in the morning, so remember to get here early.'), [
        ('early', '好，我哋早啲到。', 'hou2, ngo5 dei6 zou2 di1 dou3.', 'OK, we’ll be early.', True, 'nineBye', ['hou', 'ngodei', 'zouEarly', 'di', 'douArrive']),
        ('ten', '朝早十點，記得喇。', 'ziu1 zou2 sap6 dim2, gei3 dak1 laa3.', 'Ten in the morning, I’ll remember.', True, 'nineBye', ['ziuzou', 'sap', 'dim', 'geidak', 'laaNow']),
        ('night', '夜晚十點？', 'je6 maan5 sap6 dim2?', 'Ten at night?', False, '朝早 is the morning; 夜晚 is the evening.', ['jemaan', 'sap', 'dim']),
    ]),
    ('nineBye', 'cheungsaang', 'waving', ('嫲嫲生日嗰日，你哋可以去沙灘食早餐！祝佢生日快樂！', 'maa4 maa4 saang1 jat6 go2 jat6, nei5 dei6 ho2 ji5 heoi3 saa1 taan1 sik6 zou2 caan1! zuk1 keoi5 saang1 jat6 faai3 lok6!', 'You can have breakfast on the beach on Grandma’s birthday! Wish her a happy birthday!'), None),
    ('ten', 'cheungsaang', 'happy', ('好，十號夜晚。單程定係來回呀？', 'hou2, sap6 hou6 je6 maan5. daan1 cing4 ding6 hai6 loi4 wui4 aa3?', 'OK, the evening of the 10th. One way or return?'), RETURN('tenLong')),
    ('tenLong', 'cheungsaang', 'neutral', ('你哋去幾耐呀？', 'nei5 dei6 heoi3 gei2 noi6 aa3?', 'How long are you going for?'), LONG('tenCheck')),
    ('tenCheck', 'cheungsaang', 'neutral', ('好，我講一次：三月十號，夜晚六點，一張來回，啱唔啱呀？', 'hou2, ngo5 gong2 jat1 ci3: saam1 jyut6 sap6 hou6, je6 maan5 luk6 dim2, jat1 zoeng1 loi4 wui4, ngaam1 m4 ngaam1 aa3?', 'OK, let me read it back: 10 March, six in the evening, one return. Is that right?'), TEN + [
        ('again', *AGAIN, True, 'tenAgain', AGAIN_IDS),
    ]),
    ('tenAgain', 'cheungsaang', 'neutral', ('三月十號。夜晚六點。一張來回。啱唔啱呀？', 'saam1 jyut6 sap6 hou6. je6 maan5 luk6 dim2. jat1 zoeng1 loi4 wui4. ngaam1 m4 ngaam1 aa3?', '10 March. Six in the evening. One return. Is that right?'), TEN),
    ('tenFixed', 'cheungsaang', 'happy', ('係喎，兩張！唔好意思呀。夜晚有啲凍，記得帶多件衫。', 'hai6 wo3, loeng5 zoeng1! m4 hou2 ji3 si1 aa3. je6 maan5 jau5 di1 dung3, gei3 dak1 daai3 do1 gin6 saam1.', 'Of course, two! Sorry about that. It’s a bit cold in the evening, so remember to bring something warm.'), [
        ('will', '好，我會記得。', 'hou2, ngo5 wui5 gei3 dak1.', 'OK, I’ll remember.', True, 'tenBye', ['hou', 'wui', 'geidak']),
        ('tell', '好，我同嫲嫲講。', 'hou2, ngo5 tung4 maa4 maa4 gong2.', 'OK, I’ll tell Grandma.', True, 'tenBye', ['hou', 'tungWith', 'gong']),
        ('hot', '夜晚好熱呀。', 'je6 maan5 hou2 jit6 aa3.', 'It’s hot in the evening.', False, 'Cheung Saang just said it’s a bit cold (有啲凍). Say you’ll remember: 我會記得.', ['jemaan', 'jit']),
    ]),
    ('tenBye', 'cheungsaang', 'waving', ('夜晚搭船好靚㗎！祝嫲嫲生日快樂！', 'je6 maan5 daap3 syun4 hou2 leng3 gaa3! zuk1 maa4 maa4 saang1 jat6 faai3 lok6!', 'It’s beautiful on the ferry at night! Wish Grandma a happy birthday!'), None),
])

mission('wrongKey', 'wrongKey', 'bikes-wrong-key', 'The Wrong Key', 'bikes',
        'Lei Baak rents out rooms as well as bikes. Check in with Grandma, and sort it out when things go wrong.', 'Elementary', 'u24-l5',
        ['somsi', 'maanNight', 'munDoor', 'jitseoi', 'mougan', 'zing', 'sifu', 'wun'],
        'Checking in, asking what there is, saying what’s wrong, and asking to change rooms. Uses Unit 24 (At the hotel).',
        'Sorted! You dealt with every problem, all in Cantonese.', [
    ('greet', 'leibaak', 'waving', ('歡迎歡迎！你訂咗房未呀？', 'fun1 jing4 fun1 jing4! nei5 deng6 zo2 fong2 mei6 aa3?', 'Welcome, welcome! Have you booked a room?'), [
        ('booked', '訂咗喇，兩個人。', 'deng6 zo2 laa3, loeng5 go3 jan4.', 'Yes, for two people.', True, 'nights', ['deng', 'zo', 'laaNow', 'loeng', 'go', 'jan']),
        ('grandma', '我訂咗房，我同嫲嫲住。', 'ngo5 deng6 zo2 fong2, ngo5 tung4 maa4 maa4 zyu6.', 'I’ve booked a room, for me and Grandma.', True, 'nights', ['deng', 'zo', 'fong', 'tungWith', 'zyu']),
        ('flight', '我訂咗機票。', 'ngo5 deng6 zo2 gei1 piu3.', 'I’ve booked a plane ticket.', False, 'Lei Baak asked about a room (房): 我訂咗房.', ['deng', 'zo', 'geipiu']),
    ]),
    ('nights', 'leibaak', 'happy', ('好！你哋住幾晚呀？', 'hou2! nei5 dei6 zyu6 gei2 maan5 aa3?', 'Great! How many nights are you staying?'), [
        ('two', '我哋住兩晚。', 'ngo5 dei6 zyu6 loeng5 maan5.', 'We’re staying two nights.', True, 'key', ['ngodei', 'zyu', 'loeng', 'maanNight']),
        ('short', '兩晚，唔該。', 'loeng5 maan5, m4 goi1.', 'Two nights, please.', True, 'key', ['loeng', 'maanNight', 'mgoi']),
        ('beds', '兩張床，唔該。', 'loeng5 zoeng1 cong4, m4 goi1.', 'Two beds, please.', False, '幾晚 is “how many nights”. Say 兩晚.', ['zoeng', 'cong']),
    ]),
    ('key', 'leibaak', 'neutral', ('你哋間房喺三樓，呢個係你哋嘅鎖匙。', 'nei5 dei6 gaan1 fong2 hai2 saam1 lau2, ni1 go3 hai6 nei5 dei6 ge3 so2 si4.', 'Your room’s on the third floor, and this is your key.'), [
        ('breakfast', '有冇早餐㗎？', 'jau5 mou5 zou2 caan1 gaa3?', 'Is breakfast included?', True, 'door', ['jau', 'mou', 'zoucaan', 'gaa']),
        ('towels', '房入面有冇毛巾呀？', 'fong2 jap6 min6 jau5 mou5 mou4 gan1 aa3?', 'Are there towels in the room?', True, 'door', ['fong', 'jau', 'mou', 'mougan']),
        ('again', *AGAIN, True, 'key2', AGAIN_IDS),
        ('passport', '我搵唔到護照。', 'ngo5 wan2 m4 dou2 wu6 ziu3.', 'I can’t find my passport.', False, 'Lei Baak hasn’t asked for it! Ask something about the room: 有冇早餐㗎?', ['wan', 'wuziu']),
    ]),
    ('key2', 'leibaak', 'happy', ('三樓。呢個係鎖匙。', 'saam1 lau2. ni1 go3 hai6 so2 si4.', 'Third floor. This is the key.'), [
        ('breakfast', '明喇。有冇早餐㗎？', 'ming4 laa3. jau5 mou5 zou2 caan1 gaa3?', 'Got it. Is breakfast included?', True, 'door', ['ming', 'laaNow', 'jau', 'mou', 'zoucaan', 'gaa']),
        ('towels', '好呀。有冇毛巾呀？', 'hou2 aa3. jau5 mou5 mou4 gan1 aa3?', 'OK. Are there any towels?', True, 'door', ['hou', 'jau', 'mou', 'mougan']),
        ('bed', '我張床好細。', 'ngo5 zoeng1 cong4 hou2 sai3.', 'My bed’s very small.', False, 'You haven’t seen the room yet! Ask something about it: 有冇毛巾呀?', ['cong', 'sai']),
    ]),
    ('door', 'narrator', None, '“有呀！” says Lei Baak: you get breakfast and towels. You go up to your room with Grandma, but the key won’t turn. The tag on it says 八樓 (8th floor). You come back down.', 'back'),
    ('back', 'leibaak', 'confused', ('咦，做咩呀？', 'ji2, zou6 me1 aa3?', 'Oh, what’s the matter?'), [
        ('door', '唔好意思，門開唔到。', 'm4 hou2 ji3 si1, mun4 hoi1 m4 dou2.', 'Sorry, the door won’t open.', True, 'which', ['mhoujisi', 'munDoor', 'hoi', 'm', 'douResult']),
        ('key', '鎖匙開唔到門呀。', 'so2 si4 hoi1 m4 dou2 mun4 aa3.', 'The key won’t open the door.', True, 'which', ['somsi', 'hoi', 'm', 'douResult', 'munDoor']),
        ('window', '窗開唔到。', 'coeng1 hoi1 m4 dou2.', 'The window won’t open.', False, 'You couldn’t get in at all! It’s the door: 門開唔到.', ['coengWindow', 'hoi', 'm', 'douResult']),
    ]),
    ('which', 'leibaak', 'neutral', ('係咪鎖匙錯咗呀？你間房喺幾樓呀？', 'hai6 mai6 so2 si4 co3 zo2 aa3? nei5 gaan1 fong2 hai2 gei2 lau2 aa3?', 'Is it the wrong key? Which floor is your room on?'), [
        ('three', '你話喺三樓。', 'nei5 waa6 hai2 saam1 lau2.', 'You said the third floor.', True, 'in', ['hai2', 'saam', 'lau']),
        ('but', '三樓，但係鎖匙係八樓嘅。', 'saam1 lau2, daan6 hai6 so2 si4 hai6 baat3 lau2 ge3.', 'The third, but the key’s for the eighth.', True, 'in', ['saam', 'lau', 'daanhai', 'somsi', 'hai', 'baat', 'ge']),
        ('forgot', '唔好意思，我唔記得喇。', 'm4 hou2 ji3 si1, ngo5 m4 gei3 dak1 laa3.', 'Sorry, I can’t remember.', True, 'which2', ['mhoujisi', 'm', 'geidak', 'laaNow']),
        ('eight', '喺八樓。', 'hai2 baat3 lau2.', 'On the eighth floor.', False, 'That’s what’s on the key. Which floor did Lei Baak say? If you can’t remember, say so.', ['hai2', 'baat', 'lau']),
    ]),
    ('which2', 'leibaak', 'happy', ('唔緊要，你間房喺三樓。', 'm4 gan2 jiu3, nei5 gaan1 fong2 hai2 saam1 lau2.', 'Never mind, your room’s on the third floor.'), [
        ('three', '三樓，唔係八樓。', 'saam1 lau2, m4 hai6 baat3 lau2.', 'Third, not eighth.', True, 'in', ['saam', 'lau', 'mhai', 'baat']),
        ('got', '明喇，三樓！', 'ming4 laa3, saam1 lau2!', 'Got it, third floor!', True, 'in', ['ming', 'laaNow', 'saam', 'lau']),
        ('thirteen', '十三樓？', 'sap6 saam1 lau2?', 'Thirteenth?', False, 'Not quite: it’s 三樓.', ['sap', 'saam', 'lau']),
    ]),
    ('in', 'narrator', None, 'Lei Baak finds the right key, and you’re in! But there’s no hot water, and somebody upstairs is dancing. Down you go again.', 'problem'),
    ('problem', 'leibaak', 'neutral', ('又係你呀！間房點呀？', 'jau6 hai6 nei5 aa3! gaan1 fong2 dim2 aa3?', 'You again! How’s the room?'), [
        ('water', '唔好意思，冇熱水呀。', 'm4 hou2 ji3 si1, mou5 jit6 seoi2 aa3.', 'Sorry, there’s no hot water.', True, 'sorry', ['mhoujisi', 'mou', 'jitseoi']),
        ('noisy', '樓上太嘈喇，同埋冇熱水。', 'lau4 soeng6 taai3 cou4 laa3, tung4 maai4 mou5 jit6 seoi2.', 'Upstairs is too noisy, and there’s no hot water.', True, 'sorry', ['lausoeng', 'taai', 'cou', 'laaNow', 'tungmaai', 'mou', 'jitseoi']),
        ('light', '燈壞咗。', 'dang1 waai6 zo2.', 'The light’s broken.', False, 'The light’s fine! It’s the hot water: 冇熱水.', ['dangLight', 'waai', 'zo']),
    ]),
    ('sorry', 'leibaak', 'confused', ('哎呀，對唔住！師傅十分鐘就到。你哋想等，定係換房呀？', 'aai1 jaa3, deoi3 m4 zyu6! si1 fu2 sap6 fan1 zung1 zau6 dou3. nei5 dei6 soeng2 dang2, ding6 hai6 wun6 fong2 aa3?', 'Oh no, I’m sorry! The repairman will be here in ten minutes. Would you like to wait, or change rooms?'), [
        ('wait', '冇問題，我哋等。', 'mou5 man6 tai4, ngo5 dei6 dang2.', 'No problem, we’ll wait.', True, 'fixed', ['moumantai', 'ngodei', 'dang']),
        ('change', '可唔可以換房呀？', 'ho2 m4 ho2 ji5 wun6 fong2 aa3?', 'Could we change rooms?', True, 'newRoom', ['homhoji', 'wun', 'fong']),
        ('clothes', '我想換衫。', 'ngo5 soeng2 wun6 saam1.', 'I’d like to get changed.', False, 'Lei Baak asked if you’d like to wait (等) or change rooms (換房).', ['wun', 'saamCloth']),
    ]),
    ('fixed', 'leibaak', 'happy', ('師傅整好喇，有熱水喇，樓上都唔嘈喇！', 'si1 fu2 zing2 hou2 laa3, jau5 jit6 seoi2 laa3, lau4 soeng6 dou1 m4 cou4 laa3!', 'It’s fixed! There’s hot water, and it’s quiet upstairs too!'), [
        ('fast', '好快呀，唔該晒！', 'hou2 faai3 aa3, m4 goi1 saai3!', 'That was quick, thanks so much!', True, 'fixedBye', ['faai', 'mgoi', 'saai']),
        ('clever', '師傅好叻呀！', 'si1 fu2 hou2 lek1 aa3!', 'The repairman’s brilliant!', True, 'fixedBye', ['sifu', 'lek']),
        ('cold', '冇熱水呀。', 'mou5 jit6 seoi2 aa3.', 'There’s no hot water.', False, 'It’s fixed (整好喇)! Say thanks: 唔該晒!', ['mou', 'jitseoi']),
    ]),
    ('fixedBye', 'leibaak', 'waving', ('哈哈！聽日俾兩架單車你哋玩，唔使錢！', 'haa1 haa1! ting1 jat6 bei2 loeng5 gaa3 daan1 ce1 nei5 dei6 waan2, m4 sai2 cin2!', 'Haha! Have two bikes tomorrow, free of charge!'), None),
    ('newRoom', 'leibaak', 'happy', ('可以！六樓有間房，窗好大，睇到海㗎。', 'ho2 ji5! luk6 lau2 jau5 gaan1 fong2, coeng1 hou2 daai6, tai2 dou2 hoi2 gaa3.', 'Of course! There’s a room on the sixth floor with a big window, and you can see the sea.'), [
        ('sea', '睇到海？太好喇！', 'tai2 dou2 hoi2? taai3 hou2 laa3!', 'You can see the sea? Great!', True, 'newBye', ['tai', 'douResult', 'taai', 'hou', 'laaNow']),
        ('take', '好呀，我哋要嗰間房。', 'hou2 aa3, ngo5 dei6 jiu3 go2 gaan1 fong2.', 'Sure, we’ll take that room.', True, 'newBye', ['hou', 'ngodei', 'jiu', 'goThat', 'gaan', 'fong']),
        ('window', '間房有冇窗呀？', 'gaan1 fong2 jau5 mou5 coeng1 aa3?', 'Does the room have a window?', False, 'Lei Baak just said: 窗好大 (a big window)!', ['gaan', 'fong', 'coengWindow']),
    ]),
    ('newBye', 'leibaak', 'waving', ('呢個係鎖匙，今次冇錯！同嫲嫲睇海啦！', 'ni1 go3 hai6 so2 si4, gam1 ci3 mou5 co3! tung4 maa4 maa4 tai2 hoi2 laa1!', 'Here’s the key, and it’s the right one this time! Go and enjoy the sea view with Grandma!'), None),
])

TURN = [
    ('second', '喺第二個路口轉右。', 'hai2 dai6 ji6 go3 lou6 hau2 zyun3 jau6.', 'Turn right at the second junction.', True, 'jam', ['hai2', 'dai', 'ji', 'go', 'loukau', 'zyun', 'jauRight']),
    ('then', '直行，然後喺第二個路口轉右。', 'zik6 haang4, jin4 hau6 hai2 dai6 ji6 go3 lou6 hau2 zyun3 jau6.', 'Straight on, then right at the second junction.', True, 'jam', ['zikhang', 'jinhau', 'hai2', 'dai', 'ji', 'go', 'loukau', 'zyun', 'jauRight']),
    ('first', '喺第一個路口轉左。', 'hai2 dai6 jat1 go3 lou6 hau2 zyun3 zo2.', 'Turn left at the first junction.', False, 'That’s not what’s on your map: it’s the second (第二) junction, and right (轉右).', ['dai', 'jat', 'loukau', 'zyun', 'zoLeft']),
]

mission('driverIsLost', 'driverIsLost', 'taxi-driver-is-lost', 'The Driver Is Lost', 'taxi',
        'Roadworks have moved everything and Lai Sifu’s lost. You’re the one with the map!', 'Elementary', 'u25-l6',
        ['dongsatlou', 'deitou', 'loukau', 'dai', 'jinhau', 'gwoCross', 'maalou', 'fanzung', 'geinoi'],
        'Giving directions, saying how long it takes, and offering help. Uses Unit 25 (Finding your way).',
        'You got everyone there! You gave directions to a taxi driver, in Cantonese.', [
    ('intro', 'narrator', None, 'Back from the Island, you’re taking Grandma to a restaurant. Your map says: the second junction, turn right, next to the post office. Ten minutes.', 'greet'),
    ('greet', 'laisifu', 'waving', ('你好！去邊度呀？', 'nei5 hou2! heoi3 bin1 dou6 aa3?', 'Hello! Where to?'), [
        ('beside', '唔該，我哋去郵局隔籬嘅酒樓。', 'm4 goi1, ngo5 dei6 heoi3 jau4 guk2 gaak3 lei4 ge3 zau2 lau4.', 'The restaurant next to the post office, please.', True, 'lost', ['mgoi', 'ngodei', 'heoi', 'jaugok', 'gaaklei', 'ge']),
        ('near', '去酒樓，喺郵局附近。', 'heoi3 zau2 lau4, hai2 jau4 guk2 fu6 gan6.', 'To the restaurant, it’s near the post office.', True, 'lost', ['heoi', 'hai2', 'jaugok', 'fugan']),
        ('airport', '去機場，唔該。', 'heoi3 gei1 coeng4, m4 goi1.', 'The airport, please.', False, 'Grandma’s hungry! You want the restaurant next to the post office (郵局).', ['heoi', 'geicoeng', 'mgoi']),
    ]),
    ('lost', 'laisifu', 'confused', ('哎呀，條路改咗，我蕩失路喇！', 'aai1 jaa3, tiu4 lou6 goi2 zo2, ngo5 dong6 sat1 lou6 laa3!', 'Oh no, they’ve changed the road and I’m lost!'), [
        ('map', '唔使驚，我有地圖！', 'm4 sai2 geng1, ngo5 jau5 dei6 tou4!', 'Don’t worry, I’ve got a map!', True, 'long', ['msai', 'geng', 'jau', 'deitou']),
        ('help', '我可以幫你睇地圖。', 'ngo5 ho2 ji5 bong1 nei5 tai2 dei6 tou4.', 'I can help you with the map.', True, 'long', ['hoji', 'bong', 'tai', 'deitou']),
        ('mean', '「改咗」係咩意思呀？', 'goi2 zo2 hai6 me1 ji3 si1 aa3?', 'What does 改咗 mean?', True, 'lost2', ['goi', 'zo', 'hai', 'me', 'jisi']),
        ('me', '我都蕩失路喇。', 'ngo5 dou1 dong6 sat1 lou6 laa3.', 'I’m lost too.', False, 'But you’ve got a map! Offer to help: 我有地圖.', ['dou', 'dongsatlou']),
    ]),
    ('lost2', 'laisifu', 'neutral', ('即係唔同咗。我唔識路喇！', 'zik1 hai6 m4 tung4 zo2. ngo5 m4 sik1 lou6 laa3!', 'It means it’s different now. I don’t know the way!'), [
        ('map', '唔使驚，我有地圖！', 'm4 sai2 geng1, ngo5 jau5 dei6 tou4!', 'Don’t worry, I’ve got a map!', True, 'long', ['msai', 'geng', 'jau', 'deitou']),
        ('help', '我可以幫你睇地圖。', 'ngo5 ho2 ji5 bong1 nei5 tai2 dei6 tou4.', 'I can help you with the map.', True, 'long', ['hoji', 'bong', 'tai', 'deitou']),
        ('walked', '我行路嚟嘅。', 'ngo5 haang4 lou6 lai4 ge3.', 'I came on foot.', False, 'Lai Sifu doesn’t know the way. Offer your map: 我有地圖.', ['haanglou', 'lai']),
    ]),
    ('long', 'laisifu', 'happy', ('太好喇！睇地圖，要幾耐呀？', 'taai3 hou2 laa3! tai2 dei6 tou4, jiu3 gei2 noi6 aa3?', 'Great! How long does the map say it takes?'), [
        ('ten', '要十分鐘。', 'jiu3 sap6 fan1 zung1.', 'It takes ten minutes.', True, 'turn', ['jiu', 'sap', 'fanzung']),
        ('near', '好近，十分鐘就到。', 'hou2 kan5, sap6 fan1 zung1 zau6 dou3.', 'It’s close, we’ll be there in ten minutes.', True, 'turn', ['kan', 'sap', 'fanzung', 'zau', 'douArrive']),
        ('hours', '要十個鐘頭。', 'jiu3 sap6 go3 zung1 tau4.', 'It takes ten hours.', False, 'Grandma would starve! 鐘頭 is an hour; 分鐘 is a minute.', ['sap', 'zungtau']),
    ]),
    ('turn', 'laisifu', 'neutral', ('好！喺邊度轉呀？', 'hou2! hai2 bin1 dou6 zyun3 aa3?', 'OK! Where do I turn?'), TURN + [
        ('look', '等一陣，我睇吓地圖先。', 'dang2 jat1 zan6, ngo5 tai2 haa5 dei6 tou4 sin1.', 'Hang on, let me look at the map.', True, 'map', ['dang', 'jatzan', 'tai', 'haaBit', 'deitou', 'sinFirst']),
    ]),
    ('map', 'narrator', None, 'You check the map: the second junction, turn right, next to the post office.', TURN),
    ('jam', 'laisifu', 'confused', ('明喇！不過前面好塞車呀。你哋想等，定係行路去呀？', 'ming4 laa3! bat1 gwo3 cin4 min6 hou2 sak1 ce1 aa3. nei5 dei6 soeng2 dang2, ding6 hai6 haang4 lou6 heoi3 aa3?', 'Got it! But there’s a terrible jam up ahead. Would you like to wait, or go on foot?'), [
        ('wait', '我哋等啦。', 'ngo5 dei6 dang2 laa1.', 'We’ll wait.', True, 'stop', ['ngodei', 'dang', 'laa']),
        ('walk', '我哋行路去。', 'ngo5 dei6 haang4 lou6 heoi3.', 'We’ll walk.', True, 'walk', ['ngodei', 'haanglou', 'heoi']),
        ('ferry', '我哋搭船去。', 'ngo5 dei6 daap3 syun4 heoi3.', 'We’ll take the ferry.', False, 'Choose 等 (wait) or 行路去 (go on foot).', ['daap']),
    ]),
    ('stop', 'laisifu', 'happy', ('轉咗右，唔塞車喇！喺邊度停呀？', 'zyun3 zo2 jau6, m4 sak1 ce1 laa3! hai2 bin1 dou6 ting4 aa3?', 'We’ve turned right, and it’s clear now! Where shall I stop?'), [
        ('post', '喺郵局隔籬停，唔該。', 'hai2 jau4 guk2 gaak3 lei4 ting4, m4 goi1.', 'Next to the post office, please.', True, 'fare', ['hai2', 'jaugok', 'gaaklei', 'ting', 'mgoi']),
        ('door', '喺酒樓門口停，唔該。', 'hai2 zau2 lau4 mun4 hau2 ting4, m4 goi1.', 'Outside the restaurant, please.', True, 'fare', ['hai2', 'munhau', 'ting', 'mgoi']),
        ('mtr', '喺地鐵站停，唔該。', 'hai2 dei6 tit3 zaam6 ting4, m4 goi1.', 'At the MTR station, please.', False, 'The restaurant’s next to the post office: 喺郵局隔籬停.', ['deitit', 'zaam', 'ting']),
    ]),
    ('fare', 'laisifu', 'happy', ('到喇！你幫咗我，收你半價，三十蚊！', 'dou3 laa3! nei5 bong1 zo2 ngo5, sau1 nei5 bun3 gaa3, saam1 sap6 man1!', 'Here we are! You helped me, so it’s half price, $30!'), [
        ('thanks', '真係？多謝晒！', 'zan1 hai6? do1 ze6 saai3!', 'Really? Thanks so much!', True, 'fareBye', ['zanhai', 'doze', 'saai']),
        ('octopus', '好呀，我用八達通。', 'hou2 aa3, ngo5 jung6 baat3 daat6 tung1.', 'Great, I’ll use my Octopus.', True, 'fareBye', ['hou', 'jung', 'baatdaattung']),
        ('hundred', '三百蚊？好貴呀！', 'saam1 baak3 man1? hou2 gwai3 aa3!', 'Three hundred? That’s expensive!', False, 'It’s only 三十 (thirty), and that’s half price!', ['saam', 'baak', 'gwai']),
    ]),
    ('fareBye', 'laisifu', 'waving', ('下次你做司機啦，哈哈！拜拜！', 'haa6 ci3 nei5 zou6 si1 gei1 laa1, haa1 haa1! baai1 baai3!', 'You can be the driver next time, haha! Bye!'), None),
    ('walk', 'laisifu', 'neutral', ('好，過馬路，然後直行，就見到路口。', 'hou2, gwo3 maa5 lou6, jin4 hau6 zik6 haang4, zau6 gin3 dou2 lou6 hau2.', 'OK, cross the road, then go straight on and you’ll see the junction.'), [
        ('long', '行路要幾耐呀？', 'haang4 lou6 jiu3 gei2 noi6 aa3?', 'How long does it take on foot?', True, 'five', ['haanglou', 'jiu', 'geinoi']),
        ('far', '遠唔遠呀？嫲嫲行得好慢。', 'jyun5 m4 jyun5 aa3? maa4 maa4 haang4 dak1 hou2 maan6.', 'Is it far? Grandma walks slowly.', True, 'five', ['jyun', 'm', 'maan']),
        ('lift', '我哋上去先。', 'ngo5 dei6 soeng5 heoi3 sin1.', 'We’ll head up.', False, 'You’re crossing the road, not going up! Ask how long it takes: 要幾耐呀?', ['ngodei', 'heoi', 'sinFirst']),
    ]),
    ('five', 'laisifu', 'happy', ('唔遠，五分鐘就到。', 'm4 jyun5, ng5 fan1 zung1 zau6 dou3.', 'Not far, you’ll be there in five minutes.'), [
        ('repeat', '明喇！過馬路，然後直行。', 'ming4 laa3! gwo3 maa5 lou6, jin4 hau6 zik6 haang4.', 'Got it! Cross the road, then straight on.', True, 'walkBye', ['ming', 'laaNow', 'gwoCross', 'maalou', 'jinhau', 'zikhang']),
        ('thanks', '好近呀，唔該晒！', 'hou2 kan5 aa3, m4 goi1 saai3!', 'That’s close, thanks so much!', True, 'walkBye', ['kan', 'mgoi', 'saai']),
        ('hours', '五個鐘頭？', 'ng5 go3 zung1 tau4?', 'Five hours?', False, '分鐘 is a minute: only five minutes!', ['ng', 'zungtau']),
    ]),
    ('walkBye', 'laisifu', 'waving', ('唔使俾錢喇，你幫咗我！小心過馬路呀！', 'm4 sai2 bei2 cin2 laa3, nei5 bong1 zo2 ngo5! siu2 sam1 gwo3 maa5 lou6 aa3!', 'No charge, you helped me! Careful crossing the road!'), None),
])

if __name__ == '__main__':
    for m in specs.M:
        # so the one that doesn't fit isn't always last
        steps = []
        for s in m[-1]:
            choices = list(s[4]) if isinstance(s[4], list) else s[4]
            if isinstance(choices, list):
                random.Random(m[2] + s[0]).shuffle(choices)
            steps.append((*s[:4], choices))
        specs.write((*m[:-1], steps))
        print(m[0], len(steps))
