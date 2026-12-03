import { useFocusEffect, useRouter } from 'expo-router';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { lang } from '@/languages';
import { playEffect } from '@/audio/speech';
import { Avatar } from '@/components/Avatar';
import { CatReaction, HomeCat } from '@/components/HomeCat';
import { IconArt } from '@/components/IconArt';
import { solid } from '@/components/learn/colour';
import { SceneBanner, timeOfDay } from '@/components/learn/SceneBanner';
import { LanguagePicker } from '@/components/LanguagePicker';
import { LevelPath } from '@/components/LevelPath';
import { FlameIcon, GearIcon, ReviewIcon } from '@/components/LineIcons';
import { SkillBadge } from '@/components/SkillBadge';
import { BookIcon, MapIcon } from '@/components/TabIcons';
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

/**
 * You: WaiWai in the place your section is set in, at the time of day it is now, then your next lesson, what's
 * due for review, and how you're getting on (your badge and medals; Journey has the detail).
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

  const window = useWindowDimensions();
  const sceneWidth = Math.min(window.width, MAX_CONTENT_WIDTH);
  const sceneHeight = Math.min(sceneWidth * 0.78, 440);
  const [time, setTime] = useState(() => timeOfDay());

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
            <View style={styles.top}>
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

        <LanguagePicker />

        {/* only when there's something to go over */}
        {(reviewCount > 0 || refreshDue.length > 0) && (
          <Card tight>
            {reviewCount > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Review ${reviewCount} word${reviewCount === 1 ? '' : 's'}${reviewCount > REVIEW_SIZE ? `, ${REVIEW_SIZE} at a time` : ''}`}
                onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: REVIEW_LESSON_ID } })}
                style={({ pressed }) => [styles.reviewRow, pressed && { opacity: 0.7 }]}
              >
                <View style={styles.reviewIcon}>
                  <ReviewIcon color={colors.primaryText} />
                </View>
                <Text style={styles.reviewText}>
                  {reviewCount} word{reviewCount === 1 ? '' : 's'} to practise
                </Text>
                <Text style={styles.link}>Review ›</Text>
              </Pressable>
            )}
            {refreshDue.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Refresh ${refreshDue.length} chat${refreshDue.length === 1 ? '' : 's'}`}
                onPress={() => router.push({ pathname: '/refresh/[id]', params: { id: refreshDue[0] } })}
                style={({ pressed }) => [styles.reviewRow, pressed && { opacity: 0.7 }]}
              >
                <View style={styles.reviewIcon}>
                  <Text style={{ fontSize: 18 }}>⏰</Text>
                </View>
                <Text style={styles.reviewText}>
                  {refreshDue.length} chat{refreshDue.length === 1 ? '' : 's'} due a refresh
                </Text>
                <Text style={styles.link}>Refresh ›</Text>
              </Pressable>
            )}
          </Card>
        )}

        <Card label={`${level.level.label} ${level.level.name}, ${level.level.material} badge, ${Math.round(level.progress * 100)}%. Open your ${lang().name} journey`} onPress={() => router.push('/journey')}>
          {/* the path from Stone to Jade, then how far along you are with the badge you're on */}
          <LevelPath statuses={levels} currentId={level.level.id} />
          <View style={{ gap: 6 }}>
            <View style={styles.row}>
              <Text style={[styles.cardTitle, { flex: 1 }]}>
                {level.level.label} · {level.level.name}
              </Text>
              <Text style={styles.cardTitle}>{level.earned ? '✓' : `${Math.round(level.progress * 100)}%`}</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <ProgressBar value={level.earned ? 1 : level.progress} color={level.level.color} />
            </View>
            <Text style={styles.muted}>
              {level.checkpointOpen && !level.earned ? 'Checkpoint ready: earn your badge ›' : `${level.lessonsDone}/${level.lessonsTotal} lessons · ${canDoDone}/${level.canDo.length} can-dos ›`}
            </Text>
          </View>
        </Card>

        <Text style={styles.heading} accessibilityRole="header">
          Achievements
        </Text>

        <Card
          label={`Skill badges, ${badges.won} of ${badges.total}, won on Learn. ${SKILLS.map((k) => `${SKILL_INFO[k].label} ${badges.bySkill[k]} of ${badges.perSkill}`).join(', ')}. Open your ${lang().name} journey`}
          onPress={() => router.push('/journey')}
        >
          <View style={styles.row}>
            <BookIcon color={colors.primaryText} size={20} />
            <Text style={[styles.cardTitle, { flex: 1 }]}>Skill badges</Text>
            <Text style={styles.muted}>
              {badges.won}/{badges.total} ›
            </Text>
          </View>
          <View style={styles.row}>
            {SKILLS.map((k) => (
              <View key={k} style={styles.medal}>
                <SkillBadge skill={k} won={badges.bySkill[k] > 0} size={48} />
                <Text style={styles.medalCount}>
                  {badges.bySkill[k]}/{badges.perSkill}
                </Text>
                <Text style={styles.muted}>{SKILL_INFO[k].label}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card
          label={`Conversation medals, ${silver + gold} of ${MISSIONS.length * 2}, won in World. Silver for independent messaging, ${silver} of ${MISSIONS.length}. Gold for independent speaking, ${gold} of ${MISSIONS.length}. Open World`}
          onPress={() => router.push('/world')}
        >
          <View style={styles.row}>
            <MapIcon color={colors.primaryText} size={20} />
            <Text style={[styles.cardTitle, { flex: 1 }]}>Conversation medals</Text>
            <Text style={styles.muted}>
              {silver + gold}/{MISSIONS.length * 2} ›
            </Text>
          </View>
          <View style={styles.row}>
            <View style={styles.medal}>
              <Medal kind="silver" won={silver > 0} size={48} />
              <Text style={styles.medalCount}>
                {silver}/{MISSIONS.length}
              </Text>
              <Text style={styles.medalName}>Silver medals</Text>
              <Text style={styles.muted}>Independent messaging</Text>
            </View>
            <View style={styles.medal}>
              <Medal kind="gold" won={gold > 0} size={48} />
              <Text style={styles.medalCount}>
                {gold}/{MISSIONS.length}
              </Text>
              <Text style={[styles.medalName, { color: colors.gold }]}>Gold medals</Text>
              <Text style={styles.muted}>Independent speaking</Text>
            </View>
          </View>
        </Card>

        <Card label={`Leaderboard: see how your ${lang().name} badges and medals compare`} onPress={() => router.push('/leaderboard')}>
          <View style={styles.row}>
            <Text style={{ fontSize: 20 }}>🏆</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.cardTitle}>Leaderboard</Text>
              <Text style={styles.muted}>See how your badges and medals compare</Text>
            </View>
            <Text style={styles.muted}>›</Text>
          </View>
        </Card>

        <Card
          label={account.session ? `Your account${account.profile ? `, ${account.profile.username}` : ''}. ${account.status === 'saved' ? 'All saved' : ''}` : 'Save your progress: sign in'}
          onPress={() => router.push('/account')}
        >
          <View style={styles.row}>
            {account.profile ? <Avatar id={account.profile.avatar} username={account.profile.username} size={40} /> : <Text style={{ fontSize: 20 }}>{account.session ? '☁️' : '💾'}</Text>}
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.cardTitle}>{account.session ? (account.profile?.username ?? 'Your account') : 'Save your progress'}</Text>
              <Text style={styles.muted}>
                {!account.session
                  ? 'Sign in to keep it safe and use it on any device'
                  : account.status === 'syncing'
                    ? 'Saving…'
                    : account.status === 'offline'
                      ? 'Not connected: we’ll save when you’re back online'
                      : 'Signed in · All saved'}
              </Text>
            </View>
            <Text style={styles.muted}>›</Text>
          </View>
        </Card>
      </ScrollArea>
    </Screen>
  );
}

/** One block on the page; a button when the whole block opens something */
function Card({ children, onPress, label, tight }: { children: ReactNode; onPress?: () => void; label?: string; /** rows with their own height, so less padding */ tight?: boolean }) {
  const styles = useStyles();
  if (!onPress) return <View style={[styles.card, tight && { paddingVertical: 4, gap: 0 }]}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    // the first card comes up over its bottom edge
    scene: { marginBottom: -OVERLAP - 12 },
    top: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, padding: 12 },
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
    reviewRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
    reviewIcon: { width: 28, alignItems: 'center' },
    reviewText: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
    link: { fontSize: 15, fontWeight: '800', color: colors.primaryText },
    medal: { flex: 1, alignItems: 'center', gap: 2 },
    heading: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 8 },
    medalName: { fontSize: 14, fontWeight: '600', color: colors.text },
    medalCount: { fontSize: 15, fontWeight: '800', color: colors.text, marginTop: 4 },
  }),
);
