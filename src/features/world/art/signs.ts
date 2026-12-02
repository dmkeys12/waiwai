/**
 * Painted signboards, by place. Three shapes: a curved plaque for homes and food, a riveted panel for modern places,
 * and a wooden board outdoors, on chains if there's something to hang it from. Made by art-test/world-street/alive/boards.js and boards.py.
 */
export interface SignArt {
  day: number;
  night: number;
  /** Its width against its height, and how much of its width each end is */
  aspect: number;
  cap: number;
  /** How much room the lettering needs at each end, and how tall it is for one line, in letters */
  pad: number;
  tall: number;
  /** What it says, if that's shorter than the place's full name: every sign is one line */
  says?: [string, string];
  chains?: number;
  /** Hangs from an arm on a lamp post, to its right: where it's placed is the post, and the height of the board's middle */
  arm?: boolean;
}

const PLAQUE = { aspect: 5.427, cap: 0.125, pad: 0.95, tall: 1.78 };
const PANEL = { aspect: 5.538, cap: 0.06, pad: 0.55, tall: 1.7 };
const BOARD = { aspect: 5.082, cap: 0.06, pad: 0.62, tall: 1.86 };
const CHAINS = require('../../../../assets/world/signs/chain.webp') as number;

export const SIGNS: Record<string, SignArt> = {
  home: { ...PLAQUE, day: require('../../../../assets/world/signs/home-day.webp'), night: require('../../../../assets/world/signs/home-night.webp') },
  cafe: { ...PLAQUE, day: require('../../../../assets/world/signs/cafe-day.webp'), night: require('../../../../assets/world/signs/cafe-night.webp') },
  office: { ...PANEL, day: require('../../../../assets/world/signs/office-day.webp'), night: require('../../../../assets/world/signs/office-night.webp') },
  market: { ...BOARD, day: require('../../../../assets/world/signs/market-day.webp'), night: require('../../../../assets/world/signs/market-night.webp') },
  park: { ...BOARD, chains: CHAINS, arm: true, day: require('../../../../assets/world/signs/park-day.webp'), night: require('../../../../assets/world/signs/park-night.webp') },
  family: { ...PLAQUE, says: ['Grandma’s', '嫲嫲'], day: require('../../../../assets/world/signs/family-day.webp'), night: require('../../../../assets/world/signs/family-night.webp') },
  dimsum: { ...PLAQUE, day: require('../../../../assets/world/signs/dimsum-day.webp'), night: require('../../../../assets/world/signs/dimsum-night.webp') },
  mtr: { ...PANEL, day: require('../../../../assets/world/signs/mtr-day.webp'), night: require('../../../../assets/world/signs/mtr-night.webp') },
  clothes: { ...PANEL, says: ['Clothes', '時裝'], day: require('../../../../assets/world/signs/clothes-day.webp'), night: require('../../../../assets/world/signs/clothes-night.webp') },
  pharmacy: { ...PANEL, day: require('../../../../assets/world/signs/pharmacy-day.webp'), night: require('../../../../assets/world/signs/pharmacy-night.webp') },
  taxi: { ...BOARD, chains: CHAINS, day: require('../../../../assets/world/signs/taxi-day.webp'), night: require('../../../../assets/world/signs/taxi-night.webp') },
  snacks: { ...PLAQUE, says: ['Snacks', '小食'], day: require('../../../../assets/world/signs/snacks-day.webp'), night: require('../../../../assets/world/signs/snacks-night.webp') },
  cinema: { ...PANEL, day: require('../../../../assets/world/signs/cinema-day.webp'), night: require('../../../../assets/world/signs/cinema-night.webp') },
  electronics: { ...PANEL, says: ['Electronics', '電器'], day: require('../../../../assets/world/signs/electronics-day.webp'), night: require('../../../../assets/world/signs/electronics-night.webp') },
  salon: { ...PANEL, day: require('../../../../assets/world/signs/salon-day.webp'), night: require('../../../../assets/world/signs/salon-night.webp') },
  pier: { ...PANEL, day: require('../../../../assets/world/signs/pier-day.webp'), night: require('../../../../assets/world/signs/pier-night.webp') },
  seafood: { ...PLAQUE, day: require('../../../../assets/world/signs/seafood-day.webp'), night: require('../../../../assets/world/signs/seafood-night.webp') },
  bikes: { ...BOARD, says: ['Bikes', '單車'], day: require('../../../../assets/world/signs/bikes-day.webp'), night: require('../../../../assets/world/signs/bikes-night.webp') },
  beach: { ...BOARD, day: require('../../../../assets/world/signs/beach-day.webp'), night: require('../../../../assets/world/signs/beach-night.webp') },
  hiking: { ...BOARD, says: ['Hiking', '行山'], chains: CHAINS, day: require('../../../../assets/world/signs/hiking-day.webp'), night: require('../../../../assets/world/signs/hiking-night.webp') },
};
