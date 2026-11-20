# WaiWai: app overview (for discussing learning design)

## What it is
WaiWai is a prototype app for English speakers learning **spoken Hong Kong Cantonese**. The aim is a Duolingo-style pace: very small steps, lots of repetition, short lessons, with no jumping into conversations in lesson one. Mainstream apps either don't offer Cantonese from English, or (like Ling) move into conversation too quickly.

- **Variety taught:** colloquial spoken Cantonese as used in Hong Kong (e.g. 係, 唔, 佢, 咩), not Mandarin-based written Chinese.
- **Writing:** Traditional characters plus **Jyutping** romanisation with tone numbers (e.g. 你好 = nei5 hou2). Learners can hide characters or Jyutping in settings (at least one always stays visible).
- **Audio:** device text-to-speech Cantonese voices (zh-HK) for now; native-speaker recordings may replace them later.
- **Platforms:** one React Native (Expo) codebase for Android, iPhone and web.
- **Users:** the developer and friends for now. A native-speaking partner reviews all content, which is still a draft.

## Course structure
All 10 units are built: 51 lessons and 157 words. Units 3–10 are new drafts not yet reviewed by a native speaker.

| Unit | Lessons (new words) |
|---|---|
| 1 Greetings | Hello (你好, 早晨, 拜拜) · Two kinds of thanks (多謝 for gifts, 唔該 for services, 唔使客氣) · Yes and no (係, 唔係, 好, 唔好) · Sorry! (對唔住, 冇問題, 冇事) · Review: at the café (dialogue) |
| 2 Me and you | I, you, he/she (我, 你, 佢, 都) · What's your name? (叫, 咩, 名, 呀, 阿明) · We and they (我哋, 你哋, 佢哋) · Review: meeting someone (dialogue) |
| 3 Numbers | One to four · Five to seven · Eight to ten · How many people? (兩, 個, 人, 幾多) · How old are you? (歲, 零, 百) · Review: a table for… (dialogue) |
| 4 Food and drink | Eat and drink (食, 飲, 茶, 水, 飯) · Milk tea and coffee (奶茶, 咖啡, 杯, 要) · Buns and noodles (麵, 包, 蛋撻, 菠蘿包) · I like it! (中意, 好食, 唔) · Eat here or take away? (喺度, 攞走, 定, 埋單) · Review: ordering (dialogue) |
| 5 Family and home | Mum and dad (媽媽, 爸爸, 家人) · Brothers and sisters (哥哥, 姐姐, 弟弟, 妹妹) · I have… (有, 冇, 仔, 女) · At home (屋企, 喺, 返) · Review: a family photo (dialogue) |
| 6 Asking questions | Who and what? (邊個, 咩嘢, 呢個, 嗰個) · Where? (邊度, 呢度, 嗰度, 洗手間) · When? (幾時, 而家, 去, 嚟) · Why? Can you…? (點解, 識, 講, 廣東話, 少少) · Review: excuse me… (dialogue) |
| 7 Days and time | Today and tomorrow (今日, 聽日, 琴日, 見) · Days of the week (星期, 日, 幾) · What time is it? (點鐘, 點, 半) · Have you eaten yet? (咗, 未, 做, 嘢, 會) · Review: bumping into a friend (dialogue) |
| 8 Shopping | How much is it? (錢, 蚊, 買, 賣) · Cheap or expensive? (貴, 平, 大, 細, 靚) · Clothes and colours (衫, 件, 呢, 紅色, 黑色) · Paying (收, 卡, 現金, 八達通, 用) · Review: at a market stall (dialogue) |
| 9 Getting around | MTR, bus and taxi (地鐵, 巴士, 的士, 搭) · Stations and the airport (站, 機場, 行路) · Left and right (左, 右, 直行, 轉) · Near or far? (近, 遠, 到, 停) · Review: asking the way (dialogue) |
| 10 Feelings | Happy, tired, hungry (開心, 攰, 肚, 餓) · Hot and cold (熱, 凍, 頸渴) · Not feeling well (舒服, 頭痛, 醫生, 睇) · How are you? (點, 麻麻哋, 驚, 嬲) · Review: lunchtime (dialogue) |

Lessons unlock in order.

## How a lesson is built
Content is written as data, and the app generates the exercises automatically:
- each lesson introduces **3–5 new words**
- each lesson has a few **sentences**, which may only use words already taught (the app checks this)
- review lessons can end with a short **dialogue**

A normal lesson is about **15–25 short screens** (3–5 minutes) in this order:

1. **Teach, then recognise.** For each new word, an intro card (picture, characters, Jyutping, English, a usage note, auto-played audio), followed straight away by "What does this mean?" (Cantonese → pick the English).
2. **Picture check.** Hear and see the word, tap the matching picture (emoji). Up to 3 words per lesson.
3. **Listen.** Audio only: tap the Cantonese word you heard.
4. **Match pairs.** Up to 5 Cantonese ↔ English pairs, made of the new words topped up with older ones.
5. **Produce.** "How do you say 'X'?" (English → pick the Cantonese).
6. **Tones.** Hear a word, then pick its correct Jyutping from 3 options with altered tone numbers (e.g. nei5 hou2 vs nei2 hou5). Two words per lesson, multi-syllable words preferred.
7. **Sentences.** Build the sentence from Cantonese word tiles (with 2–3 distractor tiles), then "What does this sentence mean?".
8. **Dialogue** (review lessons). A 4-line conversation with audio, where you tap a line to see its English, then a comprehension question (e.g. "Why does the customer say 唔該 and not 多謝?").

**Review lessons** don't introduce words. They sample up to 6 known words and 3 known sentences across the same exercise types.

**Wrong-answer options** are always drawn from words the learner already knows.

## Feedback and repetition
- **Right answer:** a "Well done!" panel slides up with a short Cantonese cheer (好叻！ hou2 lek1, "so clever!"), then the lesson moves on automatically after 2 seconds.
- **Wrong answer:** the correct answer is shown and the panel waits for the learner. The question is **asked again at the end of the lesson** (once).
- **Mascot:** a calico cat reacts to answers (happy, thinking) and cheers at the end of a lesson.

## Progress and motivation
- **XP:** 10 per lesson, plus 5 for a perfect first try.
- **Daily streak**, and **first-try accuracy** shown at the end of each lesson.
- **Per-word stats** (times seen, right, wrong) are recorded but **not used yet**. They're intended for spaced repetition / a "practise weak words" mode.

## Not built yet
- Spaced repetition or adaptive review
- Speaking or pronunciation practice
- Hearts or mistake limits
- Grammar explanations beyond short notes on new-word cards
- Native audio recordings
- Accounts and sync

## Questions I'd like to explore
1. Is 3–5 new words per lesson and about 20 exercises the right pace for absolute beginners in a tonal language?
2. How much tone training should come first, versus learning tones through words? Would minimal pairs (e.g. 媽 maa1 vs 罵 maa6) help?
3. Should characters be shown from day one, or introduced later? Should Jyutping fade out over time?
4. How should spaced repetition use the per-word stats, and how often should review lessons appear?
5. What's the best order for exercise types (recognition → recall → production), and when should listening-only and speaking exercises be introduced?
6. How early should short dialogues appear without overwhelming learners (the problem with Ling)?
7. What motivation features help without becoming gimmicky?
8. What are good ways to teach usage distinctions like 多謝 vs 唔該, and sentence-final particles like 呀?
