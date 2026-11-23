import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HomeCat } from '@/components/HomeCat';
import { CantoText, Screen, ScrollArea } from '@/components/ui';
import { APP_NAME, radius, TAGLINE } from '@/config/brand';
import { ALL_LESSONS, COURSE } from '@/content';
import { currentStreak, daysSinceActive } from '@/data';
import { REVIEW_LESSON_ID, REVIEW_SIZE } from '@/engine/buildLesson';
import { reviewWordIds } from '@/engine/review';
import { MissionLinkCard } from '@/features/world/components/MissionLinkCard';
import { missionsForLesson } from '@/features/world/data/missions';
import { LOCATIONS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

export default function Home() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { progress, world, isLessonUnlocked, settings, updateSettings, speak } = useApp();
  // The first World conversation you've done the lesson for but not tried yet (in course order)
  const readyMission = ALL_LESSONS.filter((l) => progress.lessons[l.id])
    .flatMap((l) => missionsForLesson(l.id))
    .find((m) => !world.missions[m.id]);
  // words you've got wrong (in lessons or World) that still need practice
  const reviewCount = reviewWordIds(progress).length;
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

        {readyMission && (
          <View style={{ marginTop: 14 }}>
            <MissionLinkCard
              mission={readyMission}
              onGo={(locationId) => router.push({ pathname: '/place/[id]', params: { id: locationId, talk: '1' } })}
            />
          </View>
        )}

        {reviewCount > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Mistakes review, ${reviewCount} words to practise`}
            onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: REVIEW_LESSON_ID } })}
            style={({ pressed }) => [styles.reviewCard, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.reviewIcon}>🔁</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.reviewTitle}>Mistakes review</Text>
              <Text style={styles.reviewSub}>
                {reviewCount} word{reviewCount === 1 ? '' : 's'} to practise
                {reviewCount > REVIEW_SIZE ? ` · ${REVIEW_SIZE} at a time` : ''}
              </Text>
            </View>
            <Text style={styles.start}>GO ›</Text>
          </Pressable>
        )}

        {COURSE.map((unit, unitIndex) => (
          <View key={unit.id} style={[styles.unit, unit.comingSoon && { opacity: 0.55 }]}>
            <View style={[styles.unitBanner, { backgroundColor: unit.comingSoon ? colors.locked : colors.primary }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.unitLabel}>UNIT {unitIndex + 1}</Text>
                <Text style={styles.unitTitle}>{unit.title}</Text>
                <Text style={styles.unitDesc}>{unit.comingSoon ? 'Coming soon' : unit.description}</Text>
                {!unit.comingSoon && unit.lessons.length > 0 && (
                  <UnitProgress done={unit.lessons.filter((l) => progress.lessons[l.id]).length} total={unit.lessons.length} />
                )}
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
                ? 'Conversation challenge'
                : `Vocabulary · ${lesson.newWords.length} new word${lesson.newWords.length === 1 ? '' : 's'}`;
              // each kind of lesson has its own colour: teal for new words, warm gold for review conversations
              const typeColor = lesson.isReview ? colors.gold : colors.primary;
              // a World conversation this lesson gets you ready for
              const mission = missionsForLesson(lesson.id)[0];
              const missionPlace = mission && LOCATIONS.find((l) => l.id === mission.locationId);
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
                          // a soft tint with a ring in the type colour, so the topic emoji stays clear
                          backgroundColor: lesson.icon ? `${typeColor}38` : typeColor,
                          borderColor: isNext ? colors.accent : typeColor,
                        },
                        // locked lessons keep their type colour, faded
                        !unlocked && { opacity: 0.55 },
                      ]}
                    >
                      {/* the lesson's topic (the circle's colour shows its type); 字 / 話 if it has no icon */}
                      {lesson.icon ? (
                        <Text style={styles.nodeEmoji}>{lesson.icon}</Text>
                      ) : (
                        <Text style={styles.nodeGlyph}>{lesson.isReview ? '話' : '字'}</Text>
                      )}
                    </View>
                    {done && (
                      <View style={styles.doneBadge}>
                        <Text style={styles.doneTick}>✓</Text>
                      </View>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.nodeTitle, !unlocked && { color: colors.muted }]} numberOfLines={2}>
                      {lesson.title}
                    </Text>
                    <Text style={styles.nodeSub}>{sub}</Text>
                    {missionPlace && (
                      <Text style={styles.missionTag} numberOfLines={1}>
                        {missionPlace.icon} Unlocks {mission.title} · {missionPlace.name}
                      </Text>
                    )}
                  </View>
                  {isNext ? (
                    <Text style={styles.start}>START ›</Text>
                  ) : unlocked ? (
                    <Text style={styles.chevron}>›</Text>
                  ) : (
                    <Text style={styles.lockIcon}>🔒</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollArea>
    </Screen>
  );
}

/** "3/5" with a thin bar, on a unit's banner */
function UnitProgress({ done, total }: { done: number; total: number }) {
  const styles = useStyles();
  return (
    <View style={styles.unitProgress} accessibilityLabel={`${done} of ${total} lessons done`}>
      <View style={styles.unitTrack}>
        <View style={[styles.unitFill, { width: `${(done / total) * 100}%` }]} />
      </View>
      <Text style={styles.unitCount}>{done === total ? '✓ Complete' : `${done}/${total}`}</Text>
    </View>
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
  reviewCard: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 2,
    borderRadius: radius.lg,
    padding: 14,
  },
  reviewIcon: { fontSize: 28 },
  reviewTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  reviewSub: { fontSize: 14, color: colors.muted, marginTop: 1 },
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
  nodeGlyph: { fontSize: 24, lineHeight: 30, color: '#fff', fontWeight: '900' },
  nodeEmoji: { fontSize: 26, lineHeight: 32 },
  doneBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.correct,
    borderWidth: 2,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTick: { color: '#fff', fontSize: 12, fontWeight: '900', lineHeight: 14 },
  missionTag: { fontSize: 12, color: colors.accent, fontWeight: '700', marginTop: 2 },
  unitProgress: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  unitTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#ffffff40', overflow: 'hidden' },
  unitFill: { height: '100%', borderRadius: 3, backgroundColor: '#fff' },
  unitCount: { color: '#fff', fontWeight: '800', fontSize: 12 },
  nodeTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  nodeSub: { fontSize: 13, color: colors.muted, marginTop: 1 },
  start: { fontSize: 13, fontWeight: '800', color: colors.accent, letterSpacing: 1 },
  chevron: { fontSize: 26, lineHeight: 28, color: colors.muted, paddingHorizontal: 4 },
  lockIcon: { fontSize: 15, opacity: 0.6, paddingHorizontal: 4 },
  }),
);
