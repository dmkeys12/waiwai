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

export interface Talk {
  piece: Piece;
  /** How their mouth is in the picture itself: the piece is the other one */
  rests: 'open' | 'shut';
}

export interface AliveScene {
  who: string;
  blink: Partial<Record<Expression, Piece>>;
  talk: Partial<Record<Expression, Talk>>;
  steam: { x: number; y: number; size: number }[];
  lamps: { x: number; y: number }[];
  fan?: { x: number; y: number; reach: number; day: Piece; night: Piece };
  /** Where the sunlight comes in */
  dust: { x: number; y: number; w: number; h: number };
}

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
      { x: 428, y: 366, size: 78 },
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
};

/**
 * What moves in each place, in the language being learned. The Tokyo café is laid out like Ling's, so her face,
 * the steam and the lamps line up; its ceiling is its own, so the Hong Kong fan isn't drawn over it.
 */
export const ALIVE: Record<string, AliveScene> = liveRecord(() =>
  lang().id === 'ja' ? { ...HONG_KONG, cafe: { ...HONG_KONG.cafe, fan: undefined } } : HONG_KONG,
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
    vehicle: { day: require('../../../../assets/world/alive/bus-day.webp'), night: require('../../../../assets/world/alive/bus-night.webp'), w: 245, h: 117, ground: 872, pace: 1.15, gap: [14, 28], beam: 0.5 },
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
    vehicle: { day: require('../../../../assets/world/alive/town-vehicle-day.webp'), night: require('../../../../assets/world/alive/town-vehicle-night.webp'), w: 272, h: 160, ground: 764, pace: 1.35, gap: [16, 30], beam: 0.68 },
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
};
