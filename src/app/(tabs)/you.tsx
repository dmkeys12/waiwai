import { useFocusEffect, useRouter } from 'expo-router';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { lang } from '@/languages';
import { playEffect } from '@/audio/speech';
import { Avatar } from '@/components/Avatar';
import { CatReaction, HomeCat } from '@/components/HomeCat';
import { IconArt } from '@/components/IconArt';
import { solid } from '@/components/learn/colour';
import { SceneBanner, timeOfDay } from '@/components/learn/SceneBanner';
import { LanguageSheet } from '@/components/LanguageSheet';
import { LevelBadge } from '@/components/LevelBadge';
import { BubbleIcon, ChevronDownIcon, FlameIcon, GearIcon, ReviewIcon } from '@/components/LineIcons';
import { SkillBadge } from '@/components/SkillBadge';
import { ProgressBar, Screen, ScrollArea } from '@/components/ui';
import { APP_NAME, MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { ALL_LESSONS, COURSE, SECTIONS, sectionOfUnit, SKILL_INFO, SKILLS, unitOfLesson } from '@/content';
import { currentStreak, daysSinceActive, missionModesDone } from '@/data';
import { REVIEW_LESSON_ID, REVIEW_SIZE } from '@/engine/buildLesson';
import { reviewWordIds } from '@/engine/review';
import { CONVERSATIONS } from '@/features/chat/data';
import { Medal, medalsOf } from '@/features/world/components/Medal';
import { MISSIONS } from '@/features/world/data/missions';
import { localDate, refreshQueue } from '@/features/chat/engine/refresh';
import { useAccount } from '@/state/Account';
import { useApp } from '@/state/AppState';
import { CatMessage, pickCatMessage } from '@/state/catMessage';
import { currentLevel, levelStatuses, medalCounts } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

const MEOW_SOUND = require('../../../assets/sounds/meow.mp3');

/** How far the first card comes up over the scene (WaiWai peeks out from behind it) */
const OVERLAP = 18;

/** Refresh's colour (Review has the app's own) */
const REFRESH = '#9B7BEA';

/**
 * You: who you are and what you're learning, over WaiWai in the place your section is set in at the time of day it
 * is now; then your next lesson, the badge you're working towards, what's due for practice, and your medals
 * (Journey has the detail).
 */
export default function You() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const account = useAccount();
  const { progress, world, chat, isLessonUnlocked, settings, updateSettings, chatLockedBy } = useApp();

  const streak = currentStreak(progress);
  // WaiWai has missed you if you've skipped a whole day (the same rule that ends a streak)
  const away = daysSinceActive(progress, world);
  const missed = away !== null && away >= 2;

  const nextLesson = ALL_LESSONS.find((l) => !progress.lessons[l.id] && isLessonUnlocked(l.id));
  const nextUnit = nextLesson ? unitOfLesson(nextLesson.id) : undefined;
  const session = nextLesson ? progress.sessions?.[nextLesson.id] : undefined;
  const openNext = () => (nextLesson ? router.push({ pathname: '/lesson/[id]', params: { id: nextLesson.id } }) : router.push('/world'));
  const section = (nextUnit && sectionOfUnit(nextUnit.id)) ?? SECTIONS[SECTIONS.length - 1];

  const reviewCount = reviewWordIds(progress).length;
  const refreshDue = refreshQueue(chat.conversations, CONVERSATIONS.filter((c) => !chatLockedBy(c)).map((c) => c.id), localDate()).ready;

  const levels = levelStatuses(progress, world, chat);
  const level = currentLevel(levels);
  const canDoDone = level.canDo.filter((c) => c.done).length;
  const badges = medalCounts(progress);
  // conversation medals: from World for now (Chat may award them too one day)
  const won = MISSIONS.map((m) => medalsOf(missionModesDone(world.missions[m.id])));
  const silver = won.filter((m) => m.silver).length;
  const gold = won.filter((m) => m.gold).length;

  const accountLabel = account.session
    ? `Your account${account.profile ? `, ${account.profile.username}` : ''}. ${account.status === 'offline' ? 'Not connected: we’ll save when you’re back online' : account.status === 'syncing' ? 'Saving' : 'All saved'}`
    : 'Save your progress: sign in to keep it safe and use it on any device';
  // the refresh tile's ink: its purple, darker on a light page
  const refreshInk = colors.scheme === 'dark' ? '#C9B6FF' : '#5B3FB5';
  const window = useWindowDimensions();
  const sceneWidth = Math.min(window.width, MAX_CONTENT_WIDTH);
  const sceneHeight = Math.min(sceneWidth * 0.78, 440);
  const [time, setTime] = useState(() => timeOfDay());
  const [choosing, setChoosing] = useState(false);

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

  // what WaiWai says: picked each time the page comes into view
  const [catMsg, setCatMsg] = useState<CatMessage>({ kind: 'hello', text: 'Good to see you again!' });
  const latest = useRef({ progress, settings });
  useEffect(() => {
    latest.current = { progress, settings };
  });
  useFocusEffect(
    useCallback(() => {
      const { progress: p, settings: st } = latest.current;
      const msg = pickCatMessage({ progress: p, praised: st.catPraised, goal: st.learningGoal, name: st.aboutYou.name.trim() || undefined });
      setCatMsg(msg);
      setTime(timeOfDay());
      if (msg.kind === 'praise') updateSettings({ catPraised: msg.praiseId });
    }, [updateSettings]),
  );
  // her line is a link when a tap does what it suggests: getting back to it, or keeping the streak
  const catAction = missed || catMsg.kind === 'streak' ? openNext : undefined;
  // good morning is for the morning, not the small hours
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? lang().greetings.morning : lang().greetings.hello;

  return (
    <Screen withBottomInset={false}>
      <ScrollArea contentContainerStyle={{ paddingBottom: 32, gap: 12 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.scene, { marginLeft: (Math.min(window.width, MAX_CONTENT_WIDTH) - 32 - sceneWidth) / 2, width: sceneWidth }]}>
          <SceneBanner sectionId={section.id} time={time} width={sceneWidth} height={sceneHeight}>
            {/* a soft shade at the top, so your name reads on a bright sky */}
            <View pointerEvents="none" style={styles.shade}>
              <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10">
                <Defs>
                  <LinearGradient id="you-shade" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset={0} stopColor="#06202A" stopOpacity={0.55} />
                    <Stop offset={1} stopColor="#06202A" stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={10} height={10} fill="url(#you-shade)" />
              </Svg>
            </View>
            <View style={styles.top}>
              <Pressable accessibilityRole="button" accessibilityLabel={accountLabel} onPress={() => router.push('/account')} style={({ pressed }) => [styles.face, pressed && { opacity: 0.85 }]}>
                {account.profile ? <Avatar id={account.profile.avatar} username={account.profile.username} size={50} /> : <Text style={{ fontSize: 26 }}>👤</Text>}
              </Pressable>
              <View style={{ flex: 1, gap: 1 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={accountLabel} onPress={() => router.push('/account')} style={({ pressed }) => pressed && { opacity: 0.8 }}>
                  <Text style={styles.name} numberOfLines={1}>
                    {account.profile?.username ?? (account.session ? 'Your account' : 'Save your progress ›')}
                  </Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`Learning ${lang().name}. Change language`} onPress={() => setChoosing(true)} style={({ pressed }) => [styles.learning, pressed && { opacity: 0.8 }]}>
                  <Text style={styles.learningText} numberOfLines={1}>
                    Learning {lang().name} {lang().nativeName}
                  </Text>
                  <ChevronDownIcon color="#FFFFFF" size={16} />
                </Pressable>
              </View>
              {streak > 0 && (
                <View style={styles.chip} accessible accessibilityLabel={`${streak} day streak`}>
                  <FlameIcon />
                  <Text style={styles.chipText}>{streak}</Text>
                </View>
              )}
              <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')} style={({ pressed }) => [styles.chip, styles.gear, pressed && { opacity: 0.8 }]}>
                <GearIcon color="#FFFFFF" />
              </Pressable>
            </View>
            <View pointerEvents="box-none" style={styles.catRow}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Pet ${APP_NAME}`} onPress={petCat}>
                {/* she meows along when she's praising you */}
                <HomeCat reaction={reaction ?? (catMsg.kind === 'praise' && !missed ? 'meow' : null)} height={120} />
              </Pressable>
              <Pressable accessibilityRole={catAction ? 'button' : undefined} disabled={!catAction} onPress={catAction} style={({ pressed }) => [styles.bubble, pressed && { opacity: 0.85 }]}>
                <View style={styles.bubbleTail} />
                <Text style={styles.greeting} numberOfLines={1}>
                  {greeting.target}
                  <Text style={styles.greetingRoman}>{`  ${greeting.roman}`}</Text>
                </Text>
                {/* a non-breaking space keeps the › with the last word */}
                <Text style={[styles.bubbleText, catAction && styles.bubbleLink]}>
                  {missed ? 'I’ve missed you!' : catMsg.text}
                  {catAction ? '\u00a0›' : ''}
                </Text>
              </Pressable>
            </View>
          </SceneBanner>
        </View>

        {/* your next lesson, in its section's colour */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={nextLesson ? `${session ? 'Continue' : 'Start'} your next lesson: ${nextLesson.title}` : 'You’ve finished every lesson so far. Go to World'}
          onPress={openNext}
          style={({ pressed }) => [styles.next, { backgroundColor: solid(section.color) }, pressed && { transform: [{ scale: 0.985 }] }]}
        >
          {nextLesson?.icon ? (
            <View style={styles.nextIcon}>
              <IconArt id={nextLesson.id} emoji={nextLesson.icon} size={32} />
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.nextSmall} numberOfLines={1}>
              {nextLesson && nextUnit ? (session ? `Unit ${COURSE.indexOf(nextUnit) + 1} · ${session.index} of ${session.queue.length} done` : `Unit ${COURSE.indexOf(nextUnit) + 1} · ${nextUnit.title}`) : 'Every lesson done so far'}
            </Text>
            <Text style={styles.nextTitle} numberOfLines={2}>
              {nextLesson ? nextLesson.title : `${lang().cheers[0].target} Try a conversation in World.`}
            </Text>
          </View>
          <View style={styles.startPill}>
            <Text style={styles.startText}>{!nextLesson ? 'Go' : session ? 'Continue' : 'Start'}</Text>
          </View>
        </Pressable>

        <Card label={`${level.level.label} ${level.level.name}, ${level.level.material} badge, ${Math.round(level.progress * 100)}%. Open your ${lang().name} journey`} onPress={() => router.push('/journey')}>
          {/* the badge you're working towards and how far along you are; Journey has the whole path */}
          <View style={styles.row}>
            <LevelBadge label={level.level.label} color={level.level.color} progress={level.progress} earned={level.earned} size="md" />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.row}>
                <Text style={[styles.cardTitle, { flex: 1 }]} numberOfLines={1}>
                  {level.level.label} · {level.level.name}
                </Text>
                <Text style={styles.cardTitle}>{level.earned ? '✓' : `${Math.round(level.progress * 100)}%`}</Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <ProgressBar value={level.earned ? 1 : level.progress} color={level.level.color} />
              </View>
              <Text style={styles.muted}>
                {level.checkpointOpen && !level.earned ? 'Checkpoint ready: earn your badge ›' : `${level.lessonsDone}/${level.lessonsTotal} lessons · ${canDoDone}/${level.canDo.length} can-dos`}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>
        <Card>
          <Text style={styles.cardTitle} accessibilityRole="header">
            Daily practice
          </Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: reviewCount === 0 }}
              accessibilityLabel={reviewCount > 0 ? `Review ${reviewCount} word${reviewCount === 1 ? '' : 's'}${reviewCount > REVIEW_SIZE ? `, ${REVIEW_SIZE} at a time` : ''}` : 'Review: no words to practise right now'}
              disabled={reviewCount === 0}
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: REVIEW_LESSON_ID } })}
              style={({ pressed }) => [styles.tile, { backgroundColor: reviewCount ? `${colors.primary}33` : colors.border, borderColor: reviewCount ? `${colors.primary}88` : 'transparent' }, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <View style={styles.tileHead}>
                <ReviewIcon color={reviewCount ? colors.primaryText : colors.muted} size={18} />
                <Text style={[styles.tileTitle, { color: reviewCount ? colors.primaryText : colors.muted }]}>Review</Text>
              </View>
              <Text style={styles.tileText} numberOfLines={1}>
                {reviewCount ? `${reviewCount} word${reviewCount === 1 ? '' : 's'} to practise` : 'All done ✓'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: refreshDue.length === 0 }}
              accessibilityLabel={refreshDue.length ? `Refresh ${refreshDue.length} chat${refreshDue.length === 1 ? '' : 's'}` : 'Refresh: no chats due right now'}
              disabled={refreshDue.length === 0}
              onPress={() => router.push({ pathname: '/refresh/[id]', params: { id: refreshDue[0] } })}
              style={({ pressed }) => [styles.tile, { backgroundColor: refreshDue.length ? `${REFRESH}33` : colors.border, borderColor: refreshDue.length ? `${REFRESH}99` : 'transparent' }, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <View style={styles.tileHead}>
                <BubbleIcon color={refreshDue.length ? refreshInk : colors.muted} size={17} />
                <Text style={[styles.tileTitle, { color: refreshDue.length ? refreshInk : colors.muted }]}>Refresh</Text>
              </View>
              <Text style={styles.tileText} numberOfLines={1}>
                {refreshDue.length ? `${refreshDue.length} chat${refreshDue.length === 1 ? '' : 's'} to review` : 'All done ✓'}
              </Text>
            </Pressable>
          </View>
        </Card>
        <Text style={styles.heading} accessibilityRole="header">
          Achievements
        </Text>
        <View style={[styles.row, { alignItems: 'stretch' }]}>
          <Card
            half
            label={`Skill badges, ${badges.won} of ${badges.total}, won on Learn. ${SKILLS.map((k) => `${SKILL_INFO[k].label} ${badges.bySkill[k]} of ${badges.perSkill}`).join(', ')}. Open your ${lang().name} journey`}
            onPress={() => router.push('/journey')}
          >
            <View style={styles.halfHead}>
              <Text style={styles.halfTitle}>Skill badges</Text>
              <Text style={styles.muted}>
                {badges.won}/{badges.total} ›
              </Text>
            </View>
            <View style={styles.row}>
              {SKILLS.map((k) => (
                <View key={k} style={styles.medal}>
                  <SkillBadge skill={k} won={badges.bySkill[k] > 0} size={36} />
                  <Text style={styles.medalCount}>
                    {badges.bySkill[k]}/{badges.perSkill}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
          <Card
            half
            label={`Conversation medals, ${silver + gold} of ${MISSIONS.length * 2}, won in World. Silver for independent messaging, ${silver} of ${MISSIONS.length}. Gold for independent speaking, ${gold} of ${MISSIONS.length}. Open World`}
            onPress={() => router.push('/world')}
          >
            <View style={styles.halfHead}>
              <Text style={styles.halfTitle}>Medals</Text>
              <Text style={styles.muted}>
                {silver + gold}/{MISSIONS.length * 2} ›
              </Text>
            </View>
            <View style={styles.row}>
              <View style={styles.medal}>
                <Medal kind="silver" won={silver > 0} size={36} />
                <Text style={styles.medalCount}>{silver} Silver</Text>
              </View>
              <View style={styles.medal}>
                <Medal kind="gold" won={gold > 0} size={36} />
                <Text style={[styles.medalCount, gold > 0 && { color: colors.gold }]}>{gold} Gold</Text>
              </View>
            </View>
          </Card>
        </View>
        <Card label={`Leaderboard: see how your ${lang().name} badges and medals compare`} onPress={() => router.push('/leaderboard')}>
          <View style={styles.row}>
            <Text style={{ fontSize: 22 }}>👑</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.cardTitle}>Leaderboard</Text>
              <Text style={styles.muted}>See how you compare with other learners</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>
      </ScrollArea>
      <LanguageSheet visible={choosing} onClose={() => setChoosing(false)} />
    </Screen>
  );
}

/** One block on the page; a button when the whole block opens something */
function Card({ children, onPress, label, half }: { children: ReactNode; onPress?: () => void; label?: string; /** one of two side by side */ half?: boolean }) {
  const styles = useStyles();
  if (!onPress) return <View style={[styles.card, half && styles.half]}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.card, half && styles.half, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    // the first card comes up over its bottom edge
    scene: { marginBottom: -OVERLAP - 12 },
    shade: { position: 'absolute', left: 0, right: 0, top: 0, height: 120 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
    face: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: '#FFF3DF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    // always on a picture, so the same in the light and dark themes
    name: { fontSize: 19, fontWeight: '800', color: '#FFFFFF', textShadowColor: 'rgba(0, 0, 0, 0.45)', textShadowRadius: 6 },
    learning: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', minHeight: 24 },
    learningText: { flexShrink: 1, fontSize: 14, fontWeight: '600', color: '#FFFFFF', textShadowColor: 'rgba(0, 0, 0, 0.45)', textShadowRadius: 6 },
    chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 40, borderRadius: 20, paddingHorizontal: 12, backgroundColor: 'rgba(9, 32, 40, 0.62)' },
    chipText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
    gear: { width: 40, paddingHorizontal: 0 },
    catRow: { position: 'absolute', left: 16, right: 16, bottom: OVERLAP - 4, flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
    // always on a picture, so the same in the light and dark themes
    bubble: { flexShrink: 1, marginBottom: 20, backgroundColor: '#FFFAF0', borderRadius: radius.md, paddingVertical: 9, paddingHorizontal: 14, gap: 1, boxShadow: '0px 4px 12px rgba(4, 20, 28, 0.36)' },
    bubbleTail: { position: 'absolute', left: -6, bottom: 18, width: 14, height: 14, backgroundColor: '#FFFAF0', transform: [{ rotate: '45deg' }] },
    greeting: { fontSize: 18, fontWeight: '800', color: '#1F2A2E' },
    greetingRoman: { fontSize: 13, fontWeight: '500', color: '#4C636A' },
    bubbleText: { fontSize: 15, color: '#1F2A2E' },
    bubbleLink: { color: '#0A6B61', fontWeight: '700' },
    next: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.md, padding: 14 },
    nextIcon: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#FFF8E2', alignItems: 'center', justifyContent: 'center' },
    nextSmall: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
    nextTitle: { fontSize: 18, lineHeight: 23, fontWeight: '800', color: '#FFFFFF' },
    startPill: { backgroundColor: '#F7C548', borderRadius: 16, paddingVertical: 9, paddingHorizontal: 16 },
    startText: { fontSize: 15, fontWeight: '800', color: '#3B2A00' },
    card: { backgroundColor: colors.card, borderRadius: radius.md, padding: 14, gap: 12 },
    label: { fontSize: 13, fontWeight: '700', color: colors.muted },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    cardTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    muted: { fontSize: 13, fontWeight: '400', color: colors.muted },
    chevron: { fontSize: 22, fontWeight: '600', color: colors.muted },
    half: { flex: 1, gap: 10 },
    halfHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    halfTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.text },
    tile: { flex: 1, minHeight: 72, borderRadius: radius.md, borderWidth: 1.5, paddingVertical: 10, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', gap: 3 },
    tileHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    tileTitle: { fontSize: 17, fontWeight: '800' },
    tileText: { fontSize: 13, fontWeight: '600', color: colors.text },
    medal: { flex: 1, alignItems: 'center', gap: 2 },
    heading: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 8 },
    medalName: { fontSize: 14, fontWeight: '600', color: colors.text },
    medalCount: { fontSize: 13, fontWeight: '800', color: colors.text, marginTop: 2 },
  }),
);
