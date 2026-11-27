import { useLocalSearchParams, useRouter } from 'expo-router';
import { HOME, useGoBack } from '@/navigation';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ExerciseResult, ExerciseView } from '@/components/exercises';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { Mascot } from '@/components/Mascot';
import { Button, ProgressBar, Screen, ScrollArea, TintContext } from '@/components/ui';
import { radius } from '@/config/brand';
import { ALL_LESSONS, CHECKPOINT_PASS, COURSE, getLesson, Lesson, levelOfCheckpoint, parseSkillChallenge, SECTIONS, SKILL_INFO, SKILL_PASS, unitOfLesson } from '@/content';
import { lessonSound } from '@/audio/sfx';
import { stopSpeaking } from '@/audio/speech';
import { WordResult, xpForAttempt } from '@/data';
import { buildCheckpoint, buildLesson, buildReview, buildSkillChallenge, Exercise, exerciseWordIds, isGraded, retryCopy, REVIEW_LESSON_ID } from '@/engine/buildLesson';
import { metWordIds, reviewWordIds } from '@/engine/review';
import { ChatLinkCard } from '@/features/chat/components/ChatLinkCard';
import { conversationsForUnit } from '@/features/chat/data';
import { useReducedMotion } from '@/features/world/components/anim';
import { Burst } from '@/features/world/components/Burst';
import { MissionLinkCard } from '@/features/world/components/MissionLinkCard';
import { missionsForLesson } from '@/features/world/data/missions';
import { useApp } from '@/state/AppState';
import { sectionSkills } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

/** The mistakes review, shown like a lesson (its exercises come from buildReview) */
const REVIEW_LESSON: Lesson = { id: REVIEW_LESSON_ID, title: 'Mistakes review', newWords: [], sentences: [], isReview: true };

export default function LessonScreen() {
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  // /lesson/review is the mistakes review: built from the words you've got wrong
  const isReview = id === REVIEW_LESSON_ID;
  // /lesson/exam-a1-1 is a level's checkpoint: an exam over the whole level
  const level = levelOfCheckpoint(id ?? '');
  const levelUnits = level ? SECTIONS.filter((sec) => level.sectionIds.includes(sec.id)).flatMap((sec) => sec.unitIds) : [];
  // /lesson/skill-s1-listening is a section's skill challenge (Listening, Speaking or Reading)
  const challenge = parseSkillChallenge(id ?? '');
  const challengeSection = challenge ? SECTIONS.find((sec) => sec.id === challenge.sectionId) : undefined;
  const skill = challenge && challengeSection ? SKILL_INFO[challenge.skill] : undefined;
  const lesson: Lesson | undefined = isReview
    ? REVIEW_LESSON
    : level
      ? { id: id!, title: `${level.label} checkpoint`, newWords: [], sentences: [] }
      : skill && challengeSection
        ? { id: id!, title: `${skill.label} challenge · ${challengeSection.title}`, newWords: [], sentences: [] }
        : getLesson(id ?? '');
  const { recordAttempt, world, progress, chat } = useApp();
  // World missions this lesson prepares you for, offered when it's finished
  const linkedMissions = lesson ? missionsForLesson(lesson.id) : [];
  // Chat conversations that open when this lesson finishes its unit
  const unit = lesson && !isReview && !level && !skill ? unitOfLesson(lesson.id) : undefined;
  const finishesUnit = !!unit && unit.lessons.every((l) => l.id === lesson?.id || progress.lessons[l.id]);
  const linkedChats = unit && finishesUnit ? conversationsForUnit(unit.id) : [];

  // built once when the screen opens (progress changes as you finish, which mustn't rebuild it)
  const [queue, setQueue] = useState<Exercise[]>(() =>
    isReview
      ? buildReview(reviewWordIds(progress), metWordIds(progress))
      : level
        ? buildCheckpoint(levelUnits, ALL_LESSONS)
        : challenge && challengeSection
          ? buildSkillChallenge(challenge.skill, challengeSection.unitIds, ALL_LESSONS)
          : lesson
          ? buildLesson(lesson)
          : [],
  );
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<ExerciseResult | null>(null);
  const [finished, setFinished] = useState<null | { xp: number; accuracy: number }>(null);

  const startedAt = useRef(new Date().toISOString());
  const firstTry = useRef({ correct: 0, graded: 0 });
  const retried = useRef(new Set<string>());
  const wordResults = useRef<Record<string, WordResult>>({});
  /** Right answers in a row, for the streak chime and "🔥 3 in a row!" */
  const streak = useRef(0);
  const [shownStreak, setShownStreak] = useState(0);
  const colors = useColors();
  const reduced = useReducedMotion();
  // the lesson wears its unit's colour, like its banner on Learn
  const tint = level?.color ?? challengeSection?.color ?? unit?.color ?? colors.primary;
  const unitNumber = unit ? COURSE.indexOf(unit) + 1 : 0;

  if (lesson && queue.length === 0) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <Mascot mood="cheer" size={150} />
        </View>
        <Text style={styles.big}>{isReview ? 'Nothing to review' : 'Nothing here yet'}</Text>
        <Text style={styles.sub}>{isReview ? 'Words you get wrong will show up here for extra practice.' : 'There isn’t enough in this section to make this yet.'}</Text>
        <Button label="Back" onPress={goBack} />
      </Screen>
    );
  }

  if (!lesson) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Text style={styles.big}>Lesson not found</Text>
        <Button label="Back to course" onPress={() => router.replace(HOME)} />
      </Screen>
    );
  }

  const current = queue[index];

  const finish = async () => {
    const { correct, graded } = firstTry.current;
    const xp = xpForAttempt(correct, graded);
    await recordAttempt({
      lessonId: lesson.id,
      startedAt: startedAt.current,
      finishedAt: new Date().toISOString(),
      xpEarned: xp,
      correctFirstTry: correct,
      totalGraded: graded,
      wordResults: wordResults.current,
    });
    lessonSound('complete');
    setFinished({ xp, accuracy: graded ? correct / graded : 1 });
  };

  const advance = () => {
    setFeedback(null);
    if (index + 1 >= queue.length) void finish();
    else setIndex(index + 1);
  };

  const handleResult = (r: ExerciseResult) => {
    const isRetry = retried.current.has(current.id);
    if (isGraded(current)) {
      if (!isRetry) {
        firstTry.current.graded += 1;
        // right with a hint shows as right, but a challenge only scores what you managed on your own
        if (r.correct && !r.assisted) firstTry.current.correct += 1;
      }
      for (const w of exerciseWordIds(current)) {
        const prev = wordResults.current[w] ?? { correct: 0, wrong: 0 };
        wordResults.current[w] = r.correct ? { ...prev, correct: prev.correct + 1 } : { ...prev, wrong: prev.wrong + 1 };
      }
    }
    // a challenge is a short test: what you miss goes on the mistakes list instead of being asked again
    if (!r.correct && !isRetry && !challenge) {
      // Ask it again at the end, like a real tutor would
      const copy = retryCopy(current);
      retried.current.add(copy.id);
      setQueue((q) => [...q, copy]);
    }
    if (r.silent) return advance();
    // a chime (brighter on a streak) or a soft bonk
    streak.current = r.correct ? streak.current + 1 : 0;
    setShownStreak(streak.current);
    lessonSound(!r.correct ? 'wrong' : STREAK_AT.includes(streak.current) ? 'streak' : 'correct');
    setFeedback(r);
  };

  const quit = () => {
    stopSpeaking();
    goBack();
  };

  /** A skill challenge again, with a fresh set of questions */
  const restart = () => {
    if (!challenge || !challengeSection) return;
    startedAt.current = new Date().toISOString();
    firstTry.current = { correct: 0, graded: 0 };
    retried.current = new Set();
    wordResults.current = {};
    streak.current = 0;
    setShownStreak(0);
    setQueue(buildSkillChallenge(challenge.skill, challengeSection.unitIds, ALL_LESSONS));
    setIndex(0);
    setFeedback(null);
    setFinished(null);
  };

  if (finished) {
    return (
      <Screen>
        <ScrollArea contentContainerStyle={styles.doneBody} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center' }}>
            <Mascot mood="cheer" size={linkedMissions.length || linkedChats.length ? 130 : 170} />
            {/* a burst of sparkles in the unit's colours */}
            <Burst reduced={reduced} count={18} radius={140} colors={[tint, colors.gold, colors.correct, tint, '#FFFFFF']} />
          </View>
          <Text style={styles.big}>
            {skill
              ? finished.accuracy >= SKILL_PASS
                ? `${skill.icon} ${skill.label} passed!`
                : 'Good practice!'
              : level
              ? finished.accuracy >= CHECKPOINT_PASS
                ? `${level.label} badge earned!`
                : 'Nearly there!'
              : isReview
                ? 'Review complete!'
                : 'Lesson complete!'}
          </Text>
          {level && (
            <Text style={styles.sub}>
              {finished.accuracy >= CHECKPOINT_PASS
                ? `You passed the ${level.label} checkpoint. Your Cantonese is coming along!`
                : `You need ${Math.round(CHECKPOINT_PASS * 100)}% to earn the ${level.label} badge. Have another look at the lessons, then try again.`}
            </Text>
          )}
          {skill && challenge && challengeSection && (
            <ChallengeSummary
              skill={challenge.skill}
              label={skill.label}
              passed={finished.accuracy >= SKILL_PASS}
              mastered={sectionSkills(progress, challengeSection.id).mastered}
              all={sectionSkills(progress, challengeSection.id).all}
            />
          )}
          <Text style={styles.sub}>{lesson.title}</Text>
          {isReview && <Text style={styles.sub}>{reviewLeftText(reviewWordIds(progress).length)}</Text>}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>+{finished.xp}</Text>
              <Text style={styles.statLabel}>XP</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{Math.round(finished.accuracy * 100)}%</Text>
              <Text style={styles.statLabel}>{skill ? (challenge?.skill === 'speaking' ? 'Said on your own' : 'Right on your own') : 'First-try accuracy'}</Text>
            </View>
          </View>
          {linkedMissions.map((m) => (
            <MissionLinkCard
              key={m.id}
              mission={m}
              heading="New conversation ready"
              done={!!world.missions[m.id]}
              onGo={(locationId) => router.replace({ pathname: '/place/[id]', params: { id: locationId, talk: '1' } })}
            />
          ))}
          {linkedChats.map((c) => (
            <ChatLinkCard
              key={c.id}
              conv={c}
              done={!!chat.conversations[c.id]}
              onGo={() => router.replace({ pathname: '/chat/[id]', params: { id: c.id } })}
            />
          ))}
          {skill && finished.accuracy < SKILL_PASS && (
            <Button label="Try again" onPress={restart} />
          )}
          <Button
            label="Continue"
            variant={linkedMissions.length || linkedChats.length || (skill && finished.accuracy < SKILL_PASS) ? 'secondary' : undefined}
            onPress={goBack}
          />
        </ScrollArea>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable accessibilityLabel="Quit lesson" onPress={quit} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.topLabels}>
            <Text style={[styles.unitLabel, { color: tint }]} numberOfLines={1}>
              {unit ? `Unit ${unitNumber} · ${unit.title}` : level ? `${level.label} checkpoint · ${level.name}` : skill ? `${skill.icon} ${lesson.title}` : lesson.title}
            </Text>
            <Text style={styles.count}>
              {Math.min(index + 1, queue.length)} / {queue.length}
            </Text>
          </View>
          {/* the bar fills a row, so it gets one of its own under the labels */}
          <View style={{ flexDirection: 'row' }}>
            <ProgressBar value={index / queue.length} color={tint} />
          </View>
        </View>
      </View>

      <TintContext.Provider value={tint}>
        <FadeIn key={current.id}>
          <ExerciseView ex={current} locked={!!feedback} onResult={handleResult} />
        </FadeIn>
      </TintContext.Provider>

      {feedback && (
        <FeedbackSheet
          result={feedback}
          extraNote={feedback.note ?? (feedback.correct && current.type === 'match-pairs' ? feedback.solution : undefined)}
          streak={shownStreak}
          onContinue={advance}
          autoAdvanceMs={AUTO_ADVANCE_MS}
        />
      )}
    </Screen>
  );
}

/** Under a skill challenge's result: the pass mark, what the score means, and section mastery */
function ChallengeSummary({ skill, label, passed, mastered, all }: { skill: string; label: string; passed: boolean; mastered: boolean; all: boolean }) {
  const styles = useStyles();
  return (
    <>
      <Text style={styles.sub}>
        {passed
          ? `You passed the ${label} challenge for this section.`
          : `You need ${Math.round(SKILL_PASS * 100)}% to pass. Anything you missed is now on your mistakes review.`}
      </Text>
      {skill === 'speaking' && (
        <Text style={styles.small}>This is an automatic check that your Cantonese was recognised, not a pronunciation score.</Text>
      )}
      {passed && mastered && <Text style={styles.mastered}>{all ? '🏅 Section mastered, Reading too!' : '🏅 Section mastered: Listening and Speaking passed'}</Text>}
    </>
  );
}

/** After a mistakes review: what's left on the list */
function reviewLeftText(left: number): string {
  if (!left) return 'Your review list is clear. 好叻！';
  return `${left} word${left === 1 ? '' : 's'} still to review. Words leave the list after two good sessions.`;
}

/** Right answers in a row that get the brighter streak chime */
const STREAK_AT = [3, 5, 10, 15, 20];

/** How long a correct answer's "Well done!" shows before moving on */
const AUTO_ADVANCE_MS = 2000;

/** Each new exercise fades and slides in gently */
function FadeIn({ children }: { children: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [v]);
  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: v,
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  topLabels: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  unitLabel: { flex: 1, fontSize: 13, fontWeight: '800' },
  count: { fontSize: 13, fontWeight: '700', color: colors.muted },
  doneBody: { flexGrow: 1, justifyContent: 'center', gap: 18, paddingVertical: 20 },
  close: { fontSize: 24, color: colors.muted, fontWeight: '700' },
  big: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center' },
  sub: { fontSize: 17, color: colors.muted, textAlign: 'center' },
  small: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  mastered: { fontSize: 17, fontWeight: '800', color: colors.gold, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 26, fontWeight: '800', color: colors.primaryText },
  statLabel: { fontSize: 13, color: colors.muted, marginTop: 2 },
  }),
);
