/**
 * Layout of the illustrated World maps (assets/world/map*.webp).
 * All numbers are in each image's own pixels, so if a picture is replaced with one
 * of the same layout, only these numbers need adjusting.
 * - The first map has its place names painted in, so it only needs tap areas and badges.
 * - The town map has blank signboards, and the app writes the names on them (`signs`),
 *   so names can change without redrawing the picture.
 */

type Rect = { x: number; y: number; w: number; h: number };

export interface WorldMap {
  id: string;
  name: string;
  nameCantonese: string;
  icon: string;
  image: number;
  w: number;
  h: number;
  /** Tap areas over each building (drawn in order, so later ones win where they overlap) */
  areas: Record<string, Rect>;
  /** Where each status badge sits (its top centre) */
  badges: Record<string, { x: number; y: number }>;
  /** Blank signboards to write each place's name on, with their tilt in degrees (clockwise) */
  signs?: Record<string, Rect & { angle?: number }>;
  /** The map opens once this lesson is unlocked; until then it's shown locked */
  unlockLessonId?: string;
  lockedText?: string;
}

export const WORLD_MAPS: WorldMap[] = [
  {
    id: 'neighbourhood',
    name: 'Neighbourhood',
    nameCantonese: '街坊',
    icon: '🏘️',
    image: require('../../../../assets/world/map.webp'),
    w: 1199,
    h: 1312,
    areas: {
      park: { x: 80, y: 960, w: 1010, h: 320 },
      home: { x: 90, y: 110, w: 430, h: 470 },
      office: { x: 715, y: 110, w: 450, h: 450 },
      market: { x: 690, y: 630, w: 480, h: 320 },
      cafe: { x: 60, y: 600, w: 470, h: 340 },
    },
    badges: {
      home: { x: 357, y: 268 },
      office: { x: 945, y: 260 },
      cafe: { x: 327, y: 730 },
      market: { x: 937, y: 732 },
      park: { x: 605, y: 1045 },
    },
  },
  {
    id: 'town',
    name: 'Across the harbour',
    nameCantonese: '過海',
    icon: '⛴️',
    image: require('../../../../assets/world/map-town.webp'),
    w: 1108,
    h: 1420,
    areas: {
      family: { x: 0, y: 170, w: 430, h: 520 },
      clothes: { x: 680, y: 170, w: 428, h: 470 },
      pharmacy: { x: 690, y: 720, w: 330, h: 340 },
      dimsum: { x: 0, y: 690, w: 450, h: 420 },
      mtr: { x: 380, y: 1030, w: 520, h: 290 },
    },
    signs: {
      // tilts measured from the picture: the boards face different ways in the 3D view
      family: { x: 219, y: 515, w: 160, h: 56, angle: -10.5 },
      clothes: { x: 752, y: 440, w: 193, h: 56, angle: 5.7 },
      pharmacy: { x: 754, y: 822, w: 178, h: 56, angle: 5.4 },
      dimsum: { x: 154, y: 883, w: 190, h: 58, angle: -4.6 },
      mtr: { x: 456, y: 1098, w: 216, h: 56, angle: 1.6 },
    },
    badges: {
      family: { x: 296, y: 586 },
      clothes: { x: 845, y: 507 },
      pharmacy: { x: 843, y: 892 },
      dimsum: { x: 249, y: 951 },
      mtr: { x: 562, y: 1162 },
    },
    // Open for testing. To lock it until Unit 6 is finished, add back:
    //   unlockLessonId: 'u7-l1',
    lockedText: 'Finish Unit 6 to take the Star Ferry across the harbour.',
  },
  {
    id: 'mongkok',
    name: 'Mong Kok',
    nameCantonese: '旺角',
    icon: '🌃',
    image: require('../../../../assets/world/map-mongkok.webp'),
    w: 1024,
    h: 1536,
    areas: {
      taxi: { x: 0, y: 150, w: 430, h: 300 },
      snacks: { x: 0, y: 460, w: 430, h: 340 },
      cinema: { x: 560, y: 30, w: 464, h: 460 },
      electronics: { x: 620, y: 520, w: 404, h: 360 },
      salon: { x: 560, y: 880, w: 464, h: 420 },
    },
    // one spare blank signboard, bottom left, for a future place
    signs: {
      // centred on each painted board and tilted to match it (measured from the picture)
      taxi: { x: 253, y: 252, w: 100, h: 38, angle: -2 },
      cinema: { x: 637, y: 303, w: 290, h: 66, angle: 3.5 },
      snacks: { x: 146, y: 493, w: 222, h: 58, angle: -6 },
      electronics: { x: 712, y: 624, w: 200, h: 60, angle: 12 },
      salon: { x: 637, y: 958, w: 196, h: 62, angle: 15 },
    },
    badges: {
      taxi: { x: 303, y: 302 },
      cinema: { x: 782, y: 381 },
      snacks: { x: 257, y: 563 },
      electronics: { x: 812, y: 696 },
      salon: { x: 735, y: 1032 },
    },
    // Open for testing. To lock it until Unit 8 is finished, add back:
    //   unlockLessonId: 'u9-l1',
    lockedText: 'Finish Unit 8 to explore Mong Kok.',
  },
  {
    id: 'island',
    name: 'Island day out',
    nameCantonese: '離島',
    icon: '🏝️',
    image: require('../../../../assets/world/map-island.webp'),
    w: 1024,
    h: 1536,
    areas: {
      pier: { x: 0, y: 150, w: 430, h: 450 },
      seafood: { x: 640, y: 200, w: 384, h: 290 },
      bikes: { x: 0, y: 700, w: 420, h: 300 },
      beach: { x: 560, y: 760, w: 464, h: 270 },
      hiking: { x: 280, y: 1020, w: 420, h: 290 },
    },
    signs: {
      // centred on each painted board and tilted to match it (measured from the picture)
      pier: { x: 158, y: 445, w: 86, h: 40, angle: -9 },
      seafood: { x: 760, y: 301, w: 132, h: 40, angle: 5.5 },
      bikes: { x: 89, y: 757, w: 132, h: 48, angle: -10 },
      beach: { x: 813, y: 859, w: 96, h: 42, angle: 7.5 },
      hiking: { x: 415, y: 1054, w: 146, h: 56, angle: -9 },
    },
    badges: {
      pier: { x: 201, y: 497 },
      seafood: { x: 826, y: 353 },
      bikes: { x: 155, y: 817 },
      beach: { x: 861, y: 913 },
      hiking: { x: 488, y: 1122 },
    },
    // Open for testing. To lock it until Unit 10 is reached, add back:
    //   unlockLessonId: 'u10-l5',
    lockedText: 'Reach the end of Unit 10 for a day out on the islands.',
  },
];
