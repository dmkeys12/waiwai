// Speech to text with ElevenLabs, for the /speech-test page: the app sends a recording of the learner, and this
// sends it on to ElevenLabs with the key, which stays here (a key in the app could be copied out of it).
// Only for signed-in players, and only short recordings. Deploy: see docs/speech-test.md.
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as OpenCC from 'npm:opencc-js@1.4.2';

const MODELS = ['scribe_v1', 'scribe_v2', 'scribe_v1_experimental'];
const LANGUAGES = ['yue', 'ja', 'zh', 'en'];
/** About 30 seconds of speech, at most */
const MAX_BYTES = 2_000_000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

// ElevenLabs often writes Cantonese in simplified characters (系, 对): the app's lines are traditional, Hong Kong
// style. Then two Cantonese fixes the general converter gets wrong: 系 is 係 (hai6), and 晒 stays 晒 (唔該晒).
const toHongKong = OpenCC.Converter({ from: 'cn', to: 'hk' });
const cantonese = (text: string) => toHongKong(text).replace(/系/g, '係').replace(/曬/g, '晒');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'POST a recording' });

  const key = Deno.env.get('ELEVENLABS_API_KEY');
  if (!key) return reply(500, { error: 'ELEVENLABS_API_KEY is not set on this function (see docs/speech-test.md)' });

  // signed-in players only
  const auth = req.headers.get('Authorization') ?? '';
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: user } = await supabase.auth.getUser(auth.replace(/^Bearer /, ''));
  if (!user?.user) return reply(401, { error: 'Sign in to use this' });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return reply(400, { error: 'Send the recording as form data (file)' });
  }
  const file = form.get('file');
  if (!(file instanceof File)) return reply(400, { error: 'No recording (file)' });
  if (file.size > MAX_BYTES) return reply(413, { error: 'Recording too long' });
  const model = String(form.get('model') ?? 'scribe_v2');
  const language = String(form.get('language') ?? 'yue');
  if (!MODELS.includes(model) || !LANGUAGES.includes(language)) return reply(400, { error: 'Unknown model or language' });

  const out = new FormData();
  out.append('file', file, file.name || 'speech.webm');
  out.append('model_id', model);
  out.append('language_code', language);
  out.append('tag_audio_events', 'false');
  const started = Date.now();
  const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': key }, body: out });
  const ms = Date.now() - started;
  if (!res.ok) return reply(502, { error: `ElevenLabs said ${res.status}`, detail: (await res.text()).slice(0, 300) });
  const data = await res.json();
  const raw: string = data.text ?? '';
  return reply(200, { raw, text: language === 'yue' ? cantonese(raw) : raw, language: data.language_code, ms });
});
