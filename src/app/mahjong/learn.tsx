import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Screen } from '@/components/ui';
import { GROUP, GROUPS, GroupId, TileGroup, useLearnedGroups } from '@/features/mahjong/groups';
import { Tile } from '@/features/mahjong/Tile';
import { TILE, TileId } from '@/features/mahjong/tiles';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Learn the mahjong tiles, a group at a time: see the whole group (and what a run and three-the-same look like),
 * meet each tile with its name, then a quick check. Then on to the drills.
 */
type Step = { kind: 'group' } | { kind: 'meet'; i: number } | { kind: 'check'; i: number } | { kind: 'done' };

type Check =
  | { kind: 'name'; tile: TileId; options: TileId[] }
  | { kind: 'hear'; tile: TileId; options: TileId[] }
  | { kind: 'run'; options: TileId[][]; answer: number };

const shuffle = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5);

function makeChecks(g: TileGroup): Check[] {
  const pickTiles = shuffle(g.tiles);
  const others = (t: TileId) => shuffle(g.tiles.filter((o) => o !== t)).slice(0, 2);
  const checks: Check[] = [];
  const count = g.tiles.length > 4 ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const tile = pickTiles[i % pickTiles.length];
    const kind = i % 2 ? 'hear' : 'name';
    checks.push({ kind, tile, options: shuffle([tile, ...others(tile)]) });
  }
  if (g.run) {
    // a run: three in a row of one suit. Not a run: gaps, or the same numbers in mixed suits
    const s = g.id;
    const start = 1 + Math.floor(Math.random() * 7);
    const run = [start, start + 1, start + 2].map((n) => `${s}${n}`);
    const gaps = [1, 3, 5].map((n) => `${s}${n + (start % 3)}`);
    const other = s === 'p' ? 's' : 'p';
    const mixed = [`${s}${start}`, `${other}${start + 1}`, `${s}${start + 2}`];
    const options = shuffle([run, gaps, mixed]);
    checks.splice(2, 0, { kind: 'run', options, answer: options.indexOf(run) });
  }
  return checks;
}

export default function MahjongLearn() {
  const { group } = useLocalSearchParams<{ group?: string }>();
  const g = group && group in GROUP ? GROUP[group as GroupId] : undefined;
  return g ? <GroupLesson key={g.id} g={g} /> : <GroupList />;
}

/** The five groups: start here */
function GroupList() {
  const styles = useStyles();
  const router = useRouter();
  const goBack = useGoBack();
  const [learned] = useLearnedGroups();
  const next = GROUPS.find((g) => !learned?.includes(g.id));
  return (
    <Screen>
      <View style={styles.top}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={styles.back}>‹ Grandma’s</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Learn the tiles</Text>
        <Text style={styles.body}>
          A mahjong set has 5 groups of tiles. Three are suits, numbered 1 to 9: dots, bamboo and characters. Two are honour tiles with no numbers: winds and dragons. That’s 34
          different tiles, and there are four of each: 136 in a set.
        </Text>
        {GROUPS.map((g) => {
          const done = learned?.includes(g.id);
          return (
            <Pressable key={g.id} style={styles.groupCard} onPress={() => router.push({ pathname: '/mahjong/learn', params: { group: g.id } })} accessibilityRole="button" accessibilityLabel={`${g.name}${done ? ', learned' : ''}`}>
              <View style={styles.groupHead}>
                <Text style={styles.groupName}>
                  {g.name}
                  {g.target ? `  ${g.target} ${g.roman}` : ''}
                </Text>
                <Text style={styles.groupState}>{done ? '✓ Learned' : g === next ? 'Start ›' : '›'}</Text>
              </View>
              <View style={styles.strip}>
                {g.tiles.map((id) => (
                  <Tile key={id} id={id} width={g.tiles.length > 4 ? 30 : 38} />
                ))}
              </View>
              <Text style={styles.small}>{g.summary}</Text>
            </Pressable>
          );
        })}
        {!!learned?.length && <Button label="Drill the tiles you’ve learned" variant="secondary" onPress={() => router.push({ pathname: '/mahjong/drills', params: { groups: learned.join(',') } })} />}
      </ScrollView>
    </Screen>
  );
}

/** One group: see them all, meet each, check */
function GroupLesson({ g }: { g: TileGroup }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const goBack = useGoBack();
  const { speak } = useApp();
  const [learned, addLearned] = useLearnedGroups();
  const [step, setStep] = useState<Step>({ kind: 'group' });
  const checks = useMemo(() => makeChecks(g), [g]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const say = (id: TileId) => speak(TILE[id].target, { who: 'grandma' });

  const total = 1 + g.tiles.length + checks.length;
  const at = step.kind === 'group' ? 0 : step.kind === 'meet' ? 1 + step.i : step.kind === 'check' ? 1 + g.tiles.length + step.i : total;
  const check = step.kind === 'check' ? checks[step.i] : undefined;

  // meeting a tile: Grandma says its name; a listening check plays as it opens
  useEffect(() => {
    const id = step.kind === 'meet' ? g.tiles[step.i] : check?.kind === 'hear' ? check.tile : undefined;
    if (!id) return;
    const t = setTimeout(() => say(id), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const nextStep = () => {
    setChosen(null);
    if (step.kind === 'group') setStep({ kind: 'meet', i: 0 });
    else if (step.kind === 'meet') setStep(step.i + 1 < g.tiles.length ? { kind: 'meet', i: step.i + 1 } : { kind: 'check', i: 0 });
    else if (step.kind === 'check') {
      if (step.i + 1 < checks.length) setStep({ kind: 'check', i: step.i + 1 });
      else {
        addLearned(g.id);
        setStep({ kind: 'done' });
      }
    }
  };

  const answerIndex = check ? (check.kind === 'run' ? check.answer : check.options.indexOf(check.tile)) : -1;
  const choose = (k: number) => {
    if (chosen !== null || !check) return;
    setChosen(k);
    if (k === answerIndex) setScore((s) => s + 1);
    if (check.kind !== 'run') say(check.tile);
  };
  const right = chosen === answerIndex;
  const nextGroup = GROUPS[GROUPS.indexOf(g) + 1];
  const allLearned = [...new Set([...(learned ?? []), g.id])];

  return (
    <Screen>
      <View style={styles.top}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.count}>{g.name}</Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${(at / total) * 100}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.page}>
        {step.kind === 'group' && (
          <>
            <Text style={styles.title}>
              {g.emoji} {g.name}
              {g.target ? `  ${g.target} ${g.roman}` : ''}
            </Text>
            <Text style={styles.body}>{g.summary}</Text>
            <View style={[styles.strip, styles.stripBig]}>
              {g.tiles.map((id) => (
                <Tile key={id} id={id} width={g.tiles.length > 4 ? 52 : 64} onPress={() => say(id)} />
              ))}
            </View>
            <Text style={styles.body}>{g.howToRead}</Text>
            {g.run && (
              <View style={styles.example}>
                <Text style={styles.exampleHead}>A run · 順子</Text>
                <View style={styles.strip}>
                  {g.run.map((id, k) => (
                    <Tile key={k} id={id} width={46} />
                  ))}
                </View>
                <Text style={styles.small}>Three in a row of the same suit, like {g.run.map((id) => TILE[id].n).join('-')}. You can take the tile you need for one from the player before you: shout 上！ soeng5.</Text>
              </View>
            )}
            {g.pung && (
              <View style={styles.example}>
                <Text style={styles.exampleHead}>Three the same · 碰</Text>
                <View style={styles.strip}>
                  {g.pung.map((id, k) => (
                    <Tile key={k} id={id} width={46} />
                  ))}
                </View>
                <Text style={styles.small}>Three of one tile. You can take the third from anyone: shout 碰！ pung3.</Text>
              </View>
            )}
            <Text style={styles.small}>Tap a tile to hear Grandma say it.</Text>
            <Button label={`Meet the ${g.tiles.length} tiles`} onPress={nextStep} />
          </>
        )}

        {step.kind === 'meet' && (
          <>
            <Text style={styles.count}>
              Tile {step.i + 1} of {g.tiles.length}
            </Text>
            <View style={styles.strip}>
              {g.tiles.map((id, k) => (
                <Tile key={id} id={id} width={g.tiles.length > 4 ? 28 : 36} dim={k !== step.i} />
              ))}
            </View>
            <View style={styles.hero}>
              <Tile id={g.tiles[step.i]} width={110} />
            </View>
            <Pressable onPress={() => say(g.tiles[step.i])} style={styles.nameCard} accessibilityRole="button" accessibilityLabel={`Hear ${TILE[g.tiles[step.i]].english}`}>
              <Text style={styles.nameTarget}>{TILE[g.tiles[step.i]].target} 🔊</Text>
              <Text style={styles.nameRoman}>{TILE[g.tiles[step.i]].roman}</Text>
              <Text style={styles.nameEnglish}>{TILE[g.tiles[step.i]].english}</Text>
            </Pressable>
            {!!g.tips?.[g.tiles[step.i]] && <Text style={styles.tip}>💡 {g.tips[g.tiles[step.i]]}</Text>}
            <Button label={step.i + 1 < g.tiles.length ? 'Next tile' : 'Quick check'} onPress={nextStep} />
          </>
        )}

        {check && (
          <>
            <Text style={styles.prompt}>
              {check.kind === 'name' ? 'What’s this tile called?' : check.kind === 'hear' ? 'Grandma calls out a tile. Which is it?' : 'Which three make a run?'}
            </Text>
            {check.kind === 'name' && (
              <View style={styles.hero}>
                <Tile id={check.tile} width={92} />
              </View>
            )}
            {check.kind === 'hear' && (
              <>
                <Pressable onPress={() => say(check.tile)} style={styles.listen} accessibilityRole="button" accessibilityLabel="Hear it again">
                  <Text style={styles.listenText}>🔊 Hear it again</Text>
                </Pressable>
                <View style={styles.tileRow}>
                  {check.options.map((id, k) => (
                    <View key={id} style={[styles.tileChoice, chosen !== null && k === answerIndex && { borderColor: colors.correct }, chosen === k && !right && { borderColor: colors.wrong }]}>
                      <Tile id={id} width={72} onPress={() => choose(k)} />
                    </View>
                  ))}
                </View>
              </>
            )}
            {check.kind === 'name' && (
              <View style={{ gap: 10 }}>
                {check.options.map((id, k) => (
                  <Pressable key={id} onPress={() => choose(k)} style={[styles.option, chosen !== null && (k === answerIndex ? styles.right : chosen === k ? styles.wrong : styles.faded)]} accessibilityRole="button">
                    <Text style={styles.optTarget}>{TILE[id].target}</Text>
                    <Text style={styles.optRoman}>{TILE[id].roman}</Text>
                    {chosen !== null && <Text style={styles.optEnglish}>{TILE[id].english}</Text>}
                  </Pressable>
                ))}
              </View>
            )}
            {check.kind === 'run' && (
              <View style={{ gap: 10 }}>
                {check.options.map((set, k) => (
                  <Pressable key={k} onPress={() => choose(k)} style={[styles.option, styles.setOption, chosen !== null && (k === answerIndex ? styles.right : chosen === k ? styles.wrong : styles.faded)]} accessibilityRole="button" accessibilityLabel={set.map((id) => TILE[id].english).join(', ')}>
                    {set.map((id, j) => (
                      <Tile key={j} id={id} width={44} />
                    ))}
                  </Pressable>
                ))}
              </View>
            )}
            {chosen !== null && (
              <View style={[styles.result, { backgroundColor: right ? colors.correctBg : colors.wrongBg }]}>
                <Text style={[styles.resultHead, { color: right ? colors.correct : colors.wrong }]}>{right ? '好叻！ Right!' : 'Not quite'}</Text>
                <Text style={styles.body}>
                  {check.kind === 'run'
                    ? 'A run is three in a row, all from the same suit.'
                    : `${TILE[check.tile].target} ${TILE[check.tile].roman} · ${TILE[check.tile].english}`}
                </Text>
                <Button label={step.kind === 'check' && step.i + 1 >= checks.length ? 'Finish' : 'Next'} onPress={nextStep} />
              </View>
            )}
          </>
        )}

        {step.kind === 'done' && (
          <View style={styles.center}>
            <Text style={styles.big}>{g.emoji}</Text>
            <Text style={styles.title}>You’ve met the {g.name.toLowerCase()}!</Text>
            <Text style={styles.body}>
              {score} of {checks.length} right in the check. Now drill them until they come quickly.
            </Text>
            <Button label={`Drill the ${g.name.toLowerCase()}`} onPress={() => router.replace({ pathname: '/mahjong/drills', params: { groups: g.id } })} style={{ alignSelf: 'stretch' }} />
            {nextGroup ? (
              <Button label={`Next group: ${nextGroup.name}`} variant="secondary" onPress={() => router.replace({ pathname: '/mahjong/learn', params: { group: nextGroup.id } })} style={{ alignSelf: 'stretch' }} />
            ) : (
              <Button label="Drill every tile" variant="secondary" onPress={() => router.replace({ pathname: '/mahjong/drills', params: { groups: allLearned.join(',') } })} style={{ alignSelf: 'stretch' }} />
            )}
          </View>
        )}
      </ScrollView>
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
    page: { gap: 14, paddingBottom: 32 },
    title: { fontSize: 24, fontWeight: '800', color: colors.text },
    body: { fontSize: 16, color: colors.text, lineHeight: 23 },
    small: { fontSize: 14, color: colors.muted, lineHeight: 20 },
    groupCard: { padding: 14, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, gap: 8 },
    groupHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    groupName: { fontSize: 18, fontWeight: '800', color: colors.text },
    groupState: { fontSize: 15, fontWeight: '700', color: colors.primaryText },
    strip: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },
    stripBig: { gap: 6, paddingVertical: 6 },
    example: { padding: 12, borderRadius: 14, backgroundColor: colors.primarySoft, gap: 8 },
    exampleHead: { fontSize: 16, fontWeight: '800', color: colors.text },
    hero: { alignItems: 'center', paddingVertical: 8 },
    nameCard: { alignItems: 'center', padding: 14, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
    nameTarget: { fontSize: 32, fontWeight: '800', color: colors.text },
    nameRoman: { fontSize: 18, color: colors.muted, marginTop: 2 },
    nameEnglish: { fontSize: 18, color: colors.text, marginTop: 4, fontWeight: '700' },
    tip: { fontSize: 15, color: colors.text, lineHeight: 21, textAlign: 'center' },
    prompt: { fontSize: 20, fontWeight: '800', color: colors.text },
    listen: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24, backgroundColor: colors.primarySoft },
    listenText: { fontSize: 17, fontWeight: '700', color: colors.primaryText },
    tileRow: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 12 },
    tileChoice: { padding: 6, borderRadius: 12, borderWidth: 3, borderColor: 'transparent' },
    option: { padding: 14, borderRadius: 14, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border },
    setOption: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
    right: { borderColor: colors.correct, backgroundColor: colors.correctBg },
    wrong: { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
    faded: { opacity: 0.5 },
    optTarget: { fontSize: 24, fontWeight: '800', color: colors.text },
    optRoman: { fontSize: 15, color: colors.muted },
    optEnglish: { fontSize: 15, color: colors.text, marginTop: 2 },
    result: { borderRadius: 14, padding: 14, gap: 10 },
    resultHead: { fontSize: 18, fontWeight: '800' },
    center: { alignItems: 'center', gap: 14, paddingTop: 24 },
    big: { fontSize: 56 },
  }),
);
