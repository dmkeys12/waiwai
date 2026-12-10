# Speech test: the app's recogniser against ElevenLabs

`/speech-test` (on the web, not linked from the app) lets you say a line and see how two speech-to-text services
heard the same go:

- **The app now**: the browser's own recogniser, which lessons, chats and World use today.
- **ElevenLabs**: a recording of the same go, sent to ElevenLabs' speech to text (Scribe).

Each shows what it heard and whether the app would count it, at your Speaking check level. You need to be signed in.

The ElevenLabs key can't be in the app (anyone could copy it out of the page), so the recording goes through a
Supabase Edge Function, `supabase/functions/transcribe`, which holds the key. It only answers signed-in players,
takes recordings up to about 30 seconds, and turns ElevenLabs' simplified characters into Hong Kong ones (系 → 係).

## Setting it up (once)

Either way works. The dashboard needs nothing installed.

### In the Supabase dashboard

1. Open the WaiWai project, then **Edge Functions › Secrets**. Add a secret named `ELEVENLABS_API_KEY` with your
   ElevenLabs API key as its value (elevenlabs.io › your profile › API keys). The key needs the
   Speech to Text permission.
2. **Edge Functions › Deploy a new function › Via editor**. Name it `transcribe`, replace the example code with the
   whole of `supabase/functions/transcribe/index.ts`, and deploy.
3. Open the function's **Details** and turn **Verify JWT** off (the function checks who's signed in itself, and the
   app's new-style keys don't pass Supabase's older check). Save.

### Or with the Supabase command line

From the project folder:

```bash
npx supabase login
npx supabase secrets set ELEVENLABS_API_KEY=<your key> --project-ref oidjtkptbyiakgqfxszc
npx supabase functions deploy transcribe --project-ref oidjtkptbyiakgqfxszc --no-verify-jwt
```

Then open https://waiwai.expo.app/speech-test, sign in if asked, and try it.

## Reading the results

- **Would count / Wouldn't count**: what the app would do with what was heard, for the line you picked.
- **% of the line heard**: how many of the line's characters it heard, in order (sound-alikes count).
- **wrote:** what ElevenLabs wrote before it was turned into Hong Kong characters.
- The ElevenLabs time is from tapping Stop to the answer arriving. The app's recogniser hears you as you speak.
