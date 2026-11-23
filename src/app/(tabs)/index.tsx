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
  const { progress, world, isLessonUnlocked, speak } = useApp();
  // The first World conversation you've done the lesson for but not tried yet (in course order)
  const readyMission = ALL_LESSONS.filter((l) => progress.lessons[l.id])
    .flatMap((l) => missionsForLesson(l.id))
    .find((m) => !world.missions[m.id]);
  // words you've got wrong (in lessons or World) that still need practice
  const reviewCount = reviewWordIds(progress).length;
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
            <View style={styles.startPill}>
              <Text style={styles.start}>GO ›</Text>
            </View>
          </Pressable>
        )}

        {COURSE.map((unit, unitIndex) => (
          <View key={unit.id} style={[styles.unit, unit.comingSoon && { opacity: 0.55 }]}>
            {/* each unit has its own colour, to help you remember which part of the course you're in */}
            <View style={[styles.unitBanner, { backgroundColor: unit.comingSoon ? colors.locked : (unit.color ?? colors.primary) }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.unitLabel}>UNIT {unitIndex + 1}</Text>
                <Text style={styles.unitTitle}>{unit.title}</Text>
                <Text style={styles.unitDesc}>{unit.comingSoon ? 'Coming soon' : unit.description}</Text>
                {!unit.comingSoon && unit.lessons.length > 0 && (
                  <UnitProgress done={unit.lessons.filter((l) => progress.lessons[l.id]).length} total={unit.lessons.length} />
                )}
              </View>
              {!unit.comingSoon && unit.lessons.length > 0 && (
                <UnitBadge
                  color={unit.color ?? colors.primary}
                  status={unitStatus(
                    unit.lessons.filter((l) => progress.lessons[l.id]).length,
                    unit.lessons.length,
                    isLessonUnlocked(unit.lessons[0].id),
                  )}
                />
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
              const unitColor = unit.color ?? colors.primary;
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
                          // solid (so the line between lessons doesn't show through): a soft shade of the
                          // type colour (teal vocabulary, gold conversation), so the topic emoji stays clear.
                          // Locked lessons get a paler shade.
                          backgroundColor: lesson.icon ? mix(typeColor, colors.bg, unlocked ? 0.3 : 0.15) : typeColor,
                          // the ring is the unit's colour, so every lesson visibly belongs to its unit
                          borderColor: unlocked ? unitColor : mix(unitColor, colors.bg, 0.45),
                        },
                      ]}
                    >
                      {/* the lesson's topic (the circle's colour shows its type); 字 / 話 if it has no icon */}
                      {lesson.icon ? (
                        <Text style={[styles.nodeEmoji, !unlocked && { opacity: 0.55 }]}>{lesson.icon}</Text>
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
                    <View style={styles.startPill}>
                      <Text style={styles.start}>START ›</Text>
                    </View>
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

/** Soft dark shadow behind white text on the pastel unit banners */
const BANNER_TEXT = { textShadowColor: 'rgba(0, 0, 0, 0.28)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 };

/** Extra space around the active lesson's circle, inside its outline */
const ACTIVE_ROOM = 4;

/** Solid colour `amount` of the way from `bg` to `color` (both #RRGGBB), e.g. 0.3 = a soft shade of `color` */
function mix(color: string, bg: string, amount: number): string {
  const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) => Math.round(ch(bg, i) + (ch(color, i) - ch(bg, i)) * amount));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

type UnitStatus = 'new' | 'progress' | 'complete' | 'locked';

/** Where the learner is with a unit (tester unlocks in Settings count as unlocked) */
function unitStatus(done: number, total: number, unlocked: boolean): UnitStatus {
  if (done >= total) return 'complete';
  if (done > 0) return 'progress';
  return unlocked ? 'new' : 'locked';
}

const UNIT_BADGE: Record<UnitStatus, string> = {
  new: 'NEW',
  progress: 'IN PROGRESS',
  complete: '✓ COMPLETE',
  locked: '🔒 LOCKED',
};

/** What screen readers say for each badge */
const UNIT_SPOKEN: Record<UnitStatus, string> = { new: 'not started', progress: 'in progress', complete: 'complete', locked: 'locked' };

/** The unit's state on its banner: new, in progress, complete or locked */
function UnitBadge({ status, color }: { status: UnitStatus; color: string }) {
  const styles = useStyles();
  return (
    <View
      accessibilityLabel={`Unit ${UNIT_SPOKEN[status]}`}
      style={[styles.unitBadge, status === 'new' && styles.unitBadgeNew, status === 'locked' && styles.unitBadgeLocked]}
    >
      <Text style={[styles.unitBadgeText, status === 'new' && { color }]}>{UNIT_BADGE[status]}</Text>
    </View>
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
      <Text style={styles.unitCount}>{`${done}/${total}`}</Text>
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
  unitBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff26',
    borderColor: '#ffffff80',
    borderWidth: 1.5,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  // not started yet: a solid white pill, so a fresh unit catches the eye
  unitBadgeNew: { backgroundColor: '#fff', borderColor: '#fff' },
  unitBadgeLocked: { backgroundColor: '#00000026', borderColor: '#ffffff55' },
  unitBadgeText: { color: '#fff', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  // the unit colours are pastels, so banner text gets a soft shadow (BANNER_TEXT) to stay readable
  unitLabel: { color: '#fff', fontWeight: '800', fontSize: 12, letterSpacing: 1, ...BANNER_TEXT },
  unitTitle: { color: '#fff', fontWeight: '800', fontSize: 22, ...BANNER_TEXT },
  unitDesc: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 2, ...BANNER_TEXT },
  row: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: radius.md,
  },
  // the lesson to do next: a teal-tinted card with a teal outline (red is kept for mistakes)
  rowNext: {
    backgroundColor: mix(colors.primary, colors.card, 0.12),
    borderWidth: 1.5,
    borderColor: colors.primary,
    // extra room between the circle and the outline. Sideways, a negative margin grows the card
    // outwards so the circle stays lined up with the others; up and down the row just gets a
    // little taller, so the outline keeps clear of the circles above and below
    paddingVertical: 3.5 + ACTIVE_ROOM,
    paddingHorizontal: 6.5 + ACTIVE_ROOM,
    marginHorizontal: -ACTIVE_ROOM,
  },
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
  missionTag: { fontSize: 12, color: colors.primaryText, fontWeight: '700', marginTop: 2 },
  unitProgress: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  unitTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#ffffff40', overflow: 'hidden' },
  unitFill: { height: '100%', borderRadius: 3, backgroundColor: '#fff' },
  unitCount: { color: '#fff', fontWeight: '800', fontSize: 12, ...BANNER_TEXT },
  nodeTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  nodeSub: { fontSize: 13, color: colors.muted, marginTop: 1 },
  startPill: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  start: { fontSize: 12, fontWeight: '800', color: colors.primaryText, letterSpacing: 1 },
  chevron: { fontSize: 26, lineHeight: 28, color: colors.muted, paddingHorizontal: 4 },
  lockIcon: { fontSize: 15, opacity: 0.6, paddingHorizontal: 4 },
  }),
);
