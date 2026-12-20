/**
 * Tips for the learner while playing: which tile to throw out and why, and whether to take a discard.
 * Built on "how far from ready": the fewest tile swaps before one more tile would win (0 = ready, -1 = won).
 * Pure functions, tested in tests/mahjong.test.js.
 */
import { Game, Player, Tile } from './engine';
import { TILE, TILES, TileId } from './tiles';

const IDS = TILES.map((t) => t.id);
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

/** Tiles you can see: every discard, every laid-down set, and your own hand */
function seen(g: Game): Record<TileId, number> {
  const out: Record<TileId, number> = {};
  const add = (t: Tile) => (out[t.id] = (out[t.id] ?? 0) + 1);
  for (const p of g.players) {
    p.discards.forEach(add);
    p.melds.forEach((m) => m.tiles.forEach(add));
  }
  g.players[0].hand.forEach(add);
  return out;
}

/** For a 13-tile (or 10, 7…) hand: the kinds of tile that would bring it closer, and how many of each are still unseen */
export function usefulDraws(hand: TileId[], melds: number, visible: Record<TileId, number>): { id: TileId; left: number }[] {
  const now = shanten(hand, melds);
  const out: { id: TileId; left: number }[] = [];
  for (const id of IDS) {
    const left = 4 - (visible[id] ?? 0);
    if (left <= 0) continue;
    if (shanten([...hand, id], melds) < now) out.push({ id, left });
  }
  return out;
}

const without = (ids: TileId[], id: TileId, n = 1) => {
  const out = [...ids];
  for (let k = 0; k < n; k++) {
    const i = out.indexOf(id);
    if (i >= 0) out.splice(i, 1);
  }
  return out;
};

const name = (id: TileId) => `${TILE[id].target} ${TILE[id].english}`;
const list = (ids: TileId[]) => (ids.length <= 1 ? ids.join('') : `${ids.slice(0, -1).join(', ')} or ${ids[ids.length - 1]}`);

/** Where the hand stands, in words */
export function progressWords(s: number): string {
  if (s < 0) return 'Your hand is complete!';
  if (s === 0) return 'You’re ready (聽牌 teng1 paai2): one more tile wins.';
  if (s === 1) return 'You’re one good tile away from ready.';
  if (s <= 3) return `You’re ${s} good tiles away from ready.`;
  return `You’re ${s} good tiles away from ready: early days, so keep pairs and tiles that sit next to each other.`;
}

/** 0 a lone honour, 1 a lone 1 or 9, 2 another lone tile, 3 part of a pair or near a run */
function loneRank(id: TileId, hand: TileId[]): number {
  const t = TILE[id];
  if (hand.filter((h) => h === id).length > 1) return 3;
  if (!t.suit) return 0;
  const near = [-2, -1, 1, 2].some((d) => {
    const n = t.n! + d;
    return n >= 1 && n <= 9 && hand.includes(`${t.suit}${n}`);
  });
  if (near) return 3;
  return t.n === 1 || t.n === 9 ? 1 : 2;
}

export interface DiscardTip {
  /** the tile to throw out (the kind: any copy) */
  tile: TileId;
  text: string;
  /** after throwing it out, one tile from winning */
  ready: boolean;
}

/** Your go, 14 tiles: which to throw out, and why */
export function discardTip(g: Game): DiscardTip {
  const me = g.players[0];
  const hand = me.hand.map((t) => t.id);
  const melds = me.melds.length;
  const visible = seen(g);
  // the throw that leaves you closest to winning; on a tie, the one that leaves the most useful tiles to draw
  // and among equally good throws, the beginner's order: lone honours, then lone 1s and 9s, then other lone tiles
  let best: { id: TileId; s: number; rank: number; draws: number; useful: { id: TileId; left: number }[] } | undefined;
  for (const id of [...new Set(hand)]) {
    const rest = without(hand, id);
    const s = shanten(rest, melds);
    if (best && s > best.s) continue;
    const rank = loneRank(id, hand);
    if (best && s === best.s && rank > best.rank) continue;
    const useful = usefulDraws(rest, melds, visible);
    const draws = useful.reduce((n, u) => n + u.left, 0);
    if (!best || s < best.s || rank < best.rank || draws > best.draws) best = { id, s, rank, draws, useful };
  }
  const { id, s, useful } = best!;
  const rest = without(hand, id);
  const t = TILE[id];
  const copies = hand.filter((h) => h === id).length;
  const outThere = (visible[id] ?? 0) - copies;
  const hasNeighbour = (d: number) => {
    if (!t.suit || !t.n) return false;
    const n = t.n + d;
    return n >= 1 && n <= 9 && rest.includes(`${t.suit}${n}`);
  };
  let why: string;
  if (copies >= 2 || (t.suit && [-2, -1, 1, 2].some(hasNeighbour))) why = 'It helps your hand the least: your other tiles are closer to making sets.';
  else if (!t.suit) why = `It’s a lone honour tile: honours can’t make runs, so you’d need two more of it for a set.${outThere ? ` And ${outThere} ${outThere === 1 ? 'is' : 'are'} already out on the table.` : ''}`;
  else if (t.n === 1 || t.n === 9) why = 'It’s on its own, and 1s and 9s are the hardest to fit into a run (they only have neighbours on one side).';
  else why = 'It’s on its own: nothing next to it to make a run with, and no pair.';

  let where = progressWords(s);
  if (s === 0) {
    const waits = useful.map((u) => u.id);
    where += waits.length ? ` You’d be waiting for ${list(waits.map(name))}.` : ' (But every tile you need is already out: think about changing your hand.)';
  } else if (useful.length && s <= 2) {
    const n = useful.reduce((k, u) => k + u.left, 0);
    where += ` After this, ${useful.length} kinds of tile would help you (${n} still unseen).`;
  }
  return { tile: id, text: `Throw out ${name(id)}. ${why} ${where}`, ready: s === 0 };
}

export interface ClaimTip {
  /** 'win', 'pung', 'chow' (with the two tiles from your hand) or 'pass' */
  take: 'win' | 'pung' | 'chow' | 'pass';
  pair?: [TileId, TileId];
  text: string;
}

/** The best you can do after laying down a set: throw out the best tile */
function afterClaim(hand: TileId[], melds: number): number {
  let best = 9;
  for (const id of new Set(hand)) best = Math.min(best, shanten(without(hand, id), melds));
  return best;
}

/** Someone threw out a tile you could take: should you? */
export function claimTip(g: Game, mayWin: boolean, mayPung: boolean, chows: [TileId, TileId][]): ClaimTip {
  const d = g.discard!;
  if (mayWin) return { take: 'win', text: `That’s your winning tile! Shout 食糊 sik6 wu2 and win.` };
  const me: Player = g.players[0];
  const hand = me.hand.map((t) => t.id);
  const melds = me.melds.length;
  const now = shanten(hand, melds);
  const options: { take: 'pung' | 'chow'; pair?: [TileId, TileId]; s: number }[] = [];
  if (mayPung) options.push({ take: 'pung', s: afterClaim(without(hand, d.tile.id, 2), melds + 1) });
  for (const pair of chows) options.push({ take: 'chow', pair, s: afterClaim(without(without(hand, pair[0]), pair[1]), melds + 1) });
  options.sort((a, b) => a.s - b.s || (a.take === 'pung' ? -1 : 1));
  const best = options[0];
  const tile = name(d.tile.id);
  if (best && best.s < now) {
    const how = best.take === 'pung' ? `Shout 碰 pung3: with your two, ${tile} makes three the same.` : `Shout 上 soeng5: ${tile} with your ${best.pair!.map((id) => TILE[id].target).join(' ')} makes a run.`;
    return { take: best.take, pair: best.pair, text: `Take it! ${how} It brings you closer to winning. ${progressWords(best.s)}` };
  }
  return {
    take: 'pass',
    text: `Pass (過 gwo3). Taking ${tile} wouldn’t bring you closer: it would break up tiles you’re already using. Sets you take are laid down for everyone to see, so only take a tile when it really helps.`,
  };
}

/** Before a tile is picked: the one-line goal, for the very start */
export const GOAL_TIP = 'The goal: four sets (three the same, or a run of three in one suit) and a pair. Keep tiles that are close to sets; throw out lonely ones.';
