import { lang, liveRecord } from '@/languages';

/** Pictures for words (emoji for now), keyed by word id, from the language's pack */
export const PICTURES: Record<string, string> = liveRecord(() => lang().content.pictures);
