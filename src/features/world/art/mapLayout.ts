/**
 * Layout of the illustrated World map (assets/world/map.webp).
 * All numbers are in the image's own pixels (1199 × 1312), so if the picture is
 * replaced with one of the same layout, only these numbers need adjusting.
 * The place names are painted into the picture, so the app only adds tap areas
 * and a small status badge under each name.
 */
export const MAP_IMAGE = require('../../../../assets/world/map.webp');
export const MAP_W = 1199;
export const MAP_H = 1312;

type Rect = { x: number; y: number; w: number; h: number };

/** Tap areas over each building (drawn in order, so later ones win where they overlap) */
export const MAP_AREAS: Record<string, Rect> = {
  park: { x: 80, y: 960, w: 1010, h: 320 },
  home: { x: 90, y: 110, w: 430, h: 470 },
  office: { x: 715, y: 110, w: 450, h: 450 },
  market: { x: 690, y: 630, w: 480, h: 320 },
  cafe: { x: 60, y: 600, w: 470, h: 340 },
};

/** Where each status badge sits: just under the painted name sign */
export const MAP_BADGES: Record<string, { x: number; y: number }> = {
  home: { x: 357, y: 268 },
  office: { x: 945, y: 260 },
  cafe: { x: 327, y: 730 },
  market: { x: 937, y: 732 },
  park: { x: 605, y: 1045 },
};
