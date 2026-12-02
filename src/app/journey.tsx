import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { LevelBadge } from '@/components/LevelBadge';
import { textOn } from '@/components/learn/colour';
import { LevelPath } from '@/components/LevelPath';
import { SectionBadge } from '@/components/SectionBadge';
import { Button, ProgressBar, Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { CHECKPOINT_PASS, checkpointId } from '@/content';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { currentLevel, earnedFirsts, FIRSTS, LevelStatus, levelStatuses, sectionStatuses } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Your Cantonese journey: the path of level badges from Stone to Jade, then the level you pick from it (to
 * start with, the one you're working towards), the firsts and section badges you've collected, the
 * checkpoint that earns the level's badge, and what you can already do in Cantonese. The levels follow the
 * CEFR scale (A1, A2…) as a guide; they aren't an official test.
 */
export default function Journey() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const goBack = useGoBack();
  const { progress, world, chat } = useApp();
  const statuses = levelStatuses(progress, world, chat);
  const current = currentLevel(statuses);
  const [selectedId, setSelectedId] = useState(current.level.id);
  const sel = statuses.find((s) => s.level.id === selectedId) ?? current;
  const sections = sectionStatuses(progress);
  const firsts = earnedFirsts(progress, world, chat);

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Your {lang().name} journey</Text>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false}>
        {/* the whole path first: tap a badge to see that level below */}
        <LevelPath statuses={statuses} currentId={current.level.id} selectedId={sel.level.id} onSelect={setSelectedId} />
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
            {sel.level.material} badge ·{' '}
            {sel.earned ? 'earned' : !sel.available ? 'coming in a later update' : sel.level.id === current.level.id ? 'working towards it' : 'still to come'}
          </Text>
          {sel.available && (
            <View style={{ alignSelf: 'stretch', gap: 6, marginTop: 6 }}>
              <View style={{ flexDirection: 'row' }}>
                <ProgressBar value={sel.progress} color={sel.level.color} />
              </View>
              <Text style={[styles.muted, { textAlign: 'center' }]}>
                {Math.round(sel.progress * 100)}% · {sel.sections.filter((x) => x.complete).length}/{sel.sections.length} sections ·{' '}
                {sel.canDo.filter((c) => c.done).length}/{sel.canDo.length} can-dos · {sel.lessonsDone}/{sel.lessonsTotal} lessons
              </Text>
              {/* the level's section badges: the steps on the way to its badge */}
              <View style={styles.steps}>
                {sel.sections.map((st) => (
                  <View key={st.section.id} style={styles.step} accessible accessibilityLabel={`Section ${st.number}, ${st.section.title}: ${st.complete ? 'badge earned' : `${st.done} of ${st.total} lessons`}${st.mastered ? ', mastered' : ''}`}>
                    <SectionBadge icon={st.section.icon} artId={st.section.id} color={st.section.color} complete={st.complete} mastered={st.mastered} />
                    <Text style={[styles.stepName, st.complete && { color: textOn(st.section.color, colors.card) }]} numberOfLines={2}>
                      {st.section.title}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          <Text style={[styles.muted, { textAlign: 'center', marginTop: 4 }]}>{sel.level.description}</Text>
        </View>

        {/* the firsts and section badges: earned ones solid, the rest faded to aim for */}
        <View style={styles.card}>
          <Text style={styles.section}>Your badges</Text>
          <Text style={styles.subhead}>Firsts</Text>
          <View style={styles.collection}>
            {FIRSTS.map((f) => {
              const got = firsts.has(f.id);
              return (
                <View key={f.id} style={styles.collected} accessible accessibilityLabel={`${f.title} badge, ${got ? 'earned' : 'not yet'}`}>
                  <View style={[styles.firstBadge, got ? { backgroundColor: '#E0A526', borderColor: '#E0A526' } : { opacity: 0.45 }]}>
                    <Text style={styles.firstIcon}>{f.icon}</Text>
                  </View>
                  <Text style={[styles.collectedName, { color: got ? '#E0A526' : styles.muted.color }]} numberOfLines={1}>
                    {f.short}
                  </Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.subhead}>Sections</Text>
          <View style={styles.collection}>
            {sections.map((st) => (
              <View key={st.section.id} style={styles.collected} accessible accessibilityLabel={`Section ${st.number} badge, ${st.section.title}, ${st.complete ? 'earned' : 'not yet'}${st.mastered ? ', mastered' : ''}`}>
                <SectionBadge icon={st.section.icon} artId={st.section.id} color={st.section.color} complete={st.complete} mastered={st.mastered} />
                <Text style={[styles.collectedName, { color: st.complete ? textOn(st.section.color, colors.card) : styles.muted.color }]} numberOfLines={1}>
                  {st.mastered ? '🏅 ' : ''}Section {st.number}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {sel.available && (
          <Checkpoint status={sel} onStart={() => router.push({ pathname: '/lesson/[id]', params: { id: checkpointId(sel.level.id) } })} />
        )}

        {sel.canDo.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.section}>What you can do in {lang().name}</Text>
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

        <View style={[styles.card, styles.beyond]}>
          <Text style={styles.beyondTitle}>🌏 Beyond WaiWai</Text>
          <Text style={styles.body}>
            An app can take you through the everyday levels. Past B2, fluency comes from the real thing: long conversations with people,
            Cantonese TV, films and radio, and a tutor or language exchange. That’s where WaiWai hands you on.
          </Text>
        </View>
        <Text style={styles.hint}>Levels follow the CEFR scale (A1, A2, B1…) as a guide to your progress. They aren’t an official qualification.</Text>
      </ScrollArea>
    </Screen>
  );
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

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    title: { fontSize: 20, fontWeight: '800', color: colors.text },
    collection: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
    collected: { alignItems: 'center', gap: 4, width: 70, paddingVertical: 6, borderRadius: radius.md, borderWidth: 2, borderColor: 'transparent' },
    collectedName: { fontSize: 11, fontWeight: '800' },
    subhead: { fontSize: 12, fontWeight: '800', color: colors.muted, marginTop: 2 },
    firstBadge: { width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    firstIcon: { fontSize: 19 },
    steps: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginTop: 8 },
    step: { alignItems: 'center', gap: 4, width: 84 },
    stepName: { fontSize: 11, fontWeight: '800', color: colors.muted, textAlign: 'center' },
    beyond: { borderStyle: 'dashed' },
    beyondTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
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
  }),
);
