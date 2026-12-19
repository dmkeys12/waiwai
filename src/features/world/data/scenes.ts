import { lang, liveRecord } from '@/languages';
import { Expression } from '../types';
import { STRANGERS } from './strangers';

/**
 * How each place's scene is put together: a painted background, the character who
 * stands behind the counter or desk, and the outline of whatever is in front of them.
 *
 * All positions are in the background picture's own pixels, so swapping in a new
 * picture only means changing that place's numbers here.
 * Characters are cut out with scripts/cutout-character.py.
 */
export interface SceneConfig {
  /** Background picture and its size in pixels */
  image: number;
  /** The same picture after dark, for places where you can tell (lined up exactly: art-test/world-street/night-rooms.py) */
  night?: number;
  imageSize: { w: number; h: number };
  /** The part of the picture shown (keep it 3:2) */
  crop: { x: number; y: number; w: number; h: number };
  /** The back edge of the counter/desk top: the character is cut off along here */
  counterTop: number;
  /** Outlines of everything in front of the character, as [x, y] points */
  front: [number, number][][];
  character: {
    /** One cut-out per expression; missing ones fall back to `happy` */
    images: Partial<Record<Expression, number>> & { happy: number };
    /** Cut-out size in pixels, and the waist line (where the counter should cut) */
    source: { w: number; h: number; waist: number };
    /** Where the character stands (their centre) and how wide they're drawn */
    centerX: number;
    width: number;
  };
  /** Where the reaction bubble (吓？) appears */
  reactionAt: { x: number; y: number };
}

/** The whole picture below the counter top, for counters that are straight and level */
const belowLine = (y: number, size: { w: number; h: number }): [number, number][] => [
  [0, y],
  [size.w, y],
  [size.w, size.h],
  [0, size.h],
];

const CAFE_SIZE = { w: 1536, h: 1024 };
const OFFICE_SIZE = { w: 1536, h: 1024 };
const MARKET_SIZE = { w: 1536, h: 1024 };
const HOME_SIZE = { w: 1536, h: 1024 };
const PARK_SIZE = { w: 1536, h: 1024 };
const DIMSUM_SIZE = { w: 1536, h: 1024 };
const MTR_SIZE = { w: 1536, h: 1024 };
const CLOTHES_SIZE = { w: 1536, h: 1024 };
const PHARMACY_SIZE = { w: 1536, h: 1024 };
const FAMILY_SIZE = { w: 1536, h: 1024 };

/**
 * Each Hong Kong street's pavement, looking along it, for the people you stop on the street: one scene for each of
 * them (`pavement-<district>:<walker>`), with no counter: they stand in front of you, cut off at the bottom.
 */
const PAVEMENT_SIZE = { w: 1536, h: 1024 };
const PAVEMENT_PICTURES: Record<string, { day: number; night: number }> = {
  neighbourhood: { day: require('../../../../assets/world/soft/pavement-neighbourhood.webp'), night: require('../../../../assets/world/night-rooms/pavement-neighbourhood.webp') },
  town: { day: require('../../../../assets/world/soft/pavement-town.webp'), night: require('../../../../assets/world/night-rooms/pavement-town.webp') },
  mongkok: { day: require('../../../../assets/world/soft/pavement-mongkok.webp'), night: require('../../../../assets/world/night-rooms/pavement-mongkok.webp') },
  island: { day: require('../../../../assets/world/soft/pavement-island.webp'), night: require('../../../../assets/world/night-rooms/pavement-island.webp') },
};
const pavement = (district: string, walker: string): SceneConfig => ({
  image: PAVEMENT_PICTURES[district].day,
  night: PAVEMENT_PICTURES[district].night,
  imageSize: PAVEMENT_SIZE,
  crop: { x: 218, y: 160, w: 1100, h: 733 },
  counterTop: 900,
  front: [],
  character: { images: STRANGERS[walker].images, source: { w: 1024, h: 1536, waist: 1360 }, centerX: 768, width: 390 },
  reactionAt: { x: 900, y: 420 },
});
const PAVEMENT: Record<string, SceneConfig> = Object.fromEntries(
  Object.keys(PAVEMENT_PICTURES).flatMap((d) => [
    [`pavement-${d}`, pavement(d, 'office')],
    ...Object.keys(STRANGERS).map((w) => [`pavement-${d}:${w}`, pavement(d, w)]),
  ]),
);

/** Hong Kong's places (Cantonese) */
const HONG_KONG: Record<string, SceneConfig> = {
  ...PAVEMENT,
  // Mong Kok and the Island: made with scripts/make-art.js and scripts/build-place-art.py
  taxi: {
    image: require('../../../../assets/world/soft/taxi.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 291, w: 1100, h: 733 },
    counterTop: 861,
    front: [belowLine(861, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/taxi/taxi-calm.webp'),
        happy: require('../../../../assets/world/taxi/taxi-happy.webp'),
        confused: require('../../../../assets/world/taxi/taxi-puzzled.webp'),
        waving: require('../../../../assets/world/taxi/taxi-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1116 },
      centerX: 768,
      width: 414,
    },
    reactionAt: { x: 880, y: 544 },
  },
  cinema: {
    image: require('../../../../assets/world/soft/cinema.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 255, w: 1100, h: 733 },
    counterTop: 612,
    front: [belowLine(612, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/cinema/cinema-calm.webp'),
        happy: require('../../../../assets/world/cinema/cinema-happy.webp'),
        confused: require('../../../../assets/world/cinema/cinema-puzzled.webp'),
        waving: require('../../../../assets/world/cinema/cinema-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1223 },
      centerX: 768,
      width: 245,
    },
    reactionAt: { x: 880, y: 335 },
  },
  snacks: {
    image: require('../../../../assets/world/soft/snacks.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 199, w: 1100, h: 733 },
    counterTop: 679,
    front: [belowLine(679, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/snacks/snacks-calm.webp'),
        happy: require('../../../../assets/world/snacks/snacks-happy.webp'),
        confused: require('../../../../assets/world/snacks/snacks-puzzled.webp'),
        waving: require('../../../../assets/world/snacks/snacks-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1084 },
      centerX: 768,
      width: 420,
    },
    reactionAt: { x: 880, y: 279 },
  },
  electronics: {
    image: require('../../../../assets/world/soft/electronics.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 115, w: 1100, h: 733 },
    counterTop: 595,
    front: [
      // the counter, with a notch where his hands and forearms rest on top of it (traced from his picture)
      [
        [0, 595], [638, 595], [640, 599], [643, 599], [646, 599], [649, 600], [652, 600], [655, 600],
        [658, 601], [660, 601], [663, 602], [666, 602], [669, 603], [672, 604], [675, 605], [677, 605],
        [680, 606], [683, 606], [686, 606], [689, 607], [692, 607], [695, 607], [697, 608], [700, 608],
        [703, 608], [706, 608], [709, 608], [712, 609], [715, 609], [717, 610], [720, 611], [723, 612],
        [726, 616], [729, 617], [732, 618], [734, 620], [737, 620], [740, 621], [743, 623], [746, 626],
        [749, 627], [752, 627], [754, 627], [757, 627], [760, 627], [763, 627], [766, 627], [769, 628],
        [772, 628], [774, 629], [777, 629], [780, 629], [783, 629], [786, 629], [789, 629], [792, 627],
        [794, 626], [797, 626], [800, 625], [803, 624], [806, 622], [809, 621], [811, 620], [814, 619],
        [817, 618], [820, 616], [823, 614], [826, 612], [829, 611], [831, 610], [834, 610], [837, 609],
        [840, 607], [843, 595], [846, 608], [849, 608], [851, 608], [854, 607], [857, 607], [860, 607],
        [863, 607], [866, 607], [869, 607], [871, 607], [874, 606], [877, 606], [880, 606], [883, 605],
        [886, 604], [888, 603], [891, 602], [894, 601], [897, 601], [900, 601], [903, 600], [906, 600],
        [908, 599], [911, 599], [916, 595], [1536, 595], [1536, 1024], [0, 1024],
      ],
    ],
    character: {
      images: {
        neutral: require('../../../../assets/world/electronics/electronics-calm.webp'),
        happy: require('../../../../assets/world/electronics/electronics-happy.webp'),
        confused: require('../../../../assets/world/electronics/electronics-puzzled.webp'),
        waving: require('../../../../assets/world/electronics/electronics-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1187 },
      centerX: 768,
      width: 365,
    },
    reactionAt: { x: 880, y: 195 },
  },
  salon: {
    image: require('../../../../assets/world/soft/salon.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 135, w: 1100, h: 733 },
    counterTop: 615,
    front: [belowLine(615, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/salon/salon-calm.webp'),
        happy: require('../../../../assets/world/salon/salon-happy.webp'),
        confused: require('../../../../assets/world/salon/salon-puzzled.webp'),
        waving: require('../../../../assets/world/salon/salon-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1127 },
      centerX: 768,
      width: 412,
    },
    reactionAt: { x: 880, y: 215 },
  },
  pier: {
    image: require('../../../../assets/world/soft/pier.webp'),
    night: require('../../../../assets/world/night-rooms/pier.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 244, w: 1100, h: 733 },
    counterTop: 662,
    front: [belowLine(662, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/pier/pier-calm.webp'),
        happy: require('../../../../assets/world/pier/pier-happy.webp'),
        confused: require('../../../../assets/world/pier/pier-puzzled.webp'),
        waving: require('../../../../assets/world/pier/pier-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1146 },
      centerX: 768,
      width: 331,
    },
    reactionAt: { x: 880, y: 324 },
  },
  seafood: {
    image: require('../../../../assets/world/soft/seafood.webp'),
    night: require('../../../../assets/world/night-rooms/seafood.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 168, w: 1100, h: 733 },
    counterTop: 648,
    front: [belowLine(648, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/seafood/seafood-calm.webp'),
        happy: require('../../../../assets/world/seafood/seafood-happy.webp'),
        confused: require('../../../../assets/world/seafood/seafood-puzzled.webp'),
        waving: require('../../../../assets/world/seafood/seafood-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1289 },
      centerX: 768,
      width: 333,
    },
    reactionAt: { x: 880, y: 248 },
  },
  bikes: {
    image: require('../../../../assets/world/soft/bikes.webp'),
    night: require('../../../../assets/world/night-rooms/bikes.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 291, w: 1100, h: 733 },
    counterTop: 607,
    front: [belowLine(607, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/bikes/bikes-calm.webp'),
        happy: require('../../../../assets/world/bikes/bikes-happy.webp'),
        confused: require('../../../../assets/world/bikes/bikes-puzzled.webp'),
        waving: require('../../../../assets/world/bikes/bikes-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1204 },
      centerX: 768,
      width: 184,
    },
    reactionAt: { x: 880, y: 417 },
  },
  beach: {
    image: require('../../../../assets/world/soft/beach.webp'),
    night: require('../../../../assets/world/night-rooms/beach.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 246, w: 1100, h: 733 },
    counterTop: 678,
    front: [belowLine(678, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/beach/beach-calm.webp'),
        happy: require('../../../../assets/world/beach/beach-happy.webp'),
        confused: require('../../../../assets/world/beach/beach-puzzled.webp'),
        waving: require('../../../../assets/world/beach/beach-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1291 },
      centerX: 768,
      width: 294,
    },
    reactionAt: { x: 880, y: 326 },
  },
  hiking: {
    image: require('../../../../assets/world/soft/hiking.webp'),
    night: require('../../../../assets/world/night-rooms/hiking.webp'),
    imageSize: { w: 1536, h: 1024 },
    crop: { x: 218, y: 291, w: 1100, h: 733 },
    counterTop: 790,
    front: [belowLine(790, { w: 1536, h: 1024 })],
    character: {
      images: {
        neutral: require('../../../../assets/world/hiking/hiking-calm.webp'),
        happy: require('../../../../assets/world/hiking/hiking-happy.webp'),
        confused: require('../../../../assets/world/hiking/hiking-puzzled.webp'),
        waving: require('../../../../assets/world/hiking/hiking-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1065 },
      centerX: 768,
      width: 408,
    },
    reactionAt: { x: 880, y: 390 },
  },
  // Grandma's flat: art made with the OpenAI image API (scripts/art-test.js), in the style of Ah Yan's flat
  family: {
    image: require('../../../../assets/world/soft/family.webp'),
    night: require('../../../../assets/world/night-rooms/family.webp'),
    imageSize: FAMILY_SIZE,
    crop: { x: 218, y: 190, w: 1100, h: 733 },
    counterTop: 735,
    front: [
      belowLine(735, FAMILY_SIZE),
      // the soup bowl, its spoon and the rice bowl stand up above the table edge, in front of Grandma
      [[535, 742], [535, 736], [547, 726], [559, 723], [571, 720], [583, 719], [595, 717], [607, 716], [619, 715], [631, 715], [643, 714], [655, 714], [667, 714], [679, 714], [691, 715], [703, 716], [715, 717], [727, 718], [739, 720], [751, 722], [763, 725], [775, 730], [779, 736], [779, 742]],
      [[677, 750], [713, 734], [729, 714], [746, 699], [759, 694], [769, 698], [765, 710], [744, 731], [726, 750]],
      [[829, 742], [830, 731], [838, 726], [846, 721], [860, 717], [882, 714], [906, 714], [926, 717], [939, 723], [948, 729], [950, 742]],
    ],
    character: {
      images: {
        neutral: require('../../../../assets/world/grandma/grandma-calm.webp'),
        happy: require('../../../../assets/world/grandma/grandma-happy.webp'),
        confused: require('../../../../assets/world/grandma/grandma-puzzled.webp'),
        waving: require('../../../../assets/world/grandma/grandma-wave.webp'),
      },
      source: { w: 1024, h: 1536, waist: 1300 },
      centerX: 768,
      width: 330,
    },
    reactionAt: { x: 880, y: 320 },
  },
  cafe: {
    image: require('../../../../assets/world/soft/cafe.webp'),
    night: require('../../../../assets/world/night-rooms/cafe.webp'),
    imageSize: CAFE_SIZE,
    crop: { x: 300, y: 170, w: 1000, h: 667 },
    counterTop: 602,
    front: [belowLine(602, CAFE_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/ling/ling-calm.webp'),
        happy: require('../../../../assets/world/ling/ling-happy.webp'),
        confused: require('../../../../assets/world/ling/ling-puzzled.webp'),
        waving: require('../../../../assets/world/ling/ling-wave.webp'),
      },
      source: { w: 1086, h: 1448, waist: 1215 },
      centerX: 800,
      width: 300,
    },
    reactionAt: { x: 905, y: 300 },
  },
  office: {
    image: require('../../../../assets/world/soft/office.webp'),
    night: require('../../../../assets/world/night-rooms/office.webp'),
    imageSize: OFFICE_SIZE,
    crop: { x: 320, y: 250, w: 960, h: 640 },
    counterTop: 785,
    front: [belowLine(785, OFFICE_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/kit/kit-calm.webp'),
        happy: require('../../../../assets/world/kit/kit-happy.webp'),
        confused: require('../../../../assets/world/kit/kit-puzzled.webp'),
      },
      source: { w: 1087, h: 1446, waist: 1390 },
      centerX: 800,
      width: 340,
    },
    reactionAt: { x: 930, y: 400 },
  },
  market: {
    image: require('../../../../assets/world/soft/market.webp'),
    night: require('../../../../assets/world/night-rooms/market.webp'),
    imageSize: MARKET_SIZE,
    crop: { x: 218, y: 140, w: 1100, h: 733 },
    counterTop: 633,
    front: [belowLine(633, MARKET_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/janje/janje-calm.webp'),
        happy: require('../../../../assets/world/janje/janje-happy.webp'),
        confused: require('../../../../assets/world/janje/janje-puzzled.webp'),
        waving: require('../../../../assets/world/janje/janje-wave.webp'),
      },
      source: { w: 1086, h: 1448, waist: 1230 },
      centerX: 768,
      width: 330,
    },
    reactionAt: { x: 880, y: 260 },
  },
  home: {
    image: require('../../../../assets/world/soft/home.webp'),
    night: require('../../../../assets/world/night-rooms/home.webp'),
    imageSize: HOME_SIZE,
    crop: { x: 218, y: 180, w: 1100, h: 733 },
    counterTop: 680,
    front: [belowLine(680, HOME_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/ahyan/ahyan-calm.webp'),
        happy: require('../../../../assets/world/ahyan/ahyan-happy.webp'),
        confused: require('../../../../assets/world/ahyan/ahyan-puzzled.webp'),
        waving: require('../../../../assets/world/ahyan/ahyan-wave.webp'),
      },
      source: { w: 1086, h: 1448, waist: 1300 },
      centerX: 768,
      width: 330,
    },
    reactionAt: { x: 880, y: 300 },
  },
  park: {
    image: require('../../../../assets/world/soft/park.webp'),
    night: require('../../../../assets/world/night-rooms/park.webp'),
    imageSize: PARK_SIZE,
    crop: { x: 150, y: 40, w: 1236, h: 824 },
    // the far edge of the round stone table: Chan Baak's shirt ends here
    counterTop: 604,
    front: [
      [
        [262, 1024],
        [262, 780],
        [277, 745],
        [300, 690],
        [350, 655],
        [400, 637],
        [500, 616],
        [568, 609],
        // a gap where his forearms and hands rest on the table top, so they're drawn over it
        [568, 652],
        [956, 652],
        [956, 609],
        [1000, 613],
        [1100, 630],
        [1200, 668],
        [1235, 720],
        [1262, 780],
        [1262, 1024],
      ],
    ],
    character: {
      images: {
        neutral: require('../../../../assets/world/chanbaak/chanbaak-calm.webp'),
        happy: require('../../../../assets/world/chanbaak/chanbaak-happy.webp'),
        confused: require('../../../../assets/world/chanbaak/chanbaak-puzzled.webp'),
        waving: require('../../../../assets/world/chanbaak/chanbaak-wave.webp'),
      },
      // waist = where his shirt is cut off; only his forearms and hands go below it
      source: { w: 1086, h: 1448, waist: 1255 },
      centerX: 762,
      width: 383,
    },
    reactionAt: { x: 905, y: 215 },
  },
  dimsum: {
    image: require('../../../../assets/world/soft/dimsum.webp'),
    imageSize: DIMSUM_SIZE,
    crop: { x: 218, y: 130, w: 1100, h: 733 },
    counterTop: 607,
    front: [belowLine(607, DIMSUM_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/leungje/leungje-calm.webp'),
        happy: require('../../../../assets/world/leungje/leungje-happy.webp'),
        confused: require('../../../../assets/world/leungje/leungje-puzzled.webp'),
        waving: require('../../../../assets/world/leungje/leungje-wave.webp'),
      },
      source: { w: 1086, h: 1448, waist: 1330 },
      centerX: 768,
      width: 330,
    },
    reactionAt: { x: 880, y: 250 },
  },
  mtr: {
    image: require('../../../../assets/world/soft/mtr.webp'),
    imageSize: MTR_SIZE,
    crop: { x: 218, y: 150, w: 1100, h: 733 },
    counterTop: 652,
    front: [belowLine(652, MTR_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/hosaang/hosaang-calm.webp'),
        happy: require('../../../../assets/world/hosaang/hosaang-happy.webp'),
        confused: require('../../../../assets/world/hosaang/hosaang-puzzled.webp'),
        waving: require('../../../../assets/world/hosaang/hosaang-wave.webp'),
        pointing: require('../../../../assets/world/hosaang/hosaang-point.webp'),
      },
      source: { w: 1086, h: 1448, waist: 1290 },
      centerX: 768,
      width: 330,
    },
    reactionAt: { x: 880, y: 290 },
  },
  clothes: {
    image: require('../../../../assets/world/soft/clothes.webp'),
    imageSize: CLOTHES_SIZE,
    crop: { x: 218, y: 90, w: 1100, h: 733 },
    counterTop: 580,
    front: [belowLine(580, CLOTHES_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/ahsi/ahsi-calm.webp'),
        happy: require('../../../../assets/world/ahsi/ahsi-happy.webp'),
        confused: require('../../../../assets/world/ahsi/ahsi-puzzled.webp'),
        waving: require('../../../../assets/world/ahsi/ahsi-wave.webp'),
      },
      // a little higher than the others, so the red T-shirt she's holding shows above the counter
      source: { w: 1086, h: 1448, waist: 1360 },
      centerX: 768,
      width: 320,
    },
    reactionAt: { x: 880, y: 220 },
  },
  pharmacy: {
    image: require('../../../../assets/world/soft/pharmacy.webp'),
    imageSize: PHARMACY_SIZE,
    crop: { x: 218, y: 120, w: 1100, h: 733 },
    counterTop: 611,
    front: [belowLine(611, PHARMACY_SIZE)],
    character: {
      images: {
        neutral: require('../../../../assets/world/wongsaang/wongsaang-calm.webp'),
        happy: require('../../../../assets/world/wongsaang/wongsaang-happy.webp'),
        confused: require('../../../../assets/world/wongsaang/wongsaang-puzzled.webp'),
        waving: require('../../../../assets/world/wongsaang/wongsaang-wave.webp'),
      },
      source: { w: 1086, h: 1448, waist: 1300 },
      centerX: 768,
      width: 340,
    },
    reactionAt: { x: 885, y: 250 },
  },
};

// Grandma's table set for mahjong (the Mahjong Night mission): the same room, with the dinner swapped for a game,
// painted from the dinner pictures (day and night). The tiles lie flat, so only the table's front edge is in front of her.
HONG_KONG['family-mahjong'] = {
  ...HONG_KONG.family,
  image: require('../../../../assets/world/soft/family-mahjong.webp'),
  night: require('../../../../assets/world/night-rooms/family-mahjong.webp'),
  front: [belowLine(HONG_KONG.family.counterTop, FAMILY_SIZE)],
};

/**
 * Each place's scene in the language being learned. Japanese repaints them one by one (the same layout, so the
 * cast stand in the same spots), and borrows Hong Kong's until then.
 */
export const SCENES: Record<string, SceneConfig> = liveRecord(() =>
  lang().id === 'ja'
    ? {
        ...HONG_KONG,
        // a Tokyo kissaten, laid out like Ling's café; by night, the same picture colour-graded
        cafe: { ...HONG_KONG.cafe, image: require('../../../../assets/world/soft/cafe-tokyo.webp'), night: require('../../../../assets/world/night-rooms/cafe-tokyo.webp') },
        // the neighbourhood's other places, repainted in Tokyo the same way (nights colour-graded from the days)
        home: { ...HONG_KONG.home, image: require('../../../../assets/world/soft/home-tokyo.webp'), night: require('../../../../assets/world/night-rooms/home-tokyo.webp') },
        office: { ...HONG_KONG.office, image: require('../../../../assets/world/soft/office-tokyo.webp'), night: require('../../../../assets/world/night-rooms/office-tokyo.webp') },
        market: { ...HONG_KONG.market, image: require('../../../../assets/world/soft/market-tokyo.webp'), night: require('../../../../assets/world/night-rooms/market-tokyo.webp') },
        park: { ...HONG_KONG.park, image: require('../../../../assets/world/soft/park-tokyo.webp'), night: require('../../../../assets/world/night-rooms/park-tokyo.webp') },
        // by the station: Grandma's, the set-meal restaurant, the station, the clothes shop and the pharmacy, each
        // repainted on the Hong Kong room's lines, by day and by night. Grandma's dishes stay flat on the table, so
        // only the table's edge is drawn in front of her.
        family: {
          ...HONG_KONG.family,
          image: require('../../../../assets/world/soft/family-tokyo.webp'),
          night: require('../../../../assets/world/night-rooms/family-tokyo.webp'),
          front: [belowLine(HONG_KONG.family.counterTop, FAMILY_SIZE)],
        },
        dimsum: { ...HONG_KONG.dimsum, image: require('../../../../assets/world/soft/dimsum-tokyo.webp'), night: require('../../../../assets/world/night-rooms/dimsum-tokyo.webp') },
        mtr: { ...HONG_KONG.mtr, image: require('../../../../assets/world/soft/mtr-tokyo.webp'), night: require('../../../../assets/world/night-rooms/mtr-tokyo.webp') },
        clothes: { ...HONG_KONG.clothes, image: require('../../../../assets/world/soft/clothes-tokyo.webp'), night: require('../../../../assets/world/night-rooms/clothes-tokyo.webp') },
        pharmacy: { ...HONG_KONG.pharmacy, image: require('../../../../assets/world/soft/pharmacy-tokyo.webp'), night: require('../../../../assets/world/night-rooms/pharmacy-tokyo.webp') },
        // downtown (taxi, street food, cinema, electronics, salon) and Enoshima (pier, seafood, bikes, beach, hiking)
        taxi: { ...HONG_KONG.taxi, image: require('../../../../assets/world/soft/taxi-tokyo.webp'), night: require('../../../../assets/world/night-rooms/taxi-tokyo.webp') },
        snacks: { ...HONG_KONG.snacks, image: require('../../../../assets/world/soft/snacks-tokyo.webp'), night: require('../../../../assets/world/night-rooms/snacks-tokyo.webp') },
        cinema: { ...HONG_KONG.cinema, image: require('../../../../assets/world/soft/cinema-tokyo.webp'), night: require('../../../../assets/world/night-rooms/cinema-tokyo.webp') },
        electronics: { ...HONG_KONG.electronics, image: require('../../../../assets/world/soft/electronics-tokyo.webp'), night: require('../../../../assets/world/night-rooms/electronics-tokyo.webp') },
        salon: { ...HONG_KONG.salon, image: require('../../../../assets/world/soft/salon-tokyo.webp'), night: require('../../../../assets/world/night-rooms/salon-tokyo.webp') },
        pier: { ...HONG_KONG.pier, image: require('../../../../assets/world/soft/pier-tokyo.webp'), night: require('../../../../assets/world/night-rooms/pier-tokyo.webp') },
        seafood: { ...HONG_KONG.seafood, image: require('../../../../assets/world/soft/seafood-tokyo.webp'), night: require('../../../../assets/world/night-rooms/seafood-tokyo.webp') },
        bikes: { ...HONG_KONG.bikes, image: require('../../../../assets/world/soft/bikes-tokyo.webp'), night: require('../../../../assets/world/night-rooms/bikes-tokyo.webp') },
        beach: { ...HONG_KONG.beach, image: require('../../../../assets/world/soft/beach-tokyo.webp'), night: require('../../../../assets/world/night-rooms/beach-tokyo.webp') },
        hiking: { ...HONG_KONG.hiking, image: require('../../../../assets/world/soft/hiking-tokyo.webp'), night: require('../../../../assets/world/night-rooms/hiking-tokyo.webp') },
      }
    : HONG_KONG,
);
