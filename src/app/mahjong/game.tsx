import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button, Screen } from '@/components/ui';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import {
  applyClaim,
  botDiscard,
  botSelfKong,
  claimChow,
  claimKong,
  claimPung,
  declareKong,
  discard,
  drawNext,
  Game,
  hasWon,
  kongOptions,
  Meld,
  newGame,
  planClaims,
  sortTiles,
  Tile as T,
  winOnDiscard,
  winSelfDrawn,
} from '@/features/mahjong/engine';
import { claimTip, discardTip, GOAL_TIP } from '@/features/mahjong/hints';
import { Tile } from '@/features/mahjong/Tile';
import { CALLS, Call, SEATS, TALK, TalkId, TalkLine, TILE, TileId } from '@/features/mahjong/tiles';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * A beginner's game of mahjong at Grandma's, around a green table: Kit opposite, Ah Si on your left (you can
 * 上 her discards), Grandma on your right. Everyone's discards sit in front of them.
 * The table talks in Cantonese, one line at a time (speech bubbles, in each person's voice): tiles thrown out,
 * calls, "your turn", "sorry", reactions to a win, and Grandma's tips when they're on.
 */
const BOT_PAUSE = 650;
const CLAIM_PAUSE = 450;
const MAX_WIDTH = 520;
const TIPS_KEY = 'waiwai.mahjong.tips';
/** A line that never reports it's finished (no audio): move on after this long */
const LINE_MAX_MS = 3200;
const BUBBLE_MS = 2600;
const WOOD = '#6B4A2B';
const FELT = '#2F7A55';

const name = (seat: number) => SEATS[seat].name;
const tileWords = (id: TileId) => `${TILE[id].target} ${TILE[id].roman}`;
const tileLine = (id: TileId): TalkLine => ({ target: TILE[id].target, roman: TILE[id].roman, english: TILE[id].english });
const callLine = (c: Call['id']): TalkLine => ({ target: CALLS[c].target, roman: CALLS[c].roman, english: CALLS[c].english });

type Bubbles = Partial<Record<number, TalkLine>>;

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

  // ── table talk: one line at a time, each in a bubble by the speaker (yours shows in the line under the table) ──
  const queue = useRef<{ seat: number; line: TalkLine }[]>([]);
  const busy = useRef(false);
  /** someone's speaking (the computer players wait for them) */
  const [talking, setTalking] = useState(false);
  const [bubbles, setBubbles] = useState<Bubbles>({});
  const bubbleTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const playNext = useCallback(function next() {
    const item = queue.current.shift();
    if (!item) {
      busy.current = false;
      setTalking(false);
      return;
    }
    busy.current = true;
    setTalking(true);
    const { seat, line } = item;
    setBubbles((b) => ({ ...b, [seat]: line }));
    clearTimeout(bubbleTimers.current[seat]);
    bubbleTimers.current[seat] = setTimeout(() => setBubbles((b) => (b[seat] === line ? { ...b, [seat]: undefined } : b)), BUBBLE_MS);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(safety);
      setTimeout(next, 120);
    };
    const safety = setTimeout(finish, LINE_MAX_MS);
    speak(line.target, { who: SEATS[seat].who, onDone: finish });
  }, [speak]);
  const talk = useCallback(
    (seat: number, line: TalkLine) => {
      queue.current.push({ seat, line });
      if (!busy.current) playNext();
    },
    [playNext],
  );
  const say = (seat: number, id: TalkId) => talk(seat, TALK[id]);
  useEffect(() => {
    const timers = bubbleTimers.current;
    const q = queue;
    say(1, 'start');
    return () => {
      q.current = [];
      Object.values(timers).forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** how many times Ah Si has told you it's your go (often at first, then now and then) */
  const yourTurnSaid = useRef(0);
  /** a computer player who's said "let me think" this go */
  const thought = useRef(-1);

  // ── what you can do with a discard ──
  const d = g.phase === 'claim' ? g.discard : undefined;
  const me = g.players[0];
  // everyone's claims sorted out: you're only offered calls that beat what the others would do with it
  const plan = useMemo(() => (g.phase === 'claim' ? planClaims(g) : undefined), [g]);
  const mayWin = !!plan?.you.win;
  const mayKong = !!plan?.you.kong;
  const mayPung = !!plan?.you.pung;
  const chows = plan?.you.chows ?? [];
  const myChoice = !!d && !passed && (mayWin || mayKong || mayPung || chows.length > 0);
  const myTurn = g.phase === 'discard' && g.turn === 0;
  const mySelfDraw = myTurn && hasWon(g);
  /** on your go: four the same in your hand, or the fourth for a pung you've laid down */
  const myKongs = myTurn && !mySelfDraw ? kongOptions(me) : [];

  // ── the tip for this moment (only worked out when tips are on) ──
  const tip = useMemo(() => {
    if (!tips || g.phase === 'over') return undefined;
    if (mySelfDraw) return { text: 'You have a winning hand! Shout 自摸 zi6 mo1: you drew the winning tile yourself.', call: 'selfDrawn' as const, talk: 'tipSelfDrawn' as const };
    if (myKongs.length) {
      const id = myKongs[0];
      const added = me.melds.some((m) => m.kind === 'pung' && m.tiles[0].id === id);
      return {
        text: `You can declare a kong: shout 槓 gong3 ${added ? `and add your ${TILE[id].target} ${TILE[id].english} to the three you laid down` : `with your four ${TILE[id].target} ${TILE[id].english}`}. Four the same count as one set, and you draw an extra tile from the back of the wall.`,
        call: 'kongSelf' as const,
        kong: id,
        talk: undefined,
      };
    }
    if (myTurn) {
      const t = discardTip(g);
      const first = me.discards.length === 0 && me.melds.length === 0;
      return { text: (first ? `${GOAL_TIP} ` : '') + t.text, tile: t.tile, talk: t.ready ? ('tipReady' as const) : first ? ('tipThrow' as const) : undefined };
    }
    if (myChoice) {
      const t = claimTip(g, mayWin, mayPung, chows, mayKong);
      const talkId = ({ win: 'tipWin', kong: undefined, pung: 'tipPung', chow: 'tipChow', pass: 'tipPass' } as const)[t.take];
      return { text: t.text, call: t.take, pair: t.pair, talk: talkId };
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tips, g, myChoice]);
  // Grandma says the tip out loud (once each), after whatever's being said
  const saidTip = useRef<object | undefined>(undefined);
  const wasReady = useRef(false);
  useEffect(() => {
    if (!tip || saidTip.current === tip) return;
    saidTip.current = tip;
    if (tip.talk === 'tipReady') {
      if (wasReady.current) return;
      wasReady.current = true;
    }
    if (tip.talk) say(1, tip.talk);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tip]);

  // ── the computer players, and the table moving on (after whoever's talking has finished) ──
  useEffect(() => {
    if (g.phase === 'over' || talking) return;
    if (g.phase === 'discard' && g.turn !== 0) {
      const t = setTimeout(() => {
        if (hasWon(g)) {
          talk(g.turn, callLine('selfDrawn'));
          say(g.turn === 2 ? 1 : 2, 'noWay');
          setG(winSelfDrawn(g));
          return;
        }
        // four the same: a kong, and a replacement tile (then it's still their go)
        const kong = botSelfKong(g.players[g.turn]);
        if (kong) {
          talk(g.turn, callLine('kong'));
          setNews(`${name(g.turn)} called 槓 gong3 with four ${tileWords(kong)} and drew a replacement tile`);
          setG(declareKong(g, kong));
          return;
        }
        // now and then, a moment to think first
        const go = g.wall.length * 4 + g.turn;
        if (thought.current !== go && Math.random() < 0.12) {
          thought.current = go;
          say(g.turn, 'thinking');
          return;
        }
        const tile = botDiscard(g.players[g.turn]);
        talk(g.turn, tileLine(tile.id));
        setNews(`${name(g.turn)} threw out ${tileWords(tile.id)} (${TILE[tile.id].english})`);
        setPassed(false);
        setG(discard(g, tile));
      }, BOT_PAUSE);
      return () => clearTimeout(t);
    }
    if (g.phase === 'claim' && !myChoice) {
      const t = setTimeout(() => {
        const { tile, from } = g.discard!;
        const bot = plan?.bot;
        if (bot) {
          const { seat, claim } = bot;
          const call = claim.kind === 'chow' ? 'chow' : claim.kind;
          talk(seat, callLine(call));
          // a claim you could have made, beaten by theirs: say why
          const beaten = plan?.beaten;
          const why = !beaten
            ? ''
            : beaten === 'win'
              ? '. You could have won with it too, but they come first after the thrower.'
              : claim.kind === 'win'
                ? `. You could have called ${CALLS[beaten === 'chow' ? 'chow' : beaten].target} ${CALLS[beaten === 'chow' ? 'chow' : beaten].roman}, but a win beats every other call.`
                : `. You could have called 上 soeng5, but a pung or kong beats a chow.`;
          if (claim.kind === 'win') say(seat, 'yay');
          else if (from === 0) say(seat, 'sorry');
          const took = `${tileWords(tile.id)}${from === 0 ? ' (your tile!)' : ''}`;
          const what =
            claim.kind === 'win'
              ? `won with ${took}`
              : claim.kind === 'kong'
                ? `called 槓 gong3: four ${took}, and drew a replacement tile`
                : claim.kind === 'pung'
                  ? `called 碰 pung3 and took ${took}`
                  : `called 上 soeng5 and took ${took} for a run`;
          setNews(`${name(seat)} ${what}${why}`);
          setG(applyClaim(g, seat, claim));
          return;
        }
        const n = drawNext(g);
        if (n.phase === 'discard' && n.turn === 0) {
          setNews(`You drew ${tileWords(n.drawn!.id)}. Throw a tile out.`);
          if (yourTurnSaid.current < 2 || Math.random() < 0.25) {
            yourTurnSaid.current += 1;
            say(3, 'yourTurn');
          }
        }
        if (n.phase === 'over') say(1, 'draw');
        setG(n);
      }, CLAIM_PAUSE);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, myChoice, talking]);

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
    talk(0, tileLine(tile.id));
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
  const takeKong = () => {
    talk(0, callLine('kong'));
    setNews(`槓！ Four ${tileWords(d!.tile.id)}: you drew a replacement tile. Now throw a tile out.`);
    setG(claimKong(g, 0));
  };
  const selfKong = (id: TileId) => {
    talk(0, callLine('kong'));
    const n = declareKong(g, id);
    setPicked(null);
    setNews(`槓！ Four ${tileWords(id)}. You drew ${n.drawn ? tileWords(n.drawn.id) : 'nothing: the wall’s empty'}${n.drawn ? '. Throw a tile out.' : ''}`);
    setG(n);
  };
  const takePung = () => {
    talk(0, callLine('pung'));
    setNews(`碰！ You took ${tileWords(d!.tile.id)}. Now throw a tile out.`);
    setG(claimPung(g, 0));
  };
  const takeChow = (pair: [TileId, TileId]) => {
    talk(0, callLine('chow'));
    setNews(`上！ You took ${tileWords(d!.tile.id)} for a run. Now throw a tile out.`);
    setG(claimChow(g, 0, pair));
  };
  const pass = () => {
    say(0, 'pass');
    setNews('過 gwo3: you passed.');
    setPassed(true);
  };
  const youWon = () => {
    say(1, 'wellDone');
    say(2, 'lucky');
  };
  const takeWin = () => {
    talk(0, callLine('win'));
    youWon();
    setG(winOnDiscard(g, 0));
  };
  const selfDraw = () => {
    talk(0, callLine('selfDrawn'));
    youWon();
    setG(winSelfDrawn(g));
  };
  const restart = () => {
    setPicked(null);
    setPassed(false);
    wasReady.current = false;
    setNews('A new game! Your go first. Tap a tile to throw it out.');
    say(1, 'again');
    setG(newGame());
  };

  // ── sizes ──
  const side = Math.floor(width * 0.25);
  const small = Math.floor(Math.min(20, (side - 22) / 3 - 2));
  // seven across, with room for the gaps, the drawn tile's space and the screen's own padding
  const handWidth = Math.floor(Math.min(48, (width - 6 * 5 - 10 - 20) / 7));
  const over = g.phase === 'over';
  const drawnTile = g.drawn && g.turn === 0 ? g.drawn : undefined;
  const rest = sortTiles(me.hand.filter((t) => t !== drawnTile));
  const all = drawnTile ? [...rest, drawnTile] : rest;
  const perRow = Math.ceil(all.length / 2);
  const rows = [all.slice(0, perRow), all.slice(perRow)];
  const tipTile = tip && 'tile' in tip ? tip.tile : undefined;
  const tipped = tipTile ? all.find((x) => x.id === tipTile) : undefined;
  const turnLabel = over ? '' : g.phase === 'claim' ? (myChoice ? 'Your call!' : '…') : g.turn === 0 ? 'Your turn · 你' : `${name(g.turn)}’s turn`;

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
          <Text style={styles.wall}>{g.wall.length} tiles left</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 24 }}>
        {/* the table */}
        <View style={styles.wood}>
          <View style={styles.felt}>
            {/* Kit, opposite */}
            <View style={styles.topSeat}>
              <SeatHead seat={2} g={g} bubble={bubbles[2]} align="center" />
              <View style={styles.backsRow}>
                {g.players[2].hand.map((t) => (
                  <View key={`${t.id}${t.k}`} style={styles.backV} />
                ))}
              </View>
              <Melds melds={g.players[2].melds} width={14} />
              <Discards tiles={g.players[2].discards} width={small} />
            </View>

            <View style={styles.middle}>
              {/* Ah Si, on your left */}
              <View style={[styles.sideSeat, { width: side }]}>
                <SeatHead seat={3} g={g} bubble={bubbles[3]} align="left" />
                <View style={styles.sideBody}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Melds melds={g.players[3].melds} width={12} />
                    <Discards tiles={g.players[3].discards} width={small} />
                  </View>
                  <View style={styles.backsCol}>
                    {g.players[3].hand.map((t) => (
                      <View key={`${t.id}${t.k}`} style={styles.backH} />
                    ))}
                  </View>
                </View>
              </View>

              {/* the middle: the tile just thrown out, and whose go it is */}
              <View style={styles.centre}>
                {d ? (
                  <>
                    <Tile id={d.tile.id} width={38} />
                    <Text style={styles.lastName}>{tileWords(d.tile.id)}</Text>
                    <Text style={styles.lastSub}>
                      {TILE[d.tile.id].english} · {d.from === 0 ? 'yours' : name(d.from)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.wallMid}>🀫 {g.wall.length}</Text>
                )}
                {!!turnLabel && (
                  <View style={[styles.turnChip, (myTurn || myChoice) && styles.turnChipYou]}>
                    <Text style={styles.turnText}>{turnLabel}</Text>
                  </View>
                )}
              </View>

              {/* Grandma, on your right */}
              <View style={[styles.sideSeat, { width: side }]}>
                <SeatHead seat={1} g={g} bubble={bubbles[1]} align="right" />
                <View style={styles.sideBody}>
                  <View style={styles.backsCol}>
                    {g.players[1].hand.map((t) => (
                      <View key={`${t.id}${t.k}`} style={styles.backH} />
                    ))}
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Melds melds={g.players[1].melds} width={12} />
                    <Discards tiles={g.players[1].discards} width={small} />
                  </View>
                </View>
              </View>
            </View>

            {/* your discards, in front of you */}
            <View style={styles.mySeat}>
              <Discards tiles={me.discards} width={small} />
              <Text style={styles.youLabel}>You · 你</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.news, over && styles.newsEnd]} testID="mahjong-news">{ending ?? news}</Text>

        {/* what you can call */}
        {myChoice && (
          <View style={styles.calls}>
            {mayWin && <CallButton call="win" onPress={takeWin} strong tip={tip?.call === 'win'} />}
            {mayKong && <CallButton call="kong" onPress={takeKong} tip={tip?.call === 'kong'} />}
            {mayPung && <CallButton call="pung" onPress={takePung} tip={tip?.call === 'pung'} />}
            {chows.map((pair) => (
              <CallButton key={pair.join()} call="chow" onPress={() => takeChow(pair)} extra={pair.map((id) => TILE[id].target).join(' ')} tip={tip?.call === 'chow' && tip.pair?.join() === pair.join()} />
            ))}
            <Pressable onPress={pass} style={[styles.pass, tip?.call === 'pass' && styles.tipRing]} accessibilityRole="button">
              <Text style={styles.passText}>過 gwo3 · Pass</Text>
            </Pressable>
          </View>
        )}
        {myKongs.length > 0 && (
          <View style={styles.calls}>
            {myKongs.map((id) => (
              <CallButton key={id} call="kong" onPress={() => selfKong(id)} extra={`${TILE[id].target}`} tip={tip?.call === 'kongSelf' && 'kong' in tip && tip.kong === id} />
            ))}
          </View>
        )}
        {mySelfDraw && (
          <View style={styles.calls}>
            <CallButton call="selfDrawn" onPress={selfDraw} strong tip={tip?.call === 'selfDrawn'} />
          </View>
        )}

        {/* your sets, and your hand in two rows (the tile you just drew set apart at the end) */}
        {me.melds.length > 0 && <Melds melds={me.melds} width={Math.floor(handWidth * 0.62)} />}
        <View style={{ gap: 4 }}>
          {rows.map((row, ri) => (
            <View key={ri} style={styles.handRow}>
              {row.map((t) => (
                <View key={`${t.id}${t.k}`} style={[styles.handSlot, t === drawnTile && row.length > 1 ? { marginLeft: 10 } : undefined]}>
                  <Tile id={t.id} width={handWidth} lifted={!!picked && picked === t} onPress={myTurn ? () => tapTile(t) : undefined} />
                  {t === tipped && <View style={styles.tipMark} />}
                </View>
              ))}
            </View>
          ))}
        </View>
        {myTurn && picked && <Button label={`Throw out ${TILE[picked.id].target} ${TILE[picked.id].roman}`} onPress={() => throwOut(picked)} />}
        {myTurn && !picked && !tip && <Text style={styles.hint}>Tap a tile to pick it, then tap it again to throw it out.</Text>}

        {tip && (
          <View style={styles.tip} testID="mahjong-tip">
            {tip.talk && (
              <Text style={styles.tipSaid}>
                嫲嫲: {TALK[tip.talk].target} {TALK[tip.talk].roman}
              </Text>
            )}
            <Text style={styles.tipText}>💡 {tip.text}</Text>
          </View>
        )}


        {over && (
          <View style={styles.end}>
            {g.winner !== undefined && g.winner !== 0 && (
              <View style={{ gap: 6 }}>
                <Text style={styles.endSub}>{name(g.winner)}’s winning hand</Text>
                <Melds melds={g.players[g.winner].melds} width={26} />
                <View style={styles.handRow}>
                  {sortTiles(g.players[g.winner].hand).map((t) => (
                    <Tile key={`${t.id}${t.k}`} id={t.id} width={26} />
                  ))}
                </View>
              </View>
            )}
            <Button label="Play again" onPress={restart} />
            <Button label="Practise the tiles" variant="secondary" onPress={() => router.replace('/mahjong/learn')} />
          </View>
        )}

        <Text style={[styles.rules, { color: colors.muted }]}>
          Beginner’s rules: make four sets (three the same, four the same, or a run of three in one suit) and a pair. 碰 pung3 takes anyone’s discard when you hold two
          the same; 槓 gong3 when you hold three (or four in your hand, or the fourth for your pung), then draw an extra tile; 上 soeng5 takes Ah Si’s discard (she sits
          on your left) for a run; 食糊 sik6 wu2 wins with a discard; 自摸 zi6 mo1 wins with your own draw. If two people want the same tile, a win beats a pung or kong,
          and a pung or kong beats a chow. No scoring, no flowers.
        </Text>
      </ScrollView>
    </Screen>
  );
}

/** A player's face and name at the table, with what they're saying */
function SeatHead({ seat, g, bubble, align }: { seat: number; g: Game; bubble?: TalkLine; align: 'left' | 'right' | 'center' }) {
  const styles = useStyles();
  const active = g.turn === seat && g.phase !== 'over';
  return (
    <View style={[styles.seatHead, align === 'center' ? styles.seatHeadRow : { alignItems: align === 'right' ? 'flex-end' : 'flex-start' }]}>
      <View style={[styles.avatarRing, active && styles.avatarActive]}>
        <ChatAvatar characterId={SEATS[seat].who} size={align === 'center' ? 28 : 30} />
      </View>
      <View style={align === 'right' ? { alignItems: 'flex-end' } : undefined}>
        <Text style={styles.seatName} numberOfLines={1}>
          {SEATS[seat].name} {g.winner === seat ? '🏆' : ''}
        </Text>
        <Text style={styles.seatTarget}>{SEATS[seat].targetName}</Text>
      </View>
      {bubble && <Bubble line={bubble} align={align} />}
    </View>
  );
}

/** A speech bubble: what was said, its Jyutping and English */
function Bubble({ line, align }: { line: TalkLine; align: 'left' | 'right' | 'center' }) {
  const styles = useStyles();
  const place = align === 'left' ? { left: 0 } : align === 'right' ? { right: 0 } : { alignSelf: 'center' as const };
  return (
    <View pointerEvents="none" style={[styles.bubble, { top: align === 'center' ? 38 : 64 }, place]}>
      <Text style={styles.bubbleTarget}>{line.target}</Text>
      <Text style={styles.bubbleRoman}>{line.roman}</Text>
      <Text style={styles.bubbleEnglish}>{line.english}</Text>
    </View>
  );
}

function Discards({ tiles, width }: { tiles: T[]; width: number }) {
  const styles = useStyles();
  if (!tiles.length) return null;
  return (
    <View style={styles.discards}>
      {tiles.map((t, i) => (
        <View key={`${t.id}${t.k}`} style={i === tiles.length - 1 ? styles.latest : undefined}>
          <Tile id={t.id} width={width} />
        </View>
      ))}
    </View>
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
  if (!melds.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
      {melds.map((m, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 1 }}>
          {m.tiles.map((t, j) => (
            <Tile key={`${t.id}${t.k}`} id={t.id} width={width} down={m.concealed && (j === 0 || j === 3)} />
          ))}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '700' },
    wall: { fontSize: 14, color: colors.muted, fontWeight: '700' },
    wood: { backgroundColor: WOOD, borderRadius: 18, padding: 5 },
    felt: { backgroundColor: FELT, borderRadius: 13, padding: 6, gap: 5, borderWidth: 1, borderColor: 'rgba(0,0,0,0.25)' },
    topSeat: { alignItems: 'center', gap: 4, zIndex: 3 },
    middle: { flexDirection: 'row', gap: 6, zIndex: 2 },
    sideSeat: { gap: 4 },
    sideBody: { flexDirection: 'row', gap: 4 },
    centre: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 84 },
    mySeat: { alignItems: 'center', gap: 2, minHeight: 20, zIndex: 1 },
    seatHead: { gap: 0, zIndex: 5 },
    seatHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    avatarRing: { borderRadius: 30, borderWidth: 2, borderColor: 'transparent', padding: 1 },
    avatarActive: { borderColor: colors.gold },
    seatName: { fontSize: 13, fontWeight: '800', color: '#fff' },
    seatTarget: { fontSize: 11, color: '#CFE8DA' },
    backsRow: { flexDirection: 'row', gap: 1 },
    backV: { width: 8, height: 10, borderRadius: 2, backgroundColor: '#3FA36C', borderBottomWidth: 2, borderBottomColor: '#1F6B42' },
    backsCol: { gap: 1, paddingTop: 2 },
    backH: { width: 12, height: 5, borderRadius: 2, backgroundColor: '#3FA36C', borderRightWidth: 2, borderRightColor: '#1F6B42' },
    discards: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, justifyContent: 'center' },
    latest: { borderRadius: 3, borderWidth: 1.5, borderColor: colors.gold, margin: -1.5 },
    lastName: { fontSize: 14, fontWeight: '800', color: '#fff', textAlign: 'center' },
    lastSub: { fontSize: 12, color: '#CFE8DA', textAlign: 'center' },
    wallMid: { fontSize: 15, color: '#CFE8DA', fontWeight: '700' },
    turnChip: { marginTop: 3, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.28)' },
    turnChipYou: { backgroundColor: colors.gold },
    turnText: { fontSize: 13, fontWeight: '800', color: '#fff' },
    youLabel: { fontSize: 12, fontWeight: '800', color: '#CFE8DA' },
    bubble: { position: 'absolute', zIndex: 20, minWidth: 96, maxWidth: 140, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: '#FFFDF6', borderWidth: 1, borderColor: '#E4D9BC' },
    bubbleTarget: { fontSize: 17, fontWeight: '800', color: '#1C2B4A' },
    bubbleRoman: { fontSize: 12, color: '#555' },
    bubbleEnglish: { fontSize: 12, color: '#1C2B4A', fontWeight: '600' },
    news: { fontSize: 14, color: colors.text, lineHeight: 19 },
    newsEnd: { fontSize: 18, fontWeight: '800' },
    calls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    call: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.primarySoft, borderWidth: 2, borderColor: colors.primary },
    callStrong: { backgroundColor: colors.primary },
    callTarget: { fontSize: 22, fontWeight: '800', color: colors.primaryText },
    callRoman: { fontSize: 13, color: colors.primaryText },
    pass: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.card, justifyContent: 'center', borderWidth: 2, borderColor: colors.border },
    passText: { fontSize: 15, fontWeight: '700', color: colors.text },
    handRow: { flexDirection: 'row', gap: 5, alignItems: 'flex-end', justifyContent: 'center' },
    handSlot: { paddingBottom: 6 },
    hint: { fontSize: 13, color: colors.muted, textAlign: 'center' },
    end: { gap: 10, paddingTop: 6 },
    endSub: { fontSize: 13, color: colors.muted },
    rules: { fontSize: 12, lineHeight: 17, paddingTop: 8 },
    tipsToggle: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1.5, borderColor: colors.gold },
    tipsOn: { backgroundColor: colors.gold },
    tipsToggleText: { fontSize: 13, fontWeight: '800', color: colors.text },
    tip: { borderRadius: 12, padding: 10, borderWidth: 1.5, borderColor: colors.gold, backgroundColor: colors.card, gap: 4 },
    tipSaid: { fontSize: 15, fontWeight: '800', color: colors.text },
    tipText: { fontSize: 13, lineHeight: 18, color: colors.text },
    tipRing: { borderColor: colors.gold, borderWidth: 3 },
    tipMark: { position: 'absolute', left: 3, right: 3, bottom: 0, height: 4, borderRadius: 2, backgroundColor: colors.gold },
  }),
);
