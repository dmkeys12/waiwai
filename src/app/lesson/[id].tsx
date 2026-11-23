import { useLocalSearchParams, useRouter } from 'expo-router';
import { HOME, useGoBack } from '@/navigation';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ExerciseResult, ExerciseView } from '@/components/exercises';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { Mascot } from '@/components/Mascot';
import { Button, ProgressBar, Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { getLesson, Lesson, unitOfLesson } from '@/content';
import { stopSpeaking } from '@/audio/speech';
import { WordResult, xpForAttempt } from '@/data';
import { buildLesson, buildReview, Exercise, exerciseWordIds, isGraded, retryCopy, REVIEW_LESSON_ID } from '@/engine/buildLesson';
import { metWordIds, reviewWordIds } from '@/engine/review';
import { ChatLinkCard } from '@/features/chat/components/ChatLinkCard';
import { conversationsForUnit } from '@/features/chat/data';
import { MissionLinkCard } from '@/features/world/components/MissionLinkCard';
import { missionsForLesson } from '@/features/world/data/missions';
import { useApp } from '@/state/AppState';
import { makeStyles } from '@/state/theme';

/** The mistakes review, shown like a lesson (its exercises come from buildReview) */
const REVIEW_LESSON: Lesson = { id: REVIEW_LESSON_ID, title: 'Mistakes review', newWords: [], sentences: [], isReview: true };

export default function LessonScreen() {
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  // /lesson/review is the mistakes review: built from the words you've got wrong
  const isReview = id === REVIEW_LESSON_ID;
  const lesson = isReview ? REVIEW_LESSON : getLesson(id ?? '');
  const { recordAttempt, world, progress, chat } = useApp();
  // World missions this lesson prepares you for, offered when it's finished
  const linkedMissions = lesson ? missionsForLesson(lesson.id) : [];
  // Chat conversations that open when this lesson finishes its unit
  const unit = lesson && !isReview ? unitOfLesson(lesson.id) : undefined;
  const finishesUnit = !!unit && unit.lessons.every((l) => l.id === lesson?.id || progress.lessons[l.id]);
  const linkedChats = unit && finishesUnit ? conversationsForUnit(unit.id) : [];

  // built once when the screen opens (progress changes as you finish, which mustn't rebuild it)
  const [queue, setQueue] = useState<Exercise[]>(() =>
    isReview ? buildReview(reviewWordIds(progress), metWordIds(progress)) : lesson ? buildLesson(lesson) : [],
  );
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<ExerciseResult | null>(null);
  const [finished, setFinished] = useState<null | { xp: number; accuracy: number }>(null);

  const startedAt = useRef(new Date().toISOString());
  const firstTry = useRef({ correct: 0, graded: 0 });
  const retried = useRef(new Set<string>());
  const wordResults = useRef<Record<string, WordResult>>({});

  if (lesson && queue.length === 0) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <Mascot mood="cheer" size={150} />
        </View>
        <Text style={styles.big}>Nothing to review</Text>
        <Text style={styles.sub}>Words you get wrong will show up here for extra practice.</Text>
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
        if (r.correct) firstTry.current.correct += 1;
      }
      for (const w of exerciseWordIds(current)) {
        const prev = wordResults.current[w] ?? { correct: 0, wrong: 0 };
        wordResults.current[w] = r.correct ? { ...prev, correct: prev.correct + 1 } : { ...prev, wrong: prev.wrong + 1 };
      }
    }
    if (!r.correct && !isRetry) {
      // Ask it again at the end, like a real tutor would
      const copy = retryCopy(current);
      retried.current.add(copy.id);
      setQueue((q) => [...q, copy]);
    }
    if (r.silent) advance();
    else setFeedback(r);
  };

  const quit = () => {
    stopSpeaking();
    goBack();
  };

  if (finished) {
    return (
      <Screen>
        <ScrollArea contentContainerStyle={styles.doneBody} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center' }}>
            <Mascot mood="cheer" size={linkedMissions.length || linkedChats.length ? 130 : 170} />
          </View>
          <Text style={styles.big}>{isReview ? 'Review complete!' : 'Lesson complete!'}</Text>
          <Text style={styles.sub}>{lesson.title}</Text>
          {isReview && <Text style={styles.sub}>{reviewLeftText(reviewWordIds(progress).length)}</Text>}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>+{finished.xp}</Text>
              <Text style={styles.statLabel}>XP</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{Math.round(finished.accuracy * 100)}%</Text>
              <Text style={styles.statLabel}>First-try accuracy</Text>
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
          <Button label="Continue" variant={linkedMissions.length || linkedChats.length ? 'secondary' : undefined} onPress={goBack} />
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
        <ProgressBar value={index / queue.length} />
      </View>

      <FadeIn key={current.id}>
        <ExerciseView ex={current} locked={!!feedback} onResult={handleResult} />
      </FadeIn>

      {feedback && (
        <FeedbackSheet
          result={feedback}
          extraNote={feedback.correct && current.type === 'match-pairs' ? feedback.solution : undefined}
          onContinue={advance}
          autoAdvanceMs={AUTO_ADVANCE_MS}
        />
      )}
    </Screen>
  );
}

/** After a mistakes review: what's left on the list */
function reviewLeftText(left: number): string {
  if (!left) return 'Your review list is clear. 好叻！';
  return `${left} word${left === 1 ? '' : 's'} still to review. Words leave the list after two good sessions.`;
}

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
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  doneBody: { flexGrow: 1, justifyContent: 'center', gap: 18, paddingVertical: 20 },
  close: { fontSize: 24, color: colors.muted, fontWeight: '700' },
  big: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center' },
  sub: { fontSize: 17, color: colors.muted, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 26, fontWeight: '800', color: colors.primaryText },
  statLabel: { fontSize: 13, color: colors.muted, marginTop: 2 },
  }),
);
