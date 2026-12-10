import type { RecordedVoices } from '../types';

/**
 * Who speaks with which recorded voice. Chosen by Tiffany from the ElevenLabs casting test (Nov 2026).
 * The voices are native Hong Kong Cantonese voices, recorded with ElevenLabs' eleven_v4 model; Bella, Shirley and
 * Maria are Ashley's recordings re-voiced. Cathy was dropped (Tiffany, Dec 2026).
 */
export const VOICES: RecordedVoices = {
  model: 'eleven_v4',
  languageCode: 'yue',
  ids: {
    lotus: 'eVQGYWLFAYLvlBbvSyCs',
    cathy: 'pyCpQJNpFBywhVAwOzn6',
    ashley: 'QGkOoAj7YgIlClms2TQU',
    conrad: 'm3H5X5MHcHEGcMyb4GG1',
    wognlee: 'iN00I1rG0iipkjK4TRQ9',
    luckychan: 'cHDwXsKG0qHMNLIjOusN',
    // re-voiced from Ashley (see revoiced below); chosen by Tiffany, Dec 2026
    bella: 'hpp4J3VqNfWAUOO0d1Us',
    shirley: 'XvN4K0Imrj7mS1SHjbLY',
    maria: 'wGcFBfKz5yUQqhqr0mVy',
  },
  revoiced: {
    bella: { from: 'ashley', model: 'eleven_multilingual_sts_v2', seed: 1234 },
    shirley: { from: 'ashley', model: 'eleven_multilingual_sts_v2', seed: 1234 },
    maria: { from: 'ashley', model: 'eleven_multilingual_sts_v2', seed: 1234 },
  },
  learn: 'conrad',
  // from Tiffany's check of Units 1 and 2 (Dec 2026)
  sayAs: {
    呀: '啊',
    '好呀，拜拜！': '好啊，拜拜！',
    '阿玲，你好！': '阿零，你好！',
    '唔係，我叫阿明。': '唔係，我叫阿鳴。',
    '聽日送個蛋撻俾你！': '聽日送個但撻俾你！',
  },
  retake: { 叫: 2, 名: 2, '我要奶茶。': 2 },
  cast: {
    // Ashley for now: Tiffany found Shirley unclear in Ling's lines (Dec 2026)
    ling: 'ashley',
    janje: 'lotus',
    leungje: 'lotus',
    ahsi: 'ashley',
    ahyan: 'ashley',
    kit: 'wognlee',
    chanbaak: 'luckychan',
    hosaang: 'conrad',
    wongsaang: 'conrad',
    grandma: 'maria',
    // Mong Kok and the Island: sharing the six voices for now
    laisifu: 'luckychan',
    ahkei: 'shirley',
    fongje: 'bella',
    ahfung: 'wognlee',
    ahman: 'lotus',
    cheungsaang: 'conrad',
    ahkeung: 'wognlee',
    leibaak: 'luckychan',
    ahching: 'shirley',
    meije: 'bella',
  },
};
