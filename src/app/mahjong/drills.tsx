import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Screen } from '@/components/ui';
import { GROUP, GroupId } from '@/features/mahjong/groups';
import { Tile } from '@/features/mahjong/Tile';
import { CALLS, Call, TILE, TILES, TileId, TileInfo } from '@/features/mahjong/tiles';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Mahjong tile drills at Grandma's: name the tile, hear a tile and find it, and which call to shout.
 * Ten quick questions a round; Grandma says every answer.
 */
type Question =
  | { kind: 'name'; tile: TileId; options: TileId[] }
  | { kind: 'hear'; tile: TileId; options: TileId[] }
  | { kind: 'call'; call: Call['id']; options: Call['id'][] };

const ROUND = 10;
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const shuffle = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5);

/** Tiles easy to mix up with this one: the same number in another suit, or a neighbour in the same suit */
function lookalikes(t: TileInfo, pool: TileInfo[]): TileId[] {
  const near = pool.filter((o) => o.id !== t.id && (t.suit ? (o.n === t.n && o.suit) || (o.suit === t.suit && Math.abs(o.n! - t.n!) <= 2) : !o.suit));
  const rest = shuffle(pool.filter((o) => o.id !== t.id && !near.includes(o)));
  return [...shuffle(near), ...rest].slice(0, 3).map((o) => o.id);
}

/** Groups to drill: from the link (after learning them), or every tile */
function poolFor(groups?: string): TileInfo[] {
  const ids = (groups ?? '').split(',').filter((g): g is GroupId => g in GROUP);
  if (!ids.length) return TILES;
  const wanted = new Set(ids.flatMap((g) => GROUP[g].tiles));
  return TILES.filter((t) => wanted.has(t.id));
}

function makeRound(groups?: string): Question[] {
  const pool = poolFor(groups);
  // only the tiles just learned: no calls yet (they come with the whole set)
  const withCalls = pool.length === TILES.length;
  const qs: Question[] = [];
  const callIds = Object.keys(CALLS) as Call['id'][];
  for (let i = 0; i < ROUND; i++) {
    const kind = withCalls && i % 5 === 4 ? 'call' : i % 2 ? 'hear' : 'name';
    if (kind === 'call') {
      const call = pick(callIds);
      qs.push({ kind, call, options: shuffle([call, ...shuffle(callIds.filter((c) => c !== call)).slice(0, 2)]) });
    } else {
      const t = pick(pool);
      qs.push({ kind, tile: t.id, options: shuffle([t.id, ...lookalikes(t, pool)]) });
    }
  }
  return qs;
}

export default function MahjongDrills() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const goBack = useGoBack();
  const { speak } = useApp();
  const { groups } = useLocalSearchParams<{ groups?: string }>();
  const [round, setRound] = useState(() => makeRound(groups));
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const q = round[i];
  const done = i >= ROUND;

  const answer = q && (q.kind === 'call' ? q.call : q.tile);
  const say = (id: string) => speak(q?.kind === 'call' ? CALLS[id as Call['id']].target : TILE[id].target, { who: 'grandma' });

  // a listening question plays as it opens
  useEffect(() => {
    if (q?.kind === 'hear') {
      const t = setTimeout(() => say(q.tile), 300);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, round]);

  const choose = (id: string) => {
    if (chosen) return;
    setChosen(id);
    if (id === answer) setScore((s) => s + 1);
    say(answer);
  };
  const nextQ = () => {
    setChosen(null);
    setI((n) => n + 1);
  };
  const again = () => {
    setRound(makeRound(groups));
    setI(0);
    setScore(0);
    setChosen(null);
  };

  const right = chosen === answer;
  const tileWidth = 64;

  const prompt = useMemo(() => {
    if (!q) return '';
    if (q.kind === 'name') return 'What’s this tile called?';
    if (q.kind === 'hear') return 'Grandma calls out a tile. Which is it?';
    return `What do you shout? ${CALLS[q.call].when}.`;
  }, [q]);

  return (
    <Screen>
      <View style={styles.top}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={styles.back}>‹ Grandma’s</Text>
        </Pressable>
        <Text style={styles.count}>{done ? 'Done!' : `${i + 1} / ${ROUND}`}</Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${(Math.min(i, ROUND) / ROUND) * 100}%` }]} />
      </View>

      {done ? (
        <View style={styles.center}>
          <Text style={styles.big}>🀄 {score} / {ROUND}</Text>
          <Text style={styles.body}>{score >= 8 ? 'Grandma’s impressed: 好叻呀！' : score >= 5 ? 'Not bad! A few more rounds and you’ll know every tile.' : 'Keep going: the tiles come quickly with practice.'}</Text>
          <Button label="Another round" onPress={again} style={{ alignSelf: 'stretch' }} />
          <Button label="Play a game with Grandma" variant="secondary" onPress={() => router.replace('/mahjong/game')} style={{ alignSelf: 'stretch' }} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.page}>
          <Text style={styles.prompt}>{prompt}</Text>

          {q.kind === 'name' && (
            <View style={styles.hero}>
              <Tile id={q.tile} width={92} />
            </View>
          )}
          {q.kind === 'hear' && (
            <Pressable onPress={() => say(q.tile)} style={styles.listen} accessibilityRole="button" accessibilityLabel="Hear it again">
              <Text style={styles.listenText}>🔊 Hear it again</Text>
            </Pressable>
          )}

          {q.kind === 'hear' ? (
            <View style={styles.tileRow}>
              {q.options.map((id) => (
                <View key={id} style={[styles.tileChoice, chosen && id === answer && { borderColor: colors.correct }, chosen === id && !right && { borderColor: colors.wrong }]}>
                  <Tile id={id} width={tileWidth} onPress={() => choose(id)} dim={!!chosen && id !== answer && id !== chosen} />
                </View>
              ))}
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {q.options.map((id) => {
                const it = q.kind === 'call' ? CALLS[id as Call['id']] : TILE[id];
                const mark = chosen && (id === answer ? styles.right : chosen === id ? styles.wrong : styles.faded);
                return (
                  <Pressable key={id} onPress={() => choose(id)} style={[styles.option, mark]} accessibilityRole="button">
                    <Text style={styles.optTarget}>{it.target}</Text>
                    <Text style={styles.optRoman}>{it.roman}</Text>
                    {chosen && <Text style={styles.optEnglish}>{it.english}</Text>}
                  </Pressable>
                );
              })}
            </View>
          )}

          {chosen && (
            <View style={[styles.result, { backgroundColor: right ? colors.correctBg : colors.wrongBg }]}>
              <Text style={[styles.resultHead, { color: right ? colors.correct : colors.wrong }]}>{right ? '好叻！ Right!' : 'Not quite'}</Text>
              {q.kind === 'call' ? (
                <Text style={styles.body}>
                  {CALLS[q.call].target} {CALLS[q.call].roman} · {CALLS[q.call].english}
                </Text>
              ) : (
                <View style={styles.answerRow}>
                  <Tile id={q.tile} width={34} />
                  <Text style={[styles.body, { flex: 1 }]}>
                    {TILE[q.tile].target} {TILE[q.tile].roman} · {TILE[q.tile].english}
                  </Text>
                </View>
              )}
              <Button label={i + 1 >= ROUND ? 'See how you did' : 'Next'} onPress={nextQ} />
            </View>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '700' },
    count: { fontSize: 15, color: colors.muted, fontWeight: '700' },
    bar: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden', marginBottom: 16 },
    fill: { height: 8, backgroundColor: colors.primary },
    page: { gap: 16, paddingBottom: 32 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 16 },
    big: { fontSize: 40, fontWeight: '800', color: colors.text },
    prompt: { fontSize: 20, fontWeight: '800', color: colors.text },
    hero: { alignItems: 'center', paddingVertical: 8 },
    listen: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24, backgroundColor: colors.primarySoft },
    listenText: { fontSize: 17, fontWeight: '700', color: colors.primaryText },
    tileRow: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 20 },
    tileChoice: { padding: 6, borderRadius: 12, borderWidth: 3, borderColor: 'transparent' },
    option: { padding: 14, borderRadius: 14, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border },
    right: { borderColor: colors.correct, backgroundColor: colors.correctBg },
    wrong: { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
    faded: { opacity: 0.5 },
    optTarget: { fontSize: 24, fontWeight: '800', color: colors.text },
    optRoman: { fontSize: 15, color: colors.muted },
    optEnglish: { fontSize: 15, color: colors.text, marginTop: 2 },
    result: { borderRadius: 14, padding: 14, gap: 10 },
    resultHead: { fontSize: 18, fontWeight: '800' },
    answerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    body: { fontSize: 15, color: colors.text, lineHeight: 21, textAlign: 'left' },
  }),
);
