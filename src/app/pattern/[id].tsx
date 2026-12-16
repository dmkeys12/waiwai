import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ALL_LESSONS, knownSentencesUpTo, PATTERNS, teacherOf, unitOfLesson } from '@/content';
import { ExerciseView } from '@/components/exercises';
import { GuideContext } from '@/components/Guide';
import { Screen, TintContext, VoiceContext } from '@/components/ui';
import { patternCard } from '@/engine/buildLesson';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { COLOURS_ALL, ColourLevelProvider, makeStyles, useColors } from '@/state/theme';

/**
 * One pattern's playground, opened from My Patterns: the same card as in its lesson, with every sentence you know in
 * its frame by now (so it fills up as you go).
 */
export default function PatternScreen() {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { progress } = useApp();
  const pattern = PATTERNS.find((p) => p.id === id);
  const unit = pattern ? unitOfLesson(pattern.lessonId) : undefined;
  const lessons = progress.lessons;
  const ex = useMemo(() => {
    const pattern = PATTERNS.find((p) => p.id === id);
    if (!pattern) return undefined;
    // the sentences of every lesson you've done, or at least of the pattern's own lesson
    const at = ALL_LESSONS.findIndex((l) => l.id === pattern.lessonId);
    const last = ALL_LESSONS.reduce((n, l, i) => (lessons[l.id] ? i : n), at);
    return patternCard(pattern, knownSentencesUpTo(ALL_LESSONS[Math.max(at, last)].id));
  }, [id, lessons]);
  const tint = unit?.color ?? colors.primary;

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={[styles.unit, { color: tint }]} numberOfLines={1}>
          {unit ? `Unit ${unit.id.replace(/\D/g, '')} · ${unit.title}` : 'Pattern'}
        </Text>
      </View>
      {ex ? (
        <TintContext.Provider value={tint}>
          <VoiceContext.Provider value={teacherOf}>
            <GuideContext.Provider value={unit?.host?.id}>
              <ColourLevelProvider value={COLOURS_ALL}>
                <View style={{ flex: 1 }}>
                  <ExerciseView ex={ex} locked={false} onResult={goBack} />
                </View>
              </ColourLevelProvider>
            </GuideContext.Provider>
          </VoiceContext.Provider>
        </TintContext.Provider>
      ) : (
        <Text style={styles.missing}>This pattern isn’t in the course.</Text>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    unit: { flex: 1, fontSize: 15, fontWeight: '800' },
    missing: { fontSize: 16, color: colors.muted, textAlign: 'center', marginTop: 40 },
  }),
);
