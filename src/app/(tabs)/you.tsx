import { useFocusEffect, useRouter } from 'expo-router';
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { lang } from '@/languages';
import { playEffect } from '@/audio/speech';
import { Avatar } from '@/components/Avatar';
import { CatReaction, HomeCat } from '@/components/HomeCat';
import { SceneBanner, timeOfDay } from '@/components/learn/SceneBanner';
import { LanguageSheet } from '@/components/LanguageSheet';
import { LevelBadge } from '@/components/LevelBadge';
import { BubbleIcon, ChevronDownIcon, FlameIcon, GearIcon, ReviewIcon } from '@/components/LineIcons';
import { SkillBadge } from '@/components/SkillBadge';
import { ProgressBar, Screen, ScrollArea } from '@/components/ui';
import { APP_NAME, MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { ALL_LESSONS, PATTERNS, SECTIONS, sectionOfUnit, SKILL_INFO, SKILLS, unitOfLesson } from '@/content';
import { currentStreak, daysSinceActive, missionModesDone } from '@/data';
import { duePattern, REVIEW_LESSON_ID, REVIEW_SIZE } from '@/engine/buildLesson';
import { countStates, dailyWords, myWords } from '@/engine/words';
import { CONVERSATIONS } from '@/features/chat/data';
import { Medal, medalsOf } from '@/features/world/components/Medal';
import { CHAT_MEDALS } from '@/config/flags';
import { chatMedals } from '@/features/chat/engine/medals';
import { MISSIONS } from '@/features/world/data/missions';
import { localDate, refreshQueue } from '@/features/chat/engine/refresh';
import { useAccount } from '@/state/Account';
import { getLeaderboard, startOfWeek } from '@/data/cloud';
import { useApp } from '@/state/AppState';
import { CatMessage, pickCatMessage } from '@/state/catMessage';
import { currentLevel, levelStatuses, medalCounts } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

const MEOW_SOUND = require('../../../assets/sounds/meow.mp3');

/** How far the first card comes up over the scene (WaiWai peeks out from behind it) */
const OVERLAP = 18;

/** Daily practice: amber when something's waiting for you */
const DUE = '#F2A93B';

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
  const words = useMemo(() => {
    const c = countStates(myWords(progress));
    return { strong: c.strong, met: c.total - c.unseen, total: c.total };
  }, [progress]);

  const patterns = { met: PATTERNS.filter((p) => progress.lessons[p.lessonId]).length, total: PATTERNS.length };
  const streak = currentStreak(progress);
  // WaiWai has missed you if you've skipped a whole day (the same rule that ends a streak)
  const away = daysSinceActive(progress, world);
  const missed = away !== null && away >= 2;

  const nextLesson = ALL_LESSONS.find((l) => !progress.lessons[l.id] && isLessonUnlocked(l.id));
  const nextUnit = nextLesson ? unitOfLesson(nextLesson.id) : undefined;
  const session = nextLesson ? progress.sessions?.[nextLesson.id] : undefined;
  const openNext = () => (nextLesson ? router.push({ pathname: '/lesson/[id]', params: { id: nextLesson.id } }) : router.push('/world'));
  const section = (nextUnit && sectionOfUnit(nextUnit.id)) ?? SECTIONS[SECTIONS.length - 1];

  const daily = useMemo(() => dailyWords(progress), [progress]);
  const reviewCount = daily.mistakes.length;
  const strengthenCount = daily.strengthen.length;
  // daily practice also brings back a pattern you haven't practised for a day
  const patternDue = useMemo(() => !!duePattern(progress.lessons), [progress.lessons]);
  const anyDue = reviewCount + strengthenCount > 0 || patternDue;
  const refreshDue = refreshQueue(chat.conversations, CONVERSATIONS.filter((c) => !chatLockedBy(c)).map((c) => c.id), localDate()).ready;

  const levels = levelStatuses(progress, world, chat);
  const level = currentLevel(levels);
  const canDoDone = level.canDo.filter((c) => c.done).length;
  const badges = medalCounts(progress);
  // conversation medals: from World for now (Chat may award them too one day)
  // World's medals, and (with Chat medals) Chat's
  const won = [...MISSIONS.map((m) => medalsOf(missionModesDone(world.missions[m.id]))), ...(CHAT_MEDALS ? CONVERSATIONS.map((c) => chatMedals(chat.conversations[c.id])) : [])];
  const silver = won.filter((m) => m.silver).length;
  const gold = won.filter((m) => m.gold).length;
  const medalPlaces = won.length;

  // where you are on this week's leaderboard (all languages), when you're on it
  const [rank, setRank] = useState<number | null>(null);
  const onBoard = !!account.session && !!account.profile?.showOnLeaderboard;
  useFocusEffect(
    useCallback(() => {
      let live = true;
      if (onBoard)
        getLeaderboard('all', startOfWeek())
          .then((rows) => live && setRank(rows.find((r) => r.isMe)?.rank ?? null))
          .catch(() => {});
      return () => {
        live = false;
      };
    }, [onBoard]),
  );
  const accountLabel = account.session
    ? `Your account${account.profile ? `, ${account.profile.username}` : ''}. ${account.status === 'offline' ? 'Not connected: we’ll save when you’re back online' : account.status === 'syncing' ? 'Saving' : 'All saved'}`
    : 'Save your progress: sign in to keep it safe and use it on any device';
  // the refresh tile's ink: its purple, darker on a light page
  // a practice tile: amber while there's something to do, green once it's done
  const tile = (due: boolean) =>
    due
      ? { box: { backgroundColor: `${DUE}2E`, borderColor: `${DUE}B3` }, ink: colors.scheme === 'dark' ? '#FFC468' : '#8F5200' }
      : { box: { backgroundColor: colors.correctBg, borderColor: `${colors.correct}66` }, ink: colors.correct };
  const review = tile(anyDue);
  const refresh = tile(refreshDue.length > 0);
  const window = useWindowDimensions();
  const sceneWidth = Math.min(window.width, MAX_CONTENT_WIDTH);
  const sceneHeight = Math.min(sceneWidth * 0.775, 440);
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
  const [hello] = useState(() => new Animated.Value(1));
  const [message] = useState(() => hello.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }));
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
      // she says hello first, then what she has to tell you, on the same line
      hello.setValue(1);
      const swap = Animated.timing(hello, { toValue: 0, duration: 350, delay: 2000, useNativeDriver: false });
      swap.start();
      if (msg.kind === 'praise') updateSettings({ catPraised: msg.praiseId });
      return () => swap.stop();
    }, [updateSettings, hello]),
  );
  // good morning is for the morning, not the small hours
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? lang().greetings.morning : lang().greetings.hello;

  return (
    <Screen withBottomInset={false}>
      <ScrollArea contentContainerStyle={{ paddingBottom: 24, gap: 10 }} showsVerticalScrollIndicator={false}>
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
            {/* and a soft fade at the bottom, so the picture melts into the page */}
            <View pointerEvents="none" style={styles.fade}>
              <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 10 10">
                <Defs>
                  <LinearGradient id="you-fade" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset={0} stopColor={colors.bg} stopOpacity={0} />
                    <Stop offset={1} stopColor={colors.bg} stopOpacity={1} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={10} height={10} fill="url(#you-fade)" />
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
              {/* she says hello, and what's next: a tap starts it */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${missed ? 'I’ve missed you!' : catMsg.text} ${nextLesson ? `${session ? 'Continue' : 'Start'} your next lesson: ${nextLesson.title}` : 'You’ve finished every lesson so far. Go to World'}`}
                onPress={openNext}
                style={({ pressed }) => [styles.bubble, pressed && { opacity: 0.9 }]}
              >
                <View style={styles.bubbleTail} />
                <View style={styles.sayLine}>
                  <Animated.Text style={[styles.bubbleText, { opacity: message }]} numberOfLines={2}>
                    {missed ? 'I’ve missed you!' : catMsg.text}
                  </Animated.Text>
                  <Animated.Text style={[styles.greeting, styles.greetingOver, { opacity: hello }]} numberOfLines={1}>
                    {greeting.target}
                    <Text style={styles.greetingRoman}>{`  ${greeting.roman}`}</Text>
                  </Animated.Text>
                </View>
                <View style={styles.nextRow}>
                  <Text style={styles.nextTitle} numberOfLines={2}>
                    {nextLesson ? nextLesson.title : 'Try a conversation in World'}
                  </Text>
                  <View style={styles.startPill}>
                    <Text style={styles.startText}>{!nextLesson ? 'Go' : session ? 'Continue' : 'Start'}</Text>
                  </View>
                </View>
              </Pressable>
            </View>
          </SceneBanner>
        </View>

        <Card slim label={`${level.level.label} ${level.level.name}, ${level.level.material} badge, ${Math.round(level.progress * 100)}%, ${level.lessonsDone} of ${level.lessonsTotal} lessons, ${canDoDone} of ${level.canDo.length} can-dos. Open your ${lang().name} journey`} onPress={() => router.push('/journey')}>
          {/* the badge you're working towards and how far along you are; Journey has the whole path */}
          <View style={styles.row}>
            <LevelBadge label={level.level.label} color={level.level.color} progress={level.progress} earned={level.earned} size="sm" />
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
              {level.checkpointOpen && !level.earned && <Text style={styles.muted}>Checkpoint ready: earn your badge ›</Text>}
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>
        <Card slim>
          <Text style={styles.cardTitle} accessibilityRole="header">
            Daily practice
          </Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !anyDue }}
              accessibilityLabel={
                reviewCount > 0
                  ? `Review ${reviewCount} word${reviewCount === 1 ? '' : 's'}${reviewCount > REVIEW_SIZE ? `, ${REVIEW_SIZE} at a time` : ''}`
                  : strengthenCount > 0
                    ? `Make ${strengthenCount} word${strengthenCount === 1 ? '' : 's'} stronger${strengthenCount > REVIEW_SIZE ? `, ${REVIEW_SIZE} at a time` : ''}`
                    : patternDue
                      ? 'Practise a pattern'
                      : 'Review: all done for today'
              }
              disabled={!anyDue}
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: REVIEW_LESSON_ID } })}
              style={({ pressed }) => [styles.tile, review.box, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <View style={styles.tileHead}>
                <ReviewIcon color={review.ink} size={18} />
                <Text style={[styles.tileTitle, { color: review.ink }]}>Review</Text>
              </View>
              <Text style={[styles.tileText, !reviewCount && { color: review.ink }]} numberOfLines={1}>
                {reviewCount
                  ? `${reviewCount} word${reviewCount === 1 ? '' : 's'} to practise`
                  : strengthenCount
                    ? `${strengthenCount} to strengthen`
                    : patternDue
                      ? '1 pattern to practise'
                      : 'All done ✓'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: refreshDue.length === 0 }}
              accessibilityLabel={refreshDue.length ? `Refresh ${refreshDue.length} chat${refreshDue.length === 1 ? '' : 's'}` : 'Refresh: no chats due right now'}
              disabled={refreshDue.length === 0}
              onPress={() => router.push({ pathname: '/refresh/[id]', params: { id: refreshDue[0] } })}
              style={({ pressed }) => [styles.tile, refresh.box, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <View style={styles.tileHead}>
                <BubbleIcon color={refresh.ink} size={17} />
                <Text style={[styles.tileTitle, { color: refresh.ink }]}>Refresh</Text>
              </View>
              <Text style={[styles.tileText, !refreshDue.length && { color: refresh.ink }]} numberOfLines={1}>
                {refreshDue.length ? `${refreshDue.length} chat${refreshDue.length === 1 ? '' : 's'} to review` : 'All done ✓'}
              </Text>
            </Pressable>
          </View>
        </Card>
        <Card slim label={`My words: ${words.strong} strong, ${words.met} met, of ${words.total}. Open My Words`} onPress={() => router.push('/words')}>
          {/* every word in the course, to turn green */}
          <View style={styles.row}>
            <Text style={{ fontSize: 20 }}>🀄</Text>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.row}>
                <Text style={[styles.cardTitle, { flex: 1 }]}>My Words</Text>
                <Text style={styles.muted}>
                  {words.strong} strong · {words.met}/{words.total} met
                </Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <ProgressBar value={words.total ? words.strong / words.total : 0} color={colors.correct} />
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>
        <Card slim label={`My patterns: ${patterns.met} of ${patterns.total} met. Open My Patterns`} onPress={() => router.push('/patterns')}>
          {/* every sentence frame, to play with */}
          <View style={styles.row}>
            <Text style={{ fontSize: 20 }}>🧩</Text>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.row}>
                <Text style={[styles.cardTitle, { flex: 1 }]}>My Patterns</Text>
                <Text style={styles.muted}>
                  {patterns.met}/{patterns.total} met
                </Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <ProgressBar value={patterns.total ? patterns.met / patterns.total : 0} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>
        <View style={[styles.row, { alignItems: 'stretch' }]}>
          <Card
            half
            label={`Skill badges, ${badges.won} of ${badges.total}, won on Learn. ${SKILLS.map((k) => `${SKILL_INFO[k].label} ${badges.bySkill[k]} of ${badges.perSkill}`).join(', ')}. Open your ${lang().name} journey`}
            onPress={() => router.push('/journey')}
          >
            <View style={styles.halfHead}>
              <Text style={styles.halfTitle} numberOfLines={1}>
                Skill badges
              </Text>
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
            label={`Conversation medals, ${silver + gold} of ${medalPlaces * 2}, won in ${CHAT_MEDALS ? 'World and Chat' : 'World'}. Silver for independent messaging, ${silver} of ${medalPlaces}. Gold for independent speaking, ${gold} of ${medalPlaces}. Open World`}
            onPress={() => router.push('/world')}
          >
            <View style={styles.halfHead}>
              <Text style={styles.halfTitle} numberOfLines={1}>
                Medals
              </Text>
              <Text style={styles.muted}>
                {silver + gold}/{medalPlaces * 2} ›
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
        <Card
          slim
          label={`Leaderboard${onBoard && rank ? `: you're number ${rank} this week` : ''}. See how your badges and medals compare`}
          onPress={() => router.push('/leaderboard')}
        >
          <View style={styles.row}>
            <Text style={{ fontSize: 20 }}>👑</Text>
            <Text style={[styles.cardTitle, { flex: 1 }]}>Leaderboard</Text>
            {onBoard && account.profile && (
              <View style={styles.myRank}>
                <Avatar id={account.profile.avatar} username={account.profile.username} size={28} />
                <Text style={styles.myRankText}>{rank ? `#${rank} this week` : 'Not ranked yet'}</Text>
              </View>
            )}
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>
      </ScrollArea>
      <LanguageSheet visible={choosing} onClose={() => setChoosing(false)} returnTo="/you" />
    </Screen>
  );
}

/** One block on the page; a button when the whole block opens something */
function Card({ children, onPress, label, half, slim }: { children: ReactNode; onPress?: () => void; label?: string; /** one of two side by side */ half?: boolean; /** less padding */ slim?: boolean }) {
  const styles = useStyles();
  if (!onPress) return <View style={[styles.card, half && styles.half, slim && styles.slim]}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.card, half && styles.half, slim && styles.slim, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    // the first card comes up over its bottom edge
    scene: { marginBottom: -OVERLAP - 12 },
    shade: { position: 'absolute', left: 0, right: 0, top: 0, height: 120 },
    fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 110 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
    face: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: '#FFF3DF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    // always on a picture, so the same in the light and dark themes
    name: { fontSize: 19, fontWeight: '800', color: '#FFFFFF', textShadowColor: 'rgba(0, 0, 0, 0.45)', textShadowRadius: 6 },
    // a pill, so it reads as something to tap
    learning: { flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-start', height: 28, marginTop: 3, paddingLeft: 10, paddingRight: 7, borderRadius: 14, backgroundColor: 'rgba(9, 32, 40, 0.62)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.35)' },
    learningText: { flexShrink: 1, fontSize: 14, fontWeight: '600', color: '#FFFFFF', textShadowColor: 'rgba(0, 0, 0, 0.45)', textShadowRadius: 6 },
    myRank: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    myRankText: { fontSize: 14, fontWeight: '800', color: colors.primaryText },
    chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 40, borderRadius: 20, paddingHorizontal: 12, backgroundColor: 'rgba(9, 32, 40, 0.62)' },
    chipText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
    gear: { width: 40, paddingHorizontal: 0 },
    catRow: { position: 'absolute', left: 16, right: 16, bottom: OVERLAP - 4, flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
    // always on a picture, so the same in the light and dark themes
    // the same cream paper as the characters' speech in World
    bubble: { flex: 1, marginBottom: 14, backgroundColor: '#FFF6E3', borderWidth: 1.5, borderColor: '#E7CFA2', borderRadius: radius.md, paddingTop: 6, paddingBottom: 7, paddingHorizontal: 12, boxShadow: '0px 4px 12px rgba(4, 20, 28, 0.32)' },
    bubbleTail: { position: 'absolute', left: -7.5, bottom: 18, width: 13, height: 13, backgroundColor: '#FFF6E3', borderLeftWidth: 1.5, borderBottomWidth: 1.5, borderColor: '#E7CFA2', transform: [{ rotate: '45deg' }] },
    greeting: { fontSize: 17, lineHeight: 22, fontWeight: '800', color: '#2E2A28' },
    // the hello and her message share a line: the message waits underneath till the hello fades
    sayLine: { minHeight: 22, justifyContent: 'center' },
    greetingOver: { position: 'absolute', left: 0, right: 0, top: 0 },
    greetingRoman: { fontSize: 13, fontWeight: '500', color: '#6A5D50' },
    bubbleText: { fontSize: 13.5, lineHeight: 18, color: '#6A5D50' },
    nextRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, paddingTop: 5, borderTopWidth: 1, borderTopColor: '#E7CFA2' },
    nextTitle: { flex: 1, fontSize: 15, lineHeight: 19, fontWeight: '800', color: '#2E2A28' },
    startPill: { backgroundColor: '#F7C548', borderRadius: 14, paddingVertical: 5, paddingHorizontal: 12 },
    startText: { fontSize: 14, fontWeight: '800', color: '#3B2A00' },
    card: { backgroundColor: colors.card, borderRadius: radius.md, padding: 14, gap: 12 },
    slim: { paddingVertical: 10, gap: 8 },
    label: { fontSize: 13, fontWeight: '700', color: colors.muted },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    cardTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    muted: { fontSize: 13, fontWeight: '400', color: colors.muted },
    chevron: { fontSize: 22, fontWeight: '600', color: colors.muted },
    half: { flex: 1, gap: 8, paddingVertical: 10 },
    halfHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    halfTitle: { flex: 1, fontSize: 14, fontWeight: '800', color: colors.text },
    tile: { flex: 1, minHeight: 54, borderRadius: radius.md, borderWidth: 1.5, paddingVertical: 6, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', gap: 3 },
    tileHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    tileTitle: { fontSize: 16, fontWeight: '800' },
    tileText: { fontSize: 13, fontWeight: '600', color: colors.text },
    medal: { flex: 1, alignItems: 'center', gap: 2 },
    medalName: { fontSize: 14, fontWeight: '600', color: colors.text },
    medalCount: { fontSize: 13, fontWeight: '800', color: colors.text, marginTop: 2 },
  }),
);
