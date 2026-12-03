# WaiWai (working name)

> Picking up work in a new chat session? Start with [docs/HANDOVER.md](docs/HANDOVER.md).

A Duolingo-paced Cantonese course (Hong Kong style, Traditional characters + Jyutping).
Built with Expo / React Native, so one codebase runs on Android (Samsung Fold), iPhone and web.

**Status:** Phase 0 prototype. All 10 units are playable (51 lessons, 157 words). Units 3–10 are fresh drafts waiting for native-speaker review.
All content is a **draft awaiting native-speaker review**.

## Run it

Needs Node.js (LTS). First time only: `npm install`

```powershell
npx expo start
```

- **On your phone (Fold / iPhone):** install **Expo Go** from the Play Store / App Store, make sure the phone is on the
  same Wi‑Fi as the PC, then scan the QR code shown in the terminal (Android: scan inside Expo Go; iPhone: use the Camera app).
- **In a browser:** press `w` in the terminal, or run `npx expo start --web` and open http://localhost:8081.
  Use Microsoft Edge or Chrome for the best Cantonese voices.

Edits to the code or content reload the app automatically.

## Audio (AI voice)

Audio uses the device's built-in text-to-speech voice for Cantonese (`zh-HK` / `yue`). It's free and needs no setup,
but the phone must have a Cantonese voice installed:

- **Samsung / Android:** Settings › General management › Text-to-speech › pick Google's speech engine › install voice data
  for Chinese (Hong Kong) / Cantonese. (Menu names vary a little between phones.)
- **iPhone:** Settings › Accessibility › Spoken Content › Voices › Chinese (Hong Kong).
- **Web:** Edge has natural-sounding Cantonese voices; Chrome has a Google one.

In the app, open ⚙️ Settings › Cantonese voice to pick a voice and press **Test voice**.
All playback goes through `src/audio/speech.ts`, so we can later switch to pre-generated or recorded clips
(e.g. Tiffany's voice) without changing any screens.

## Project layout

| Path | What it is |
|---|---|
| `src/languages/` | One pack per language taught: its name, romanisation, tones, voices, speech recognition and all its content (`types.ts` lists what a pack holds) |
| `src/languages/yue/words.ts` | Cantonese word bank (characters, Jyutping, English, notes). **Tiffany reviews this.** |
| `src/languages/yue/sentences.ts` | Sentences built from known words |
| `src/languages/yue/course.ts` | Units and lessons, in unlock order |
| `src/content/` | The course as the app reads it: lookups and checks over the active language's pack |
| `src/engine/buildLesson.ts` | Turns a lesson's words and sentences into ~15–20 exercises |
| `src/components/exercises.tsx` | The exercise screens (intro, pick meaning, listen, match pairs, tones, build sentence, dialogue) |
| `src/app/` | Screens (Expo Router: every file is a route) |
| `src/data/` | Settings and progress storage behind a `DataStore` interface |
| `src/config/brand.ts` | App name and colours |
| `docs/future-backend-schema.sql` | Proposed SQL schema for when accounts are added |

## WaiWai World (real-life practice)

The **World** tab is an illustrated Hong Kong neighbourhood. The café (茶餐廳) and the office are open; the other places are "coming soon".
Tap the character there (Ling at the café, Kit at the office) to pick a mission. Missions are scripted conversations where you choose what to say;
an unsuitable choice makes Ling look puzzled and explains why, and you try again.

- Missions are data: `src/languages/yue/missions/` (café: `sayHello.ts`, `orderBreakfast.ts`; office: `meetColleague.ts`; all Cantonese is a **draft** for review).
- Four ways to play a mission: Guided (English shown), Practice (English hidden), 🎤 Speak practice (say your answers out
  loud with the English and Cantonese shown) and 🎤 Speak (you see only the English; showing or hearing the Cantonese counts
  as a hint). The phone's speech recogniser listens, and `src/audio/speechMatch.ts` decides which answer you said.
- The conversation engine and checks: `src/features/world/engine/` (missions are validated on startup in development).
- Scenes are painted pictures in `assets/world/` with characters cut out using `scripts/cutout-character.py`;
  each place's layout (crop, counter line, character position) is in `src/features/world/data/scenes.ts`.
- Each mission recommends a Learn lesson but is never locked. Results are saved separately from lesson progress;
  XP is given only the first time a mission is completed.

## Adding a lesson

1. Add any new words to `src/languages/yue/words.ts` (3–5 per lesson).
2. Add sentences to `src/languages/yue/sentences.ts`. They may only use words already taught.
3. Add the lesson to a unit in `src/languages/yue/course.ts`.

In development the app checks the content on startup and warns in the terminal or browser console if a sentence uses a
word before it's taught, or refers to an unknown id. To run the full check from the command line (it also builds every
lesson to catch broken exercises):

```
node scripts/check-content.js
```

It also flags badly formed Jyutping, a character count that doesn't match the syllables, two words sharing an English
meaning, duplicate ids, and common simplified characters.

Tip: in ⚙️ Settings turn on **Unlock all lessons** to jump straight to any lesson while testing.

## Renaming the app

Change `APP_NAME` in `src/config/brand.ts` and `"name"` in `app.json`.

## Accounts later

Every screen talks to `store` in `src/data/index.ts`, which today is on-device storage for a single local user.
To add accounts, implement the same `DataStore` interface against an API (see the SQL schema in `docs/`),
add a sign-in screen, and switch `store` and `user` over. The progress rules in `src/data/progress.ts`
are pure functions, so the server can reuse them.

## Installing on an Android phone (APK)

Speak missions use the phone's speech recogniser, so they need a real build of the app (not Expo Go).

1. Sign in to Expo once (a free account is enough): `npx eas-cli@latest login`
2. Build an installable APK in the cloud: `npx eas-cli@latest build --platform android --profile preview`
   The first time, say yes to creating the EAS project and to generating a new Android keystore.
3. When the build finishes, open the link it prints (or the build page on expo.dev) on your phone and install the APK.
   Android will ask you to allow installs from your browser the first time.

For Speak missions on Android, Cantonese speech recognition comes from Google. If the app says Cantonese isn't
supported, add "Cantonese (Hong Kong)" as a language in the Google app's voice settings.
