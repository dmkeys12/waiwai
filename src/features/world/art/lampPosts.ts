/**
 * Each street's lamp posts, cut out of its day and night pictures (the rest see-through, the street's size), how far
 * down the picture they stand, and where along the street (`xs`, the middle of each post: people light up under them
 * after dark). Laid over everyone further up the pavement than `foot`, so they walk behind the posts, and under everyone
 * nearer the road. The pictures are made by scripts/world-lamps.py; `xs` measured from them.
 */
export const LAMP_POSTS: Record<string, { day: number; night: number; foot: number; xs: number[] }> = {
  neighbourhood: { day: require('../../../../assets/world/lamps/neighbourhood-day.webp'), night: require('../../../../assets/world/lamps/neighbourhood-night.webp'), foot: 688, xs: [145, 436, 716, 1002, 1321, 1620] },
  town: { day: require('../../../../assets/world/lamps/town-day.webp'), night: require('../../../../assets/world/lamps/town-night.webp'), foot: 569, xs: [119, 361, 650, 976, 1259] },
  mongkok: { day: require('../../../../assets/world/lamps/mongkok-day.webp'), night: require('../../../../assets/world/lamps/mongkok-night.webp'), foot: 588, xs: [403, 671, 946, 1228, 1508] },
  island: { day: require('../../../../assets/world/lamps/island-day.webp'), night: require('../../../../assets/world/lamps/island-night.webp'), foot: 548, xs: [43, 403, 765, 1071] },
  'tokyo-neighbourhood': { day: require('../../../../assets/world/lamps/tokyo-neighbourhood-day.webp'), night: require('../../../../assets/world/lamps/tokyo-neighbourhood-night.webp'), foot: 693, xs: [143, 434, 714, 999, 1320, 1619] },
  'tokyo-station': { day: require('../../../../assets/world/lamps/tokyo-station-day.webp'), night: require('../../../../assets/world/lamps/tokyo-station-night.webp'), foot: 571, xs: [117, 364, 652, 979, 1262] },
  'tokyo-downtown': { day: require('../../../../assets/world/lamps/tokyo-downtown-day.webp'), night: require('../../../../assets/world/lamps/tokyo-downtown-night.webp'), foot: 588, xs: [401, 670, 945, 1230, 1509] },
  'tokyo-seaside': { day: require('../../../../assets/world/lamps/tokyo-seaside-day.webp'), night: require('../../../../assets/world/lamps/tokyo-seaside-night.webp'), foot: 528, xs: [44, 404, 764, 1072] },
};
