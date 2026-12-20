/**
 * A beginner's game of Hong Kong mahjong: four players, 136 tiles, no flowers, no scoring.
 * Win with four sets (three the same, four the same, or a run of three in one suit) and a pair, on your own draw (自摸)
 * or on someone's discard (食糊). Take a discard with 碰 (pung: you hold two the same) from anyone,
 * or 上 (chow: a run) from the player before you. 槓 (kong): four the same, from a discard when you hold three,
 * from your own hand, or a drawn tile added to your pung; then you draw a replacement from the back of the wall.
 * When more than one player wants a discard: a win beats a pung or kong, which beats a chow; between two wins,
 * the one next in turn after the thrower.
 * Pure functions on plain data, so the game can be tested without the screen.
 */
import { shanten } from './shanten';
import { TILE, TILES, TileId } from './tiles';

export interface Tile {
  id: TileId;
  /** which of the four copies: makes each tile unique (for keys) */
  k: number;
}

export interface Meld {
  kind: 'pung' | 'chow' | 'kong';
  tiles: Tile[];
  /** a kong made from your own hand (shown with its end tiles face down) */
  concealed?: boolean;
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
export const canKong = (p: Player, tile: Tile) => p.hand.filter((t) => t.id === tile.id).length >= 3;

/** On your own go: kongs you could declare (four the same in your hand, or the fourth for a pung you've laid down) */
export function kongOptions(p: Player): TileId[] {
  const out = new Set<TileId>();
  for (const t of p.hand) {
    if (p.hand.filter((h) => h.id === t.id).length === 4) out.add(t.id);
    if (p.melds.some((m) => m.kind === 'pung' && m.tiles[0].id === t.id)) out.add(t.id);
  }
  return [...out];
}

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

/** After a kong: a replacement tile from the back of the wall (or the wall's empty and nobody wins) */
function replacement(n: Game, who: number): Game {
  if (!n.wall.length) return { ...n, phase: 'over', discard: undefined, drawn: undefined };
  const tile = n.wall.pop()!;
  n.players[who].hand = [...n.players[who].hand, tile];
  return { ...n, turn: who, phase: 'discard', discard: undefined, drawn: tile };
}

/** Someone holding three takes the discard for four the same, draws a replacement, then throws one out */
export function claimKong(g: Game, who: number): Game {
  const n = clone(g);
  const tile = n.discard!.tile;
  n.players[n.discard!.from].discards.pop();
  const p = n.players[who];
  const three = p.hand.filter((t) => t.id === tile.id).slice(0, 3);
  p.hand = p.hand.filter((t) => !three.includes(t));
  p.melds.push({ kind: 'kong', tiles: [...three, tile] });
  return replacement(n, who);
}

/** The player whose go it is declares a kong: four from their hand, or the fourth added to their pung */
export function declareKong(g: Game, id: TileId): Game {
  const n = clone(g);
  const p = n.players[n.turn];
  const mine = p.hand.filter((t) => t.id === id);
  const pung = p.melds.findIndex((m) => m.kind === 'pung' && m.tiles[0].id === id);
  if (mine.length === 4) {
    p.hand = p.hand.filter((t) => t.id !== id);
    p.melds.push({ kind: 'kong', tiles: mine, concealed: true });
  } else if (pung >= 0 && mine.length) {
    p.hand = p.hand.filter((t) => t !== mine[0]);
    p.melds[pung] = { kind: 'kong', tiles: [...p.melds[pung].tiles, mine[0]] };
  } else return g;
  return replacement(n, n.turn);
}

// ── who gets a discard ──────────────────────────────────────────────────

export type Claim = { kind: 'win' } | { kind: 'kong' } | { kind: 'pung' } | { kind: 'chow'; pair: [TileId, TileId] };
/** win beats pung and kong, which beat chow */
export const claimRank = (c?: Claim) => (!c ? 0 : c.kind === 'win' ? 3 : c.kind === 'chow' ? 1 : 2);

/** The seats after the thrower, in turn order */
export const afterThrower = (from: number) => [1, 2, 3].map((x) => (from + x) % 4);

/** The best you could get after laying a set down: throw out your best tile */
function bestAfter(hand: TileId[], melds: number): number {
  let best = 9;
  for (const id of new Set(hand)) {
    const i = hand.indexOf(id);
    best = Math.min(best, shanten([...hand.slice(0, i), ...hand.slice(i + 1)], melds));
  }
  return best;
}
const minus = (hand: TileId[], ...ids: TileId[]) => {
  const out = [...hand];
  for (const id of ids) out.splice(out.indexOf(id), 1);
  return out;
};

/**
 * What a computer player does with someone's discard: win if it can; kong when holding three; otherwise
 * pung or chow (chow only from the player before them) when it brings them closer to winning.
 */
export function botClaim(g: Game, seat: number): Claim | undefined {
  const { tile, from } = g.discard!;
  if (seat === from) return undefined;
  const p = g.players[seat];
  if (canWinWith(p, tile)) return { kind: 'win' };
  if (canKong(p, tile)) return { kind: 'kong' };
  const hand = p.hand.map((t) => t.id);
  const melds = p.melds.length;
  const now = shanten(hand, melds);
  if (canPung(p, tile)) {
    const after = bestAfter(minus(hand, tile.id, tile.id), melds + 1);
    // honours can only ever be three the same: take them unless it sets you back
    if (after < now || (!TILE[tile.id].suit && after <= now)) return { kind: 'pung' };
  }
  if (seat === (from + 1) % 4) {
    let best: { pair: [TileId, TileId]; s: number } | undefined;
    for (const pair of chowOptions(p, tile)) {
      const s = bestAfter(minus(hand, ...pair), melds + 1);
      if (s < now && (!best || s < best.s)) best = { pair, s };
    }
    if (best) return { kind: 'chow', pair: best.pair };
  }
  return undefined;
}

export interface ClaimPlan {
  /** the computer player who'd get the tile if you don't take it */
  bot?: { seat: number; claim: Claim };
  /** what you may call: only claims that beat the computer player's */
  you: { win: boolean; kong: boolean; pung: boolean; chows: [TileId, TileId][] };
  /** a claim you could have made but someone else's beats it */
  beaten?: Claim['kind'];
}

/** Everyone's claims on the discard, sorted out by priority */
export function planClaims(g: Game): ClaimPlan {
  const { tile, from } = g.discard!;
  const order = afterThrower(from);
  let bot: ClaimPlan['bot'];
  for (const seat of order) {
    if (seat === 0) continue;
    const claim = botClaim(g, seat);
    if (claim && claimRank(claim) > claimRank(bot?.claim)) bot = { seat, claim };
  }
  const me = g.players[0];
  const raw = {
    win: from !== 0 && canWinWith(me, tile),
    kong: from !== 0 && canKong(me, tile),
    pung: from !== 0 && canPung(me, tile),
    chows: from === 3 ? chowOptions(me, tile) : [],
  };
  const r = claimRank(bot?.claim);
  // between two wins, whoever comes first after the thrower
  const winOk = raw.win && (r < 3 || order.indexOf(0) < order.indexOf(bot!.seat));
  const you = { win: winOk, kong: raw.kong && r < 2, pung: raw.pung && r < 2, chows: r < 2 ? raw.chows : [] };
  const had = raw.win ? 'win' : raw.kong ? 'kong' : raw.pung ? 'pung' : raw.chows.length ? 'chow' : undefined;
  const lost = had && !(you.win || you.kong || you.pung || you.chows.length);
  return { bot, you, beaten: lost ? had : undefined };
}

/** Give the discard to a computer player as planned */
export function applyClaim(g: Game, seat: number, claim: Claim): Game {
  if (claim.kind === 'win') return winOnDiscard(g, seat);
  if (claim.kind === 'kong') return claimKong(g, seat);
  if (claim.kind === 'pung') return claimPung(g, seat);
  return claimChow(g, seat, claim.pair);
}

/** On a computer player's own go: a kong to declare, if it doesn't break up anything they need */
export function botSelfKong(p: Player): TileId | undefined {
  const hand = p.hand.map((t) => t.id);
  const without = bestAfter(hand, p.melds.length);
  return kongOptions(p).find((id) => {
    const four = hand.filter((h) => h === id).length === 4;
    const rest = four ? hand.filter((h) => h !== id) : minus(hand, id);
    return shanten(rest, p.melds.length + (four ? 1 : 0)) <= without;
  });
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
