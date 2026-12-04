import { useIsFocused, useRouter } from 'expo-router';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, PanResponder, Pressable, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg from 'react-native-svg';
import { IconArt } from '@/components/IconArt';
import { DaySky } from '@/components/learn/DaySky';
import { LessonStop } from '@/components/learn/LessonStop';
import { solid } from '@/components/learn/colour';
import { PathLine } from '@/components/learn/PathLine';
import { FIRST_GAP, pathLayout, SIGN_HEIGHT } from '@/components/learn/pathLayout';
import { UnitSign } from '@/components/learn/UnitSign';
import { LevelCorner } from '@/components/LevelCorner';
import { FlameIcon } from '@/components/LineIcons';
import { ReadyNudge } from '@/components/ReadyNudge';
import { SectionChallenges } from '@/components/SectionChallenges';
import { SectionPicker } from '@/components/SectionPicker';
import { MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { ALL_LESSONS, COURSE, SECTIONS, sectionOfUnit, unitOfLesson } from '@/content';
import { conversationsForUnit } from '@/features/chat/data';
import { NATIVE, useReducedMotion } from '@/features/world/components/anim';
import { missionsForLesson } from '@/features/world/data/missions';
import { LOCATIONS } from '@/features/world/data/world';
import { currentStreak } from '@/data';
import { useApp } from '@/state/AppState';
import { levelStatuses, sectionSkills } from '@/state/levels';
import { LIGHT, makeStyles, PaletteContext, useColors } from '@/state/theme';

/** The path keeps to a comfortable width on tablets and desktop */
const MAX_PATH_WIDTH = 460;
/** Away for longer than this counts as opening the app again */
const FRESH_AFTER_MS = 10 * 60 * 1000;

/**
 * Learn, where the app opens: the course, one section at a time, as a path of lessons over a scene that goes from morning to night
 * as you scroll (DaySky). The section bar stays at the top. The path looks the same in the light and dark
 * themes: the paintings set the light.
 */
export default function Learn() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { progress, world, chat, isLessonUnlocked, settings } = useApp();
  // the section list is grouped under badge levels (A1.1, A1.2…)
  const levelGroups = levelStatuses(progress, world, chat)
    .filter((st) => st.available)
    .map((st) => ({ ...st.level, progress: st.progress, earned: st.earned }));
  const nextLesson = ALL_LESSONS.find((l) => !progress.lessons[l.id] && isLessonUnlocked(l.id));
  // the section you're working through; the bar at the top switches to any other
  const currentSection = (nextLesson && sectionOfUnit(unitOfLesson(nextLesson.id)?.id ?? '')) || SECTIONS[SECTIONS.length - 1];
  const [sectionId, setSectionId] = useState(currentSection.id);
  // finishing a section's last lesson keeps you on it for a moment, at its end, so its challenges are offered
  // before you go on (the Next section button, or opening the app again later). Otherwise it moves on.
  const [upTo, setUpTo] = useState(currentSection.id);
  const [justFinished, setJustFinished] = useState<string | null>(null);
  if (upTo !== currentSection.id) {
    const left = SECTIONS.find((sec) => sec.id === upTo);
    const onwards = !!left && SECTIONS.indexOf(currentSection) > SECTIONS.indexOf(left);
    const hold = onwards && !!left && COURSE.filter((u) => left.unitIds.includes(u.id)).every((u) => u.lessons.every((l) => progress.lessons[l.id])) && !sectionSkills(progress, left.id).mastered;
    setUpTo(currentSection.id);
    setJustFinished(hold && left ? left.id : null);
    setSectionId(hold && left ? left.id : currentSection.id);
  }
  const section = SECTIONS.find((sec) => sec.id === sectionId) ?? currentSection;
  const lessonsIn = (sec: (typeof SECTIONS)[number]) => COURSE.filter((u) => sec.unitIds.includes(u.id)).flatMap((u) => u.lessons);
  const sectionProgress = SECTIONS.map((sec) => {
    const lessons = lessonsIn(sec);
    return { section: sec, done: lessons.filter((l) => progress.lessons[l.id]).length, total: lessons.length, mastered: sectionSkills(progress, sec.id).mastered };
  });
  const streak = currentStreak(progress);
  const units = COURSE.filter((u) => section.unitIds.includes(u.id));

  // the part of the screen under the section bar, once it's been measured
  const [area, setArea] = useState({ width: 0, height: 0 });
  const pathWidth = Math.min(area.width, MAX_PATH_WIDTH);
  const { signs, stops, end } = pathLayout(units, pathWidth);
  // night has fallen when the last unit's sign reaches the top (a lone unit: over the length of its lessons)
  // and it always has by the time you reach the bottom
  const [endHeight, setEndHeight] = useState(0);
  const bottom = Math.max(0, end + endHeight - area.height);
  const nightAt = Math.max(30, Math.min(signs.length > 1 ? signs[signs.length - 1].y - 24 : end - area.height, endHeight ? bottom : Infinity));

  const scroller = useRef<ScrollViewInstance>(null);
  const [scroll] = useState(() => new Animated.Value(0));
  const sectionIndex = SECTIONS.indexOf(section);
  const nextSection = SECTIONS[sectionIndex + 1];
  // crossing into the next badge level (e.g. A1.2 → A2.1)? say so on the Next section button
  const levelOfSection = (id?: string) => levelGroups.find((l) => id && l.sectionIds.includes(id));
  const nextLevel = nextSection && levelOfSection(nextSection.id) !== levelOfSection(section.id) ? levelOfSection(nextSection.id) : undefined;
  const sectionDone = sectionProgress[sectionIndex].total > 0 && sectionProgress[sectionIndex].done === sectionProgress[sectionIndex].total;
  const goToSection = (id: string) => {
    setJustFinished(null);
    setSectionId(id);
  };
  const celebrating = justFinished === section.id && sectionDone;
  // it opens at your next lesson (or the top, in a section without it) and moves on to the one after when you
  // come back from finishing it. Otherwise it stays where you left it.
  const reduced = useReducedMotion();
  const focused = useIsFocused();
  const nextStop = stops.find((s) => s.lesson.id === nextLesson?.id);
  const ready = area.height > 0;
  // a unit's first lesson: show its sign too
  const wanted = !nextStop ? 0 : nextStop.first ? nextStop.y - FIRST_GAP - SIGN_HEIGHT - 24 : nextStop.y - area.height * 0.45;
  // a small scroll would only cut the top off the first guide's head
  const target = wanted < 60 ? 0 : endHeight ? Math.min(wanted, bottom) : wanted;
  const place = celebrating ? `${section.id}:end` : nextStop ? `${section.id}:${nextStop.lesson.id}` : section.id;
  const shownPlace = useRef<string | null>(null);
  const [fresh, setFresh] = useState(0);
  // where the page is scrolled to. Hidden under a lesson (or another tab) it can lose its place on the web, so
  // what it was as you left is kept, and put back as you return.
  const scrolledTo = useRef(0);
  useEffect(() => {
    const id = scroll.addListener(({ value }) => {
      scrolledTo.current = value;
    });
    return () => scroll.removeListener(id);
  }, [scroll]);
  const leftAt = useRef<number | null>(null);
  useEffect(() => {
    if (!focused) return;
    const back = leftAt.current;
    const frame = back === null ? null : requestAnimationFrame(() => {
      scroller.current?.scrollTo({ y: back, animated: false });
      scroll.setValue(back);
    });
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      leftAt.current = scrolledTo.current;
    };
  }, [focused, scroll]);
  useEffect(() => {
    if (!ready || !focused || shownPlace.current === place) return;
    const sameSection = shownPlace.current?.split(':')[0] === place.split(':')[0];
    shownPlace.current = place;
    const glide = sameSection && !reduced;
    let frame = requestAnimationFrame(() => {
      // a frame later than the page being put back where you left it, so a glide starts from there
      frame = requestAnimationFrame(() => {
        // a section you've just finished: down to its end, where its challenges are
        if (celebrating) scroller.current?.scrollToEnd({ animated: glide });
        else scroller.current?.scrollTo({ y: target, animated: glide });
        // a jump made as the page comes back into view may not report itself, so set the sky to match
        if (!glide && !celebrating) scroll.setValue(target);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, focused, place, target, reduced, fresh, scroll, celebrating]);

  // opening the app again after a while goes back to your next lesson, wherever you'd been looking
  const here = useRef(currentSection.id);
  useEffect(() => {
    here.current = currentSection.id;
  });
  useEffect(() => {
    let left = 0;
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        left = left || Date.now();
        return;
      }
      if (left && Date.now() - left > FRESH_AFTER_MS) {
        shownPlace.current = null;
        setJustFinished(null);
        setSectionId(here.current);
        setFresh((n) => n + 1);
      }
      left = 0;
    });
    return () => sub.remove();
  }, []);

  // a different section slides in from the side you're heading towards (from the right for the next section,
  // the left for the one before)
  const [slide] = useState(() => ({ x: new Animated.Value(0), fade: new Animated.Value(1) }));
  const shownSection = useRef(sectionId);
  useEffect(() => {
    const from = SECTIONS.findIndex((s) => s.id === shownSection.current);
    const to = SECTIONS.findIndex((s) => s.id === sectionId);
    shownSection.current = sectionId;
    if (from === to || reduced) return;
    slide.x.setValue(to > from ? 48 : -48);
    slide.fade.setValue(0);
    Animated.parallel([
      Animated.timing(slide.x, { toValue: 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }),
      Animated.timing(slide.fade, { toValue: 1, duration: 200, useNativeDriver: NATIVE }),
    ]).start();
  }, [sectionId, reduced, slide]);
  // swiping sideways across the path moves to the next or previous section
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
  const [onScroll] = useState(() => Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], { useNativeDriver: NATIVE }));
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {/* on a wide screen it lines up with the edges of the scene's column */}
      <View style={[styles.header, area.width > MAX_CONTENT_WIDTH && { paddingHorizontal: 0 }]}>
        {/* the course in stages: one bar for the section you're in; tap it for all of them */}
        <View style={{ flex: 1 }}>
          <SectionPicker items={sectionProgress} levels={levelGroups} currentId={section.id} onPick={goToSection} />
        </View>
        {streak > 0 && (
          <View style={styles.streak} accessible accessibilityLabel={`${streak} day streak`}>
            <FlameIcon size={22} />
            <Text style={[styles.streakText, { color: colors.text }]}>{streak}</Text>
          </View>
        )}
        {/* your level badge, with how far along you are */}
        <LevelCorner showPercent={false} />
      </View>
      <View style={styles.body} 
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          // hidden under a lesson it can measure as nothing: keep the real size, so the page isn't thrown away
          if (width && height) setArea({ width, height });
        }}
      >
        {ready && (
          <PaletteContext value={LIGHT}>
            <DaySky sectionId={section.id} scroll={scroll} nightAt={nightAt} bottom={bottom} endHeight={endHeight} width={area.width} height={area.height} reduced={reduced} />
            <Animated.ScrollView ref={scroller} scrollEventThrottle={16} onScroll={onScroll} showsVerticalScrollIndicator={false}>
              {/* swipe left or right on the path for the next or previous section */}
              <Animated.View {...swipe.panHandlers} style={[styles.path, { width: pathWidth, opacity: slide.fade, transform: [{ translateX: slide.x }] }]}>
                <View style={{ height: end }}>
                  {signs.map(({ unit, y }) => {
                    const own = stops.filter((s) => s.unit === unit);
                    const top = y - 16;
                    const height = (own[own.length - 1]?.y ?? y + SIGN_HEIGHT) + 80 - top;
                    // units further down are faint until you get to them. The one you're on never is.
                    const faint = !reduced && !own.some((s) => s.lesson.id === nextLesson?.id);
                    // (the sign only a little, to keep its white text readable)
                    const fadeOver = [y - area.height, y - area.height * 0.35];
                    const opacity = faint ? scroll.interpolate({ inputRange: fadeOver, outputRange: [0.45, 1], extrapolate: 'clamp' }) : 1;
                    return (
                      <Fragment key={unit.id}>
                        <Animated.View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top, height, opacity }}>
                          {/* everything in it is placed from the top of the path */}
                          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: -top, height: end }}>
                            <Svg pointerEvents="none" width={pathWidth} height={height} viewBox={`0 ${top} ${pathWidth} ${height}`} style={{ position: 'absolute', left: 0, top }}>
                              {/* solid as far as you've got, dotted after that */}
                              {own.map((stop, i) => (stop.first ? null : <PathLine key={stop.lesson.id} from={own[i - 1]} to={stop} done={!!progress.lessons[own[i - 1].lesson.id]} />))}
                            </Svg>
                            {own.map((stop) => {
                              const { lesson } = stop;
                              const session = progress.sessions?.[lesson.id];
                              // a World conversation this lesson gets you ready for, and Chat conversations it opens
                              const mission = missionsForLesson(lesson.id)[0];
                              const missionPlace = mission && LOCATIONS.find((l) => l.id === mission.locationId);
                              const opensChat = lesson === unit.lessons[unit.lessons.length - 1] ? conversationsForUnit(unit.id)[0] : undefined;
                              return (
                                <LessonStop
                                  key={lesson.id}
                                  stop={stop}
                                  width={pathWidth}
                                  done={!!progress.lessons[lesson.id]}
                                  unlocked={isLessonUnlocked(lesson.id)}
                                  next={lesson.id === nextLesson?.id}
                                  session={session ? { index: session.index, total: session.queue.length } : null}
                                  unlocks={{ world: mission && missionPlace ? `${mission.title} at ${missionPlace.name}` : '', chat: opensChat ? `the chat ${opensChat.title}` : '' }}
                                  onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
                                />
                              );
                            })}
                          </View>
                        </Animated.View>
                        {/* not inside the fade: only its card fades, so you never see through the guide */}
                        <UnitSign
                          unit={unit}
                          number={COURSE.indexOf(unit) + 1}
                          done={unit.lessons.filter((l) => progress.lessons[l.id]).length}
                          locked={!!unit.lessons[0] && !isLessonUnlocked(unit.lessons[0].id)}
                          y={y}
                          fade={faint ? scroll.interpolate({ inputRange: fadeOver, outputRange: [0.85, 1], extrapolate: 'clamp' }) : 1}
                          tint={section.color}
                        />
                      </Fragment>
                    );
                  })}
                </View>
                {/* (its smallest, so opening the challenges doesn't change the time of day) */}
                <View style={styles.end} onLayout={(e) => {
                  const { height } = e.nativeEvent.layout;
                  if (height) setEndHeight((h) => (h ? Math.min(h, height) : height));
                }}>
                  <SectionChallenges key={section.id} section={section} open={sectionDone} canExpand={settings.unlockAll} celebrating={celebrating} />
                  {nextSection ? (
                    // on to the next section without opening the menu
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Next section: ${nextSection.title}`}
                      onPress={() => goToSection(nextSection.id)}
                      style={({ pressed }) => [styles.nextSection, { backgroundColor: solid(nextSection.color) }, pressed && { opacity: 0.85 }]}
                    >
                      {/* filled with the next section's colour: where you're heading */}
                      <Text style={[styles.nextSmall, { color: '#FFFFFF' }]}>
                        {celebrating ? 'Or carry on to' : sectionDone ? 'Section done! Next up' : 'Next section'}
                        {nextLevel ? ` · new level: ${nextLevel.label} ${nextLevel.name}` : ''}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <IconArt id={nextSection.id} emoji={nextSection.icon} size={18} />
                        <Text style={styles.nextTitle}>{nextSection.title} ›</Text>
                      </View>
                    </Pressable>
                  ) : (
                    <View style={styles.nextSection}>
                      <Text style={styles.nextSmall}>More units coming soon.</Text>
                    </View>
                  )}
                </View>
              </Animated.View>
            </Animated.ScrollView>
          </PaletteContext>
        )}
      </View>
      {/* not over a section you've just finished: its challenges are on offer */}
      {!celebrating && <ReadyNudge />}
    </SafeAreaView>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 2, paddingBottom: 8 },
    streak: { alignItems: 'center' },
    streakText: { fontSize: 13, lineHeight: 16, fontWeight: '800' },
    body: { flex: 1, overflow: 'hidden' },
    path: { alignSelf: 'center' },
    end: { paddingHorizontal: 16, gap: 12, paddingBottom: 16 },
    nextSection: { backgroundColor: LIGHT.bg, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', gap: 2 },
    nextSmall: { fontSize: 13, fontWeight: '700', color: '#4C636A' },
    nextTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  }),
);
