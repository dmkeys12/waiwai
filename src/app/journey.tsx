import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LevelBadge } from '@/components/LevelBadge';
import { Button, ProgressBar, Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { CHECKPOINT_PASS, checkpointId } from '@/content';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { currentLevel, LevelStatus, levelStatuses } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Your Cantonese journey: the level you're working towards (its badge filling up as you finish its
 * lessons), what you can already do in Cantonese, the checkpoint that earns the badge, and the levels
 * still to come. The levels follow the CEFR scale (A1, A2…) as a guide; they aren't an official test.
 */
export default function Journey() {
  const styles = useStyles();
  const router = useRouter();
  const goBack = useGoBack();
  const { progress, world, chat } = useApp();
  const statuses = levelStatuses(progress, world, chat);
  const current = currentLevel(statuses);
  const [selectedId, setSelectedId] = useState(current.level.id);
  const sel = statuses.find((s) => s.level.id === selectedId) ?? current;

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Your Cantonese journey</Text>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { borderColor: sel.level.color }]}>
          <LevelBadge
            label={sel.level.label}
            color={sel.level.color}
            progress={sel.progress}
            earned={sel.earned}
            locked={!sel.available}
            size="lg"
          />
          <Text style={styles.levelName}>{sel.level.name}</Text>
          <Text style={styles.muted}>
            {sel.earned ? `${sel.level.label} badge earned` : sel.available ? `Working towards ${sel.level.label}` : 'Coming in a later update'}
          </Text>
          {sel.available && (
            <View style={{ alignSelf: 'stretch', gap: 6, marginTop: 6 }}>
              <View style={{ flexDirection: 'row' }}>
                <ProgressBar value={sel.progress} color={sel.level.color} />
              </View>
              <Text style={[styles.muted, { textAlign: 'center' }]}>
                {sel.lessonsDone} of {sel.lessonsTotal} lessons · {Math.round(sel.progress * 100)}%
              </Text>
            </View>
          )}
          <Text style={[styles.muted, { textAlign: 'center', marginTop: 4 }]}>{sel.level.description}</Text>
        </View>

        {/* every badge in its colour: earned ones solid, the one you're on filling up, the rest faded to aim for */}
        <View style={styles.card}>
          <Text style={styles.section}>Your badges</Text>
          <View style={styles.collection}>
            {statuses.map((st) => {
              const future = !st.earned && st.level.id !== current.level.id;
              return (
                <Pressable
                  key={st.level.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: st.level.id === sel.level.id }}
                  accessibilityLabel={`${st.level.label} badge, ${st.earned ? 'earned' : future ? 'still to come' : 'in progress'}`}
                  onPress={() => setSelectedId(st.level.id)}
                  style={[styles.collected, st.level.id === sel.level.id && { borderColor: st.level.color }]}
                >
                  <LevelBadge
                    label={st.level.label}
                    color={st.level.color}
                    progress={st.progress}
                    earned={st.earned || future}
                    locked={future}
                  />
                  <Text style={[styles.collectedName, { color: future ? styles.muted.color : st.level.color }]} numberOfLines={1}>
                    {st.earned ? '✓ Earned' : future ? colourName(st.level.id) : `${Math.round(st.progress * 100)}%`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {sel.available && (
          <Checkpoint status={sel} onStart={() => router.push({ pathname: '/lesson/[id]', params: { id: checkpointId(sel.level.id) } })} />
        )}

        {sel.canDo.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.section}>What you can do in Cantonese</Text>
            {sel.canDo.map((c) => (
              <View key={c.text} style={styles.goal}>
                <View style={[styles.tickBox, c.done && { backgroundColor: sel.level.color, borderColor: sel.level.color }]}>
                  {c.done && <Text style={styles.tick}>✓</Text>}
                </View>
                <Text style={[styles.goalText, !c.done && { color: styles.muted.color }]}>{c.text}</Text>
              </View>
            ))}
            <Text style={styles.hint}>These tick themselves as you finish the lessons, World missions and chats that cover them.</Text>
          </View>
        )}

        <Text style={styles.section}>Levels</Text>
        {statuses.map((s) => (
          <LevelRow key={s.level.id} status={s} current={s.level.id === current.level.id} selected={s.level.id === sel.level.id} onPress={() => setSelectedId(s.level.id)} />
        ))}
        <Text style={styles.hint}>Levels follow the CEFR scale (A1, A2, B1…) as a guide to your progress. They aren’t an official qualification.</Text>
      </ScrollArea>
    </Screen>
  );
}

/** What each badge's colour is called, for the ones still to earn */
function colourName(levelId: string): string {
  return ({ 'a1-1': 'Bronze', 'a1-2': 'Bronze', 'a2-1': 'Silver', 'a2-2': 'Steel', b1: 'Gold', b2: 'Jade', c1: 'Ruby', c2: 'Sapphire' } as Record<string, string>)[levelId] ?? '';
}

function Checkpoint({ status, onStart }: { status: LevelStatus; onStart: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { level, checkpointOpen, bestScore, earned, lessonsDone, lessonsTotal } = status;
  return (
    <View style={[styles.card, { borderColor: checkpointOpen ? level.color : colors.border }]}>
      <Text style={styles.section}>{level.label} checkpoint</Text>
      <Text style={styles.body}>
        A short test over everything in {level.label}, mostly listening and speaking. Score {Math.round(CHECKPOINT_PASS * 100)}% to earn the
        badge. It’s a guide to check you remember it all, and you can take it as often as you like.
      </Text>
      {earned ? (
        <>
          <Text style={[styles.status, { color: colors.correct }]}>✓ Passed · best score {Math.round((bestScore ?? 0) * 100)}%</Text>
          <Button label="Take it again" variant="secondary" onPress={onStart} />
        </>
      ) : checkpointOpen ? (
        <>
          {bestScore !== null && <Text style={styles.status}>Best so far: {Math.round(bestScore * 100)}%</Text>}
          <Button label={bestScore !== null ? 'Try the checkpoint again' : `Take the ${level.label} checkpoint`} onPress={onStart} />
        </>
      ) : (
        <Text style={styles.status}>
          🔒 Finish all {level.label} lessons to unlock it ({lessonsDone}/{lessonsTotal})
        </Text>
      )}
    </View>
  );
}

function LevelRow({ status, current, selected, onPress }: { status: LevelStatus; current: boolean; selected: boolean; onPress: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { level, available, earned, progress } = status;
  const tag = earned ? '✓ Earned' : !available ? 'Coming soon' : current ? `${Math.round(progress * 100)}%` : progress > 0 ? `${Math.round(progress * 100)}%` : 'Not started';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${level.label}, ${level.name}. ${tag}`}
      onPress={onPress}
      style={({ pressed }) => [styles.levelRow, selected && { borderColor: level.color }, pressed && { opacity: 0.85 }]}
    >
      <LevelBadge label={level.label} color={level.color} progress={progress} earned={earned} locked={!available} size="xs" />
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={[styles.rowTitle, !available && { color: colors.muted }]}>
          {level.label} · {level.name}
          {current && !earned ? '  ' : ''}
          {current && !earned ? <Text style={[styles.currentTag, { color: level.color }]}>CURRENT</Text> : null}
        </Text>
        <Text style={styles.rowDesc} numberOfLines={1}>
          {level.description}
        </Text>
      </View>
      <Text style={[styles.rowTag, earned && { color: colors.correct }]}>{tag}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    title: { fontSize: 20, fontWeight: '800', color: colors.text },
    collection: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
    collected: { alignItems: 'center', gap: 4, width: 70, paddingVertical: 6, borderRadius: radius.md, borderWidth: 2, borderColor: 'transparent' },
    collectedName: { fontSize: 11, fontWeight: '800' },
    hero: { alignItems: 'center', gap: 4, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, padding: 18 },
    levelName: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 8 },
    muted: { fontSize: 14, color: colors.muted },
    body: { fontSize: 14, lineHeight: 20, color: colors.text },
    card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 14, gap: 10 },
    section: { fontSize: 13, fontWeight: '800', letterSpacing: 0.8, color: colors.muted, textTransform: 'uppercase' },
    status: { fontSize: 14, fontWeight: '700', color: colors.muted },
    goal: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    tickBox: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    tick: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
    goalText: { flex: 1, fontSize: 15, color: colors.text },
    hint: { fontSize: 12, color: colors.muted },
    levelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 10,
    },
    rowTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
    currentTag: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6 },
    rowDesc: { fontSize: 12, color: colors.muted },
    rowTag: { fontSize: 12, fontWeight: '800', color: colors.muted },
  }),
);
