/**
 * The beginner's mahjong game (src/features/mahjong/engine.ts): winning hands, claims, and whole games
 * played by four computer players, which must always end with a win or an empty wall, with every tile accounted for.
 * Run with: npm test
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./fakes');
const m = require('../src/features/mahjong/engine.ts');
const { TILES, mahjongLines } = require('../src/features/mahjong/tiles.ts');

const hand = (s) => s.split(' ');

test('there are 34 kinds of tile and 136 tiles', () => {
  assert.equal(TILES.length, 34);
  assert.equal(m.fullSet().length, 136);
});

test('winning hands: four sets and a pair', () => {
  assert.ok(m.isWinning(hand('m1 m2 m3 p4 p5 p6 s7 s8 s9 wE wE wE dR dR')));
  assert.ok(m.isWinning(hand('m1 m1 m1 m2 m3 m4 m5 m6 m7 m8 m9 m9 m9 m9'.replace('m9 m9 m9 m9', 'm9 m9 m9').concat(' m5'))));
  // with two sets already laid down: two sets and a pair left in hand
  assert.ok(m.isWinning(hand('p1 p2 p3 s5 s5 s5 dG dG')));
  assert.ok(!m.isWinning(hand('m1 m2 m4 p4 p5 p6 s7 s8 s9 wE wE wE dR dR')));
  // runs don't go round the corner or across suits, and honours don't make runs
  assert.ok(!m.isWinning(hand('m8 m9 p1 p4 p5 p6 s7 s8 s9 wE wE wE dR dR')));
  assert.ok(!m.isWinning(hand('wE wS wW p4 p5 p6 s7 s8 s9 m1 m1 m1 dR dR')));
  assert.ok(!m.isWinning(hand('m1 m2 m3 p4 p5 p6 s7 s8 s9 wE wE wE dR')));
});

const tiles = (s) => hand(s).map((id, k) => ({ id, k }));

test('pung and chow: what you can take', () => {
  const p = { hand: tiles('m2 m3 m5 p7 p7 s1'), melds: [], discards: [] };
  assert.ok(m.canPung(p, { id: 'p7', k: 3 }));
  assert.ok(!m.canPung(p, { id: 'm2', k: 3 }));
  assert.deepEqual(m.chowOptions(p, { id: 'm4', k: 3 }), [['m2', 'm3'], ['m3', 'm5']]);
  assert.deepEqual(m.chowOptions(p, { id: 'm1', k: 3 }), [['m2', 'm3']]);
  assert.deepEqual(m.chowOptions(p, { id: 'wE', k: 3 }), []);
});

function playOut(seed, stats) {
  const random = m.rng(seed);
  let g = m.newGame(random);
  for (let steps = 0; steps < 1000 && g.phase !== 'over'; steps++) {
    if (g.phase === 'discard') {
      if (m.hasWon(g)) {
        g = m.winSelfDrawn(g);
        break;
      }
      const kong = m.botSelfKong(g.players[g.turn]);
      if (kong) {
        if (stats) stats.kong++;
        g = m.declareKong(g, kong);
        continue;
      }
      g = m.discard(g, m.botDiscard(g.players[g.turn], random));
    } else {
      // every seat a computer player here, so plan for seat 0 too by letting its own bot claim stand in
      const plan = m.planClaims(g);
      const mine = m.botClaim(g, 0);
      const best = plan.bot && (!mine || m.claimRank(plan.bot.claim) >= m.claimRank(mine)) ? plan.bot : mine ? { seat: 0, claim: mine } : undefined;
      if (best) {
        if (stats) stats[best.claim.kind]++;
        g = m.applyClaim(g, best.seat, best.claim);
      } else g = m.drawNext(g);
    }
  }
  return g;
}

test('whole games between computer players always finish, with every tile accounted for', () => {
  let wins = 0;
  const stats = { win: 0, kong: 0, pung: 0, chow: 0 };
  for (let seed = 1; seed <= 200; seed++) {
    const g = playOut(seed, stats);
    assert.equal(g.phase, 'over', `game ${seed} didn't finish`);
    const all = [...g.wall, ...g.players.flatMap((p) => [...p.hand, ...p.discards, ...p.melds.flatMap((x) => x.tiles)])];
    assert.equal(all.length, 136, `game ${seed} lost or made tiles`);
    assert.equal(new Set(all.map((t) => `${t.id}${t.k}`)).size, 136, `game ${seed} has a tile twice`);
    if (g.winner !== undefined) {
      wins++;
      assert.ok(m.hasWon({ ...g, turn: g.winner }), `game ${seed}: the winner's hand isn't complete`);
    }
  }
  assert.ok(wins > 100, `only ${wins} of 200 games had a winner`);
  // the computer players use every kind of claim
  console.log('# claims in 200 games:', JSON.stringify(stats));
  assert.ok(stats.chow > 50 && stats.pung > 50 && stats.kong > 5, JSON.stringify(stats));
});

test('claim priority: a win beats a pung, a pung beats a chow', () => {
  const t = (id, k = 0) => ({ id, k });
  const set = (s, k = 0) => hand(s).map((id) => t(id, k));
  const g = m.newGame(m.rng(3));
  const at = (discard, from, hands) => {
    const n = { ...g, phase: 'claim', discard: { tile: discard, from } };
    n.players = g.players.map((p, i) => ({ hand: hands[i] ? set(hands[i], 1) : p.hand, melds: [], discards: [discard] }));
    return n;
  };
  // Kit (2) can win on Grandma's (1) discard; you could pung it: his win wins, and you're told why
  let plan = m.planClaims(at(t('p5', 3), 1, { 0: 'p5 p5 m1 m4 m7 s2 s5 s8 wE wS wW wN dR', 2: 'm1 m2 m3 p1 p2 p3 s4 s5 s6 dG dG p4 p6', 3: 'm9 s9 p9 wE wS wW wN dR dG dW m5 s5 p1' }));
  assert.equal(plan.bot.seat, 2);
  assert.equal(plan.bot.claim.kind, 'win');
  assert.equal(plan.you.pung, false);
  assert.equal(plan.beaten, 'pung');
  // Ah Si (3) throws out what you need to chow, but Kit holds two and pungs it: no chow for you
  plan = m.planClaims(at(t('m5', 3), 3, { 0: 'm3 m4 p1 p4 p7 s2 s5 s8 wE wS wW wN dR', 2: 'm5 m5 dR dR p2 p3 s4 s5 s6 m8 m9 wE dW' }));
  assert.equal(plan.bot?.claim.kind, 'pung');
  assert.deepEqual(plan.you.chows, []);
  assert.equal(plan.beaten, 'chow');
  // your win beats Kit's pung
  // your win beats Kit's pung: you hold three runs, a pair of 發 and a pair of 中, and 中 makes three
  plan = m.planClaims(at(t('dR', 3), 1, { 0: 'm1 m2 m3 p1 p2 p3 s4 s5 s6 dG dG dR dR', 2: 'dR dR p8 s1 s9 m4 m6 wE wS wW wN dW m9', 3: 'm9 s9 p9 wE wS wW wN m5 s5 p1 p4 p7 s2' }));
  assert.equal(plan.bot?.claim.kind, 'pung');
  assert.equal(plan.you.win, true);
});

test('kongs: from a discard, from your hand, and added to a pung, each with a replacement tile', () => {
  const t = (id, k) => ({ id, k });
  let g = m.newGame(m.rng(5));
  const wall = g.wall.length;
  g.players[1].hand = [t('wE', 0), t('wE', 1), t('wE', 2), ...g.players[1].hand.slice(3)];
  g = { ...g, phase: 'claim', discard: { tile: t('wE', 3), from: 0 } };
  g.players[0].discards = [t('wE', 3)];
  assert.equal(m.botClaim(g, 1).kind, 'kong');
  g = m.claimKong(g, 1);
  assert.equal(g.turn, 1);
  assert.equal(g.phase, 'discard');
  assert.equal(g.players[1].melds[0].tiles.length, 4);
  assert.equal(g.players[1].hand.length, 11);
  assert.equal(g.wall.length, wall - 1);
  // four in hand: a concealed kong
  const p = { hand: [t('dG', 0), t('dG', 1), t('dG', 2), t('dG', 3), t('m1', 0)], melds: [], discards: [] };
  assert.deepEqual(m.kongOptions(p), ['dG']);
  // a pung laid down, and the fourth drawn
  const q = { hand: [t('s5', 3), t('m1', 0)], melds: [{ kind: 'pung', tiles: [t('s5', 0), t('s5', 1), t('s5', 2)] }], discards: [] };
  assert.deepEqual(m.kongOptions(q), ['s5']);
  const g2 = m.declareKong({ ...m.newGame(m.rng(6)), players: [q, ...g.players.slice(1)], turn: 0, phase: 'discard' }, 's5');
  assert.equal(g2.players[0].melds[0].kind, 'kong');
  assert.equal(g2.players[0].melds[0].tiles.length, 4);
  assert.equal(g2.players[0].hand.length, 2);
});

test('every tile name and call is recorded for each player, and the table talk', () => {
  const lines = mahjongLines();
  // tiles and calls for all four; Grandma's 10 lines; 7 lines for each of the other three at the table; your 過
  assert.equal(lines.length, 4 * (34 + 5) + 10 + 7 * 3 + 1);
  assert.ok(lines.every((l) => l.target && l.roman));
});

const h = require('../src/features/mahjong/hints.ts');

test('tips: how far from ready', () => {
  assert.equal(h.shanten(hand('m1 m2 m3 p4 p5 p6 s7 s8 s9 wE wE wE dR dR'), 0), -1);
  assert.equal(h.shanten(hand('m1 m2 m3 p4 p5 p6 s7 s8 s9 wE wE wE dR'), 0), 0);
  assert.equal(h.shanten(hand('m1 m2 m3 p4 p5 p6 s7 s8 wE wE wE dR dG'), 0), 1);
  // with a set laid down
  assert.equal(h.shanten(hand('p4 p5 p6 s7 s8 s9 wE wE wE dR'), 1), 0);
});

test('tips: throw out the lonely honour, take a winning tile, pass on a useless pung', () => {
  const t = (id) => ({ id, k: 0 });
  const g = m.newGame(m.rng(1));
  g.players[0].hand = hand('m1 m2 m3 p4 p5 p6 s7 s8 s9 wE wE p1 p1 dG').map(t);
  const tip = h.discardTip(g);
  assert.equal(tip.tile, 'dG');
  assert.match(tip.text, /honour/);
  assert.match(tip.text, /ready/);

  const c = { ...g, phase: 'claim', discard: { tile: { id: 'wE', k: 3 }, from: 2 } };
  c.players = g.players.map((p) => ({ ...p }));
  c.players[0].hand = hand('m1 m2 m3 p4 p5 p6 s7 s8 s9 wE wE p1 p1').map(t);
  assert.equal(h.claimTip(c, true, true, []).take, 'win');
  // a pung that breaks a run you need: not worth it
  c.players[0].hand = hand('m1 m2 m3 p4 p5 p6 s7 s8 s9 m5 m5 m6 m7').map(t);
  c.discard = { tile: { id: 'm5', k: 3 }, from: 2 };
  assert.equal(h.claimTip(c, false, true, []).take, 'pass');
  // a pung of an honour pair, far from ready: take it
  c.players[0].hand = hand('m1 m4 m7 p2 p5 p8 s3 s6 s9 dR dR wN wS').map(t);
  c.discard = { tile: { id: 'dR', k: 3 }, from: 2 };
  assert.equal(h.claimTip(c, false, true, []).take, 'pung');
});

test('tips are quick enough to work out on every move', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const g = m.newGame(m.rng(seed));
    const start = Date.now();
    const tip = h.discardTip(g);
    assert.ok(Date.now() - start < 400, `seed ${seed}: ${Date.now() - start}ms`);
    assert.ok(g.players[0].hand.some((x) => x.id === tip.tile));
  }
});
