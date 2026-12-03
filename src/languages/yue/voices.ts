import type { RecordedVoices } from '../types';

/**
 * Who speaks with which recorded voice. Chosen by Tiffany from the ElevenLabs casting test (Nov 2026).
 * The voices are native Hong Kong Cantonese voices, all recorded with ElevenLabs' eleven_v4 model.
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
  },
  learn: 'conrad',
  cast: {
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
  },
};
