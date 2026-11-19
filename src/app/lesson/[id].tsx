import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ExerciseResult, ExerciseView } from '@/components/exercises';
import { Button, ProgressBar, Screen } from '@/components/ui';
import { colors, radius } from '@/config/brand';
import { getLesson } from '@/content';
import { stopSpeaking } from '@/audio/speech';
import { WordResult, xpForAttempt } from '@/data';
import { buildLesson, Exercise, exerciseWordIds, isGraded, retryCopy } from '@/engine/buildLesson';
import { useApp } from '@/state/AppState';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const lesson = getLesson(id ?? '');
  const { recordAttempt } = useApp();

  const initial = useMemo(() => (lesson ? buildLesson(lesson) : []), [lesson]);
  const [queue, setQueue] = useState<Exercise[]>(initial);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<ExerciseResult | null>(null);
  const [finished, setFinished] = useState<null | { xp: number; accuracy: number }>(null);

  const startedAt = useRef(new Date().toISOString());
  const firstTry = useRef({ correct: 0, graded: 0 });
  const retried = useRef(new Set<string>());
  const wordResults = useRef<Record<string, WordResult>>({});

  if (!lesson) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Text style={styles.big}>Lesson not found</Text>
        <Button label="Back to course" onPress={() => router.replace('/')} />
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
    router.back();
  };

  if (finished) {
    return (
      <Screen style={{ justifyContent: 'center', alignItems: 'stretch', gap: 18 }}>
        <Text style={styles.celebrate}>🎉</Text>
        <Text style={styles.big}>Lesson complete!</Text>
        <Text style={styles.sub}>{lesson.title}</Text>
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
        <Button label="Continue" onPress={() => router.back()} />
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

      <View style={{ flex: 1 }}>
        <ExerciseView key={current.id} ex={current} locked={!!feedback} onResult={handleResult} />
      </View>

      {feedback && (
        <View style={[styles.feedback, { backgroundColor: feedback.correct ? colors.correctBg : colors.wrongBg }]}>
          <Text style={[styles.feedbackTitle, { color: feedback.correct ? colors.correct : colors.wrong }]}>
            {feedback.correct ? pickPraise() : 'Not quite'}
          </Text>
          {!feedback.correct && feedback.solution && <Text style={styles.feedbackBody}>Answer: {feedback.solution}</Text>}
          {feedback.correct && current.type === 'match-pairs' && feedback.solution && (
            <Text style={styles.feedbackBody}>{feedback.solution}</Text>
          )}
          <Button label="Continue" variant={feedback.correct ? 'correct' : 'wrong'} onPress={advance} />
        </View>
      )}
    </Screen>
  );
}

const PRAISE = ['Nice!', 'Great!', 'Correct!', '好叻！ (hou2 lek1, so clever!)', 'Well done!'];
function pickPraise() {
  return PRAISE[Math.floor(Math.random() * PRAISE.length)];
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  close: { fontSize: 24, color: colors.muted, fontWeight: '700' },
  feedback: { marginHorizontal: -16, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14, gap: 8, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  feedbackTitle: { fontSize: 20, fontWeight: '800' },
  feedbackBody: { fontSize: 16, color: colors.text },
  celebrate: { fontSize: 72, textAlign: 'center' },
  big: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center' },
  sub: { fontSize: 17, color: colors.muted, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 26, fontWeight: '800', color: colors.primaryDark },
  statLabel: { fontSize: 13, color: colors.muted, marginTop: 2 },
});
