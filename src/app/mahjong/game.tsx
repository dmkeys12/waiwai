import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button, Screen } from '@/components/ui';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import {
  botDiscard,
  botWantsPung,
  canPung,
  canWinWith,
  chowOptions,
  claimChow,
  claimPung,
  discard,
  drawNext,
  Game,
  hasWon,
  Meld,
  newGame,
  sortTiles,
  Tile as T,
  winOnDiscard,
  winSelfDrawn,
} from '@/features/mahjong/engine';
import { claimTip, discardTip, GOAL_TIP } from '@/features/mahjong/hints';
import { Tile } from '@/features/mahjong/Tile';
import { CALLS, Call, SEATS, TILE, TileId } from '@/features/mahjong/tiles';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * A beginner's game of mahjong at Grandma's, against Grandma, Kit and Ah Si (see features/mahjong/engine.ts).
 * Everyone says the tile they throw out, and calls 碰, 上, 食糊 or 自摸 out loud: so do you, by tapping.
 */
const BOT_PAUSE = 1100;
const TIPS_KEY = 'waiwai.mahjong.tips';
const MAX_WIDTH = 520;

const name = (seat: number) => SEATS[seat].name;
const tileWords = (id: TileId) => `${TILE[id].target} ${TILE[id].roman}`;

export default function MahjongGame() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const goBack = useGoBack();
  const { speak } = useApp();
  const screen = useWindowDimensions();
  const width = Math.min(screen.width, MAX_WIDTH) - 24;

  const [g, setG] = useState<Game>(() => newGame());
  const [picked, setPicked] = useState<T | null>(null);
  /** what just happened, in words */
  const [news, setNews] = useState('Your go first: you’re the dealer. Tap a tile to throw it out.');
  /** you passed on this discard (so the others may take it) */
  const [passed, setPassed] = useState(false);
  /** a tip for every move (off until you turn it on; remembered on this device) */
  const [tips, setTips] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(TIPS_KEY)
      .then((v) => v === 'on' && setTips(true))
      .catch(() => {});
  }, []);
  const toggleTips = () => {
    AsyncStorage.setItem(TIPS_KEY, tips ? 'off' : 'on').catch(() => {});
    setTips(!tips);
  };

  const say = (text: string, seat: number) => speak(text, { who: SEATS[seat].who });
  const shout = (call: Call['id'], seat: number) => say(CALLS[call].target, seat);

  // ── what you can do with a discard ──
  const d = g.phase === 'claim' ? g.discard : undefined;
  const me = g.players[0];
  const mayWin = !!d && d.from !== 0 && canWinWith(me, d.tile);
  const mayPung = !!d && d.from !== 0 && canPung(me, d.tile);
  const chows = d && d.from === 3 ? chowOptions(me, d.tile) : [];
  const myChoice = !!d && !passed && (mayWin || mayPung || chows.length > 0);
  const myTurn = g.phase === 'discard' && g.turn === 0;
  const mySelfDraw = myTurn && hasWon(g);

  // ── the tip for this moment (only worked out when tips are on) ──
  const tip = useMemo(() => {
    if (!tips || g.phase === 'over') return undefined;
    if (mySelfDraw) return { text: 'You have a winning hand! Shout 自摸 zi6 mo1: you drew the winning tile yourself.', call: 'selfDrawn' as const };
    if (myTurn) {
      const t = discardTip(g);
      return { text: (me.discards.length === 0 && me.melds.length === 0 ? `${GOAL_TIP} ` : '') + t.text, tile: t.tile };
    }
    if (myChoice) {
      const t = claimTip(g, mayWin, mayPung, chows);
      return { text: t.text, call: t.take, pair: t.pair };
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tips, g, myChoice]);

  // ── the computer players, and the table moving on ──
  useEffect(() => {
    if (g.phase === 'over') return;
    if (g.phase === 'discard' && g.turn !== 0) {
      const t = setTimeout(() => {
        if (hasWon(g)) {
          shout('selfDrawn', g.turn);
          setG(winSelfDrawn(g));
          return;
        }
        const tile = botDiscard(g.players[g.turn]);
        say(TILE[tile.id].target, g.turn);
        setNews(`${name(g.turn)} threw out ${tileWords(tile.id)} (${TILE[tile.id].english})`);
        setPassed(false);
        setG(discard(g, tile));
      }, BOT_PAUSE);
      return () => clearTimeout(t);
    }
    if (g.phase === 'claim' && !myChoice) {
      const t = setTimeout(() => {
        const { tile, from } = g.discard!;
        const others = [1, 2, 3].map((x) => (from + x) % 4).filter((s) => s !== 0);
        const winner = others.find((s) => canWinWith(g.players[s], tile));
        if (winner !== undefined) {
          shout('win', winner);
          setG(winOnDiscard(g, winner));
          return;
        }
        const punger = others.find((s) => botWantsPung(g.players[s], tile));
        if (punger !== undefined) {
          shout('pung', punger);
          setNews(`${name(punger)} called 碰 pung3 and took ${tileWords(tile.id)}`);
          setG(claimPung(g, punger));
          return;
        }
        const n = drawNext(g);
        if (n.phase === 'discard' && n.turn === 0) setNews(`You drew ${tileWords(n.drawn!.id)}. Throw a tile out.`);
        setG(n);
      }, 700);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, myChoice]);

  // how the game ended, in words
  const ending =
    g.phase !== 'over'
      ? undefined
      : g.winner === undefined
        ? '流局 lau4 guk6: the wall ran out and nobody won.'
        : g.winner === 0
          ? g.selfDrawn
            ? '自摸！ You drew your winning tile yourself!'
            : '食糊！ You won with that tile!'
          : `${name(g.winner)} won${g.selfDrawn ? ' on their own draw (自摸)' : ` with ${tileWords(g.winTile!.id)} (食糊)`}.`;

  // ── you ──
  const throwOut = (tile: T) => {
    if (!myTurn) return;
    say(TILE[tile.id].target, 0);
    setNews(`You threw out ${tileWords(tile.id)} (${TILE[tile.id].english})`);
    setPicked(null);
    setPassed(false);
    setG(discard(g, tile));
  };
  const tapTile = (tile: T) => {
    if (!myTurn) return;
    if (picked && picked.id === tile.id && picked.k === tile.k) throwOut(tile);
    else setPicked(tile);
  };
  const takePung = () => {
    shout('pung', 0);
    setNews(`碰！ You took ${tileWords(d!.tile.id)}. Now throw a tile out.`);
    setG(claimPung(g, 0));
  };
  const takeChow = (pair: [TileId, TileId]) => {
    shout('chow', 0);
    setNews(`上！ You took ${tileWords(d!.tile.id)} for a run. Now throw a tile out.`);
    setG(claimChow(g, 0, pair));
  };
  const takeWin = () => {
    shout('win', 0);
    setG(winOnDiscard(g, 0));
  };
  const selfDraw = () => {
    shout('selfDrawn', 0);
    setG(winSelfDrawn(g));
  };
  const restart = () => {
    setPicked(null);
    setPassed(false);
    setNews('A new game! Your go first. Tap a tile to throw it out.');
    setG(newGame());
  };

  // ── drawing ──
  const handWidth = Math.floor(Math.min(36, (width - 18) / 14 - 2));
  const small = Math.floor(Math.min(22, (width - 40) / 16));
  const sorted = g.drawn && g.turn === 0 ? [...sortTiles(me.hand.filter((t) => t !== g.drawn)), g.drawn] : sortTiles(me.hand);
  const over = g.phase === 'over';

  return (
    <Screen>
      <View style={styles.top}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={styles.back}>‹ Grandma’s</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Pressable onPress={toggleTips} style={[styles.tipsToggle, tips && styles.tipsOn]} accessibilityRole="switch" accessibilityState={{ checked: tips }} accessibilityLabel="Tips">
            <Text style={[styles.tipsToggleText, tips && { color: '#fff' }]}>💡 Tips {tips ? 'on' : 'off'}</Text>
          </Pressable>
          <Text style={styles.wall}>🀫 {g.wall.length} left</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 24 }}>
        {/* the others: Ah Si on your left, Kit opposite, Grandma on your right */}
        <View style={styles.others}>
          {[3, 2, 1].map((s) => (
            <Opponent key={s} seat={s} g={g} small={small} />
          ))}
        </View>

        {/* the table: everyone's discards */}
        <View style={styles.felt}>
          {d && (
            <View style={styles.last}>
              <Tile id={d.tile.id} width={44} />
              <View style={{ flex: 1 }}>
                <Text style={styles.lastName}>{tileWords(d.tile.id)}</Text>
                <Text style={styles.lastSub}>
                  {TILE[d.tile.id].english}, from {name(d.from)}
                </Text>
              </View>
            </View>
          )}
          {[0, 3, 2, 1].map((s) => (
            <View key={s} style={styles.discardRow}>
              <Text style={styles.discardWho}>{s === 0 ? 'You' : name(s)}</Text>
              <View style={styles.discardTiles}>
                {g.players[s].discards.map((t) => (
                  <Tile key={`${t.id}${t.k}`} id={t.id} width={small} />
                ))}
              </View>
            </View>
          ))}
        </View>

        <Text style={[styles.news, over && styles.newsEnd]}>{ending ?? news}</Text>

        {tip && (
          <View style={styles.tip} testID="mahjong-tip">
            <Text style={styles.tipText}>💡 {tip.text}</Text>
          </View>
        )}

        {/* what you can call */}
        {myChoice && (
          <View style={styles.calls}>
            {mayWin && <CallButton call="win" onPress={takeWin} strong tip={tip?.call === 'win'} />}
            {mayPung && <CallButton call="pung" onPress={takePung} tip={tip?.call === 'pung'} />}
            {chows.map((pair) => (
              <CallButton key={pair.join()} call="chow" onPress={() => takeChow(pair)} extra={pair.map((id) => TILE[id].target).join(' ')} tip={tip?.call === 'chow' && tip.pair?.join() === pair.join()} />
            ))}
            <Pressable onPress={() => setPassed(true)} style={[styles.pass, tip?.call === 'pass' && styles.tipRing]} accessibilityRole="button">
              <Text style={styles.passText}>過 gwo3 · Pass</Text>
            </Pressable>
          </View>
        )}
        {mySelfDraw && (
          <View style={styles.calls}>
            <CallButton call="selfDrawn" onPress={selfDraw} strong tip={tip?.call === 'selfDrawn'} />
          </View>
        )}

        {/* your sets, and your hand */}
        {me.melds.length > 0 && <Melds melds={me.melds} width={handWidth - 4} />}
        <View style={styles.hand}>
          {sorted.map((t) => {
            const isDrawn = g.drawn === t && g.turn === 0;
            // the tip's tile: one copy, marked underneath
            const tipped = !!tip?.tile && t === sorted.find((x) => x.id === tip.tile);
            return (
              <View key={`${t.id}${t.k}`} style={[styles.handSlot, isDrawn && sorted.length > 1 ? { marginLeft: 8 } : undefined]}>
                <Tile id={t.id} width={handWidth} lifted={!!picked && picked === t} onPress={myTurn ? () => tapTile(t) : undefined} />
                {tipped && <View style={styles.tipMark} />}
              </View>
            );
          })}
        </View>
        {myTurn && picked && (
          <Button label={`Throw out ${TILE[picked.id].target} ${TILE[picked.id].roman}`} onPress={() => throwOut(picked)} />
        )}
        {myTurn && !picked && <Text style={styles.hint}>Tap a tile to pick it, then tap it again to throw it out.</Text>}

        {over && (
          <View style={styles.end}>
            {g.winner !== undefined && g.winner !== 0 && (
              <View style={{ gap: 6 }}>
                <Text style={styles.lastSub}>{name(g.winner)}’s winning hand</Text>
                <Melds melds={g.players[g.winner].melds} width={small + 2} />
                <View style={styles.hand}>
                  {sortTiles(g.players[g.winner].hand).map((t) => (
                    <Tile key={`${t.id}${t.k}`} id={t.id} width={small + 2} />
                  ))}
                </View>
              </View>
            )}
            <Button label="Play again" onPress={restart} />
            <Button label="Practise the tiles" variant="secondary" onPress={() => router.replace('/mahjong/drills')} />
          </View>
        )}

        <Text style={[styles.rules, { color: colors.muted }]}>
          Beginner’s rules: make four sets (three the same, or a run of three in one suit) and a pair. 碰 pung3 takes anyone’s discard when you hold two the same; 上 soeng5
          takes Ah Si’s discard for a run; 食糊 sik6 wu2 wins with a discard; 自摸 zi6 mo1 wins with your own draw. No scoring, no flowers.
        </Text>
      </ScrollView>
    </Screen>
  );
}

function CallButton({ call, onPress, strong, extra, tip }: { call: Call['id']; onPress: () => void; strong?: boolean; extra?: string; tip?: boolean }) {
  const styles = useStyles();
  const c = CALLS[call];
  return (
    <Pressable onPress={onPress} style={[styles.call, strong && styles.callStrong, tip && styles.tipRing]} accessibilityRole="button" accessibilityLabel={`${c.english} ${c.target}`}>
      <Text style={[styles.callTarget, strong && { color: '#fff' }]}>{c.target}</Text>
      <Text style={[styles.callRoman, strong && { color: '#fff' }]}>
        {c.roman} {extra ? `· with ${extra}` : `· ${c.english}`}
      </Text>
    </Pressable>
  );
}

function Melds({ melds, width }: { melds: Meld[]; width: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {melds.map((m, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 1 }}>
          {m.tiles.map((t) => (
            <Tile key={`${t.id}${t.k}`} id={t.id} width={width} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Opponent({ seat, g, small }: { seat: number; g: Game; small: number }) {
  const styles = useStyles();
  const colors = useColors();
  const p = g.players[seat];
  const active = g.turn === seat && g.phase !== 'over';
  return (
    <View style={[styles.opponent, active && { borderColor: colors.primary }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <ChatAvatar characterId={SEATS[seat].who} size={34} />
        <View style={{ flexShrink: 1 }}>
          <Text style={styles.oppName} numberOfLines={1}>
            {SEATS[seat].name}
          </Text>
          <Text style={styles.oppSub}>{SEATS[seat].targetName}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Tile width={small * 0.8} down />
        <Text style={styles.oppSub}>× {p.hand.length}</Text>
        {g.winner === seat && <Text style={{ fontSize: 14 }}>🏆</Text>}
      </View>
      {p.melds.length > 0 && <Melds melds={p.melds} width={Math.max(10, small * 0.62)} />}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '700' },
    wall: { fontSize: 15, color: colors.muted, fontWeight: '700' },
    others: { flexDirection: 'row', gap: 6 },
    opponent: { flex: 1, gap: 6, padding: 8, borderRadius: 12, backgroundColor: colors.card, borderWidth: 2, borderColor: 'transparent' },
    oppName: { fontSize: 14, fontWeight: '800', color: colors.text },
    oppSub: { fontSize: 12, color: colors.muted },
    felt: { backgroundColor: '#2F7A55', borderRadius: 14, padding: 10, gap: 6 },
    last: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(0,0,0,0.18)', borderRadius: 10, padding: 8 },
    lastName: { fontSize: 18, fontWeight: '800', color: '#fff' },
    lastSub: { fontSize: 13, color: colors.muted },
    discardRow: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', minHeight: 24 },
    discardWho: { width: 62, fontSize: 12, color: '#DDEFE5', fontWeight: '700', paddingTop: 4 },
    discardTiles: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
    news: { fontSize: 15, color: colors.text, lineHeight: 21 },
    newsEnd: { fontSize: 18, fontWeight: '800' },
    calls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    call: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.primarySoft, borderWidth: 2, borderColor: colors.primary },
    callStrong: { backgroundColor: colors.primary },
    callTarget: { fontSize: 22, fontWeight: '800', color: colors.primaryText },
    callRoman: { fontSize: 13, color: colors.primaryText },
    pass: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.card, justifyContent: 'center' },
    passText: { fontSize: 15, fontWeight: '700', color: colors.text },
    hand: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end', paddingTop: 10 },
    hint: { fontSize: 13, color: colors.muted },
    tipsToggle: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1.5, borderColor: colors.gold },
    tipsOn: { backgroundColor: colors.gold },
    tipsToggleText: { fontSize: 13, fontWeight: '800', color: colors.text },
    tip: { borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: colors.gold, backgroundColor: colors.card },
    tipText: { fontSize: 14, lineHeight: 20, color: colors.text },
    tipRing: { borderColor: colors.gold, borderWidth: 3 },
    handSlot: { paddingBottom: 6 },
    tipMark: { position: 'absolute', left: 2, right: 2, bottom: 0, height: 4, borderRadius: 2, backgroundColor: colors.gold },
    end: { gap: 10, paddingTop: 6 },
    rules: { fontSize: 12, lineHeight: 17, paddingTop: 8 },
  }),
);
