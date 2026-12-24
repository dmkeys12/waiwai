import { lang, liveRecord } from '@/languages';
import type { Expression } from '../types';

/**
 * Rooms that move: pieces of the character's pictures (closed eyes, the other mouth), and where the moving things are,
 * all in the pictures' own pixels. Pieces: art-test/world-street/alive/patches.py and ceiling.py. Only the café so far, and the four streets.
 */
export interface Piece {
  image: number;
  /** x, y, width, height */
  box: [number, number, number, number];
}

/** The shapes of a mouth that has more than open and shut: a little open, "aa", "oo" and "ee" */
export type MouthShape = 'small' | 'aa' | 'oo' | 'ee';

export type Talk =
  | {
      piece: Piece;
      /** How their mouth is in the picture itself: the piece is the other one */
      rests: 'open' | 'shut';
    }
  /** Each shape is a piece laid over the picture. `shut` is for a picture whose mouth is open: shut between words. */
  | { shapes: Record<MouthShape, Piece> & { shut?: Piece } };

export interface AliveScene {
  who: string;
  blink: Partial<Record<Expression, Piece>>;
  talk: Partial<Record<Expression, Talk>>;
  /** `back` steam rises behind the person; the rest in front */
  steam: { x: number; y: number; size: number; back?: boolean }[];
  lamps: { x: number; y: number }[];
  fan?: { x: number; y: number; reach: number; day: Piece; night: Piece };
  /** Where the sunlight comes in */
  dust?: { x: number; y: number; w: number; h: number };
}

/** Where Grandma's mouth pieces go, in each of her pictures */
const CALM_MOUTH: Piece['box'] = [446, 434, 180, 108];
const HAPPY_MOUTH: Piece['box'] = [449, 437, 171, 103];
const WAVE_MOUTH: Piece['box'] = [448, 431, 175, 121];
const PUZZLED_MOUTH: Piece['box'] = [465, 467, 151, 87];

/** Hong Kong's places */
const HONG_KONG: Record<string, AliveScene> = {
  cafe: {
    who: 'ling',
    blink: {
      neutral: { image: require('../../../../assets/world/alive/ling-calm-blink.webp'), box: [407, 301, 280, 115] },
      happy: { image: require('../../../../assets/world/alive/ling-happy-blink.webp'), box: [405, 297, 280, 115] },
      waving: { image: require('../../../../assets/world/alive/ling-wave-blink.webp'), box: [405, 297, 280, 115] },
      confused: { image: require('../../../../assets/world/alive/ling-puzzled-blink.webp'), box: [404, 280, 272, 168] },
    },
    talk: {
      neutral: { piece: { image: require('../../../../assets/world/alive/ling-calm-open.webp'), box: [488, 431, 155, 95] }, rests: 'shut' },
      happy: { piece: { image: require('../../../../assets/world/alive/ling-happy-shut.webp'), box: [486, 427, 155, 95] }, rests: 'open' },
      waving: { piece: { image: require('../../../../assets/world/alive/ling-wave-shut.webp'), box: [486, 427, 155, 95] }, rests: 'open' },
    },
    steam: [
      { x: 428, y: 366, size: 78, back: true },
      { x: 370, y: 574, size: 44 },
      { x: 446, y: 574, size: 44 },
    ],
    lamps: [
      { x: 418, y: 246 },
      { x: 825, y: 246 },
      { x: 1152, y: 246 },
    ],
    fan: {
      x: 829,
      y: 76,
      reach: 192,
      day: { image: require('../../../../assets/world/alive/cafe-ceiling-day.webp'), box: [615, 0, 410, 150] },
      night: { image: require('../../../../assets/world/alive/cafe-ceiling-night.webp'), box: [615, 0, 410, 150] },
    },
    dust: { x: 330, y: 270, w: 560, h: 300 },
  },
  // Grandma's flat: her mouth has four shapes, drawn by AI from her own face in each picture (art-test/talk)
  family: {
    who: 'grandma',
    blink: {
      neutral: { image: require('../../../../assets/world/alive/grandma-calm-blink.webp'), box: [358, 296, 306, 128] },
      happy: { image: require('../../../../assets/world/alive/grandma-happy-blink.webp'), box: [359, 290, 305, 141] },
      waving: { image: require('../../../../assets/world/alive/grandma-wave-blink.webp'), box: [359, 292, 308, 139] },
      confused: { image: require('../../../../assets/world/alive/grandma-puzzled-blink.webp'), box: [338, 293, 304, 166] },
    },
    talk: {
      neutral: {
        shapes: {
          small: { image: require('../../../../assets/world/alive/grandma-calm-small.webp'), box: CALM_MOUTH },
          aa: { image: require('../../../../assets/world/alive/grandma-calm-aa.webp'), box: CALM_MOUTH },
          oo: { image: require('../../../../assets/world/alive/grandma-calm-oo.webp'), box: CALM_MOUTH },
          ee: { image: require('../../../../assets/world/alive/grandma-calm-ee.webp'), box: CALM_MOUTH },
        },
      },
      happy: {
        shapes: {
          shut: { image: require('../../../../assets/world/alive/grandma-happy-shut.webp'), box: HAPPY_MOUTH },
          small: { image: require('../../../../assets/world/alive/grandma-happy-small.webp'), box: HAPPY_MOUTH },
          aa: { image: require('../../../../assets/world/alive/grandma-happy-aa.webp'), box: HAPPY_MOUTH },
          oo: { image: require('../../../../assets/world/alive/grandma-happy-oo.webp'), box: HAPPY_MOUTH },
          ee: { image: require('../../../../assets/world/alive/grandma-happy-ee.webp'), box: HAPPY_MOUTH },
        },
      },
      waving: {
        shapes: {
          shut: { image: require('../../../../assets/world/alive/grandma-wave-shut.webp'), box: WAVE_MOUTH },
          small: { image: require('../../../../assets/world/alive/grandma-wave-small.webp'), box: WAVE_MOUTH },
          aa: { image: require('../../../../assets/world/alive/grandma-wave-aa.webp'), box: WAVE_MOUTH },
          oo: { image: require('../../../../assets/world/alive/grandma-wave-oo.webp'), box: WAVE_MOUTH },
          ee: { image: require('../../../../assets/world/alive/grandma-wave-ee.webp'), box: WAVE_MOUTH },
        },
      },
      confused: {
        shapes: {
          shut: { image: require('../../../../assets/world/alive/grandma-puzzled-shut.webp'), box: PUZZLED_MOUTH },
          small: { image: require('../../../../assets/world/alive/grandma-puzzled-small.webp'), box: PUZZLED_MOUTH },
          aa: { image: require('../../../../assets/world/alive/grandma-puzzled-aa.webp'), box: PUZZLED_MOUTH },
          oo: { image: require('../../../../assets/world/alive/grandma-puzzled-oo.webp'), box: PUZZLED_MOUTH },
          ee: { image: require('../../../../assets/world/alive/grandma-puzzled-ee.webp'), box: PUZZLED_MOUTH },
        },
      },
    },
    steam: [],
    lamps: [],
  },
};

/** Tokyo's places with something cooking: only the steam moves, the people are as they were */
const TOKYO: Record<string, AliveScene> = {
  // the takoyaki stall: the stock pot, the takoyaki tray and the grill
  snacks: {
    who: '',
    blink: {},
    talk: {},
    steam: [
      { x: 150, y: 575, size: 70, back: true },
      { x: 395, y: 650, size: 48, back: true },
      { x: 1310, y: 615, size: 52, back: true },
    ],
    lamps: [],
  },
  // the pots in the kitchen, behind the noren
  dimsum: {
    who: '',
    blink: {},
    talk: {},
    steam: [
      { x: 610, y: 488, size: 40, back: true },
      { x: 862, y: 488, size: 40, back: true },
      { x: 962, y: 500, size: 36, back: true },
    ],
    lamps: [],
  },
};

/**
 * What moves in each place, in the language being learned. The Tokyo café is laid out like Ling's, so her face,
 * the steam and the lamps line up; its ceiling is its own, so the Hong Kong fan isn't drawn over it.
 */
export const ALIVE: Record<string, AliveScene> = liveRecord(() =>
  lang().id === 'ja' ? { ...HONG_KONG, cafe: { ...HONG_KONG.cafe, fan: undefined }, ...TOKYO } : HONG_KONG,
);

/** A street that moves. The windows are ones that are lit in its night painting. */
export interface AliveStreet {
  windows: [number, number, number, number][];
  /** Round ones: middle and size */
  round?: { x: number; y: number; size: number }[];
  lamps: { x: number; y: number }[];
  petals?: { x: number; y: number; w: number; h: number; fall: number; count: number };
  /** Goes past now and then, to the left (the near lane, and the picture faces right) */
  vehicle: {
    day: number;
    night: number;
    w: number;
    h: number;
    /** Where its wheels (or its waterline) are: it can be below the painting, if there's room */
    ground: number;
    /** Seconds to go its own length, and between trips */
    pace: number;
    gap: [number, number];
    /** How far down it the headlight is (0 to 1). A ferry has none: it rides the water instead. */
    beam?: number;
    afloat?: boolean;
  };
  /** Paper lanterns, glowing and flickering (more after dark). Red ones glow red. */
  lanterns?: { x: number; y: number; size: number; red?: boolean }[];
  /** A shop's curtain (noren), cut from the day and night paintings: its panels sway in the breeze */
  noren?: { box: [number, number, number, number]; panels: number; day: number; night: number };
  /** Vending machines, which glow after dark */
  vending?: [number, number, number, number][];
  steam?: { x: number; y: number; size: number }[];
  /**
   * People sitting out on the pavement, chatting: a still picture (the table, the chairs, their legs), and each one's
   * top half on its own, which leans in and nods when they talk. `x` is the picture's left, `ground` where its feet are.
   */
  sitters?: {
    x: number;
    ground: number;
    w: number;
    h: number;
    day: number;
    night: number;
    /** `pivot` is their hips (0 to 1 across and down the picture); `facing` the way they lean in */
    people: { day: number; night: number; pivot: [number, number]; facing: 1 | -1 }[];
  };
}

const row = (y: number, h: number, edges: [number, number][]): [number, number, number, number][] => edges.map(([a, b]) => [a, y, b - a, h]);
const lamps = (y: number, xs: number[]) => xs.map((x) => ({ x, y }));

export const ALIVE_STREETS: Record<string, AliveStreet> = {
  neighbourhood: {
    windows: [
      // the apartment
      ...row(403, 53, [[302, 364]]),
      // above the café
      ...row(446, 32, [[483, 512], [549, 577], [614, 643]]),
      // the office, a few panes at a time
      ...row(299, 86, [[746, 780], [818, 850], [886, 919]]),
      ...row(411, 86, [[782, 815], [852, 884], [921, 952]]),
    ],
    lamps: lamps(485, [146, 438, 718, 1002, 1323, 1621]),
    petals: { x: 1060, y: 370, w: 190, h: 60, fall: 290, count: 5 },
    // two friends at a table outside the café, left of its door
    sitters: {
      x: 440,
      ground: 692,
      w: 124,
      h: 98,
      day: require('../../../../assets/world/alive/cafe-pair-base-day.webp'),
      night: require('../../../../assets/world/alive/cafe-pair-base-night.webp'),
      people: [
        { day: require('../../../../assets/world/alive/cafe-pair-left-day.webp'), night: require('../../../../assets/world/alive/cafe-pair-left-night.webp'), pivot: [0.21, 0.63], facing: 1 },
        { day: require('../../../../assets/world/alive/cafe-pair-right-day.webp'), night: require('../../../../assets/world/alive/cafe-pair-right-night.webp'), pivot: [0.73, 0.63], facing: -1 },
      ],
    },
    vehicle: { day: require('../../../../assets/world/alive/bus-day.webp'), night: require('../../../../assets/world/alive/bus-night.webp'), w: 453, h: 216, ground: 872, pace: 0.62, gap: [14, 28], beam: 0.5 },
  },
  town: {
    windows: [
      // Grandma's
      [168, 212, 55, 36],
      [262, 297, 49, 37],
      [168, 382, 54, 36],
      [261, 382, 50, 36],
      [169, 466, 54, 36],
      // dim sum
      [414, 377, 53, 19],
      [554, 377, 53, 19],
    ],
    round: [
      { x: 416, y: 476, size: 38 },
      { x: 597, y: 476, size: 38 },
    ],
    lamps: lamps(396, [120, 365, 652, 974, 1257]),
    vehicle: { day: require('../../../../assets/world/alive/town-vehicle-day.webp'), night: require('../../../../assets/world/alive/town-vehicle-night.webp'), w: 517, h: 304, ground: 764, pace: 0.71, gap: [16, 30], beam: 0.68 },
  },
  mongkok: {
    windows: [
      // the cinema
      [690, 279, 29, 35],
      [837, 280, 29, 35],
      [690, 347, 29, 44],
      [837, 348, 29, 43],
      [642, 282, 13, 36],
      [641, 352, 12, 38],
      // the salon
      [1341, 373, 57, 43],
      [1399, 373, 59, 43],
      [1248, 386, 14, 31],
    ],
    lamps: lamps(419, [404, 670, 946, 1229, 1510]),
    vehicle: { day: require('../../../../assets/world/alive/mongkok-vehicle-day.webp'), night: require('../../../../assets/world/alive/mongkok-vehicle-night.webp'), w: 270, h: 106, ground: 728, pace: 0.95, gap: [9, 20], beam: 0.5 },
  },
  island: {
    windows: [
      // the pier
      [111, 346, 28, 31],
      [326, 346, 28, 31],
      [168, 338, 28, 36],
      [217, 338, 35, 36],
      [268, 338, 31, 36],
      [215, 245, 38, 34],
    ],
    lamps: lamps(419, [43, 403, 765, 1071, 1327, 1541]),
    vehicle: { day: require('../../../../assets/world/alive/island-vehicle-day.webp'), night: require('../../../../assets/world/alive/island-vehicle-night.webp'), w: 360, h: 171, ground: 770, pace: 3.6, gap: [10, 22], afloat: true },
  },

  // Tokyo: in the pixels of each street's front layer (its day and night ones are lined up)
  'tokyo-neighbourhood': {
    windows: [
      [205, 301, 17, 27],
      [207, 421, 15, 27],
      [270, 214, 20, 17],
      [301, 423, 25, 32],
      [331, 423, 14, 29],
      [332, 308, 18, 22],
      [518, 399, 48, 27],
      [575, 399, 23, 28],
      [575, 433, 14, 22],
      [578, 314, 16, 9],
      [765, 279, 32, 90],
      [765, 412, 32, 43],
      [803, 280, 37, 82],
      [803, 408, 37, 47],
      [845, 408, 35, 47],
      [846, 280, 34, 76],
      [885, 282, 33, 74],
      [885, 410, 33, 45],
      [924, 415, 17, 40],
      [931, 304, 13, 38],
      [1110, 299, 16, 24],
      [1190, 302, 10, 18],
      [1542, 343, 13, 17],
    ],
    lamps: lamps(480, [140, 437, 716, 1002, 1322, 1622]),
    petals: { x: 1340, y: 300, w: 480, h: 120, fall: 330, count: 7 },
    lanterns: [
      { x: 1055, y: 560, size: 70 },
      { x: 1272, y: 562, size: 70 },
    ],
    noren: { box: [524, 532, 110, 50], panels: 3, day: require('../../../../assets/world/alive/tokyo-noren-neighbourhood-day.webp'), night: require('../../../../assets/world/alive/tokyo-noren-neighbourhood-night.webp') },
    vending: [[1773, 553, 72, 106]],
    vehicle: { day: require('../../../../assets/world/alive/tokyo-van-day.webp'), night: require('../../../../assets/world/alive/tokyo-van-night.webp'), w: 334, h: 200, ground: 850, pace: 0.83, gap: [12, 26], beam: 0.55 },
  },
  'tokyo-station': {
    windows: [
      [200, 250, 27, 21],
      [231, 249, 68, 39],
    ],
    lamps: lamps(408, [117, 364, 652, 986, 1267]),
    lanterns: [{ x: 424, y: 460, size: 80, red: true }],
    noren: { box: [440, 430, 108, 43], panels: 3, day: require('../../../../assets/world/alive/tokyo-noren-station-day.webp'), night: require('../../../../assets/world/alive/tokyo-noren-station-night.webp') },
    vehicle: { day: require('../../../../assets/world/alive/tokyo-bus-day.webp'), night: require('../../../../assets/world/alive/tokyo-bus-night.webp'), w: 462, h: 190, ground: 702, pace: 1.18, gap: [14, 28], beam: 0.6 },
  },
  'tokyo-downtown': {
    windows: [
      [605, 289, 22, 30],
      [689, 273, 25, 35],
      [690, 356, 25, 32],
      [838, 275, 26, 36],
      [838, 354, 26, 35],
      [1331, 370, 33, 20],
      [1368, 356, 59, 34],
      [1430, 357, 26, 33],
    ],
    lamps: lamps(412, [404, 670, 946, 1229, 1512]),
    lanterns: [{ x: 450, y: 485, size: 90, red: true }],
    noren: { box: [464, 456, 170, 30], panels: 6, day: require('../../../../assets/world/alive/tokyo-noren-downtown-day.webp'), night: require('../../../../assets/world/alive/tokyo-noren-downtown-night.webp') },
    steam: [
      { x: 530, y: 508, size: 46 },
      { x: 606, y: 510, size: 36 },
    ],
    vehicle: { day: require('../../../../assets/world/alive/tokyo-taxi-day.webp'), night: require('../../../../assets/world/alive/tokyo-taxi-night.webp'), w: 250, h: 124, ground: 702, pace: 1.0, gap: [9, 20], beam: 0.55 },
  },
  'tokyo-seaside': {
    windows: [
      [171, 350, 21, 20],
      [221, 350, 23, 20],
      [244, 267, 24, 12],
      [275, 350, 21, 20],
      [480, 338, 29, 17],
      [481, 310, 28, 24],
      [513, 310, 27, 24],
      [579, 310, 27, 24],
      [579, 338, 20, 17],
      [610, 310, 27, 24],
      [617, 338, 12, 18],
      [662, 338, 11, 17],
      [684, 310, 19, 24],
    ],
    lamps: lamps(385, [44, 403, 765, 1071, 1328, 1548]),
    lanterns: [456, 494, 535, 576, 636, 676, 716].map((x) => ({ x, y: 412, size: 52, red: true })),
    noren: { box: [537, 428, 108, 34], panels: 3, day: require('../../../../assets/world/alive/tokyo-noren-seaside-day.webp'), night: require('../../../../assets/world/alive/tokyo-noren-seaside-night.webp') },
    vehicle: { day: require('../../../../assets/world/alive/tokyo-boat-day.webp'), night: require('../../../../assets/world/alive/tokyo-boat-night.webp'), w: 330, h: 187, ground: 662, pace: 3.4, gap: [10, 22], afloat: true },
  },
};
