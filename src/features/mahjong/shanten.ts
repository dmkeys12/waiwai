/**
 * How far a hand is from ready (one tile from winning): the count the computer players and the tips both use.
 * 0 = ready, -1 = a complete hand. Pure functions, tested in tests/mahjong.test.js.
 */
import { TILE, TILES, TileId } from './tiles';

export const IDS = TILES.map((t) => t.id);
const INDEX: Record<TileId, number> = Object.fromEntries(IDS.map((id, i) => [id, i]));

const toCounts = (ids: TileId[]) => {
  const c = new Array<number>(IDS.length).fill(0);
  for (const id of ids) c[INDEX[id]]++;
  return c;
};

/** Is index i a suit tile, and its number? */
const numberAt = (i: number) => TILE[IDS[i]].n ?? 0;
const suitAt = (i: number) => TILE[IDS[i]].suit;
const sameSuit = (i: number, j: number) => j < IDS.length && !!suitAt(i) && suitAt(i) === suitAt(j);

/**
 * How many tiles from ready (one tile from winning): 0 = ready, -1 = a complete hand.
 * hand: the tiles in hand; melds: sets already laid down (each counts as a finished set).
 */
const cache = new Map<string, number>();

export function shanten(hand: TileId[], melds: number): number {
  const c = toCounts(hand);
  const key = `${melds}:${c.join('')}`;
  const known = cache.get(key);
  if (known !== undefined) return known;
  if (cache.size > 50000) cache.clear();
  let best = 8;
  const rec = (i: number, sets: number, parts: number, pair: number) => {
    while (i < c.length && c[i] === 0) i++;
    if (i >= c.length) {
      const s = sets + melds;
      best = Math.min(best, 8 - 2 * s - Math.min(parts, 4 - s) - pair);
      return;
    }
    if (c[i] >= 3) {
      c[i] -= 3;
      rec(i, sets + 1, parts, pair);
      c[i] += 3;
    }
    if (sameSuit(i, i + 2) && numberAt(i) <= 7 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--;
      c[i + 1]--;
      c[i + 2]--;
      rec(i, sets + 1, parts, pair);
      c[i]++;
      c[i + 1]++;
      c[i + 2]++;
    }
    if (c[i] >= 2) {
      c[i] -= 2;
      if (!pair) rec(i, sets, parts, 1);
      rec(i, sets, parts + 1, pair);
      c[i] += 2;
    }
    if (sameSuit(i, i + 1) && numberAt(i) <= 8 && c[i + 1] > 0) {
      c[i]--;
      c[i + 1]--;
      rec(i, sets, parts + 1, pair);
      c[i]++;
      c[i + 1]++;
    }
    if (sameSuit(i, i + 2) && numberAt(i) <= 7 && c[i + 2] > 0) {
      c[i]--;
      c[i + 2]--;
      rec(i, sets, parts + 1, pair);
      c[i]++;
      c[i + 2]++;
    }
    c[i]--;
    rec(i, sets, parts, pair);
    c[i]++;
  };
  rec(0, 0, 0, 0);
  cache.set(key, best);
  return best;
}

