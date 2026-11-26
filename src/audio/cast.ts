/**
 * Who speaks with which recorded voice. Chosen by Tiffany from the ElevenLabs casting test (Nov 2026).
 * The voices are native Hong Kong Cantonese voices, all recorded with ElevenLabs' eleven_v4 model.
 * No imports, so scripts/generate-audio.js can read this file directly.
 */

export const VOICE_IDS = {
  lotus: 'eVQGYWLFAYLvlBbvSyCs',
  cathy: 'pyCpQJNpFBywhVAwOzn6',
  ashley: 'QGkOoAj7YgIlClms2TQU',
  conrad: 'm3H5X5MHcHEGcMyb4GG1',
  wognlee: 'iN00I1rG0iipkjK4TRQ9',
  luckychan: 'cHDwXsKG0qHMNLIjOusN',
} as const;

export type VoiceName = keyof typeof VOICE_IDS;

/** Lessons, the learner's own replies, and anything not said by a character */
export const LEARN_VOICE: VoiceName = 'conrad';

/** World character id → voice */
export const CAST: Record<string, VoiceName> = {
  ling: 'cathy',
  janje: 'lotus',
  leungje: 'lotus',
  ahsi: 'ashley',
  ahyan: 'cathy',
  kit: 'wognlee',
  chanbaak: 'luckychan',
  hosaang: 'conrad',
  wongsaang: 'conrad',
  // no older woman's voice yet: Lotus (calm) until one is added from the Voice Library
  grandma: 'lotus',
  // Mong Kok and the Island: sharing the six voices for now
  laisifu: 'luckychan',
  ahkei: 'ashley',
  fongje: 'cathy',
  ahfung: 'wognlee',
  ahman: 'lotus',
  cheungsaang: 'conrad',
  ahkeung: 'wognlee',
  leibaak: 'luckychan',
  ahching: 'ashley',
  meije: 'cathy',
};

/** The voice for a character, or the lesson voice for everyone else */
export function voiceFor(who?: string): VoiceName {
  return (who && CAST[who]) || LEARN_VOICE;
}

/** Recordings are looked up by voice and exact text (trimmed) */
export function clipKey(voice: VoiceName, text: string): string {
  return `${voice}|${text.trim()}`;
}
