import type { RecordedVoices } from '../types';

/**
 * Who speaks with which recorded voice: native Japanese (Kanto) voices, recorded with ElevenLabs' eleven_v4 model.
 * Just three for now: Yuya for the men, Sakura for the women, and Koji for you (lessons and your replies).
 */
export const VOICES: RecordedVoices = {
  model: 'eleven_v4',
  languageCode: 'ja',
  ids: {
    yuya: 'Zhy8a4lYlr7RVxcnOsK9',
    sakura: 'uWBQlb1gDVB4pLNUh1nU',
    koji: 'YtLXDp1ffXOa1EhXx19q',
  },
  learn: 'koji',
  readAloud: ['四', '七', '九', '家', '今', '今晩', '何', '歳', '明日', '一日', '時', '回', '風', '目'],
  cast: {
    // the women
    ling: 'sakura',
    janje: 'sakura',
    leungje: 'sakura',
    ahsi: 'sakura',
    ahyan: 'sakura',
    ahkei: 'sakura',
    fongje: 'sakura',
    ahman: 'sakura',
    ahching: 'sakura',
    meije: 'sakura',
    grandma: 'sakura',
    // the men
    kit: 'yuya',
    chanbaak: 'yuya',
    hosaang: 'yuya',
    wongsaang: 'yuya',
    laisifu: 'yuya',
    ahfung: 'yuya',
    cheungsaang: 'yuya',
    ahkeung: 'yuya',
    leibaak: 'yuya',
  },
};
