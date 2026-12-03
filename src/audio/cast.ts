import { lang } from '@/languages';

/**
 * Who speaks with which recorded voice, from the language's pack (src/languages/<id>/voices.ts).
 * Recordings are found by voice and exact text, so the same line in another voice is another recording.
 */

export type VoiceName = string;

/** The voice for lessons, the learner's own replies, and anything not said by a character */
export function learnVoice(): VoiceName {
  return lang().content.voices.learn;
}

/** The voice for a character, or the lesson voice for everyone else */
export function voiceFor(who?: string): VoiceName {
  return (who && lang().content.voices.cast[who]) || learnVoice();
}

/** Recordings are looked up by voice and exact text (trimmed) */
export function clipKey(voice: VoiceName, text: string): string {
  return `${voice}|${text.trim()}`;
}
