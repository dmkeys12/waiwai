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
    // blank signboards painted on the map (one spare, bottom left, for a future place)
    signs: {
      taxi: { x: 247, y: 247, w: 112, h: 48 },
      cinema: { x: 622, y: 294, w: 360, h: 80 },
      snacks: { x: 106, y: 486, w: 282, h: 80 },
      electronics: { x: 708, y: 600, w: 246, h: 86, angle: 3 },
      salon: { x: 608, y: 922, w: 262, h: 120, angle: 4 },
    },
    badges: {
      taxi: { x: 302, y: 300 },
      cinema: { x: 802, y: 382 },
      snacks: { x: 247, y: 576 },
      electronics: { x: 832, y: 694 },
      salon: { x: 740, y: 1050 },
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
      pier: { x: 156, y: 442, w: 92, h: 46 },
      seafood: { x: 757, y: 302, w: 141, h: 40 },
      bikes: { x: 84, y: 752, w: 141, h: 58, angle: -2 },
      beach: { x: 806, y: 858, w: 108, h: 46 },
      hiking: { x: 412, y: 1052, w: 154, h: 64 },
    },
    badges: {
      pier: { x: 203, y: 494 },
      seafood: { x: 828, y: 370 },
      bikes: { x: 155, y: 814 },
      beach: { x: 860, y: 908 },
      hiking: { x: 490, y: 1130 },
    },
    // Open for testing. To lock it until Unit 10 is reached, add back:
    //   unlockLessonId: 'u10-l5',
    lockedText: 'Reach the end of Unit 10 for a day out on the islands.',
  },
];
