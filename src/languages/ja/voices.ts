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
  // lines speech-to-text heard worse than Koji's: the clearest of six takes, read after a short lead-in (Dec 2026)
  context: {
    'sakura|雨': ['次の言葉を読みます：', '。', 3],
    'yuya|耳': ['次の言葉を読みます：', '。', 1],
    'yuya|前': ['次の言葉を読みます：', '。', 1],
    'yuya|シャワー': ['次の言葉を読みます：', '。', 4],
    'yuya|浴びて': ['次の言葉を読みます：', '。', 1],
    'sakura|人': ['次の言葉を読みます：', '。', 1],
    'sakura|髪': ['次の言葉を読みます：', '。', 5],
    'yuya|禁煙': ['次の言葉を読みます：', '。', 1],
    'sakura|万': ['次の言葉を読みます：', '。', 2],
    'sakura|チャージ': ['次の言葉を読みます：', '。', 1],
    'yuya|日': ['次の言葉を読みます：', '。', 1],
    'yuya|お湯が出ません。': ['日本語で話しましょう。', '', 1],
    'sakura|りんご': ['次の言葉を読みます：', '。', 1],
    'sakura|青い': ['次の言葉を読みます：', '。', 1],
    'yuya|駅': ['次の言葉を読みます：', '。', 1],
  },
};
