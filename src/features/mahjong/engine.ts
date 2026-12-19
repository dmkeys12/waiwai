/**
 * A beginner's game of Hong Kong mahjong: four players, 136 tiles, no flowers, no scoring.
 * Win with four sets (three the same, or a run of three in one suit) and a pair, on your own draw (自摸)
 * or on someone's discard (食糊). Take a discard with 碰 (pung: you hold two the same) from anyone,
 * or 上 (chow: a run) from the player before you. Kongs aren't declared: four the same just sit in your hand.
 * Pure functions on plain data, so the game can be tested without the screen.
 */
import { TILE, TILES, TileId } from './tiles';

export interface Tile {
  id: TileId;
  /** which of the four copies: makes each tile unique (for keys) */
  k: number;
}

export interface Meld {
  kind: 'pung' | 'chow';
  tiles: Tile[];
}

export interface Player {
  hand: Tile[];
  melds: Meld[];
  discards: Tile[];
}

export type Phase = 'discard' | 'claim' | 'over';

export interface Game {
  wall: Tile[];
  players: Player[];
  /** whose go it is (0 = you, then 1, 2, 3 counter-clockwise) */
  turn: number;
  phase: Phase;
  /** the tile just thrown out, while others may claim it */
  discard?: { tile: Tile; from: number };
  winner?: number;
  /** won on their own draw */
  selfDrawn?: boolean;
  /** the winning tile */
  winTile?: Tile;
  /** the tile just drawn: kept at the end of the hand until a tile is thrown out */
  drawn?: Tile;
}

export const HAND_SIZE = 13;

// ── tiles ───────────────────────────────────────────────────────────────

const ORDER = Object.fromEntries(TILES.map((t, i) => [t.id, i]));

export function sortTiles(tiles: Tile[]): Tile[] {
  return [...tiles].sort((a, b) => ORDER[a.id] - ORDER[b.id] || a.k - b.k);
}

/** A seeded random number generator (so a game can be replayed in tests) */
export function rng(seed = Date.now()): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function fullSet(): Tile[] {
  return TILES.flatMap((t) => [0, 1, 2, 3].map((k) => ({ id: t.id, k })));
}

function shuffle<T>(xs: T[], random: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const counts = (ids: TileId[]) => {
  const c: Record<TileId, number> = {};
  for (const id of ids) c[id] = (c[id] ?? 0) + 1;
  return c;
};

const next = (id: TileId, d: number): TileId | undefined => {
  const t = TILE[id];
  if (!t.suit || !t.n) return undefined;
  const n = t.n + d;
  return n >= 1 && n <= 9 ? `${t.suit}${n}` : undefined;
};

// ── winning hands ───────────────────────────────────────────────────────

/** Can these tiles be split into sets of three (the same, or a run in one suit)? */
function allSets(c: Record<TileId, number>): boolean {
  const id = TILES.find((t) => (c[t.id] ?? 0) > 0)?.id;
  if (!id) return true;
  if (c[id] >= 3) {
    c[id] -= 3;
    const ok = allSets(c);
    c[id] += 3;
    if (ok) return true;
  }
  const b = next(id, 1);
  const d = next(id, 2);
  if (b && d && (c[b] ?? 0) > 0 && (c[d] ?? 0) > 0) {
    c[id]--;
    c[b]--;
    c[d]--;
    const ok = allSets(c);
    c[id]++;
    c[b]++;
    c[d]++;
    if (ok) return true;
  }
  return false;
}

/** A complete hand: the tiles in hand (with melds already laid down) make sets and one pair */
export function isWinning(hand: TileId[]): boolean {
  if (hand.length % 3 !== 2) return false;
  const c = counts(hand);
  for (const id of Object.keys(c)) {
    if (c[id] < 2) continue;
    c[id] -= 2;
    const ok = allSets(c);
    c[id] += 2;
    if (ok) return true;
  }
  return false;
}

export const canWinWith = (p: Player, tile: Tile) => isWinning([...p.hand, tile].map((t) => t.id));
export const canPung = (p: Player, tile: Tile) => p.hand.filter((t) => t.id === tile.id).length >= 2;

/** The runs a tile could complete with two from the hand (each as the two hand tiles' ids) */
export function chowOptions(p: Player, tile: Tile): [TileId, TileId][] {
  const has = (id?: TileId) => !!id && p.hand.some((t) => t.id === id);
  const out: [TileId, TileId][] = [];
  for (const [a, b] of [
    [-2, -1],
    [-1, 1],
    [1, 2],
  ]) {
    const x = next(tile.id, a);
    const y = next(tile.id, b);
    if (has(x) && has(y)) out.push([x!, y!]);
  }
  return out;
}

// ── playing ─────────────────────────────────────────────────────────────

/** Deal: 13 tiles each, and you (the dealer) draw first, so you start by throwing one out */
export function newGame(random: () => number = rng()): Game {
  const wall = shuffle(fullSet(), random);
  const players: Player[] = [0, 1, 2, 3].map(() => ({ hand: sortTiles(wall.splice(0, HAND_SIZE)), melds: [], discards: [] }));
  const drawn = wall.shift()!;
  players[0].hand = [...players[0].hand, drawn];
  return { wall, players, turn: 0, phase: 'discard', drawn };
}

const clone = (g: Game): Game => ({ ...g, wall: [...g.wall], players: g.players.map((p) => ({ hand: [...p.hand], melds: [...p.melds], discards: [...p.discards] })) });

/** The player whose go it is throws out a tile */
export function discard(g: Game, tile: Tile): Game {
  const n = clone(g);
  const p = n.players[n.turn];
  p.hand = sortTiles(p.hand.filter((t) => !(t.id === tile.id && t.k === tile.k)));
  p.discards.push(tile);
  n.discard = { tile, from: n.turn };
  n.drawn = undefined;
  n.phase = 'claim';
  return n;
}

/** Nobody claims the discard: the next player draws (or the wall is empty and nobody wins) */
export function drawNext(g: Game): Game {
  const n = clone(g);
  n.discard = undefined;
  if (!n.wall.length) {
    n.phase = 'over';
    return n;
  }
  n.turn = (n.turn + 1) % 4;
  const p = n.players[n.turn];
  const tile = n.wall.shift()!;
  p.hand = [...p.hand, tile];
  n.phase = 'discard';
  n.drawn = tile;
  return n;
}

/** Has the player whose go it is got a complete hand (after drawing)? */
export const hasWon = (g: Game) => isWinning(g.players[g.turn].hand.map((t) => t.id));

/** The player whose go it is wins with the tile they drew */
export function winSelfDrawn(g: Game): Game {
  return { ...clone(g), phase: 'over', winner: g.turn, selfDrawn: true, winTile: g.drawn };
}

/** Someone wins with the discard */
export function winOnDiscard(g: Game, who: number): Game {
  const n = clone(g);
  const tile = n.discard!.tile;
  n.players[n.discard!.from].discards.pop();
  n.players[who].hand = [...n.players[who].hand, tile];
  return { ...n, phase: 'over', winner: who, selfDrawn: false, winTile: tile, turn: who };
}

/** Someone takes the discard to make three the same, and must then throw one out */
export function claimPung(g: Game, who: number): Game {
  const n = clone(g);
  const tile = n.discard!.tile;
  n.players[n.discard!.from].discards.pop();
  const p = n.players[who];
  const pair = p.hand.filter((t) => t.id === tile.id).slice(0, 2);
  p.hand = p.hand.filter((t) => !pair.includes(t));
  p.melds.push({ kind: 'pung', tiles: [...pair, tile] });
  return { ...n, turn: who, phase: 'discard', discard: undefined, drawn: undefined };
}

/** The next player takes the discard to make a run with two of their tiles, and must then throw one out */
export function claimChow(g: Game, who: number, pair: [TileId, TileId]): Game {
  const n = clone(g);
  const tile = n.discard!.tile;
  n.players[n.discard!.from].discards.pop();
  const p = n.players[who];
  const used: Tile[] = [];
  for (const id of pair) {
    const t = p.hand.find((h) => h.id === id && !used.includes(h));
    if (t) used.push(t);
  }
  p.hand = p.hand.filter((t) => !used.includes(t));
  p.melds.push({ kind: 'chow', tiles: sortTiles([...used, tile]) });
  return { ...n, turn: who, phase: 'discard', discard: undefined, drawn: undefined };
}

// ── the computer players ────────────────────────────────────────────────

/** How useful a tile is to keep: pairs and threes, and neighbours for runs */
function keepScore(hand: Tile[], tile: Tile): number {
  const ids = hand.map((t) => t.id);
  const same = ids.filter((id) => id === tile.id).length;
  let s = (same - 1) * 4;
  for (const [d, w] of [
    [-2, 1],
    [-1, 2],
    [1, 2],
    [2, 1],
  ] as const) {
    const id = next(tile.id, d);
    if (id && ids.includes(id)) s += w;
  }
  const n = TILE[tile.id].n;
  if (n && n > 1 && n < 9) s += 0.5;
  return s;
}

/** Which tile a computer player throws out: the least useful one (honours on their own go first) */
export function botDiscard(p: Player, random: () => number = Math.random): Tile {
  let best: Tile[] = [];
  let low = Infinity;
  for (const t of p.hand) {
    const s = keepScore(p.hand, t);
    if (s < low) {
      low = s;
      best = [t];
    } else if (s === low) best.push(t);
  }
  return best[Math.floor(random() * best.length)];
}

/** Does a computer player take this discard for a pung? (Usually, when it's honours or they'd keep the pair anyway) */
export function botWantsPung(p: Player, tile: Tile, random: () => number = Math.random): boolean {
  if (!canPung(p, tile)) return false;
  return !TILE[tile.id].suit || random() < 0.6;
}
