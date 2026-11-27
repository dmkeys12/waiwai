import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { playEffect } from '@/audio/speech';
import { PanResponder, Pressable, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { CatReaction, HomeCat } from '@/components/HomeCat';
import { Nudge, NudgeItem, useDismissedNudges } from '@/components/Nudge';
import { LevelCorner } from '@/components/LevelCorner';
import { SectionChallenges } from '@/components/SectionChallenges';
import { SectionPicker } from '@/components/SectionPicker';
import { levelStatuses, sectionSkills } from '@/state/levels';
import { CantoText, Screen, ScrollArea } from '@/components/ui';
import { APP_NAME, radius, TAGLINE } from '@/config/brand';
import { ALL_LESSONS, COURSE, SECTIONS, sectionOfUnit, unitOfLesson } from '@/content';
import { currentStreak, daysSinceActive } from '@/data';
import { REVIEW_LESSON_ID, REVIEW_SIZE } from '@/engine/buildLesson';
import { reviewWordIds } from '@/engine/review';
import { missionsForLesson } from '@/features/world/data/missions';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

const MEOW_SOUND = require('../../../assets/sounds/meow.mp3');

export default function Home() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { progress, world, chat, isLessonUnlocked, settings } = useApp();
  // the section list is grouped under badge levels (A1.1, A1.2…)
  const levelGroups = levelStatuses(progress, world, chat)
    .filter((st) => st.available)
    .map((st) => ({ ...st.level, progress: st.progress, earned: st.earned }));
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
  // the section you're working through; the tabs below switch to any other
  const currentSection = (nextLesson && sectionOfUnit(unitOfLesson(nextLesson.id)?.id ?? '')) || SECTIONS[SECTIONS.length - 1];
  const [sectionId, setSectionId] = useState(currentSection.id);
  // tapping WaiWai makes her meow and wave for a moment; five quick taps in a row and she hides
  // her face behind her paws (too many tickles!)
  const [reaction, setReaction] = useState<CatReaction>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const taps = useRef({ count: 0, last: 0 });
  useEffect(() => () => {
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
  }, []);
  const petCat = () => {
    const now = Date.now();
    const t = taps.current;
    t.count = now - t.last < 1200 ? t.count + 1 : 1;
    t.last = now;
    // more tapping while she's hiding keeps her hiding
    const tickled = t.count >= 5 || reaction === 'tickled';
    if (tickled) t.count = 0;
    playEffect(MEOW_SOUND, 0.8);
    setReaction(tickled ? 'tickled' : 'meow');
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
    reactionTimer.current = setTimeout(() => setReaction(null), tickled ? 2400 : 1600);
  };
  const section = SECTIONS.find((sec) => sec.id === sectionId) ?? currentSection;
  const lessonsIn = (sec: (typeof SECTIONS)[number]) => COURSE.filter((u) => sec.unitIds.includes(u.id)).flatMap((u) => u.lessons);
  const sectionProgress = SECTIONS.map((sec) => {
    const lessons = lessonsIn(sec);
    return { section: sec, done: lessons.filter((l) => progress.lessons[l.id]).length, total: lessons.length, mastered: sectionSkills(progress, sec.id).mastered };
  });
  const sectionIndex = SECTIONS.indexOf(section);
  const nextSection = SECTIONS[sectionIndex + 1];
  // crossing into the next badge level (e.g. A1.2 → A2.1)? say so on the Next section button
  const levelOfSection = (id?: string) => levelGroups.find((l) => id && l.sectionIds.includes(id));
  const nextLevel = nextSection && levelOfSection(nextSection.id) !== levelOfSection(section.id) ? levelOfSection(nextSection.id) : undefined;
  const sectionDone = sectionProgress[sectionIndex].total > 0 && sectionProgress[sectionIndex].done === sectionProgress[sectionIndex].total;
  const scroller = useRef<ScrollViewInstance>(null);
  const goToSection = (id: string) => setSectionId(id);
  // a different section starts from the top of its units
  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: false });
  }, [sectionId]);
  // swiping sideways across the units moves to the next or previous section
  const [swipe] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) < 70) return;
        setSectionId((prev) => {
          const at = SECTIONS.findIndex((s) => s.id === prev);
          return SECTIONS[at + (g.dx < 0 ? 1 : -1)]?.id ?? prev;
        });
      },
      onPanResponderTerminationRequest: () => true,
    }),
  );
  // "you're ready for…" moments slide in as a card instead of pushing the lessons down; one at a time
  const [dismissed, dismiss] = useDismissedNudges();
  const nudges: NudgeItem[] = [];
  // the most recently finished section that still has World conversations to try
  const finished = [...SECTIONS].reverse().find((sec) => {
    const ls = lessonsIn(sec);
    return ls.length > 0 && ls.every((l) => progress.lessons[l.id]);
  });
  if (finished) {
    const ready = lessonsIn(finished).flatMap((l) => missionsForLesson(l.id)).filter((m) => !world.missions[m.id]);
    if (ready.length) {
      nudges.push({
        key: `section:${finished.id}`,
        icon: '🎉',
        heading: 'Section complete',
        title: `${finished.icon} ${finished.title} done!`,
        body: `You’re ready for ${ready.length} conversation${ready.length === 1 ? '' : 's'} in World.`,
        action: 'Go to World',
        onAction: () => router.push('/world'),
      });
    }
  }
  if (readyMission) {
    const place = LOCATIONS.find((l) => l.id === readyMission.locationId);
    const host = place?.characterId ? CHARACTERS[place.characterId] : undefined;
    if (place?.available) {
      nudges.push({
        key: `mission:${readyMission.id}`,
        icon: place.icon ?? '🗺️',
        heading: 'Ready for a real conversation',
        title: `${readyMission.title} · ${place.name}`,
        body: host ? `Talk to ${host.name} ${host.nameCantonese}.` : readyMission.description,
        action: `Go to ${place.icon ?? ''} ${place.name}`.replace('  ', ' '),
        onAction: () => router.push({ pathname: '/place/[id]', params: { id: place.id, talk: '1' } }),
      });
    }
  }
  const nudge = dismissed ? nudges.find((n) => !dismissed.has(n.key)) : undefined;
  const greeting =
    new Date().getHours() < 12 ? { hanzi: '早晨！', jyutping: 'zou2 san4!' } : { hanzi: '你好！', jyutping: 'nei5 hou2!' };

  return (
    <Screen withBottomInset={false}>
      {/* WaiWai the cat is the app: her speech bubble carries the name, a greeting and what's next */}
      <View style={styles.header}>
        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{APP_NAME}</Text>
            <Text style={styles.tagline} numberOfLines={2}>
              {TAGLINE}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')} hitSlop={10}>
              <Text style={styles.gear}>⚙️</Text>
            </Pressable>
          </View>
          <View style={styles.catRow}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Pet ${APP_NAME}`} onPress={petCat}>
              <HomeCat asleep={asleep} reaction={reaction} height={92} />
            </Pressable>
            <View style={styles.bubble}>
              <View style={styles.bubbleTail} />
              {asleep ? (
                <Text style={styles.bubbleText}>
                  💤 Fell asleep waiting for you!{' '}
                  {nextLesson ? `Wake her up with “${nextLesson.title}”.` : 'Wake her up with a mission in World.'}
                </Text>
              ) : (
                <>
                  <CantoText hanzi={greeting.hanzi} jyutping={greeting.jyutping} size="sm" align="left" />
                  <Text style={styles.bubbleText}>
                    {nextLesson ? catLine(nextLesson.id, Object.keys(progress.lessons).length) : 'You’ve finished everything so far. 好叻！'}
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>
        {/* top right: your level badge, your day streak, then settings */}
        <LevelCorner>
          <Text style={styles.stat} accessibilityLabel={`${streak} day streak`}>🔥 {streak}</Text>
        </LevelCorner>
      </View>

      <ScrollArea ref={scroller} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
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

        {/* the course in stages: one bar for the section you're in; tap it for all of them */}
        <SectionPicker items={sectionProgress} levels={levelGroups} currentId={section.id} onPick={goToSection} />

        {/* swipe left or right on the units for the next or previous section */}
        <View {...swipe.panHandlers}>
        {COURSE.map((unit, unitIndex) => !section.unitIds.includes(unit.id) ? null : (
          <View key={unit.id} style={[styles.unit, unit.comingSoon && { opacity: 0.55 }]}>
            {/* each unit has its own colour, to help you remember which part of the course you're in */}
            <View style={[styles.unitBanner, { backgroundColor: unit.comingSoon ? colors.locked : (unit.color ?? colors.primary) }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.unitTitle} numberOfLines={1}>
                  Unit {unitIndex + 1} · {unit.title}
                </Text>
                <Text style={styles.unitDesc}>{unit.comingSoon ? 'Coming soon' : unit.description}</Text>
                {!unit.comingSoon && unit.lessons.length > 0 && (
                  <UnitProgress done={unit.lessons.filter((l) => progress.lessons[l.id]).length} total={unit.lessons.length} />
                )}
              </View>
              {!unit.comingSoon && unit.lessons.length > 0 && (
                <UnitBadge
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
                        <Text style={[styles.nodeEmoji, !unlocked && { opacity: 0.3 }]}>{lesson.icon}</Text>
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
        </View>
        <SectionChallenges section={section} open={sectionDone || settings.unlockAll} />
        {nextSection ? (
          // on to the next section without opening the menu
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Next section: ${nextSection.title}`}
            onPress={() => goToSection(nextSection.id)}
            style={({ pressed }) => [styles.nextSection, { borderColor: nextSection.color }, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.nextSmall}>
              {sectionDone ? 'Section done! Next up' : 'Next section'}
              {nextLevel ? ` · new level: ${nextLevel.label} ${nextLevel.name}` : ''}
            </Text>
            <Text style={[styles.nextTitle, { color: nextSection.color }]}>
              {nextSection.icon} {nextSection.title} ›
            </Text>
          </Pressable>
        ) : (
          <Text style={styles.moreSoon}>More units coming soon.</Text>
        )}
      </ScrollArea>
      {nudge && (
        <Nudge
          key={nudge.key}
          item={nudge}
          onClose={() => dismiss(nudge.key)}
        />
      )}
    </Screen>
  );
}

/** Soft dark shadow behind white text on the pastel unit banners */
const BANNER_TEXT = { textShadowColor: 'rgba(0, 0, 0, 0.28)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 };

/** Extra space around the active lesson's circle, inside its outline */
const ACTIVE_ROOM = 4;

/** Solid colour `amount` of the way from `bg` to `color` (both #RRGGBB), e.g. 0.3 = a soft shade of `color` */
/**
 * What WaiWai says about the next lesson. The START button already says "go", so she adds a little
 * personality instead: a hello on day one, a cheer at a new unit, a nudge to chat at a review,
 * and otherwise one of a few lines (picked by the lesson, so it doesn't change on every visit).
 */
function catLine(lessonId: string, lessonsDone: number): string {
  const lesson = ALL_LESSONS.find((l) => l.id === lessonId);
  const unit = unitOfLesson(lessonId);
  if (!lesson || !unit) return 'Shall we keep going?';
  if (lessonsDone === 0) return `Let’s start with “${lesson.title}”. I’ll help!`;
  if (unit.lessons[0]?.id === lessonId) return `New unit: ${unit.title}! I’m excited.`;
  if (lesson.isReview) return `${lesson.title.replace(/^Review:\s*/, 'Review time: ').replace(/[….!?]+$/, '')}. Let’s chat for real!`;
  const lines = [
    `Shall we learn “${lesson.title}” next?`,
    `“${lesson.title}” next. You’ve got this!`,
    `I’m ready for “${lesson.title}” when you are.`,
    `Let’s do “${lesson.title}” together!`,
  ];
  const n = ALL_LESSONS.indexOf(lesson);
  return lines[n % lines.length];
}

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
function UnitBadge({ status }: { status: UnitStatus }) {
  const styles = useStyles();
  // the progress bar already shows "not started" and "in progress"; a badge only for finished or locked
  if (status === 'new' || status === 'progress') return null;
  return (
    <View
      accessibilityLabel={`Unit ${UNIT_SPOKEN[status]}`}
      style={[styles.unitBadge, status === 'locked' && styles.unitBadgeLocked]}
    >
      <Text style={styles.unitBadgeText}>{UNIT_BADGE[status]}</Text>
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
  header: { flexDirection: 'row', gap: 12, paddingTop: 8, paddingBottom: 6 },
  catRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stats: { alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingTop: 2 },
  nextSection: {
    marginTop: 22,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 2,
  },
  nextSmall: { fontSize: 12, fontWeight: '700', color: colors.muted },
  nextTitle: { fontSize: 17, fontWeight: '800' },
  moreSoon: { textAlign: 'center', color: colors.muted, marginTop: 18, fontSize: 14 },
  bubble: {
    flex: 1,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 2,
    borderRadius: radius.md,
    paddingVertical: 7,
    paddingHorizontal: 12,
    gap: 1,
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
  bubbleText: { color: colors.text, fontSize: 14 },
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
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 22, lineHeight: 26, fontWeight: '800', color: colors.primaryText },
  tagline: { flex: 1, fontSize: 13, lineHeight: 17, color: colors.muted },
  stat: { fontSize: 15, fontWeight: '700', color: colors.text },
  gear: { fontSize: 22 },
  unit: { marginTop: 14 },
  unitBanner: {
    alignSelf: 'stretch',
    borderRadius: radius.lg,
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 6,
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
  unitBadgeLocked: { backgroundColor: '#00000026', borderColor: '#ffffff55' },
  unitBadgeText: { color: '#fff', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  // the unit colours are pastels, so banner text gets a soft shadow (BANNER_TEXT) to stay readable
  // "Unit 1 · Greetings": number and name in one line, one style
  unitTitle: { color: '#fff', fontWeight: '800', fontSize: 19, lineHeight: 24, ...BANNER_TEXT },
  unitDesc: { color: '#fff', fontSize: 13, lineHeight: 18, fontWeight: '600', ...BANNER_TEXT },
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
  unitProgress: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  unitTrack: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#ffffff40', overflow: 'hidden' },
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
