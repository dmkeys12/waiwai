# A2.1 and A2.2 content outline — DRAFT

> **DRAFT for Tiffany to review.** Every Cantonese word, phrase and section title here is a first guess
> (characters and Jyutping both). Nothing goes into `src/content` as final until Tiffany has checked it.
> Please mark anything that sounds unnatural, too formal, too Mandarin, or wrong for Hong Kong, and
> suggest what people actually say.

Prepared 27 Nov 2026. Updated the same day to fill the gaps found when comparing it with A2 courses for
other languages (see "What changed" at the end).

## How it fits the A1 structure

A1 is 2 levels × 3 sections × 3 units, each unit about 4 teaching lessons plus a review lesson with a
short dialogue (`src/content/course.ts`). A1 has about 278 words and 292 sentences. A2 keeps the shape,
but three sections have 4 units ("about 3 units per section"), and some units have 5 teaching lessons
(as A1's u4 does):

| Level | Sections | Units | Lessons (approx.) | New words (approx.) |
|---|---|---|---|---|
| A2.1 Everyday conversations | s7 (4 units), s8, s9 (4 units) | u19–u29 | 61 (50 + 11 reviews) | 190–210 |
| A2.2 Confident everyday | s10 (4 units), s11, s12 | u30–u39 | 51 (41 + 10 reviews) | 160–180 |

Each unit also needs:
- a **review dialogue** (4–6 lines) with a comprehension question, as in A1;
- at least one **World mission** at an existing place, tagged to one of its lessons (see
  "Learn/World link" below; new places only where nothing fits);
- now and then a **Chat conversation** (about 3–4 per level);
- **word pictures / lesson icons** through the art pipeline.

## What A2 covers in other languages (and what that means for Cantonese)

The CEFR A2 descriptors, and A2 courses for French, Spanish, German and Mandarin (HSK 2–3), usually cover:

- **Topics**: shopping and services (bank, post office, returns), money and larger numbers, travel and
  accommodation, detailed directions, work and study, home life and chores, health appointments,
  emergencies, phones and messages, special occasions, describing people (looks and personality) and
  places, past experiences, plans and invitations.
- **Skills**: short simple conversations on familiar topics, asking for repetition and clarification,
  giving simple reasons and opinions, comparing things, describing what happened in sequence, handling
  simple phone calls and messages, making and changing arrangements, reading signs, menus and notices.
- **Grammar**: present continuous, comparatives and superlatives, modal verbs (can, must, should),
  connectors (because, so, but, if, when, before, after), relative clauses, passive, past narration,
  "used to", simple future.

For Cantonese, those map to grammar A1 hasn't taught yet:

| Grammar | Example (draft) | Unit |
|---|---|---|
| Can / can't manage it: V唔明, V唔到, V得到, V唔晒 | 聽唔明, 睇唔到, 食唔晒 | u19 |
| 緊 (-ing) | 做緊 | u20 |
| 住 (ongoing state), 就快 (about to) | 戴住眼鏡, 就快到 | u20 |
| 比, 冇…咁, 好過 (comparison) | 我冇你咁高 | u21 |
| 識 / 會 / 可以 (three kinds of "can") | 識講, 會落雨, 可以入去 | u22 |
| Direction endings: 上嚟, 落去, 返嚟, 出去, 入嚟 | 你上嚟啦 | u25 |
| 因為…所以, 但係, 或者 | | u26 |
| 嘅 to describe nouns | 我琴日買嘅衫 | u27 |
| 仲, 都; particles 吖, 啩, 喎, 囉, 嘛 | | u28 |
| 要 / 唔使 / 應該 / 唔准 | | u31 |
| Result endings 完, 好 | 洗完, 煮好 | u34 |
| Passive 俾 | 俾人偷咗 | u35 |
| 之前, 之後, …嘅時候, 一…就 | | u37 |
| 越嚟越, 以前…而家, 如果…就 | | u39 |

A1 already covers 咗, 過, 未, 已經, 喇, 㗎, 想, 太, 定, 先, 再, 最, 啲 and 得, so A2 reuses them.

---

## A2.1 — Everyday conversations
*Shopping, plans, travel and longer chats*

### s7 Getting things done — 搞掂佢 (gaau2 dim6 keoi5)
*Coping when you don't understand, what's happening now, comparing, and errands*

**u19 Say that again?** — clarification, can / can't hear or see, reading signs
| Lesson | Focus | Example (draft) |
|---|---|---|
| u19-l1 I don't understand | 聽唔明, 明唔明？ | 對唔住，我聽唔明。 deoi3 m4 zyu6, ngo5 teng1 m4 ming4. — Sorry, I don't understand. |
| u19-l2 Again, slower | 講多次, 講慢啲 | 唔該你講慢啲。 m4 goi1 nei5 gong2 maan6 di1. — Could you speak more slowly? |
| u19-l3 What does it mean? | 乜嘢意思, 點講 | 「Thank you」廣東話點講？ gwong2 dung1 waa2 dim2 gong2? — How do you say "thank you" in Cantonese? |
| u19-l4 Can't hear, can't see | V唔到, V得到 | 我聽唔到呀。 ngo5 teng1 m4 dou2 aa3. — I can't hear you. |
| u19-l5 Reading signs | written Chinese on signs: 出口, 入口, 禁止吸煙, 小心地滑 | 出口喺邊度？ ceot1 hau2 hai2 bin1 dou6? — Where's the exit? |
| u19-l6 Review: on the MTR platform | dialogue | |

> Note for the lesson notes: signs and menus use written Chinese, which differs from spoken Cantonese
> (e.g. 禁止 on a sign, 唔准 when speaking). u19-l5 introduces that idea gently.

**u20 Right now** — 緊, 住, 就快
| Lesson | Focus | Example (draft) |
|---|---|---|
| u20-l1 What are you doing? | V + 緊 | 你做緊乜嘢？ nei5 zou6 gan2 mat1 je5? — What are you doing? |
| u20-l2 I'm on my way | 喺…度, 嚟緊, 去緊 | 我喺巴士度。 ngo5 hai2 baa1 si2 dou6. — I'm on the bus. |
| u20-l3 Just now, nearly there | 啱啱 (just), 就快 (about to) | 我就快到喇。 ngo5 zau6 faai3 dou3 laa3. — I'm nearly there. |
| u20-l4 Wearing, switched on | V + 住 (ongoing state) | 佢戴住眼鏡。 keoi5 daai3 zyu6 ngaan5 geng2. — She's wearing glasses. |
| u20-l5 Review: a phone call from a friend | dialogue | |

**u21 Comparing** — 啲, 比, 冇…咁, 好過, 定係
| Lesson | Focus | Example (draft) |
|---|---|---|
| u21-l1 Cheaper, bigger | Adj + 啲 | 有冇平啲㗎？ jau5 mou5 peng4 di1 gaa3? — Is there a cheaper one? |
| u21-l2 This is more… than that | A 比 B + Adj | 呢件比嗰件平。 ni1 gin6 bei2 go2 gin6 peng4. — This one's cheaper than that one. |
| u21-l3 Not as… as | A 冇 B 咁 + Adj, 好過 | 我冇你咁高。 ngo5 mou5 nei5 gam3 gou1. — I'm not as tall as you. |
| u21-l4 The same, the best | 一樣, 差唔多, 最 (review) | 兩件差唔多。 loeng5 gin6 caa1 m4 do1. — The two are about the same. |
| u21-l5 This or that? | 定係 choice questions | 你要大定係細？ nei5 jiu3 daai6 ding6 hai6 sai3? — Large or small? |
| u21-l6 Review: choosing a phone | dialogue | |

**u22 Money and errands** — big numbers, discounts, services
| Lesson | Focus | Example (draft) |
|---|---|---|
| u22-l1 Hundreds and thousands | 百, 千, 萬, 個半 | 一千五百蚊 jat1 cin1 ng5 baak3 man1 — $1,500 |
| u22-l2 Discounts and Octopus | 八折, 半價, 增值, 八達通 | 全部八折。 cyun4 bou6 baat3 zit3. — Everything's 20% off. |
| u22-l3 Can, know how, may | 識 vs 會 vs 可以 | 可唔可以試吓？ ho2 m4 ho2 ji5 si3 haa5? — Can I try it? |
| u22-l4 Swapping and refunds | 換, 退錢, 收據 | 可唔可以換過件？ — Can I swap it for another one? |
| u22-l5 Post office, and asking for help | 寄, 包裹, 幫 + person + V | 你可唔可以幫我影張相？ — Could you take a photo for me? |
| u22-l6 Review: returning a top | dialogue | |

### s8 Travel — 去旅行 (heoi3 leoi5 hang4)
*Booking, staying and finding your way*

**u23 Planning a trip** — dates, booking, duration
| Lesson | Focus | Example (draft) |
|---|---|---|
| u23-l1 Months and dates | 月, 號, 年 | 三月十號 saam1 jyut6 sap6 hou6 — 10 March |
| u23-l2 Booking | 訂, 機票, 酒店, 單程 / 來回 | 我想訂兩張來回機票。 — I'd like to book two return tickets. |
| u23-l3 How long? | duration: 幾耐, 日, 個禮拜 | 你去幾耐？ nei5 heoi3 gei2 noi6? — How long are you going for? |
| u23-l4 When do you leave? | 出發, 下個月 | 我下個月出發。 — I leave next month. |
| u23-l5 Review: planning a holiday | dialogue | |

**u24 At the hotel** — rooms and problems
| Lesson | Focus | Example (draft) |
|---|---|---|
| u24-l1 Checking in | 房, 鎖匙, 幾多樓 | 我訂咗房。 ngo5 deng6 zo2 fong2. — I've booked a room. |
| u24-l2 Is there…? | 有冇 + facilities (早餐, wifi, 冷氣) | 有冇早餐㗎？ — Is breakfast included? |
| u24-l3 Something's wrong | 壞咗, 冇熱水, 好嘈 | 冷氣壞咗。 laang5 hei3 waai6 zo2. — The air-con's broken. |
| u24-l4 Could I change rooms? | 換房, 可唔可以 (review) | |
| u24-l5 Review: a noisy room | dialogue | |

**u25 Finding your way** — detailed directions, direction endings
| Lesson | Focus | Example (draft) |
|---|---|---|
| u25-l1 Go straight, turn left | 直行, 轉左, 轉右 | 直行，然後轉左。 — Go straight, then turn left. |
| u25-l2 Cross the road | 過馬路, 路口, 第二個 | 喺第二個路口轉右。 — Turn right at the second junction. |
| u25-l3 Up, down, in, out | 上嚟, 落去, 入嚟, 出去, 返嚟 | 你上嚟啦。 nei5 soeng5 lei4 laa1. — Come on up. |
| u25-l4 How long does it take? | 要幾耐, 分鐘, 個字 | 行路要十分鐘。 — It's a ten-minute walk. |
| u25-l5 I'm lost | 蕩失路, 附近 | 我蕩失路呀。 ngo5 dong6 sat1 lou6 aa3. — I'm lost. |
| u25-l6 Review: finding the hotel | dialogue | |

### s9 Real conversations — 傾偈 (king1 gai2)
*Reasons, opinions, sounding natural, and celebrations*

**u26 Because and so** — giving reasons
| Lesson | Focus | Example (draft) |
|---|---|---|
| u26-l1 Because… | 因為 | 因為我好攰。 jan1 wai6 ngo5 hou2 gui6. — Because I'm tired. |
| u26-l2 …so… | 因為…所以 | 因為落雨，所以我唔去。 — It's raining, so I'm not going. |
| u26-l3 But | 但係, 不過 | 好好食，不過好貴。 — It's tasty, but expensive. |
| u26-l4 And, or | 同埋, 或者 | 你可以搭巴士或者搭的士。 — You can take the bus or a taxi. |
| u26-l5 Review: why are you learning Cantonese? | dialogue | |

**u27 What do you think?** — opinions, tastes, personality, describing with 嘅
| Lesson | Focus | Example (draft) |
|---|---|---|
| u27-l1 I think… | 我覺得 (review), 好睇, 悶, 得意, 幾, 一般 | 我覺得套戲好悶。 — I thought the film was boring. |
| u27-l2 Sweet, salty, spicy | 甜, 咸, 辣, 少甜, 走冰 | 凍檸茶，少甜走冰。 dung3 ning4 caa4, siu2 tim4 zau2 bing1. — Iced lemon tea, less sugar, no ice. |
| u27-l3 What's she like? | 好人, 細心, 懶, 搞笑, 叻 (review), 又…又 | 佢又細心又搞笑。 — She's thoughtful and funny. |
| u27-l4 The one I bought | 嘅 to describe nouns | 我琴日買嘅衫 ngo5 kam4 jat6 maai5 ge3 saam1 — the top I bought yesterday |
| u27-l5 It seems… | 好似 | 好似要落雨。 — It looks like it's going to rain. |
| u27-l6 Review: after the film | dialogue | |

**u28 Sounding natural** — particles, reactions, 仲 and 都
| Lesson | Focus | Example (draft) |
|---|---|---|
| u28-l1 Suggestions with 吖 | 吖, 不如 | 不如去飲茶吖。 bat1 jyu4 heoi3 jam2 caa4 aa1. — How about yum cha? |
| u28-l2 I guess so: 啩 | 啩 | 佢未到啩。 — He's not here yet, I guess. |
| u28-l3 Oh, I see: 喎 and 囉 | 喎 (new info), 囉 (obviously / then) | 原來係咁喎。 — Oh, so that's how it is. |
| u28-l4 Still, also | 仲, 都 | 你仲未食飯？ nei5 zung6 mei6 sik6 faan6? — You still haven't eaten? |
| u28-l5 Really? | 真係？, 唔係嘛？, 係咪？, 即係 | 唔係嘛！ m4 hai6 maa3! — No way! |
| u28-l6 Review: gossip at the salon | dialogue | |

**u29 Celebrations** — festivals and good wishes *(new)*
| Lesson | Focus | Example (draft) |
|---|---|---|
| u29-l1 Happy birthday | 生日, 生日快樂, 禮物 | 祝你生日快樂！ zuk1 nei5 saang1 jat6 faai3 lok6! — Happy birthday! |
| u29-l2 Chinese New Year | 新年, 恭喜發財, 利是, 拜年 | 恭喜發財，利是逗來！ — the classic New Year greeting and red-packet joke |
| u29-l3 Mid-Autumn and other festivals | 中秋節, 月餅, 燈籠, 放假 (review) | |
| u29-l4 Congratulations and good wishes | 恭喜, 一路順風, 身體健康, 加油 | 一路順風！ jat1 lou6 seon6 fung1! — Have a good trip! |
| u29-l5 Review: New Year visit | dialogue | |

### A2.1 can-do goals (draft, for `levels.ts`)
- Ask someone to repeat or slow down, and ask what a word means (u19)
- Say what you're doing right now (u20)
- Compare two things and choose one (mission: electronics or clothes)
- Pay, get a discount, and return or swap something (mission)
- Book a trip and say when you're going (u23 / mission at the pier)
- Sort out a problem at a hotel (mission)
- Follow and give detailed directions (mission: MTR or taxi)
- Give a reason, and say what you think (chat)
- Order a drink the Hong Kong way (mission at the café)
- Wish someone well at New Year and on birthdays (u29 / mission at Grandma's)
- React naturally in a conversation (chat, Challenge mode)

---

## A2.2 — Confident everyday
*Work, home and telling stories*

### s10 At work — 返工 (faan1 gung1)
*Work and study, rules, phones and arrangements*

**u30 Work and study**
| Lesson | Focus | Example (draft) |
|---|---|---|
| u30-l1 My job | 做嘢, 公司, job words | 你做邊行㗎？ nei5 zou6 bin1 hong4 gaa3? — What line of work are you in? |
| u30-l2 Colleagues and the boss | 同事, 老細, 客 | |
| u30-l3 Meetings and overtime | 開會, 開始, 完, 加班, 請假 | 我今日要加班。 — I have to work late today. |
| u30-l4 Study | 讀書, 學校, 大學, 讀咩 | 你喺大學讀咩㗎？ — What did you study at university? |
| u30-l5 Review: a busy Monday | dialogue | |

**u31 Have to, should, can't**
| Lesson | Focus | Example (draft) |
|---|---|---|
| u31-l1 I have to… | 要, 一定要 | 我一定要去。 — I really have to go. |
| u31-l2 No need | 唔使, 使唔使 | 唔使客氣。 m4 sai2 haak3 hei3. — No need to be polite. |
| u31-l3 You should… | 應該, 最好 | 你應該早啲瞓。 — You should sleep earlier. |
| u31-l4 Not allowed | 唔可以, 唔准 | 呢度唔准食嘢。 — No eating here. |
| u31-l5 Review: first day at work | dialogue | |

**u32 Phones and messages** *(new)*
| Lesson | Focus | Example (draft) |
|---|---|---|
| u32-l1 My phone | 手機, 冇電, 冇訊號, 叉電 | 我部手機冇電。 ngo5 bou6 sau2 gei1 mou5 din6. — My phone's dead. |
| u32-l2 Send me a message | 發訊息, WhatsApp, 錄音 | 我WhatsApp你。 — I'll WhatsApp you. |
| u32-l3 Call you back | 打返俾你, 覆, 留言 | 我遲啲打返俾你。 — I'll call you back later. |
| u32-l4 Online | 上網, 網購, 送貨 | 我喺網上買嘅。 — I bought it online. |
| u32-l5 Review: the missed call | dialogue | |

**u33 Appointments and the doctor**
| Lesson | Focus | Example (draft) |
|---|---|---|
| u33-l1 Making an appointment | 約, 預約, 得閒 (review) | 我想約醫生。 — I'd like to make a doctor's appointment. |
| u33-l2 Changing plans | 改期, 遲啲, 取消 | 可唔可以改期？ — Could we reschedule? |
| u33-l3 At the clinic | 睇醫生, 發燒幾日, 邊度唔舒服 | 我發燒咗兩日。 — I've had a fever for two days. |
| u33-l4 Taking medicine | 一日三次, 飯後, 食藥 | 一日食三次，飯後食。 — Three times a day, after meals. |
| u33-l5 Review: seeing the doctor | dialogue | |

### s11 Home life — 屋企生活 (uk1 kei2 sang1 wut6)
*Chores, things going wrong, and renting*

**u34 Chores** — result endings 完 / 好
| Lesson | Focus | Example (draft) |
|---|---|---|
| u34-l1 Cooking and washing up | 煮飯, 洗碗 | 今晚邊個煮飯？ — Who's cooking tonight? |
| u34-l2 Laundry and tidying | 洗衫, 執屋, 倒垃圾 | |
| u34-l3 Finished! | V + 完 | 我洗完碗喇。 — I've finished the washing-up. |
| u34-l4 Done and ready | V + 好, 未…完 | 飯煮好喇！ — Dinner's ready! |
| u34-l5 Review: who does what? | dialogue | |

**u35 Things go wrong** — lost, broken, emergencies, passive 俾
| Lesson | Focus | Example (draft) |
|---|---|---|
| u35-l1 I've lost it | 唔見咗, 搵唔到 | 我唔見咗銀包。 ngo5 m4 gin3 zo2 ngan4 baau1. — I've lost my wallet. |
| u35-l2 I forgot | 唔記得, 記得 (review) | 我唔記得帶鎖匙。 — I forgot my keys. |
| u35-l3 It's broken, get it fixed | 爛咗, 漏水, 整返好, 師傅 | 師傅幾時嚟整？ — When's the repairman coming? |
| u35-l4 It was stolen | 俾 passive: 俾人偷咗 | 我部手機俾人偷咗。 — My phone was stolen. |
| u35-l5 Emergencies | 救命, 報警, 救護車, 999 | 快啲叫救護車！ — Call an ambulance, quick! |
| u35-l6 Review: locked out | dialogue | |

**u36 Renting and moving**
| Lesson | Focus | Example (draft) |
|---|---|---|
| u36-l1 Looking for a flat | 租屋, 租金, 幾多尺 | 呢度租幾多錢？ — How much is the rent here? |
| u36-l2 The landlord | 業主, 交租, 按金 | |
| u36-l3 Moving house | 搬屋, 搬去, 執嘢 | 我下個月搬屋。 — I'm moving next month. |
| u36-l4 The building | 管理員, 升降機, 樓上 / 樓下 | |
| u36-l5 Review: viewing a flat | dialogue | |

### s12 Telling stories — 講故事 (gong2 gu3 si6)
*Sequence, what happened, and then and now*

**u37 Before and after**
| Lesson | Focus | Example (draft) |
|---|---|---|
| u37-l1 Before | …之前 | 食飯之前要洗手。 — Wash your hands before eating. |
| u37-l2 After | …之後, 然後 | 放工之後，我去咗健身。 — After work I went to the gym. |
| u37-l3 When… | …嘅時候 | 我細個嘅時候住喺香港。 — When I was little I lived in Hong Kong. |
| u37-l4 As soon as | 一…就…, 最後 | 我一到就打俾你。 — I'll call you as soon as I arrive. |
| u37-l5 Review: how we met | dialogue | |

**u38 What happened?** — narrating the past
| Lesson | Focus | Example (draft) |
|---|---|---|
| u38-l1 Suddenly | 突然, 正話 | 突然落大雨。 — Suddenly it poured. |
| u38-l2 Who knew… | 點知, 原來 | 點知佢已經走咗。 — Turned out he'd already left. |
| u38-l3 Lucky, unlucky | 好彩, 唔好彩, 嚇親 | 好彩有人幫我。 — Luckily someone helped me. |
| u38-l4 In the end | 結果, 終於 | 結果我哋終於搵到。 — In the end we found it. |
| u38-l5 Review: the lost wallet | dialogue | |

**u39 Then and now** — change and the future
| Lesson | Focus | Example (draft) |
|---|---|---|
| u39-l1 I used to… | 以前…而家… | 我以前唔食辣，而家好中意。 — I didn't use to eat spicy food; now I love it. |
| u39-l2 More and more | 越嚟越 | 我嘅廣東話越嚟越好。 — My Cantonese is getting better and better. |
| u39-l3 Plans and hopes | 打算, 希望, 將來 | 我打算明年再嚟。 — I'm planning to come back next year. |
| u39-l4 If… | 如果…就… | 如果得閒，我就去。 — If I'm free, I'll go. |
| u39-l5 Review: catching up with Grandma | dialogue | |

### A2.2 can-do goals (draft, for `levels.ts`)
- Talk about your job, your colleagues and what you studied (mission at the office with Kit)
- Say what you have to do and what's not allowed (u31)
- Sort out a missed call and leave a message (chat)
- Make and change an appointment, and understand a doctor's instructions (mission at the pharmacy or a clinic)
- Talk about chores and say when something's done (mission at home)
- Report something lost, stolen or broken, and get help in an emergency (mission)
- Tell a short story in order: before, then, in the end (chat)
- Talk about how things have changed and your plans (mission at Grandma's)

---

## Learn/World link: suggested missions at existing places

Following the agreed structure (places grow through "visits"; no map-per-section), most A2 missions
fit existing places:

| Unit | Place | Mission idea |
|---|---|---|
| u19 | MTR | Didn't catch the announcement: ask someone to repeat it, find the right exit |
| u20 | Café (Ling) | Ling calls: "where are you, what are you doing?" |
| u21 | Electronics (Ah Fung) | Compare two phones and pick one |
| u22 | Clothes Shop (Ah Si) | 20% off sale; swap a top for another size |
| u23 | Pier (Cheung Saang) | Book return ferry tickets for a date |
| u24 | *new place: Hotel?* or Island | Sort out a broken air-con |
| u25 | Taxi Rank / MTR | Give the driver step-by-step directions |
| u26–u27 | Cinema (Ah Kei) / Café | Say what you thought of the film and why; order 少甜走冰 |
| u28 | Hair Salon (Ah Man) | Gossip with natural reactions |
| u29 | Grandma's | New Year visit: greetings and red packets |
| u30–u31 | Office (Kit) | First day: rules, meetings, overtime |
| u32 | Office or Apartment | Phone died, missed a call: sort it out by message |
| u33 | Pharmacy | Understand dosage instructions |
| u34–u35 | Apartment (Ah Yan) | Locked out / leaking pipe, ask the neighbour for help |
| u36 | Apartment | Viewing a flat to rent |
| u37–u38 | Park / Hiking Trail (Mei Je) | Tell what happened on a hike |
| u39 | Grandma's | "Back in my day…" and your plans |

Possible new places only if wanted for variety: **hotel**, **post office / bank**, **clinic**,
**police station** (for u35).

Chat ideas: *Sorry, say that again?* (u19), *Running late, again* (u20), *Holiday plans* (u23),
*Why Cantonese?* (u26), *What did you think?* (u27), *Happy New Year* (u29), *The missed call* (u32),
*Rescheduling* (u33), *You won't believe what happened* (u38).

---

## Questions for Tiffany

1. Section titles: are 搞掂佢, 去旅行, 傾偈, 返工, 屋企生活, 講故事 natural as short headings?
2. Is 定係 or just 定 more common in everyday choice questions (大定細)?
3. For "I'm lost", do people say 蕩失路 or 唔識路 more?
4. Is 正話 (just now, in stories) common, or is 啱啱 enough?
5. For 啩 / 喎 / 囉 / 嘛: which are most useful to teach first?
6. For renting: are 尺 (sq ft), 按金 and 管理員 the words people use day to day?
7. For asking for clarification: is 講多次 or 再講一次 more natural? And 乜嘢意思 or 咩意思?
8. Which signs are most useful to read early (出口, 入口, 禁止吸煙, 小心地滑, others)?
9. Drink orders: besides 少甜 and 走冰, which customisations do people use most (走甜, 少冰, 熱飲)?
10. New Year: which greetings should learners know first, and is the 利是逗來 joke a good one to teach?
11. Phones: do people say 叉電 or 充電, and 發訊息 or send message / WhatsApp?
12. Any A2-level topic Hong Kong learners need that's still missing (e.g. queuing, minibuses, wet markets)?

---

## What changed (27 Nov 2026 update)

Compared with A2 courses for other languages, the first outline was missing some topics and grammar.
This update adds:

- **Three new units**: u19 *Say that again?* (clarification, can / can't hear, reading signs),
  u29 *Celebrations*, u32 *Phones and messages*. Later units are renumbered.
- **Folded into existing units**: big numbers, discounts and Octopus (u22); 識 / 會 / 可以 (u22);
  住 and 就快 (u20); 冇…咁 and 好過 (u21); direction endings (u25); tastes and HK drink orders,
  personality and 嘅 descriptions (u27); 仲 and 都 (u28); study (u30); passive 俾 and emergencies (u35).
