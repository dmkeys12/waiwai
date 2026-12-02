"""Section 7's World conversations (docs/section-7-conversations-plan.md):
   python scripts/mission-specs-s7.py
Same compact form as mission-specs.py, and only writes these files. New here: a narrator step's line is plain English,
a step whose choices are just a step's name carries straight on to it, and paths fork to two endings.
DRAFT: all Cantonese needs checking by a native speaker (Tiffany).
"""
import importlib.util, os, random

spec = importlib.util.spec_from_file_location('specs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mission-specs.py'))
specs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(specs)
specs.M.clear()
mission = specs.mission

# replies used more than once
GOT_IT = ('明喇，唔該晒！', 'ming4 laa3, m4 goi1 saai3!', 'Got it, thanks so much!')
AGAIN = ('唔好意思，唔該講多次。', 'm4 hou2 ji3 si1, m4 goi1 gong2 do1 ci3.', 'Sorry, could you say that again?')

mission('wrongPlatform', 'wrongPlatform', 'mtr-wrong-platform', 'Wrong Platform', 'mtr',
        'Your train’s broken down and the station’s noisy. Get Ho Saang to say it again until you understand.', 'Elementary', 'u19-l6',
        ['teng', 'ming', 'mhoujisi', 'maan', 'jisi', 'douResult', 'wan', 'cingco', 'ceothau'],
        'Not hearing, not understanding, asking what a word means, and reading a sign. Uses Unit 19 (Say that again?).',
        'You made it! You didn’t catch everything, but you knew how to ask.', [
    ('intro', 'narrator', None, 'The platform’s packed and nothing’s moving. A crackly announcement comes over the speakers.', 'hear'),
    ('hear', 'hosaang', 'neutral', ('你聽唔聽到廣播呀？', 'nei5 teng1 m4 teng1 dou2 gwong2 bo3 aa3?', 'Could you hear the announcement?'), [
        ('no', '我聽唔到呀，好嘈！', 'ngo5 teng1 m4 dou2 aa3, hou2 cou4!', 'I couldn’t hear it, it’s so noisy!', True, 'fast', ['ngo', 'teng', 'm', 'douResult', 'cou']),
        ('dont', '我聽唔明呀。', 'ngo5 teng1 m4 ming4 aa3.', 'I didn’t understand it.', True, 'fast', ['ngo', 'teng', 'm', 'ming']),
        ('found', '搵到喇！', 'wan2 dou2 laa3!', 'Found it!', False, 'Ho Saang asked if you could hear it (聽唔聽到), not if you found something.', ['wan', 'douResult']),
    ]),
    ('fast', 'hosaang', 'neutral', ('架車壞咗，呢度冇車，你要去二號月台搭車呀！', 'gaa3 ce1 waai6 zo2, ni1 dou6 mou5 ce1, nei5 jiu3 heoi3 ji6 hou6 jyut6 toi4 daap3 ce1 aa3!', 'The train’s broken down and there are none from here. You need to go to platform 2!'), [
        ('slow', '唔該你講慢啲。', 'm4 goi1 nei5 gong2 maan6 di1.', 'Could you speak more slowly, please?', True, 'slow', ['mgoi', 'nei', 'gong', 'maan', 'di']),
        ('again', *AGAIN, True, 'slow', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
        ('got', '明喇，我去二號月台。', 'ming4 laa3, ngo5 heoi3 ji6 hou6 jyut6 toi4.', 'Got it, I’ll go to platform 2.', True, 'choose', ['ming', 'laaNow', 'heoi']),
        ('soft', '佢講嘢好細聲。', 'keoi5 gong2 je5 hou2 sai3 seng1.', 'They speak really quietly.', False, 'Talk to Ho Saang! If it was too fast, ask: 唔該你講慢啲.', ['saiseng']),
    ]),
    ('slow', 'hosaang', 'happy', ('好，我講慢啲。架車壞咗。你要去二號月台。', 'hou2, ngo5 gong2 maan6 di1. gaa3 ce1 waai6 zo2. nei5 jiu3 heoi3 ji6 hou6 jyut6 toi4.', 'OK, I’ll go slower. The train’s broken down. You need to go to platform 2.'), [
        ('word', '「月台」係咩意思呀？', 'jyut6 toi4 hai6 me1 ji3 si1 aa3?', 'What does 月台 mean?', True, 'word', ['hai', 'me', 'jisi']),
        ('got', *GOT_IT, True, 'choose', ['ming', 'laaNow', 'mgoi', 'saai']),
        ('english', '你識唔識講英文呀？', 'nei5 sik1 m4 sik1 gong2 jing1 man2 aa3?', 'Can you speak English?', False, 'You’re nearly there in Cantonese! Ask about the word you don’t know: 「月台」係咩意思呀?', ['sik1', 'gong', 'jingman']),
    ]),
    ('word', 'hosaang', 'pointing', ('月台就係等車嘅地方。呢度係一號，嗰度係二號。', 'jyut6 toi4 zau6 hai6 dang2 ce1 ge3 dei6 fong1. ni1 dou6 hai6 jat1 hou6, go2 dou6 hai6 ji6 hou6.', 'A 月台 is the place where you wait for a train. This is number 1, and that’s number 2.'), [
        ('got', *GOT_IT, True, 'choose', ['ming', 'laaNow', 'mgoi', 'saai']),
        ('platform', '哦，呢度係一號月台！', 'o4, ni1 dou6 hai6 jat1 hou6 jyut6 toi4!', 'Oh, so this is platform 1!', True, 'choose', ['nidou', 'hai', 'jat']),
        ('still', '呢個英文叫做咩呀？', 'ni1 go3 jing1 man2 giu3 zou6 me1 aa3?', 'What’s this called in English?', True, 'choose', ['nigo', 'jingman', 'giuzou', 'me']),
        ('exit', '呢度係出口。', 'ni1 dou6 hai6 ceot1 hau2.', 'This is the exit.', False, 'This is where you wait for the train (等車嘅地方): platform 1.', ['nidou', 'ceothau']),
    ]),
    ('choose', 'hosaang', 'happy', ('二號月台就係 platform 2。你想等車，定係搭巴士呀？', 'ji6 hou6 jyut6 toi4 zau6 hai6 platform 2. nei5 soeng2 dang2 ce1, ding6 hai6 daap3 baa1 si2 aa3?', 'So that’s platform 2. Would you like to wait for the train, or take the bus?'), [
        ('train', '我等車，唔該。', 'ngo5 dang2 ce1, m4 goi1.', 'I’ll wait for the train, please.', True, 'train', ['ngo', 'dang', 'mgoi']),
        ('bus', '我搭巴士。', 'ngo5 daap3 baa1 si2.', 'I’ll take the bus.', True, 'bus', ['ngo', 'daap', 'baasi']),
        ('hike', '我想行山。', 'ngo5 soeng2 haang4 saan1.', 'I’d like to go hiking.', False, 'Choose one: 等車 (wait for the train) or 搭巴士 (take the bus).', ['haangsaan']),
    ]),
    ('train', 'hosaang', 'neutral', ('好，架車五分鐘就到。', 'hou2, gaa3 ce1 ng5 fan1 zung1 zau6 dou3.', 'OK, it’ll be here in five minutes.'), [
        ('where', '唔好意思，二號月台喺邊度呀？', 'm4 hou2 ji3 si1, ji6 hou6 jyut6 toi4 hai2 bin1 dou6 aa3?', 'Excuse me, where’s platform 2?', True, 'stairs', ['mhoujisi', 'hai2', 'bindou']),
        ('how', '好呀！二號月台點去呀？', 'hou2 aa3! ji6 hou6 jyut6 toi4 dim2 heoi3 aa3?', 'Great! How do I get to platform 2?', True, 'stairs', ['hou', 'dimHow', 'heoi']),
        ('late', '我遲咗五分鐘。', 'ngo5 ci4 zo2 ng5 fan1 zung1.', 'I’m five minutes late.', False, 'You’ve got five minutes to find it! Ask the way: 二號月台喺邊度呀?', ['ciLate']),
    ]),
    ('stairs', 'hosaang', 'pointing', ('上樓，轉左，直行就係。', 'soeng5 lau2, zyun3 zo2, zik6 haang4 zau6 hai6.', 'Upstairs, turn left, and it’s straight ahead.'), [
        ('repeat', '上樓，轉左，直行。明喇！', 'soeng5 lau2, zyun3 zo2, zik6 haang4. ming4 laa3!', 'Upstairs, left, straight on. Got it!', True, 'trainBye', ['zyun', 'zoLeft', 'zikhang', 'ming']),
        ('again', *AGAIN, True, 'stairs2', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
        ('right', '落樓，轉右。明喇！', 'lok6 lau2, zyun3 jau6. ming4 laa3!', 'Downstairs, turn right. Got it!', False, 'Not quite: it’s up (上樓) and left (轉左). If you’re not sure, ask to hear it again.', ['zyun', 'jauRight']),
    ]),
    ('stairs2', 'hosaang', 'pointing', ('上樓。轉左。直行。', 'soeng5 lau2. zyun3 zo2. zik6 haang4.', 'Upstairs. Left. Straight on.'), [
        ('got', *GOT_IT, True, 'trainBye', ['ming', 'laaNow', 'mgoi', 'saai']),
        ('repeat', '上樓，轉左，直行。', 'soeng5 lau2, zyun3 zo2, zik6 haang4.', 'Upstairs, left, straight on.', True, 'trainBye', ['zyun', 'zoLeft', 'zikhang']),
        ('right', '落樓，轉右？', 'lok6 lau2, zyun3 jau6?', 'Downstairs, turn right?', False, 'It’s up (上樓) and left (轉左).', ['zyun', 'jauRight']),
    ]),
    ('trainBye', 'hosaang', 'waving', ('啱喇！上車小心呀！', 'ngaam1 laa3! soeng5 ce1 siu2 sam1 aa3!', 'That’s it! Mind how you get on!'), None),
    ('bus', 'hosaang', 'neutral', ('巴士站喺街度，你要去出口。', 'baa1 si2 zaam6 hai2 gaai1 dou6, nei5 jiu3 heoi3 ceot1 hau2.', 'The bus stop’s out on the street. You need the exit.'), [
        ('where', '出口喺邊度呀？', 'ceot1 hau2 hai2 bin1 dou6 aa3?', 'Where’s the exit?', True, 'sign', ['ceothau', 'hai2', 'bindou']),
        ('cant', '唔好意思，我搵唔到出口。', 'm4 hou2 ji3 si1, ngo5 wan2 m4 dou2 ceot1 hau2.', 'Sorry, I can’t find the exit.', True, 'sign', ['mhoujisi', 'wan', 'douResult', 'ceothau']),
        ('smoke', '呢度禁止吸煙。', 'ni1 dou6 gam3 zi2 kap1 jin1.', 'No smoking here.', False, 'That’s a different sign! You’re looking for the exit: 出口喺邊度呀?', ['gamzi', 'kapjin']),
    ]),
    ('sign', 'hosaang', 'pointing', ('你睇，嗰度有「出口」兩個字。', 'nei5 tai2, go2 dou6 jau5 ceot1 hau2 loeng5 go3 zi6.', 'Look, the word 出口 is over there.'), [
        ('unclear', '唔好意思，我睇唔清楚。', 'm4 hou2 ji3 si1, ngo5 tai2 m4 cing1 co2.', 'Sorry, I can’t see it clearly.', True, 'sign2', ['mhoujisi', 'tai', 'm', 'cingco']),
        ('see', '我睇到喇，唔該晒！', 'ngo5 tai2 dou2 laa3, m4 goi1 saai3!', 'I can see it, thanks so much!', True, 'busBye', ['tai', 'douResult', 'laaNow', 'mgoi', 'saai']),
        ('entrance', '嗰度係入口。', 'go2 dou6 hai6 jap6 hau2.', 'That’s the entrance.', False, '入口 is the way in. You want 出口, the way out.', ['japhau']),
    ]),
    ('sign2', 'hosaang', 'pointing', ('直行，轉右，出口就喺嗰度。', 'zik6 haang4, zyun3 jau6, ceot1 hau2 zau6 hai2 go2 dou6.', 'Straight on, turn right, and the exit’s right there.'), [
        ('found', '搵到喇！唔該晒！', 'wan2 dou2 laa3! m4 goi1 saai3!', 'Found it! Thanks so much!', True, 'busBye', ['wan', 'douResult', 'laaNow', 'mgoi', 'saai']),
        ('repeat', '直行，轉右。明喇！', 'zik6 haang4, zyun3 jau6. ming4 laa3!', 'Straight on, then right. Got it!', True, 'busBye', ['zikhang', 'zyun', 'jauRight', 'ming']),
        ('left', '直行，轉左？', 'zik6 haang4, zyun3 zo2?', 'Straight on, then left?', False, 'Nearly! It’s 轉右 (turn right).', ['zyun', 'zoLeft']),
    ]),
    ('busBye', 'hosaang', 'waving', ('唔使客氣！小心過馬路呀！', 'm4 sai2 haak3 hei3! siu2 sam1 gwo3 maa5 lou6 aa3!', 'You’re welcome! Careful crossing the road!'), None),
])

mission('waitingForAhYan', 'waitingForAhYan', 'cafe-waiting-for-ah-yan', 'Waiting for Ah Yan', 'cafe',
        'It’s 33°C, Ah Yan’s stuck in traffic, and Ling’s about to turn off the air-con.', 'Elementary', 'u20-l5',
        ['ganDoing', 'douPlace', 'sakce', 'zaufaai', 'zyuOngoing', 'hoi', 'laanghei', 'ze'],
        'Saying what’s happening right now, where someone is, and that they’re nearly here. Uses Unit 20 (Right now).',
        'Ah Yan made it! You can say what’s going on right now in Cantonese.', [
    ('greet', 'ling', 'waving', ('你好！你等緊人呀？', 'nei5 hou2! nei5 dang2 gan2 jan4 aa4?', 'Hi! Are you waiting for someone?'), [
        ('waiting', '係呀，我等緊阿欣。', 'hai6 aa3, ngo5 dang2 gan2 aa3 jan1.', 'Yes, I’m waiting for Ah Yan.', True, 'buzz', ['hai', 'dang', 'ganDoing']),
        ('meeting', '係呀，我約咗阿欣。', 'hai6 aa3, ngo5 joek3 zo2 aa3 jan1.', 'Yes, I’m meeting Ah Yan.', True, 'buzz', ['hai', 'joekMeet', 'zo']),
        ('home', '我返緊屋企。', 'ngo5 faan1 gan2 uk1 kei2.', 'I’m on my way home.', False, 'You’ve only just sat down! Ling asked if you’re waiting (等緊) for someone.', ['faan1', 'ganDoing', 'ukkei']),
    ]),
    ('buzz', 'narrator', None, 'Your phone buzzes. It’s Ah Yan: “我喺巴士度，好塞車呀！” (I’m on the bus, the traffic’s terrible!)', 'where'),
    ('where', 'ling', 'neutral', ('阿欣喺邊度呀？', 'aa3 jan1 hai2 bin1 dou6 aa3?', 'Where’s Ah Yan?'), [
        ('bus', '佢喺巴士度，好塞車呀。', 'keoi5 hai2 baa1 si2 dou6, hou2 sak1 ce1 aa3.', 'On the bus, and the traffic’s terrible.', True, 'air', ['hai2', 'baasi', 'douPlace', 'sakce']),
        ('coming', '佢嚟緊喇。', 'keoi5 lai4 gan2 laa3.', 'They’re on their way.', True, 'air', ['lai', 'ganDoing', 'laaNow']),
        ('cooking', '佢煮緊飯。', 'keoi5 zyu2 gan2 faan6.', 'They’re cooking.', False, 'Look at the message: 我喺巴士度. Ah Yan’s on the bus!', ['zyuCook', 'ganDoing', 'faan']),
    ]),
    ('air', 'ling', 'neutral', ('咁呀… 我覺得有啲凍，我熄冷氣喇，好唔好呀？', 'gam2 aa4… ngo5 gok3 dak1 jau5 di1 dung3, ngo5 sik1 laang5 hei3 laa3, hou2 m4 hou2 aa3?', 'I see… I’m a bit cold, so I’ll turn the air-con off, OK?'), [
        ('on', '唔好呀！開住冷氣啦。', 'm4 hou2 aa3! hoi1 zyu6 laang5 hei3 laa1.', 'Oh, please don’t! Leave the air-con on.', True, 'when', ['m', 'hou', 'hoi', 'zyuOngoing', 'laanghei', 'laa']),
        ('hot', '唔好意思，我好熱呀。', 'm4 hou2 ji3 si1, ngo5 hou2 jit6 aa3.', 'Sorry, I’m really hot.', True, 'when', ['mhoujisi', 'jit']),
        ('mean', '「熄」係咩意思呀？', 'sik1 hai6 me1 ji3 si1 aa3?', 'What does 熄 mean?', True, 'air2', ['hai', 'me', 'jisi']),
        ('umbrella', '我帶住遮。', 'ngo5 daai3 zyu6 ze1.', 'I’ve got an umbrella with me.', False, 'An umbrella won’t cool you down! Ask for it to stay on: 開住冷氣啦.', ['zyuOngoing', 'ze']),
    ]),
    ('air2', 'ling', 'happy', ('熄冷氣，就係唔開冷氣。好唔好呀？', 'sik1 laang5 hei3, zau6 hai6 m4 hoi1 laang5 hei3. hou2 m4 hou2 aa3?', '熄冷氣 is when the air-con isn’t on. Is that OK?'), [
        ('on', '唔好呀！開住冷氣啦。', 'm4 hou2 aa3! hoi1 zyu6 laang5 hei3 laa1.', 'Oh, please don’t! Leave the air-con on.', True, 'when', ['m', 'hou', 'hoi', 'zyuOngoing', 'laanghei', 'laa']),
        ('hot', '唔好意思，我好熱呀。', 'm4 hou2 ji3 si1, ngo5 hou2 jit6 aa3.', 'Sorry, I’m really hot.', True, 'when', ['mhoujisi', 'jit']),
        ('cold', '好呀，好凍呀。', 'hou2 aa3, hou2 dung3 aa3.', 'Sure, it’s freezing.', False, 'It’s 33°C outside! Ask for it to stay on: 開住冷氣啦.', ['dung']),
    ]),
    ('when', 'ling', 'happy', ('哈哈，好，開住啦！阿欣幾時到呀？', 'haa1 haa1, hou2, hoi1 zyu6 laa1! aa3 jan1 gei2 si4 dou3 aa3?', 'Haha, OK, it stays on! When will Ah Yan get here?'), [
        ('nearly', '佢就快到喇。', 'keoi5 zau6 faai3 dou3 laa3.', 'They’re nearly here.', True, 'fork', ['zaufaai', 'douArrive', 'laaNow']),
        ('ten', '可能要十分鐘。', 'ho2 nang4 jiu3 sap6 fan1 zung1.', 'Maybe ten minutes.', True, 'fork', ['honang', 'jiu', 'sap']),
        ('just', '佢啱啱到。', 'keoi5 ngaam1 ngaam1 dou3.', 'They’ve just arrived.', False, 'Ah Yan isn’t here yet! 就快到 is “nearly here”; 啱啱到 is “just arrived”.', ['ngaamngaam', 'douArrive']),
    ]),
    ('fork', 'ling', 'neutral', ('咁你想食嘢先，定係等佢呀？', 'gam2 nei5 soeng2 sik6 je5 sin1, ding6 hai6 dang2 keoi5 aa3?', 'So would you like to eat first, or wait for them?'), [
        ('eat', '我好肚餓，食嘢先！', 'ngo5 hou2 tou5 ngo6, sik6 je5 sin1!', 'I’m starving, I’ll eat first!', True, 'order', ['tou', 'ngoHungry', 'sik', 'je', 'sinFirst']),
        ('wait', '我等佢，唔該。', 'ngo5 dang2 keoi5, m4 goi1.', 'I’ll wait, thanks.', True, 'doing', ['dang', 'mgoi']),
        ('eating', '我食緊飯。', 'ngo5 sik6 gan2 faan6.', 'I’m eating at the moment.', False, 'There’s nothing on your table yet! Choose: 食嘢先 (eat first) or 等佢 (wait).', ['sik', 'ganDoing', 'faan']),
    ]),
    ('order', 'ling', 'happy', ('好！你想食咩呀？', 'hou2! nei5 soeng2 sik6 me1 aa3?', 'OK! What would you like?'), [
        ('bun', '一個菠蘿包，唔該。', 'jat1 go3 bo1 lo4 baau1, m4 goi1.', 'A pineapple bun, please.', True, 'rainEat', ['jat', 'go', 'bolobaau', 'mgoi']),
        ('tart', '我要蛋撻同奶茶。', 'ngo5 jiu3 daan6 taat1 tung4 naai5 caa4.', 'I’ll have an egg tart and a milk tea.', True, 'rainEat', ['jiu', 'daantaat', 'naaicaa']),
        ('bill', '埋單，唔該。', 'maai4 daan1, m4 goi1.', 'The bill, please.', False, 'You haven’t eaten yet! Order something first.', ['maaidaan']),
    ]),
    ('rainEat', 'ling', 'neutral', ('慢慢食！就快落雨喇，阿欣有冇帶遮呀？', 'maan6 maan6 sik6! zau6 faai3 lok6 jyu5 laa3, aa3 jan1 jau5 mou5 daai3 ze1 aa3?', 'Enjoy! It’s about to rain. Did Ah Yan bring an umbrella?'), [
        ('yes', '有，佢帶住遮。', 'jau5, keoi5 daai3 zyu6 ze1.', 'Yes, Ah Yan has one.', True, 'endEat', ['jau', 'zyuOngoing', 'ze']),
        ('no', '佢冇帶遮，我有！', 'keoi5 mou5 daai3 ze1, ngo5 jau5!', 'No, but I’ve got one!', True, 'endEat', ['mou', 'ze', 'jau']),
        ('glasses', '佢戴住眼鏡。', 'keoi5 daai3 zyu6 ngaan5 geng2.', 'They’re wearing glasses.', False, 'They sound the same! 帶 is “bring” and 戴 is “wear”. Ling asked about an umbrella (遮).', ['daaiWear', 'ngaangeng']),
    ]),
    ('endEat', 'ling', 'happy', ('你睇，阿欣到喇！快啲食，佢睇緊你啲嘢食呀！', 'nei5 tai2, aa3 jan1 dou3 laa3! faai3 di1 sik6, keoi5 tai2 gan2 nei5 di1 je5 sik6 aa3!', 'Look, Ah Yan’s here! Eat up, somebody’s eyeing your food!'), None),
    ('doing', 'ling', 'happy', ('好呀，飲杯茶先啦。你做緊咩呀？', 'hou2 aa3, jam2 bui1 caa4 sin1 laa1. nei5 zou6 gan2 me1 aa3?', 'Sure, have some tea while you wait. What are you up to?'), [
        ('read', '我睇緊書。', 'ngo5 tai2 gan2 syu1.', 'I’m reading.', True, 'rainWait', ['tai', 'ganDoing', 'syu']),
        ('songs', '我聽緊歌。', 'ngo5 teng1 gan2 go1.', 'I’m listening to music.', True, 'rainWait', ['teng', 'ganDoing']),
        ('shower', '我沖緊涼。', 'ngo5 cung1 gan2 loeng4.', 'I’m having a shower.', False, 'In the café? Try 我睇緊書 (I’m reading).', ['cungloeng', 'ganDoing']),
    ]),
    ('rainWait', 'ling', 'neutral', ('就快落雨喇，阿欣有冇帶遮呀？', 'zau6 faai3 lok6 jyu5 laa3, aa3 jan1 jau5 mou5 daai3 ze1 aa3?', 'It’s about to rain. Did Ah Yan bring an umbrella?'), [
        ('yes', '有，佢帶住遮。', 'jau5, keoi5 daai3 zyu6 ze1.', 'Yes, Ah Yan has one.', True, 'endWait', ['jau', 'zyuOngoing', 'ze']),
        ('no', '佢冇帶遮，我有！', 'keoi5 mou5 daai3 ze1, ngo5 jau5!', 'No, but I’ve got one!', True, 'endWait', ['mou', 'ze', 'jau']),
        ('glasses', '佢戴住眼鏡。', 'keoi5 daai3 zyu6 ngaan5 geng2.', 'They’re wearing glasses.', False, 'They sound the same! 帶 is “bring” and 戴 is “wear”. Ling asked about an umbrella (遮).', ['daaiWear', 'ngaangeng']),
    ]),
    ('endWait', 'ling', 'happy', ('你睇，阿欣到喇！佢話唔好意思，想請你食菠蘿包！', 'nei5 tai2, aa3 jan1 dou3 laa3! keoi5 waa6 m4 hou2 ji3 si1, soeng2 ceng2 nei5 sik6 bo1 lo4 baau1!', 'Look, Ah Yan’s here! To say sorry, they’d like to buy you a pineapple bun!'), None),
])

COLOURS = lambda nxt: [
    ('white', '我揀白色。', 'ngo5 gaan2 baak6 sik1.', 'I’ll go for white.', True, nxt, ['gaanChoose', 'baaksik']),
    ('black', '黑色，唔該。', 'hak1 sik1, m4 goi1.', 'Black, please.', True, nxt, ['haksik', 'mgoi']),
    ('either', '隨便啦。', 'ceoi4 bin2 laa1.', 'Either’s fine.', True, nxt, ['ceoibin', 'laa']),
    ('red', '我揀紅色。', 'ngo5 gaan2 hung4 sik1.', 'I’ll go for red.', False, 'There’s only black (黑色) or white (白色).', ['gaanChoose', 'hungsik']),
]

mission('twoPhones', 'twoPhones', 'electronics-two-phones', 'Two Phones', 'electronics',
        'You’ve cracked your phone. Ah Fung has a dear one and a cheap one: compare them and choose.', 'Elementary', 'u21-l6',
        ['peng', 'di', 'beiThan', 'caamdo', 'saugei', 'bou', 'dinghai', 'gaanChoose', 'hougwo'],
        'Asking for a cheaper one, comparing two things, and choosing. Uses Unit 21 (Comparing).',
        'Enjoy the new phone! You compared and chose in Cantonese.', [
    ('greet', 'ahfung', 'waving', ('你好！又見面喇！你部手機做咩呀？', 'nei5 hou2! jau6 gin3 min6 laa3! nei5 bou6 sau2 gei1 zou6 me1 aa3?', 'Hello again! What’s happened to your phone?'), [
        ('broken', '我部手機壞咗，想買新嘅。', 'ngo5 bou6 sau2 gei1 waai6 zo2, soeng2 maai5 san1 ge3.', 'It’s broken. I’d like to buy a new one.', True, 'dear', ['bou', 'saugei', 'zo', 'soengWant', 'maai5', 'sanNew', 'ge']),
        ('new', '我想買部手機。', 'ngo5 soeng2 maai5 bou6 sau2 gei1.', 'I’d like to buy a phone.', True, 'dear', ['soengWant', 'maai5', 'bou', 'saugei']),
        ('calling', '我講緊電話。', 'ngo5 gong2 gan2 din6 waa2.', 'I’m on the phone.', False, 'With a cracked phone? Tell Ah Fung it’s broken: 我部手機壞咗.', ['ganDoing', 'dinwaa']),
    ]),
    ('dear', 'ahfung', 'happy', ('呢部最新、最快，八千九百蚊！', 'ni1 bou6 zeoi3 san1, zeoi3 faai3, baat3 cin1 gau2 baak3 man1!', 'This one’s the newest and the fastest. $8,900!'), [
        ('cheaper', '太貴喇！有冇平啲㗎？', 'taai3 gwai3 laa3! jau5 mou5 peng4 di1 gaa3?', 'Too expensive! Is there a cheaper one?', True, 'compare', ['taai', 'gwai', 'laaNow', 'jau', 'mou', 'peng', 'di', 'gaa']),
        ('look', '我想睇吓平啲嘅。', 'ngo5 soeng2 tai2 haa5 peng4 di1 ge3.', 'I’d like to see a cheaper one.', True, 'compare', ['soengWant', 'tai', 'peng', 'di', 'ge']),
        ('again', *AGAIN, True, 'dear2', ['mhoujisi', 'mgoi', 'gong', 'do', 'ci']),
        ('cheap', '太平喇！', 'taai3 peng4 laa3!', 'Too cheap!', False, '$8,900 is a lot! Ask for a cheaper one: 有冇平啲㗎?', ['taai', 'peng']),
    ]),
    ('dear2', 'ahfung', 'neutral', ('最新嗰部，八千九百蚊。', 'zeoi3 san1 go2 bou6, baat3 cin1 gau2 baak3 man1.', 'The newest one: eight thousand nine hundred.'), [
        ('cheaper', '太貴喇！有冇平啲㗎？', 'taai3 gwai3 laa3! jau5 mou5 peng4 di1 gaa3?', 'Too expensive! Is there a cheaper one?', True, 'compare', ['taai', 'gwai', 'laaNow', 'jau', 'mou', 'peng', 'di', 'gaa']),
        ('look', '我想睇吓平啲嘅。', 'ngo5 soeng2 tai2 haa5 peng4 di1 ge3.', 'I’d like to see a cheaper one.', True, 'compare', ['soengWant', 'tai', 'peng', 'di', 'ge']),
        ('eighty', '八十九蚊？好平呀！', 'baat3 sap6 gau2 man1? hou2 peng4 aa3!', 'Eighty-nine dollars? That’s cheap!', False, 'If only! 千 is a thousand and 百 is a hundred: $8,900.', ['baat', 'sap', 'gau', 'peng']),
    ]),
    ('compare', 'ahfung', 'happy', ('有！呢部比嗰部平，三千五百蚊。', 'jau5! ni1 bou6 bei2 go2 bou6 peng4, saam1 cin1 ng5 baak3 man1.', 'Yes! This one’s cheaper than that one: $3,500.'), [
        ('same', '兩部手機差唔多喎。', 'loeng5 bou6 sau2 gei1 caa1 m4 do1 wo3.', 'The two phones look about the same.', True, 'fast', ['loeng', 'bou', 'saugei', 'caamdo']),
        ('smaller', '呢部比嗰部細。', 'ni1 bou6 bei2 go2 bou6 sai3.', 'This one’s smaller than that one.', True, 'fast', ['ni', 'bou', 'beiThan', 'goThat', 'sai']),
        ('taller', '我比你高。', 'ngo5 bei2 nei5 gou1.', 'I’m taller than you.', False, 'Compare the phones, not the people! Try 兩部手機差唔多.', ['beiThan', 'gou']),
    ]),
    ('fast', 'ahfung', 'neutral', ('係呀，但係平嗰部冇貴嗰部咁快。', 'hai6 aa3, daan6 hai6 peng4 go2 bou6 mou5 gwai3 go2 bou6 gam3 faai3.', 'Yes, but the cheap one isn’t as fast as the dear one.'), [
        ('better', '平啲好過快啲。', 'peng4 di1 hou2 gwo3 faai3 di1.', 'Cheaper is better than faster.', True, 'fork', ['peng', 'di', 'hougwo', 'faai']),
        ('slow', '係咪好慢呀？', 'hai6 mai6 hou2 maan6 aa3?', 'Is it really slow?', True, 'slow', ['haimai', 'maan']),
        ('mtr', '巴士冇地鐵咁快。', 'baa1 si2 mou5 dei6 tit3 gam3 faai3.', 'The bus isn’t as fast as the MTR.', False, 'True, but Ah Fung’s talking about the phones! Ask if it’s slow: 係咪好慢呀?', ['baasi', 'deitit', 'gam', 'faai']),
    ]),
    ('slow', 'ahfung', 'happy', ('唔係，差唔多咁快。睇戲、聽歌都得！', 'm4 hai6, caa1 m4 do1 gam3 faai3. tai2 hei3, teng1 go1 dou1 dak1!', 'No, it’s nearly as fast. It’s fine for films and music!'), [
        ('good', '咁就得喇。', 'gam2 zau6 dak1 laa3.', 'That’s fine, then.', True, 'fork', ['zau', 'dak', 'laaNow']),
        ('handy', '都幾方便呀。', 'dou1 gei2 fong1 bin6 aa3.', 'That’s pretty handy.', True, 'fork', ['dou', 'fongbin']),
        ('cinema', '戲院喺邊度呀？', 'hei3 jyun2 hai2 bin1 dou6 aa3?', 'Where’s the cinema?', False, 'You can watch films on the phone! Say that’s fine: 咁就得喇.', ['hai2', 'bindou']),
    ]),
    ('fork', 'ahfung', 'neutral', ('咁你揀邊部呀？貴嘅，定係平嘅？', 'gam2 nei5 gaan2 bin1 bou6 aa3? gwai3 ge3, ding6 hai6 peng4 ge3?', 'So which one will you choose? The dear one, or the cheap one?'), [
        ('cheap', '我揀平嗰部。', 'ngo5 gaan2 peng4 go2 bou6.', 'I’ll go for the cheap one.', True, 'cheapColour', ['gaanChoose', 'peng', 'goThat', 'bou']),
        ('dear', '我揀貴嗰部，最快！', 'ngo5 gaan2 gwai3 go2 bou6, zeoi3 faai3!', 'I’ll go for the dear one, it’s the fastest!', True, 'dearColour', ['gaanChoose', 'gwai', 'goThat', 'bou', 'zeoi', 'faai']),
        ('same', '我同你一樣高。', 'ngo5 tung4 nei5 jat1 joeng6 gou1.', 'I’m the same height as you.', False, 'Choose a phone: 貴嗰部 (the dear one) or 平嗰部 (the cheap one).', ['jatjoeng', 'gou']),
    ]),
    ('cheapColour', 'ahfung', 'happy', ('叻呀！你要黑色定係白色呀？', 'lek1 aa3! nei5 jiu3 hak1 sik1 ding6 hai6 baak6 sik1 aa3?', 'Smart! Would you like black or white?'), COLOURS('cheapPay')),
    ('cheapPay', 'ahfung', 'neutral', ('三千五百蚊。你點俾錢呀？', 'saam1 cin1 ng5 baak3 man1. nei5 dim2 bei2 cin2 aa3?', 'That’s $3,500. How would you like to pay?'), [
        ('card', '我用卡，唔該。', 'ngo5 jung6 kaat1, m4 goi1.', 'By card, please.', True, 'cheapBye', ['jung', 'kaat', 'mgoi']),
        ('cash', '我俾現金。', 'ngo5 bei2 jin6 gam1.', 'I’ll pay cash.', True, 'cheapBye', ['bei', 'jingam']),
        ('why', '點解咁貴呀？', 'dim2 gaai2 gam3 gwai3 aa3?', 'Why’s it so expensive?', False, 'You chose the cheap one! Say how you’ll pay: 我用卡, or 我俾現金.', ['dimgaai', 'gwai']),
    ]),
    ('cheapBye', 'ahfung', 'waving', ('多謝！平咗咁多，你請我飲茶呀！', 'do1 ze6! peng4 zo2 gam3 do1, nei5 ceng2 ngo5 jam2 caa4 aa3!', 'Thanks! You’ve saved so much, the dim sum’s on you!'), None),
    ('dearColour', 'ahfung', 'happy', ('嘩，好呀！你要黑色定係白色呀？', 'waa3, hou2 aa3! nei5 jiu3 hak1 sik1 ding6 hai6 baak6 sik1 aa3?', 'Wow, great! Would you like black or white?'), COLOURS('dearPay')),
    ('dearPay', 'ahfung', 'happy', ('你係我朋友，平啲啦，八千蚊！', 'nei5 hai6 ngo5 pang4 jau5, peng4 di1 laa1, baat3 cin1 man1!', 'You’re a friend, so a bit off: $8,000!'), [
        ('thanks', '真係？多謝晒！我用卡。', 'zan1 hai6? do1 ze6 saai3! ngo5 jung6 kaat1.', 'Really? Thanks so much! I’ll pay by card.', True, 'dearBye', ['zanhai', 'doze', 'saai', 'jung', 'kaat']),
        ('ok', '好，八千蚊，冇問題。', 'hou2, baat3 cin1 man1, mou5 man6 tai4.', 'OK, $8,000, no problem.', True, 'dearBye', ['hou', 'baat', 'man', 'moumantai']),
        ('hundred', '好，八百蚊。', 'hou2, baat3 baak3 man1.', 'OK, eight hundred.', False, 'Nice try! 千 is a thousand, so 八千 is $8,000.', ['baat', 'baak', 'man']),
    ]),
    ('dearBye', 'ahfung', 'waving', ('多謝！小心啲用，唔好再整爛呀！', 'do1 ze6! siu2 sam1 di1 jung6, m4 hou2 zoi3 zing2 laan6 aa3!', 'Thanks! Be careful with it, and don’t break this one too!'), None),
])

TRY = lambda nxt: [
    ('can', '可唔可以試吓呀？', 'ho2 m4 ho2 ji5 si3 haa5 aa3?', 'Can I try it on?', True, nxt, ['homhoji', 'si', 'haaBit']),
    ('want', '我想試吓，唔該。', 'ngo5 soeng2 si3 haa5, m4 goi1.', 'I’d like to try it on, please.', True, nxt, ['soengWant', 'si', 'haaBit', 'mgoi']),
    ('send', '我想寄去英國。', 'ngo5 soeng2 gei3 heoi3 jing1 gwok3.', 'I’d like to post it to the UK.', False, 'Make sure it fits first! Ask to try it: 可唔可以試吓呀?', ['geiSend', 'jinggwok']),
]
FIT = lambda nxt: [
    ('perfect', '啱啱好，我要呢件。', 'ngaam1 ngaam1 hou2, ngo5 jiu3 ni1 gin6.', 'Just right, I’ll take this one.', True, nxt, ['jiu', 'ni', 'ginItem']),
    ('comfy', '好舒服呀，就呢件啦。', 'hou2 syu1 fuk6 aa3, zau6 ni1 gin6 laa1.', 'It’s really comfy, let’s go with this one.', True, nxt, ['syufuk', 'zau', 'ni', 'ginItem']),
    ('octopus', '我想增值八達通。', 'ngo5 soeng2 zang1 zik6 baat3 daat6 tung1.', 'I’d like to top up my Octopus.', False, 'Ah Si asked how it fits. Try 啱啱好 (just right).', ['zangzik', 'baatdaattung']),
]

mission('wrongSize', 'wrongSize', 'clothes-wrong-size', 'The Wrong Size', 'clothes',
        'The top you bought is too small, and you can’t remember where you put the receipt.', 'Elementary', 'u22-l6',
        ['homhoji', 'wun', 'saugeoi', 'teoicin', 'bungaa', 'haaBit', 'si', 'wan'],
        'Taking something back, swapping it, trying it on, and a sale. Uses Unit 22 (Money and errands).',
        'Sorted! You swapped something at a shop in Cantonese.', [
    ('greet', 'ahsi', 'waving', ('你好！有咩幫到你呀？', 'nei5 hou2! jau5 me1 bong1 dou2 nei5 aa3?', 'Hello! How can I help?'), [
        ('small', '唔好意思，呢件太細，可唔可以換呀？', 'm4 hou2 ji3 si1, ni1 gin6 taai3 sai3, ho2 m4 ho2 ji5 wun6 aa3?', 'Excuse me, this is too small. Can I swap it?', True, 'receipt', ['mhoujisi', 'ni', 'ginItem', 'taai', 'sai', 'homhoji', 'wun']),
        ('swap', '你好，我想換呢件衫。', 'nei5 hou2, ngo5 soeng2 wun6 ni1 gin6 saam1.', 'Hello, I’d like to swap this top.', True, 'receipt', ['neihou', 'soengWant', 'wun', 'ginItem', 'saamCloth']),
        ('parcel', '我想寄包裹。', 'ngo5 soeng2 gei3 baau1 gwo2.', 'I’d like to post a parcel.', False, 'That’s for the post office! Ask to swap the top: 可唔可以換呀?', ['geiSend', 'baaugwo']),
    ]),
    ('receipt', 'ahsi', 'neutral', ('冇問題。你有冇收據呀？', 'mou5 man6 tai4. nei5 jau5 mou5 sau1 geoi3 aa3?', 'No problem. Do you have the receipt?'), [
        ('have', '有，我搵吓。', 'jau5, ngo5 wan2 haa5.', 'Yes, let me look for it.', True, 'pocket', ['jau', 'wan', 'haaBit']),
        ('lost', '唔好意思，我搵唔到。', 'm4 hou2 ji3 si1, ngo5 wan2 m4 dou2.', 'Sorry, I can’t find it.', True, 'lost', ['mhoujisi', 'wan', 'm', 'douResult']),
        ('card', '我有八達通。', 'ngo5 jau5 baat3 daat6 tung1.', 'I’ve got an Octopus card.', False, 'You’re not paying yet. 收據 is the receipt: do you have it?', ['baatdaattung']),
    ]),
    ('lost', 'ahsi', 'neutral', ('冇收據唔可以換㗎。你再搵吓啦！', 'mou5 sau1 geoi3 m4 ho2 ji5 wun6 gaa3. nei5 zoi3 wan2 haa5 laa1!', 'You can’t swap it without the receipt. Have another look!'), [
        ('look', '好，我再搵吓。', 'hou2, ngo5 zoi3 wan2 haa5.', 'OK, I’ll look again.', True, 'pocket', ['hou', 'zoi', 'wan', 'haaBit']),
        ('help', '你可唔可以幫我搵吓呀？', 'nei5 ho2 m4 ho2 ji5 bong1 ngo5 wan2 haa5 aa3?', 'Could you help me look?', True, 'pocket', ['homhoji', 'bong', 'wan', 'haaBit']),
        ('photo', '可唔可以幫我影相呀？', 'ho2 m4 ho2 ji5 bong1 ngo5 jing2 soeng2 aa3?', 'Could you take a photo of me?', False, 'Receipt first! Ask for help finding it: 幫我搵吓.', ['homhoji', 'bong', 'jingsoeng']),
    ]),
    ('pocket', 'narrator', None, 'It’s not in your wallet. It’s not in your bag. Then you spot it, in the pocket of the top itself!', [
        ('found', '搵到喇！', 'wan2 dou2 laa3!', 'Found it!', True, 'swap', ['wan', 'douResult', 'laaNow']),
        ('here', '收據喺呢度！', 'sau1 geoi3 hai2 ni1 dou6!', 'Here’s the receipt!', True, 'swap', ['saugeoi', 'hai2', 'nidou']),
        ('cant', '我睇唔清楚。', 'ngo5 tai2 m4 cing1 co2.', 'I can’t see it clearly.', False, 'It’s right there! Tell Ah Si you’ve found it: 搵到喇!', ['tai', 'cingco']),
    ]),
    ('swap', 'ahsi', 'happy', ('太好喇！唔可以退錢，但係可以換。你要一樣嘅，定係要黑色呀？', 'taai3 hou2 laa3! m4 ho2 ji5 teoi3 cin2, daan6 hai6 ho2 ji5 wun6. nei5 jiu3 jat1 joeng6 ge3, ding6 hai6 jiu3 hak1 sik1 aa3?', 'Great! No refunds, but you can swap it. Would you like the same one, or black?'), [
        ('same', '一樣嘅，有冇大啲嘅碼呀？', 'jat1 joeng6 ge3, jau5 mou5 daai6 di1 ge3 maa5 aa3?', 'The same one. Do you have a bigger size?', True, 'same', ['jatjoeng', 'jau', 'mou', 'daai', 'di', 'maa']),
        ('black', '黑色，要大碼，唔該。', 'hak1 sik1, jiu3 daai6 maa5, m4 goi1.', 'Black, in a large, please.', True, 'black', ['haksik', 'jiu', 'daai', 'maa']),
        ('refund', '可唔可以退錢呀？', 'ho2 m4 ho2 ji5 teoi3 cin2 aa3?', 'Can I have my money back?', False, 'Ah Si just said 唔可以退錢 (no refunds). You can swap it: 一樣嘅 or 黑色?', ['homhoji', 'teoicin']),
    ]),
    ('same', 'ahsi', 'happy', ('有，呢件係大碼。', 'jau5, ni1 gin6 hai6 daai6 maa5.', 'Yes, this one’s a large.'), TRY('sameFit')),
    ('sameFit', 'ahsi', 'happy', ('點呀？啱唔啱身呀？', 'dim2 aa3? ngaam1 m4 ngaam1 san1 aa3?', 'How is it? Does it fit?'), FIT('samePrice')),
    ('samePrice', 'ahsi', 'happy', ('今日呢件半價，你可以攞兩件！', 'gam1 jat6 ni1 gin6 bun3 gaa3, nei5 ho2 ji5 lo2 loeng5 gin6!', 'This one’s half price today, so you can have two!'), [
        ('wow', '真係？好平呀！', 'zan1 hai6? hou2 peng4 aa3!', 'Really? That’s so cheap!', True, 'sameBye', ['zanhai', 'peng']),
        ('two', '好呀，我要兩件！', 'hou2 aa3, ngo5 jiu3 loeng5 gin6!', 'Great, I’ll take two!', True, 'sameBye', ['hou', 'jiu', 'loeng', 'ginItem']),
        ('dear', '好貴呀！', 'hou2 gwai3 aa3!', 'That’s so expensive!', False, '半價 is half price: two for what you paid for one!', ['gwai']),
    ]),
    ('sameBye', 'ahsi', 'waving', ('多謝晒！今次你要帶好張收據呀！', 'do1 ze6 saai3! gam1 ci3 nei5 jiu3 daai3 hou2 zoeng1 sau1 geoi3 aa3!', 'Thanks so much! Look after the receipt this time!'), None),
    ('black', 'ahsi', 'happy', ('有，黑色仲好睇。', 'jau5, hak1 sik1 zung6 hou2 tai2.', 'Yes, and it’s even nicer in black.'), TRY('blackFit')),
    ('blackFit', 'ahsi', 'happy', ('點呀？啱唔啱身呀？', 'dim2 aa3? ngaam1 m4 ngaam1 san1 aa3?', 'How is it? Does it fit?'), FIT('blackPrice')),
    ('blackPrice', 'ahsi', 'neutral', ('黑色貴啲，但係今日八折。你俾多五十蚊就得。', 'hak1 sik1 gwai3 di1, daan6 hai6 gam1 jat6 baat3 zit3. nei5 bei2 do1 ng5 sap6 man1 zau6 dak1.', 'The black one’s a bit dearer, but it’s 20% off today. You only need to pay $50 more.'), [
        ('octopus', '好，我用八達通。', 'hou2, ngo5 jung6 baat3 daat6 tung1.', 'OK, I’ll use my Octopus.', True, 'blackBye', ['hou', 'jung', 'baatdaattung']),
        ('fifty', '五十蚊，冇問題。', 'ng5 sap6 man1, mou5 man6 tai4.', 'Fifty dollars, no problem.', True, 'blackBye', ['ng', 'sap', 'man', 'moumantai']),
        ('thousand', '五千蚊？太貴喇！', 'ng5 cin1 man1? taai3 gwai3 laa3!', 'Five thousand? Too expensive!', False, 'Phew, it’s only 五十 (fifty)! 千 is a thousand.', ['cinK', 'taai', 'gwai']),
    ]),
    ('blackBye', 'ahsi', 'waving', ('多謝晒！張收據喺度，小心啲呀！', 'do1 ze6 saai3! zoeng1 sau1 geoi3 hai2 dou6, siu2 sam1 di1 aa3!', 'Thanks so much! Here’s the receipt. Keep it safe!'), None),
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
