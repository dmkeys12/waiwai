import { lang, liveRecord } from '@/languages';

/** Recorded clips for the language being learned, by "voice|text" (see cast.ts), from its pack */
export const CLIPS: Record<string, number> = liveRecord(() => lang().content.clips);
