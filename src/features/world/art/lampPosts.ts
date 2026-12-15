/**
 * Each street's lamp posts, cut out of its day and night pictures (the rest see-through, the street's size), and how far
 * down the picture they stand. Laid over everyone further up the pavement than that, so they walk behind the posts,
 * and under everyone nearer the road. Made by scripts/world-lamps.py.
 */
export const LAMP_POSTS: Record<string, { day: number; night: number; foot: number }> = {
  neighbourhood: { day: require('../../../../assets/world/lamps/neighbourhood-day.webp'), night: require('../../../../assets/world/lamps/neighbourhood-night.webp'), foot: 688 },
  town: { day: require('../../../../assets/world/lamps/town-day.webp'), night: require('../../../../assets/world/lamps/town-night.webp'), foot: 569 },
  mongkok: { day: require('../../../../assets/world/lamps/mongkok-day.webp'), night: require('../../../../assets/world/lamps/mongkok-night.webp'), foot: 588 },
  island: { day: require('../../../../assets/world/lamps/island-day.webp'), night: require('../../../../assets/world/lamps/island-night.webp'), foot: 548 },
  'tokyo-neighbourhood': { day: require('../../../../assets/world/lamps/tokyo-neighbourhood-day.webp'), night: require('../../../../assets/world/lamps/tokyo-neighbourhood-night.webp'), foot: 693 },
  'tokyo-station': { day: require('../../../../assets/world/lamps/tokyo-station-day.webp'), night: require('../../../../assets/world/lamps/tokyo-station-night.webp'), foot: 571 },
  'tokyo-downtown': { day: require('../../../../assets/world/lamps/tokyo-downtown-day.webp'), night: require('../../../../assets/world/lamps/tokyo-downtown-night.webp'), foot: 588 },
  'tokyo-seaside': { day: require('../../../../assets/world/lamps/tokyo-seaside-day.webp'), night: require('../../../../assets/world/lamps/tokyo-seaside-night.webp'), foot: 528 },
};
