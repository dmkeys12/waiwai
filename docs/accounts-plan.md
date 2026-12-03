# Accounts and saved progress: the plan

_Draft, 3 December 2026. Nothing here is built yet._

## Why

Today all progress lives on the device (`src/data/localStore.ts`). That has three problems:

- **iPhone Safari deletes it** after 7 days without a visit to the site.
- **It doesn't follow you** from phone to computer, or to a new phone.
- **Clearing the browser** loses everything, with no way back.

Accounts fix all three. Nobody should *have* to make one, though.

## How it feels to the learner

1. **No sign-up wall.** A new learner opens the app and starts Lesson 1 straight away, as today. Their
   progress is saved on the device, exactly as now.
2. **A nudge at the right moment.** After their 2nd finished lesson (or 1st World mission), WaiWai says: "Save
   your progress so you never lose it?", with **Save my progress** and **Not now**.
   - **Not now** hides it for a week. It never blocks anything.
   - It comes back sooner on iPhone Safari, where the 7-day wipe is a real risk.
3. **Always available.** The You page and Settings have **Sign in / Save your progress** at any time.
4. **Signing in takes one tap.** Choices:
   - **Sign in with Apple**
   - **Sign in with Google**
   - **Email me a sign-in link** (no password to remember)
5. **"Your progress is saved."** From then on it syncs in the background. No sync buttons, no waiting.
6. **Signing out** leaves a copy on the device, so the app keeps working, and asks before removing it.

**Continue without an account** stays a first-class choice: everything works offline and on-device, as now.

## What happens to existing progress (e.g. Tiffany's)

On the **first sign-in**, everything already on the device goes up to the new account. Nothing is lost.

That covers:
- Both languages (Cantonese and Japanese), each separately.
- Lessons, scores, streak and XP.
- Words due for review.
- World missions and medals, skill badges.
- Chats, and chats due a refresh.
- Settings, and "About you".

If the account **already has progress** (signing in on a second device), the two are **merged, keeping the best of
both**, and the app says what it did ("Added 12 lessons from this phone").

### Merge rules

| What | Rule |
|---|---|
| A lesson, mission or chat | Done if done on either. Keep the higher best score, add up the completions, keep the earliest first-done date and the latest last-done date. |
| World medals, skill badges | Won if won on either (they come from the rules above). |
| Words (seen / right / wrong) | Add up the counts; keep the latest "last seen" and the review schedule that's due soonest. |
| XP | Added up from the history, so nothing counts twice. |
| Streak | Worked out again from the days you were active on either device. |
| A lesson half-way through | Keep the most recent one. |
| Settings | Keep the account's, except things that belong to the device (voice, speech speed). |

Every finished lesson and mission is already saved as an attempt with a time. The cloud keeps those
attempts, so a merge is "put both histories together and add up again". That's safe to repeat, and an upload
that's retried after a dropped connection doesn't count twice (each attempt has its own id).

## Offline

The app keeps working with no signal: it saves on the device first, as now, and sends changes up when it's
back online. If two devices change the same thing while offline, the merge rules above decide.

## What we'd build it with

- **Supabase** (hosted Postgres + sign-in). It has Apple, Google and email-link sign-in built in, works
  with Expo, and has a free tier that covers a small app. `docs/future-backend-schema.sql` was already written
  for it.
- **An `ApiStore`** beside `localStore`, behind the same `DataStore` interface (`src/data/types.ts`). The
  screens don't change. `localStore` stays as the offline copy and for people without an account.
- **Storage keys** already include a user id (`gonggong:v1:local:…`), so the device copy moves from `local`
  to the account's id on first sign-in.

### How progress is stored (decided: documents, plus a leaderboard table)

- **Progress** is saved as one document per learner per language (progress, World, chat, settings), as on the
  device today. The app merges with the rules above. It's quick to build, and easy to change while the app is
  still changing.
- **The leaderboard** gets its own small table, one row per learner per language: username, skill badges
  (Listening, Speaking, Reading), silver and gold medals, and when each was won. The server updates it each
  time progress syncs, so the leaderboard never has to read anyone's full progress.
- The full table design in `docs/future-backend-schema.sql` can come later if we need detailed reports.

## Usernames and the leaderboard

- **Picked at sign-up**, after sign-in: "Choose a username". A suggestion is filled in (e.g. "HappyDumpling42"),
  so it's one tap to accept.
- **Unique**, 3–20 letters, numbers and underscores. Rude words are blocked. Changeable in Settings.
- **The only thing others see** is the username, skill badges and medals. Never the email, the real name, or
  "About you".
- **A language picker at the top** (Cantonese, Japanese…): each language has its own leaderboard.
- **Ranked by achievements**, as on the You page: skill badges, silver medals and gold medals. Most in total
  first; a tie goes to more gold medals, then to whoever got there first. Each row shows the username and the
  three counts with their badge and medal pictures.
- **This week and All time** tabs. This week counts what was won since Monday, so new learners can be near the
  top.
- **Opt out:** "Show me on the leaderboard" in Settings (on by default; off hides you completely).
- **Only for signed-in learners**: people without an account see the leaderboard, with a "Sign in to join" note.
- **Later:** friends (follow a username), and leagues.

## Things the stores require

- **Delete my account** in Settings, which removes everything from the server. Apple requires this for any app
  that lets you make an account.
- **Sign in with Apple** must be offered if Google sign-in is, in the iPhone app.
- **A privacy policy** page saying what's stored (email, progress) and that it isn't sold or shared.

## Set up so far

- **Supabase project:** `oidjtkptbyiakgqfxszc` (East US, free plan). The app will use only its publishable key.
- **Database (done, 3 December 2026):** `supabase/migrations/0001_accounts.sql` creates `profiles` (username,
  leaderboard opt-out), `progress_docs` (one document per learner, language and kind), `achievements` (each
  badge and medal, and when it was won), and the functions `leaderboard`, `username_available` and
  `delete_my_account`. Tested: ranking, This week, hidden learners, a stranger can't read anyone's progress,
  and deleting an account removes everything.
- **Still to set in Supabase (Authentication → URL Configuration):** Site URL `https://waiwai.expo.app`, and
  redirect URLs `https://waiwai.expo.app/**` and `http://localhost:8081/**`.
- **Email:** Supabase's built-in email sends only a couple of sign-in links an hour. Before real users, connect
  an email service (e.g. Resend) under Authentication → Emails → SMTP.

## Steps

1. **Backend:** a Supabase project, its tables and the security rules (each person can only read and write
   their own progress; the leaderboard shows usernames, badges and medals only).
2. **`ApiStore` and sync:** upload on first sign-in, merge, background sync, offline queue.
3. **Sign-in screens:** the nudge, the sign-in sheet, choosing a username, the "saved" state on the You page,
   sign out, delete account.
4. **Leaderboard:** the language picker, the This week and All time lists, and the Settings opt-out.
5. **Testing:** a fresh install; Tiffany's case (lots of local progress, first sign-in); two devices with
   different progress; offline then online; sign out and back in.
6. **Release:** to the live site first, for Dale and Tiffany, before any app-store build.

## Decisions (Dale, 3 December 2026)

1. **Sign-in:** Apple, Google and an email link. ✔
2. **Nudge:** after the 2nd lesson. ✔
3. **Backend:** Supabase. ✔
4. **Storage:** progress as documents, with a separate leaderboard table. ✔
5. **Sharing:** a public username, on a leaderboard of badges and medals, chosen by language. ✔

## Until then

Tiffany's progress on iPhone Safari is wiped if she doesn't open the site for 7 days. She should open it at
least once a week. Adding it to the Home Screen *doesn't* help now: a Home Screen web app has its own storage,
so it would start empty.
