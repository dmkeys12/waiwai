import { lang, liveRecord } from '@/languages';

/** How loud each recording is, twenty times a second (0 silent to 9), by the same "voice|text" as clips.ts */
export const MOUTHS: Record<string, string> = liveRecord(() => lang().content.mouths);
