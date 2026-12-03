# Morning report: 3 December 2026

Everything below is committed and pushed to `waiwai-world-4l0qtq-d1eu17`. **Nothing is deployed**, so the live
site is unchanged until you say "deploy".

## 1. Six new Japanese units (Sections 5 and 6)

For Tiffany: a step up from Units 1–12, written as everyday Tokyo Japanese, not translated from the Cantonese.

| Section | Unit | Host | What it teaches |
|---|---|---|---|
| 5 · Friends and free time | 13 Hobbies | Hina | 趣味は何ですか, どんな…, 一番好き, 上手/下手, まだまだです |
| | 14 Making plans | Shōta | 暇ですか, 一緒に行きましょう, ぜひ, ちょっと用事が…, もしもし, 遅れます |
| | 15 Looking back | Kobayashi-san | 昨日/週末, 〜ました, 楽しかった/おもしろかった, 行ったことがあります, 何もしませんでした |
| 6 · Day to day | 16 My day | Kimura-san | 起きます/寝ます, 八時十五分, 午前/午後, シャワーを浴びて、それから…, いつも/よく/時々/あまり |
| | 17 Home | Aoi | 住んでいます, アパート, 便利, 狭いです。でも、きれいです, 隣の人は親切です, 静か/うるさい |
| | 18 Wants | Haruka | 欲しい, 〜たい, 高すぎます, ちょっと考えます, やっぱり…にします, よ/よね/かな |

- 109 new words, about 108 sentences, 30 lessons (4 per unit and a review conversation).
- Each section has a Learn background in four times of day: **Enoshima from the beach** (Section 5) and a
  **Tokyo riverside walk** with a train going by (Section 6).
- 66 new word drawings and 12 new lesson icons. A few grammar words (ね, よ, でも, どう…) keep their emoji.
- Fixed while doing this: 何 is now read なに or なん correctly in furigana and audio, and 七時/四時 are read
  しちじ/よじ.

## 2. Two new districts in World

- **Downtown (繁華街):** taxi rank, food stall (屋台), cinema, electronics shop, hair salon.
- **Enoshima (江の島):** sightseeing-boat pier, seafood restaurant, bike rental, beach hut (海の家), hiking trail
  with a view of Mount Fuji.
- Both streets and all 10 rooms are painted by day and by night, with Japanese signs and introductions.

## 3. Ten new missions, one per place

All use Units 13–18. Each is marked draft and has been played through to the end in the browser.

- **Taxi**, "An Early Start": your morning routine on the way to the station.
- **Food stall**, "Takoyaki Time": ordering with 〜にします. It teaches that street stalls take cash.
- **Cinema**, "A Night at the Movies": talking about films, then inviting Haruka.
- **Electronics**, "A New Phone": 欲しい, 高すぎます, then ちょっと考えます and やっぱり….
- **Salon**, "Just a Trim": your weekend in the past tense.
- **Pier**, "Round the Island": boat times and 来たことがあります.
- **Seafood**, "Lunch by the Sea": しらす丼, and where you live.
- **Bikes**, "Along the Coast": rent, not buy (借りたい, not 買います), and until when (まで).
- **Beach hut**, "A Hot Day at the Beach": hobbies, and how often (時々/あまり).
- **Hiking**, "The View from the Top": Mount Fuji, daily routine, directions.

## 4. Audio

- 628 new ElevenLabs clips, about **5,200 credits**. The Japanese course now has 1,658 clips.
- 56 old clips were removed because their reading changed.
- The key can't read the account balance, so it's worth checking it on the ElevenLabs site.

## 5. The extra items

- **Save-progress nudge.** After a second lesson, signed-out learners see "Save your progress" with a Sign in
  button. It shows once; closing it hides it for good.
- **Sync fixes:**
  - **Switching accounts.** Before, if one person signed out and another signed in on the same phone, the first
    person's progress was merged into the second person's account. Now the phone takes the new account's progress
    instead.
  - **Reset while signed in.** Before, a reset came straight back on the next sync. Now it clears that language
    in the account too. Badges and medals already on the leaderboard stay. If there's no connection, nothing is
    reset and Settings says so.
  - **Deleting an account.** The next account to sign in takes up what's on the phone.
  - **Interrupted syncs** were already safe. Tests now prove it.
- **Automated tests.** `npm test` runs 16 tests of syncing against a pretend phone and database, with no new
  libraries. Run against the old code, they catch the account-switching bug.
- **Lint.** The count went from 55 errors to 0. I tested the parts it touched in the browser: matching pairs,
  the feedback sheet and missions.
- **Small extra.** A puzzled character now says え？ in Japanese instead of the Cantonese 吓？.

## Needs you or Tiffany

1. **Native check of the new Japanese:** words, sentences, lessons and the 10 missions are all `draft`. Worth
   checking first:
   - The polite forms: いらっしゃいませ / いらっしゃい, お探しですか, 何名様.
   - Whether Units 13–18 feel like the right step up for Tiffany.
2. **Have a look at:**
   - Learn: pick Section 5 or 6 from the section list.
   - World: the district picker now lists 4 districts.
   - To check sign-in on another phone, try signing in as a second account on a phone that already has progress.
3. **Say "deploy"** when you're happy.

## Known, not done

- **Characters.** The downtown and Enoshima characters reuse the Hong Kong cut-outs, as the other districts do
  (e.g. Satō-san's qipao). Only the rooms behind them are Japanese.
- **Food stall picture.** Its counter still has an egg-waffle iron. It's small, but it's a Hong Kong detail.
- **Can-do goals** point at Cantonese missions, so Japanese missions never tick them. This was already the case.
- **Cantonese.** These were already there, and I left them alone:
  - One Cantonese audio clip still to make (about 2 credits).
  - check-breakdown lists 面 as unexplained.
