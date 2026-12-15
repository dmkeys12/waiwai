import { lang, liveList } from '@/languages';

/**
 * World's districts: each one a painted street you walk along (assets/world/street-*.webp), with five places.
 * All numbers are in each picture's own pixels, so if a picture is replaced with one laid out the same way,
 * only these need adjusting. The paintings come from art-test/world-street (make.js, fix.py, prepare*.py).
 */

export interface DistrictPlace {
  id: string;
  /** What you can tap, from left to right */
  from: number;
  to: number;
  /** Its middle, along the pavement */
  sign: number;
  /** Where its sign hangs on the building (its middle). The signs are in signs.ts. */
  board: { x: number; y: number };
  /** Where its door is along the pavement, if not where `sign` is: you walk up to it to go in */
  door?: number;
  /** Whether its host stands outside (by the door unless `x` says where), and how far lower than usual (`down`) */
  outside?: false | { x?: number; down?: number };
}

export interface BackLayer {
  picture: number;
  w: number;
  h: number;
  /** Its highest point, from its top */
  peak: number;
  /** How high that stands behind the street, against the street's tallest building */
  height: number;
  /** How far it moves for each step the street does */
  drift: number;
}

export interface District {
  id: string;
  name: string;
  targetName: string;
  icon: string;
  picture: number;
  w: number;
  h: number;
  /** How much of the street a phone shows at once: three or four places */
  view: number;
  /** How much closer to stand than that, where the buildings were painted smaller */
  closer?: number;
  /** The top of the tallest building */
  roofs: number;
  /** The middle of the signs, which stand in a row along the pavement */
  signs: number;
  /** How far down the picture you walk along the pavement (between the lamp posts and the kerb) */
  feet: number;
  /** Where the pavement steps down, from one x to another, and by how much: the beach sits lower than the pier */
  slope?: [number, number, number];
  /** The street's own sounds, looping quietly (assets/sounds/street-*.mp3) */
  sound: number;
  /** The top of the screen, the picture's top edge, and the sky a little way down the picture */
  sky: [string, string, string];
  places: DistrictPlace[];
  /** Where the signs to the districts either side hang over the road, at each end of the street: the height of their
   * middle, over the traffic's lane, so it goes by behind them */
  road: number;
  /** What a sign pointing here says, if that's shorter than its name: every sign is one line */
  short?: [string, string];
  /** A street painted without layers: the same picture after dark (lined up exactly), and its sky, as `sky` */
  night?: { picture: number; sky: [string, string, string] };
  /** The same street cut out of its background, and what's behind it, which moves more slowly: furthest first */
  layers?: { front: number; back: BackLayer[]; /** the top of the screen, and the furthest layer's top edge */ sky: [string, string]; night: { front: number; back: number[]; sky: [string, string] } };
}

/** Hong Kong's districts (Cantonese) */
const HONG_KONG: District[] = [
  {
    id: 'neighbourhood',
    name: 'Neighbourhood',
    targetName: '街坊',
    icon: '🏘️',
    picture: require('../../../../assets/world/street-neighbourhood.webp'),
    w: 1870,
    h: 887,
    view: 990,
    roofs: 180,
    signs: 716,
    feet: 701,
    sound: require('../../../../assets/sounds/street-neighbourhood.mp3'),
    sky: ['#A3B2EE', '#BEC6F5', '#CFC8EF'],
    places: [
      { id: 'home', outside: false, from: 112, to: 412, sign: 266, board: { x: 284, y: 479 }, door: 222 },
      { id: 'cafe', from: 412, to: 686, sign: 556, board: { x: 575, y: 492 }, door: 572 },
      { id: 'office', outside: false, from: 686, to: 976, sign: 836, board: { x: 853, y: 509 }, door: 828 },
      { id: 'market', from: 976, to: 1310, sign: 1156, board: { x: 1150, y: 478 }, door: 1178 },
      { id: 'park', from: 1318, to: 1800, sign: 1474, board: { x: 1621, y: 500 }, door: 1470 },
    ],
    road: 822,
    layers: {
      front: require('../../../../assets/world/street-neighbourhood-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-neighbourhood-far.webp'), w: 1254, h: 1254, peak: 424, height: 1.5, drift: 0.25 },
        { picture: require('../../../../assets/world/street-neighbourhood-mid.webp'), w: 1254, h: 634, peak: 30, height: 1.16, drift: 0.55 },
      ],
      sky: ['#AFB9EE', '#B7C0F0'],
      night: {
        front: require('../../../../assets/world/night/neighbourhood-front.webp'),
        back: [require('../../../../assets/world/night/neighbourhood-far.webp'), require('../../../../assets/world/night/neighbourhood-mid.webp')],
        sky: ['#131E39', '#182546'],
      },
    },
  },
  {
    id: 'town',
    name: 'Across the harbour',
    targetName: '過海',
    short: ['Harbour', '過海'],
    icon: '⛴️',
    picture: require('../../../../assets/world/street-town.webp'),
    w: 1618,
    h: 724,
    view: 860,
    roofs: 142,
    signs: 598,
    feet: 577,
    sound: require('../../../../assets/sounds/street-town.mp3'),
    road: 690,
    sky: ['#A9B1EE', '#C6C4F2', '#D2C8F2'],
    places: [
      { id: 'family', outside: false, from: 124, to: 352, sign: 236, board: { x: 240, y: 441 } },
      { id: 'dimsum', from: 366, to: 652, sign: 508, board: { x: 511, y: 413 } },
      { id: 'mtr', from: 672, to: 944, sign: 806, board: { x: 824, y: 423 } },
      { id: 'clothes', outside: false, from: 1000, to: 1236, sign: 1118, board: { x: 1103, y: 398 } },
      { id: 'pharmacy', outside: false, from: 1290, to: 1524, sign: 1404, board: { x: 1386, y: 411 } },
    ],
    layers: {
      front: require('../../../../assets/world/street-town-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-town-far.webp'), w: 1024, h: 1024, peak: 460, height: 1.4, drift: 0.25 },
        { picture: require('../../../../assets/world/street-town-mid.webp'), w: 1536, h: 540, peak: 18, height: 1.02, drift: 0.55 },
      ],
      sky: ['#A2B1EF', '#A9B7F2'],
      night: {
        front: require('../../../../assets/world/night/town-front.webp'),
        back: [require('../../../../assets/world/night/town-far.webp'), require('../../../../assets/world/night/town-mid.webp')],
        sky: ['#0B1224', '#0E162C'],
      },
    },
  },
  {
    id: 'mongkok',
    name: 'Mong Kok',
    targetName: '旺角',
    icon: '🌇',
    picture: require('../../../../assets/world/street-mongkok.webp'),
    w: 1536,
    h: 724,
    view: 860,
    roofs: 126,
    signs: 614,
    feet: 597,
    sound: require('../../../../assets/sounds/street-mongkok.mp3'),
    road: 700,
    sky: ['#A6ACEE', '#C3BFF3', '#CBC2F3'],
    places: [
      { id: 'taxi', outside: false, from: 70, to: 412, sign: 236, board: { x: 244, y: 468 } },
      { id: 'snacks', from: 418, to: 654, sign: 530, board: { x: 535, y: 425 } },
      { id: 'cinema', from: 654, to: 928, sign: 790, board: { x: 803, y: 429 } },
      { id: 'electronics', outside: false, from: 970, to: 1214, sign: 1094, board: { x: 1069, y: 420 }, door: 1025 },
      { id: 'salon', outside: false, from: 1220, to: 1500, sign: 1378, board: { x: 1379, y: 461 }, door: 1340 },
    ],
    layers: {
      front: require('../../../../assets/world/street-mongkok-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-mongkok-far.webp'), w: 1024, h: 1024, peak: 400, height: 1.3, drift: 0.25 },
        { picture: require('../../../../assets/world/street-mongkok-mid.webp'), w: 1536, h: 552, peak: 12, height: 0.96, drift: 0.55 },
      ],
      sky: ['#A3A9EE', '#AAB0F1'],
      night: {
        front: require('../../../../assets/world/night/mongkok-front.webp'),
        back: [require('../../../../assets/world/night/mongkok-far.webp'), require('../../../../assets/world/night/mongkok-mid.webp')],
        sky: ['#111E33', '#15253F'],
      },
    },
  },
  {
    id: 'island',
    name: 'Island day out',
    targetName: '離島',
    short: ['Islands', '離島'],
    icon: '🏝️',
    picture: require('../../../../assets/world/street-island-front.webp'),
    w: 1586,
    h: 724,
    view: 860,
    closer: 1.22,
    roofs: 232,
    signs: 576,
    feet: 554,
    slope: [1080, 1150, 12],
    sound: require('../../../../assets/sounds/street-island.mp3'),
    road: 676,
    sky: ['#A0A9EE', '#A6AFF1', '#D1C7F9'],
    places: [
      { id: 'pier', from: 70, to: 392, sign: 232, board: { x: 233, y: 400 }, outside: { down: 12 } },
      { id: 'seafood', from: 410, to: 758, sign: 585, board: { x: 585, y: 449 }, door: 662, outside: { x: 500, down: 12 } },
      { id: 'bikes', from: 786, to: 1056, sign: 906, board: { x: 905, y: 417 }, outside: { down: 12 } },
      { id: 'beach', outside: false, from: 1100, to: 1342, sign: 1202, board: { x: 1248, y: 455 } },
      { id: 'hiking', from: 1344, to: 1526, sign: 1444, board: { x: 1446, y: 440 }, door: 1446 },
    ],
    layers: {
      front: require('../../../../assets/world/street-island-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-island-far.webp'), w: 1024, h: 1024, peak: 578, height: 1.36, drift: 0.25 },
        { picture: require('../../../../assets/world/street-island-mid.webp'), w: 1536, h: 593, peak: 10, height: 1.37, drift: 0.55 },
      ],
      sky: ['#A0A9EE', '#A6AFF1'],
      night: {
        front: require('../../../../assets/world/night/island-front.webp'),
        back: [require('../../../../assets/world/night/island-far.webp'), require('../../../../assets/world/night/island-mid.webp')],
        sky: ['#10172B', '#141D35'],
      },
    },
  },
];

/**
 * Tokyo (Japanese): Hong Kong's streets painted again as Tokyo ones, laid out the same, so the same places stand in
 * the same spots. Layered like Hong Kong's: the street cut out of its sky, with the city or the island behind it and
 * the sky and far hills behind that, moving as Hong Kong's do.
 */
const TOKYO: District[] = [
  {
    id: 'tokyo-neighbourhood',
    name: 'Neighbourhood',
    targetName: '近所',
    icon: '🏘️',
    picture: require('../../../../assets/world/street-tokyo.webp'),
    w: 1870,
    h: 887,
    view: 990,
    roofs: 180,
    signs: 716,
    feet: 701,
    sound: require('../../../../assets/sounds/street-tokyo-neighbourhood.mp3'),
    sky: ['#B9BDF5', '#BDC1F6', '#C8C3F5'],
    layers: {
      front: require('../../../../assets/world/street-tokyo-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-tokyo-far.webp'), w: 1024, h: 1024, peak: 346, height: 1.5, drift: 0.25 },
        { picture: require('../../../../assets/world/street-tokyo-mid.webp'), w: 1536, h: 941, peak: 201, height: 1.16, drift: 0.55 },
      ],
      sky: ['#ABB3E8', '#B1BAF0'],
      night: {
        front: require('../../../../assets/world/night/tokyo-street-front.webp'),
        back: [require('../../../../assets/world/night/tokyo-street-far.webp'), require('../../../../assets/world/night/tokyo-street-mid.webp')],
        sky: ['#00123C', '#001443'],
      },
    },
    places: [
      { id: 'home', outside: false, from: 112, to: 412, sign: 266, board: { x: 262, y: 508 } },
      { id: 'cafe', from: 412, to: 686, sign: 556, board: { x: 566, y: 470 } },
      { id: 'office', outside: false, from: 686, to: 976, sign: 836, board: { x: 853, y: 509 } },
      { id: 'market', from: 976, to: 1310, sign: 1156, board: { x: 1162, y: 458 } },
      { id: 'park', from: 1318, to: 1800, sign: 1474, board: { x: 1621, y: 500 } },
    ],
    road: 822,
  },
  {
    id: 'tokyo-station',
    name: 'By the station',
    targetName: '駅前',
    short: ['Station', '駅前'],
    icon: '🚉',
    picture: require('../../../../assets/world/street-tokyo-station.webp'),
    w: 1618,
    h: 724,
    view: 860,
    roofs: 142,
    signs: 598,
    feet: 577,
    sound: require('../../../../assets/sounds/street-tokyo-station.mp3'),
    road: 690,
    sky: ['#BFBCF6', '#BFBCF6', '#CCBFF6'],
    layers: {
      front: require('../../../../assets/world/street-tokyo-station-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-tokyo-station-far.webp'), w: 1024, h: 1024, peak: 460, height: 1.4, drift: 0.25 },
        { picture: require('../../../../assets/world/street-tokyo-station-mid.webp'), w: 1536, h: 800, peak: 18, height: 1.9, drift: 0.55 },
      ],
      sky: ['#9CA7E8', '#A2ADF0'],
      night: {
        front: require('../../../../assets/world/night/tokyo-station-front.webp'),
        back: [require('../../../../assets/world/night/tokyo-station-far.webp'), require('../../../../assets/world/night/tokyo-station-mid.webp')],
        sky: ['#000E36', '#000F3C'],
      },
    },
    places: [
      { id: 'family', outside: false, from: 124, to: 352, sign: 236, board: { x: 245, y: 392 } },
      { id: 'dimsum', from: 366, to: 652, sign: 508, board: { x: 511, y: 383 } },
      { id: 'mtr', from: 672, to: 944, sign: 806, board: { x: 822, y: 392 } },
      { id: 'clothes', outside: false, from: 1000, to: 1236, sign: 1118, board: { x: 1125, y: 394 } },
      { id: 'pharmacy', outside: false, from: 1290, to: 1524, sign: 1404, board: { x: 1394, y: 401 } },
    ],
  },
  {
    id: 'tokyo-downtown',
    name: 'Downtown',
    targetName: '繁華街',
    short: ['Downtown', '繁華街'],
    icon: '🌆',
    picture: require('../../../../assets/world/street-tokyo-downtown.webp'),
    w: 1536,
    h: 724,
    view: 860,
    roofs: 126,
    signs: 614,
    feet: 597,
    sound: require('../../../../assets/sounds/street-tokyo-downtown.mp3'),
    road: 700,
    sky: ['#ACADF0', '#ACADF0', '#C6B8F2'],
    layers: {
      front: require('../../../../assets/world/street-tokyo-downtown-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-tokyo-downtown-far.webp'), w: 1024, h: 1024, peak: 400, height: 1.3, drift: 0.25 },
        { picture: require('../../../../assets/world/street-tokyo-downtown-mid.webp'), w: 1536, h: 564, peak: 24, height: 0.96, drift: 0.55 },
      ],
      sky: ['#9CA0E8', '#A2A6F0'],
      night: {
        front: require('../../../../assets/world/night/tokyo-downtown-front.webp'),
        back: [require('../../../../assets/world/night/tokyo-downtown-far.webp'), require('../../../../assets/world/night/tokyo-downtown-mid.webp')],
        sky: ['#000E39', '#00103F'],
      },
    },
    places: [
      { id: 'taxi', outside: false, from: 70, to: 412, sign: 236, board: { x: 244, y: 468 } },
      { id: 'snacks', from: 418, to: 654, sign: 530, board: { x: 535, y: 425 } },
      { id: 'cinema', from: 654, to: 928, sign: 790, board: { x: 803, y: 429 } },
      { id: 'electronics', outside: false, from: 970, to: 1214, sign: 1094, board: { x: 1090, y: 424 }, door: 1022 },
      { id: 'salon', outside: false, from: 1220, to: 1500, sign: 1378, board: { x: 1389, y: 434 }, door: 1332 },
    ],
  },
  {
    id: 'tokyo-seaside',
    name: 'Enoshima',
    targetName: '江の島',
    icon: '🏝️',
    picture: require('../../../../assets/world/street-tokyo-seaside.webp'),
    w: 1586,
    h: 724,
    view: 860,
    closer: 1.22,
    roofs: 232,
    signs: 576,
    feet: 534,
    slope: [1080, 1150, 12],
    sound: require('../../../../assets/sounds/street-tokyo-seaside.mp3'),
    road: 676,
    sky: ['#B2B6F9', '#B2B6F9', '#A9AFDF'],
    layers: {
      front: require('../../../../assets/world/street-tokyo-seaside-front.webp'),
      back: [
        { picture: require('../../../../assets/world/street-tokyo-seaside-far.webp'), w: 1024, h: 1024, peak: 578, height: 1.36, drift: 0.25 },
        { picture: require('../../../../assets/world/street-tokyo-seaside-mid.webp'), w: 1536, h: 714, peak: 2, height: 1.6, drift: 0.55 },
      ],
      sky: ['#9A9FEA', '#A0A5F3'],
      night: {
        front: require('../../../../assets/world/night/tokyo-seaside-front.webp'),
        back: [require('../../../../assets/world/night/tokyo-seaside-far.webp'), require('../../../../assets/world/night/tokyo-seaside-mid.webp')],
        sky: ['#000E3A', '#001040'],
      },
    },
    places: [
      { id: 'pier', from: 70, to: 392, sign: 232, board: { x: 244, y: 400 }, outside: { down: 12 } },
      { id: 'seafood', from: 410, to: 758, sign: 585, board: { x: 591, y: 434 }, outside: { down: 12 } },
      { id: 'bikes', from: 786, to: 1056, sign: 906, board: { x: 905, y: 417 }, outside: { down: 12 } },
      { id: 'beach', outside: false, from: 1100, to: 1342, sign: 1202, board: { x: 1242, y: 428 } },
      { id: 'hiking', from: 1344, to: 1526, sign: 1444, board: { x: 1467, y: 390 } },
    ],
  },
];

/** The districts of the place the language is learned in, in order along the city */
export const DISTRICTS: District[] = liveList(() => (lang().id === 'ja' ? TOKYO : HONG_KONG));
