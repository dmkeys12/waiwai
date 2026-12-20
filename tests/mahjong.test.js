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

function playOut(seed) {
  const random = m.rng(seed);
  let g = m.newGame(random);
  for (let steps = 0; steps < 1000 && g.phase !== 'over'; steps++) {
    if (g.phase === 'discard') {
      if (m.hasWon(g)) {
        g = m.winSelfDrawn(g);
        break;
      }
      g = m.discard(g, m.botDiscard(g.players[g.turn], random));
    } else {
      const { tile, from } = g.discard;
      const others = [1, 2, 3].map((d) => (from + d) % 4);
      const winner = others.find((w) => m.canWinWith(g.players[w], tile));
      if (winner !== undefined) g = m.winOnDiscard(g, winner);
      else {
        const punger = others.find((w) => m.botWantsPung(g.players[w], tile, random));
        g = punger !== undefined ? m.claimPung(g, punger) : m.drawNext(g);
      }
    }
  }
  return g;
}

test('whole games between computer players always finish, with every tile accounted for', () => {
  let wins = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const g = playOut(seed);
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
