import { Animated } from 'react-native';
import type { District } from './districts';
import { LAMP_POSTS } from './lampPosts';

/**
 * People after dark: in the evening's blue (`SHADE` of it), less of it and warmer (up to `WARM` of lamplight) the
 * nearer they are to a lamp post, and a little warmer in front of a lit shop window.
 */
export const NIGHT_BLUE = '#1B2150';
export const LAMPLIGHT = '#FFB45C';
export const SHADE = 0.3;
export const LIT_SHADE = 0.14;
export const WARM = 0.32;

/** Open-air places, with no lit window to stand in front of */
const DARK = new Set(['park', 'pier', 'beach', 'hiking', 'bikes']);
/** How lit you are in front of a shop window, against right under a lamp */
const WINDOW = 0.35;

/** How lit (0 to 1) someone is at each point along a street, ready for `interpolate`: undefined if it has no lamps */
export function lightAlong(district: District, W: number): { inputRange: number[]; outputRange: number[] } | undefined {
  const xs = LAMP_POSTS[district.id]?.xs;
  if (!xs?.length) return undefined;
  // a lamp lights about half way to the next
  const gaps = xs.slice(1).map((x, i) => x - xs[i]);
  const reach = (gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 300) * 0.45;
  const windows = district.places.filter((p) => !DARK.has(p.id));
  const soft = reach * 0.3;
  const at = (x: number) => {
    let lit = 0;
    for (const c of xs) {
      const t = Math.max(0, 1 - Math.abs(x - c) / reach);
      lit = Math.max(lit, t * t * (3 - 2 * t));
    }
    for (const p of windows) {
      const into = Math.min(x - p.from, p.to - x);
      if (into > -soft) lit = Math.max(lit, WINDOW * Math.min(1, (into + soft) / (2 * soft)));
    }
    return Math.round(lit * 100) / 100;
  };
  const inputRange: number[] = [];
  const outputRange: number[] = [];
  for (let x = -200; x <= W + 200; x += 12) {
    inputRange.push(x);
    outputRange.push(at(x));
  }
  return { inputRange, outputRange };
}

type Lit = Animated.AnimatedInterpolation<number> | number;
/** How much blue, and how much lamplight, to lay over someone `lit` (0 to 1) as night (`dusk`, 0 to 1) falls */
export function nightOver(dusk: Animated.Value, lit: Lit = 0) {
  if (typeof lit === 'number') {
    return {
      shade: dusk.interpolate({ inputRange: [0, 1], outputRange: [0, SHADE + (LIT_SHADE - SHADE) * lit] }),
      warm: dusk.interpolate({ inputRange: [0, 1], outputRange: [0, WARM * lit] }),
    };
  }
  return {
    shade: Animated.multiply(dusk, lit.interpolate({ inputRange: [0, 1], outputRange: [SHADE, LIT_SHADE] })),
    warm: Animated.multiply(dusk, lit.interpolate({ inputRange: [0, 1], outputRange: [0, WARM] })),
  };
}

/** How lit someone is at a fixed spot along the street */
export function litAt(light: ReturnType<typeof lightAlong>, x: number) {
  if (!light) return 0;
  const { inputRange: xs, outputRange: ys } = light;
  const i = Math.max(0, Math.min(xs.length - 2, Math.floor((x - xs[0]) / (xs[1] - xs[0]))));
  const t = Math.max(0, Math.min(1, (x - xs[i]) / (xs[i + 1] - xs[i])));
  return ys[i] + (ys[i + 1] - ys[i]) * t;
}
