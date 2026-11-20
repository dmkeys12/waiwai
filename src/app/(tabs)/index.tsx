import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HomeCat } from '@/components/HomeCat';
import { CantoText, Screen, ScrollArea } from '@/components/ui';
import { APP_NAME, radius, TAGLINE } from '@/config/brand';
import { ALL_LESSONS, COURSE } from '@/content';
import { currentStreak, daysSinceActive } from '@/data';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

export default function Home() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { progress, world, isLessonUnlocked, settings, updateSettings, speak } = useApp();
  // After the Unit 1 café review, nudge the learner towards World (until they've tried it)
  const suggestWorld = !!progress.lessons['u1-l5'] && !world.missions['cafe-say-hello'];
  const unitUnlocked = (unitId: string) => settings.unlockedUnits.includes(unitId);
  const toggleUnit = (unitId: string) =>
    updateSettings({
      unlockedUnits: unitUnlocked(unitId)
        ? settings.unlockedUnits.filter((u) => u !== unitId)
        : [...settings.unlockedUnits, unitId],
    });
  const streak = currentStreak(progress);
  // the cat falls asleep if you've missed a whole day (the same rule that ends a streak)
  const away = daysSinceActive(progress, world);
  const asleep = away !== null && away >= 2;
  const nextLesson = ALL_LESSONS.find((l) => !progress.lessons[l.id] && isLessonUnlocked(l.id));
  const greeting =
    new Date().getHours() < 12 ? { hanzi: '早晨！', jyutping: 'zou2 san4!' } : { hanzi: '你好！', jyutping: 'nei5 hou2!' };

  return (
    <Screen withBottomInset={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{APP_NAME}</Text>
          <Text style={styles.tagline}>{TAGLINE}</Text>
        </View>
        <Text style={styles.stat}>🔥 {streak}</Text>
        <Text style={styles.stat}>⭐ {progress.xp}</Text>
        <Pressable accessibilityLabel="Settings" onPress={() => router.push('/settings')} hitSlop={10}>
          <Text style={styles.gear}>⚙️</Text>
        </Pressable>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.greetRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${APP_NAME} says hello`} onPress={() => speak(greeting.hanzi)}>
            <HomeCat asleep={asleep} />
          </Pressable>
          <View style={styles.bubble}>
            <View style={styles.bubbleTail} />
            {asleep ? (
              <Text style={styles.bubbleText}>
                💤 {APP_NAME} fell asleep waiting for you!{' '}
                {nextLesson ? `Wake them up with “${nextLesson.title}”.` : 'Wake them up with a mission in World.'}
              </Text>
            ) : (
              <>
                <CantoText hanzi={greeting.hanzi} jyutping={greeting.jyutping} size="sm" align="left" />
                <Text style={styles.bubbleText}>
                  {nextLesson ? `Ready for “${nextLesson.title}”?` : 'You’ve finished everything so far. 好叻！'}
                </Text>
              </>
            )}
          </View>
        </View>

        {suggestWorld && (
          <View style={styles.worldCard}>
            <Text style={styles.worldTitle}>☕ Ready to try your Cantonese in the real world?</Text>
            <Text style={styles.bubbleText}>Visit Ling’s café and greet her for real.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate('/world')}
              style={({ pressed }) => [styles.worldButton, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.worldButtonText}>Visit World</Text>
            </Pressable>
          </View>
        )}

        {COURSE.map((unit, unitIndex) => (
          <View key={unit.id} style={[styles.unit, unit.comingSoon && { opacity: 0.55 }]}>
            <View style={[styles.unitBanner, { backgroundColor: unit.comingSoon ? colors.locked : colors.primary }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.unitLabel}>UNIT {unitIndex + 1}</Text>
                <Text style={styles.unitTitle}>{unit.title}</Text>
                <Text style={styles.unitDesc}>{unit.comingSoon ? 'Coming soon' : unit.description}</Text>
              </View>
              {!unit.comingSoon && !settings.unlockAll && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${unitUnlocked(unit.id) ? 'Re-lock' : 'Unlock'} unit ${unitIndex + 1} for testing`}
                  onPress={() => toggleUnit(unit.id)}
                  style={({ pressed }) => [styles.unlockPill, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.unlockText}>{unitUnlocked(unit.id) ? '🔓 Unlocked' : '🔒 Unlock'}</Text>
                </Pressable>
              )}
            </View>

            {unit.lessons.map((lesson, i) => {
              const done = !!progress.lessons[lesson.id];
              const unlocked = isLessonUnlocked(lesson.id);
              const isNext = lesson.id === nextLesson?.id;
              const last = i === unit.lessons.length - 1;
              const sub = lesson.isReview
                ? 'Review · dialogue'
                : `${lesson.newWords.length} new word${lesson.newWords.length === 1 ? '' : 's'}`;
              return (
                <Pressable
                  key={lesson.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${lesson.title}${unlocked ? '' : ', locked'}`}
                  disabled={!unlocked}
                  onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
                  style={({ pressed }) => [styles.row, isNext && styles.rowNext, pressed && { opacity: 0.8 }]}
                >
                  <View style={styles.nodeCol}>
                    {!last && <View style={styles.connector} />}
                    <View
                      style={[
                        styles.node,
                        {
                          backgroundColor: done ? colors.gold : unlocked ? colors.primary : colors.locked,
                          borderColor: isNext ? colors.accent : 'transparent',
                        },
                      ]}
                    >
                      <Text style={styles.nodeIcon}>{done ? '✓' : !unlocked ? '🔒' : lesson.isReview ? '💬' : '★'}</Text>
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.nodeTitle, !unlocked && { color: colors.muted }]} numberOfLines={2}>
                      {lesson.title}
                    </Text>
                    <Text style={styles.nodeSub}>{sub}</Text>
                  </View>
                  {isNext && <Text style={styles.start}>START ›</Text>}
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  greetRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
  bubble: {
    flex: 1,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 2,
    borderRadius: radius.md,
    padding: 12,
    gap: 4,
  },
  bubbleTail: {
    position: 'absolute',
    left: -9,
    top: '45%',
    width: 16,
    height: 16,
    backgroundColor: colors.card,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.border,
    transform: [{ rotate: '45deg' }],
  },
  bubbleText: { color: colors.text, fontSize: 15 },
  worldCard: {
    marginTop: 14,
    backgroundColor: colors.noteBg,
    borderRadius: radius.lg,
    padding: 14,
    gap: 6,
  },
  worldTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  worldButton: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  worldButtonText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  title: { fontSize: 26, fontWeight: '800', color: colors.primaryText },
  tagline: { fontSize: 13, color: colors.muted },
  stat: { fontSize: 17, fontWeight: '700', color: colors.text },
  gear: { fontSize: 24 },
  unit: { marginTop: 18 },
  unitBanner: {
    alignSelf: 'stretch',
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  unlockPill: {
    backgroundColor: '#ffffff26',
    borderColor: '#ffffff80',
    borderWidth: 1.5,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  unlockText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  unitLabel: { color: '#ffffffcc', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  unitTitle: { color: '#fff', fontWeight: '800', fontSize: 22 },
  unitDesc: { color: '#ffffffdd', fontSize: 14, marginTop: 2 },
  row: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: radius.md,
  },
  rowNext: { backgroundColor: colors.card },
  nodeCol: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  connector: {
    position: 'absolute',
    top: 40,
    height: 42,
    width: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  node: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  nodeIcon: { fontSize: 22, color: '#fff', fontWeight: '800' },
  nodeTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  nodeSub: { fontSize: 13, color: colors.muted, marginTop: 1 },
  start: { fontSize: 13, fontWeight: '800', color: colors.accent, letterSpacing: 1 },
  }),
);
