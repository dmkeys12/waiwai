/**
 * Checks that the ElevenLabs API key in .env.local works:
 *   node scripts/elevenlabs-check.js
 * Shows the plan and credits left, and makes one tiny test clip (about 3 credits).
 * The key is never printed.
 */
const fs = require('fs');
const path = require('path');

function readKey() {
  const file = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(file)) return null;
  const line = fs.readFileSync(file, 'utf8').split(/\r?\n/).find((l) => l.startsWith('ELEVENLABS_API_KEY='));
  const key = line?.slice('ELEVENLABS_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
  return key || null;
}

async function main() {
  const key = readKey();
  if (!key) {
    console.log('No key found. Paste it after ELEVENLABS_API_KEY= in .env.local and save.');
    process.exit(1);
  }
  console.log(`Key found (${key.length} characters, ends …${key.slice(-4)}).`);
  const headers = { 'xi-api-key': key };

  // 1. the account: plan and credits (needs the key's "User: read" permission)
  const sub = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers });
  if (sub.ok) {
    const s = await sub.json();
    console.log(`Plan: ${s.tier}. Credits used this month: ${s.character_count} of ${s.character_limit}.`);
  } else {
    console.log(`Account check: ${sub.status} ${sub.statusText} (fine if the key has no "User" permission).`);
  }

  // 2. voices this key can use
  const voicesRes = await fetch('https://api.elevenlabs.io/v1/voices', { headers });
  if (!voicesRes.ok) {
    console.log(`Voices: ${voicesRes.status} ${voicesRes.statusText}. ${await voicesRes.text()}`);
    if (voicesRes.status === 401) console.log('The key was rejected: check it was copied in full, or give it the "Voices: read" permission.');
    process.exit(1);
  }
  const { voices } = await voicesRes.json();
  console.log(`Voices available: ${voices.length} (e.g. ${voices.slice(0, 5).map((v) => v.name).join(', ')})`);

  // 3. one short Cantonese test clip (not saved)
  const voice = voices[0];
  const tts = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.voice_id}?output_format=mp3_22050_32`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: '你好！', model_id: 'eleven_multilingual_v2' }),
  });
  if (!tts.ok) {
    console.log(`Text to speech: ${tts.status} ${tts.statusText}. ${await tts.text()}`);
    process.exit(1);
  }
  const bytes = (await tts.arrayBuffer()).byteLength;
  console.log(`Text to speech works: made a test clip of 你好！ (${(bytes / 1024).toFixed(1)} KB) with ${voice.name}.`);
  console.log('All good.');
}

main().catch((e) => {
  console.log(`Couldn't reach ElevenLabs: ${e.message}`);
  process.exit(1);
});
