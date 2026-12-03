# Handover

What a new chat session needs to pick up work on WaiWai. Read `AGENTS.md` (project rules) and `README.md`
(the Cantonese app) first; this file covers where things stand, how we work, and the Japanese pilot.

_Last updated: 3 December 2026._

## Where things stand

- **Branch:** `waiwai-world-4l0qtq-d1eu17`. Commit and push there. Don't open pull requests unless asked.
- **Live site:** https://waiwai.expo.app. Dale and Tiffany test on it. Deploy after each change Dale asks for
  (see "Deploy" below).
- **Cantonese** (`src/languages/yue/`) is the main course and should stay unchanged by Japanese work.
- **Japanese** (`src/languages/ja/`) is a **draft pilot**. Everything in it still needs checking by Tiffany and a
  native speaker. It's chosen from the **Learning** dropdown on the **You** page, under the next-lesson button
  (`src/components/LanguagePicker.tsx`), where it's marked Draft (`draft: true` in its pack).

### Japanese pilot so far

- **Learn:** 6 sections, 18 units, 91 lessons, furigana over kanji.
  - Section 1, Units 1–3: greetings, introductions, numbers.
  - Section 2, Units 4–6: food and shopping, family and home, asking questions.
  - Section 3 'Out and about', Units 7–9: days and time, shopping, getting around.
  - Section 4 'Settling in', Units 10–12: feelings, weather, health.
  - Section 5 'Friends and free time', Units 13–15: hobbies (〜が好き, 上手/下手), making plans (〜ましょう,
    ちょっと…), the past (〜ました, 〜かった, 〜たことがあります). Background: Enoshima from the beach.
  - Section 6 'Day to day', Units 16–18: your day (times, 〜て、それから), home (住んでいます, 狭いです。でも…),
    wanting things (欲しい, 〜たい, 〜すぎます, 〜にします). Background: a Tokyo riverside walk.
- **World:** a Tokyo map with 4 districts and 20 places, each with day and night pictures and one mission.
  - District 1: café, apartment, office, market, park.
  - District 2 'By the station' (駅前): Grandma's house, set-meal restaurant, station, clothes shop, pharmacy.
  - District 3 'Downtown' (繁華街): taxi, food stall (屋台), cinema, electronics, hair salon. Units 13–18.
  - District 4 'Enoshima' (江の島): boat pier, seafood, bike rental, beach hut (海の家), hiking trail. Units 13–18.
- **Chat:** 3 chats and a phone call (`src/languages/ja/chats/`).
- **Audio:** 1,658 ElevenLabs clips in `src/languages/ja/clips.ts`. Koji speaks the learner's lines, Sakura the
  women, Yuya the men.
- **Accounts** (Supabase, `src/data/cloud.ts`, `src/data/sync.ts`, `src/state/Account.tsx`): sign in with Google
  (web) or an emailed link, a username, an animal picture, progress synced between devices, and a leaderboard.
  `npm test` runs the sync tests against an in-memory device and database (`tests/`).

### Recent changes (this session's last few commits)

- **Overnight, 3 December** (see `docs/morning-report.md`): Japanese Sections 5–6, Downtown and Enoshima with
  10 missions, 628 new clips, the sign-in nudge, sync fixes for switching accounts and resetting, `npm test`, and
  lint cleared (0 errors). Not deployed.
- **Long Japanese text fits its box.** `fitLine` in `src/components/ui.tsx`, used by `Furigana`:
  - Kana run together can't wrap, so a long line could run off its box.
  - A word that doesn't fit shrinks to stay on one line, down to half size.
  - A sentence shrinks down to 80%.
  - Nothing goes below 16px. Past that, the line wraps between characters instead.
  - The width is measured only while the text is at full size. Speech bubbles are only as wide as their words,
    so measuring after shrinking made them shrink again and again.
- **Chat cards in World.**
  - Japanese missions have one-line briefs in `src/features/world/data/briefs.ts`.
  - The status line is shortened to "Next: Speaking Test ›" or "Best 90%", on one line.

### Known issues and ideas not done

- **Satō-san's outfit.** Her art (cast id `leungje`) is shared with Cantonese, so she wears a Chinese qipao in
  the Japanese restaurant. The fix would be to redraw her four expressions in Japanese clothing.
- **Matching tiles.** A long word like おはようございます wraps onto two lines in a matching tile. That's
  intended, but could be revisited.
- **Saved progress.** Signed out, progress is kept only on the device (localStorage on web), and on iPhone
  Safari it is deleted after 7 days without visiting, unless the app is on the Home Screen. After a second lesson,
  Learn nudges signed-out people to sign in.
- **Can-do goals and Japanese.** The can-do goals point at Cantonese mission ids, so Japanese missions never tick
  them.
- **Cast art in Japanese places.** The downtown and Enoshima characters reuse the Hong Kong cut-outs (as the
  other districts do). The rooms behind them are Japanese now.

## How we work

- **Explain to Dale in plain words** what changed and what he'll see. Send screenshots when something looks
  different.
- **Check in the browser before deploying**, at iPhone size (390×844). Tiffany tests on an iPhone.
- **Don't reformat existing files** with prettier.
- **New Japanese content.** Mark it `review: 'draft'` and say in the reply that it needs native checking.

## Checks (run before every commit)

```bash
npx tsc --noEmit
npx expo lint                      # clean: 0 errors, 0 warnings
npm test                           # sync tests (node:test, no network)
node scripts/check-content.js
node scripts/check-chat.js
node scripts/check-breakdown.js    # one "面 min6" line is expected
node scripts/generate-audio.js --dry-run
node scripts/ja/check-ja.js        # Japanese content: problems should be 0, and Cantonese 0
node scripts/ja/check-ja-missions.js
node scripts/ja/check-ja-chats.js
node scripts/ja/check-missions.js  # Cantonese missions: "0 problems"
```

## Run and look at it

```bash
pkill -f "expo start"; (CI=1 npx expo start --web --port 8081 --clear > /tmp/dev.log 2>&1 &)
```

- **Hot reload isn't reliable after edits to `src/components/ui.tsx`.** Restart the server with `--clear` before
  trusting a screenshot.
- **Playwright** is preinstalled; `require('playwright')` works.
- **Switch to Japanese in a test** by setting localStorage `gonggong:v1:local:language` to `'ja'` and reloading.
  - Japanese progress is under `gonggong:v1:local:ja:*`, e.g. `:ja:world` and `:ja:settings`.
  - Cantonese uses the old keys with no language part.
- **Play a mission through:** `node scripts/ja/ja-play.js <outdir> <missionId> "<romaji of each pick>"...`
  - It saves a screenshot after each pick.
  - Mission ids start with `ja-`, e.g. `ja-office-first-day`.
  - URLs are `/mission/<id>?mode=play&from=place`. Places are at `/place/<placeId>`, e.g. `/place/office`.

## Deploy

```bash
rm -rf dist && npx expo export -p web > /dev/null 2>&1 \
  && EXPO_TOKEN=proxy-injected npx -y eas-cli@latest deploy --prod --non-interactive
```

The Expo token is injected by the environment's proxy. It should print `Production URL https://waiwai.expo.app`.

## Commits

End each commit message with:

```
Co-Authored-By: <the model's name> <noreply@anthropic.com>
Claude-Session: <this session's URL>
```

## Japanese language pack: where things go

| File | What's in it |
|---|---|
| `src/languages/ja/index.ts` | The pack: script settings (`furigana: true`), cast names, place names, signs, intros and welcomes (`world.places`) |
| `words.ts`, `sentences.ts` | Vocabulary and sentences; each has target, roman (Hepburn with macrons) and English |
| `course.ts` | Sections, units, lessons; each unit has a host character |
| `glossary.ts` | Readings and meanings for phrases that appear in lines but aren't course words |
| `missions.ts` | The 10 World missions (`MISSIONS`) |
| `chats/` | Chat conversations and the phone call |
| `pictures.ts` | Emoji for each word, plus `WORD_ART` and `ICON_ART`, which map ids to drawings (a `ja-` prefix means Japanese's own drawing) |
| `voices.ts` | ElevenLabs voice ids, and `readAloud`: kanji sent to the voice as kana so it reads them as the course teaches (明日 as あした) |
| `clips.ts` | Generated by `scripts/generate-audio.js`. Don't edit by hand |

Shared code that Japanese hooks into:
- `src/components/learn/DaySky.tsx`: Learn backgrounds for each section (`SCENES['ja:s1']`…).
- `src/features/world/art/districts.ts`: the Tokyo map districts.
- `src/features/world/data/scenes.ts`: room pictures for each place, day and night.

Rules the checks enforce:
- A word must be taught before a sentence uses it.
- Romaji must match the kana.
- Every line's words must be known or in the glossary.

## Audio (ElevenLabs)

```bash
ELEVENLABS_API_KEY=proxy-injected NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt \
  node scripts/generate-audio.js --lang ja
```

- **The key is injected by the proxy.** Never put it in code or chat.
  - The key can't read the account balance, so warn Dale about credits before big batches.
  - The last batch of 469 clips was about 2,900 credits.
- **Run `--dry-run` first** to see how many new clips will be made. Existing clips are reused, since they're named
  by a hash of the voice and the text.
- **Who speaks a line** is picked by the cast member's gender. The learner is always Koji.

## Art (OpenAI image API)

Scripts are in `scripts/ja/`. All of them call the image API through the proxy, so they need this environment:

```bash
export MODEL=gpt-image-2.6-flare NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt
```

The scripts:
- **`art-objects.js <jobs.json> <outdir> [ids]`** draws icons and word pictures on transparent backgrounds.
  - It matches the house style using the cat face and Ah Yan as references.
  - Jobs look like `art-objects-example.json`.
  - It skips files that already exist, so re-run it after a network error.
- **`art-edit.js <reference.png> <out.png> <prompt.txt>`** repaints a picture, e.g. turns a Hong Kong room into
  a Tokyo one so the characters stand in the same places. Set `SIZE`, e.g. `SIZE=1536x1024`.
- **`art-edit-refs.js <out.png> <prompt.txt> <picture> <refs...>`** does the same with extra style references.
- **`align-night.py day.png night.png out.png`** lines a night picture up with its day picture. It needs
  `pip install opencv-python-headless`.

Installing art:
- Word pictures and icons go in `assets/words/` (224px webp) and `assets/icons/` (192px webp), named `ja-<id>`.
- Then run `node scripts/build-art-map.js` and map the id in `src/languages/ja/pictures.ts`.
- Rooms go in `assets/world/soft/<place>-tokyo.webp` (day) and `assets/world/night-rooms/<place>-tokyo.webp` (night).

Things that went wrong before:
- Pictures with English words written on them.
- Wrong counts, e.g. "three people" drawn as two.
- Two characters who looked the same.
- Clashes with other words' pictures.

Always look at every new picture before installing it.
