import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/ui';
import { APP_NAME, colors, radius, TAGLINE } from '@/config/brand';
import { ALL_LESSONS, COURSE } from '@/content';
import { currentStreak } from '@/data';
import { useApp } from '@/state/AppState';

export default function Home() {
  const router = useRouter();
  const { progress, isLessonUnlocked } = useApp();
  const streak = currentStreak(progress);
  const nextLesson = ALL_LESSONS.find((l) => !progress.lessons[l.id] && isLessonUnlocked(l.id));

  return (
    <Screen>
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

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {COURSE.map((unit, unitIndex) => (
          <View key={unit.id} style={[styles.unit, unit.comingSoon && { opacity: 0.55 }]}>
            <View style={[styles.unitBanner, { backgroundColor: unit.comingSoon ? colors.locked : colors.primary }]}>
              <Text style={styles.unitLabel}>UNIT {unitIndex + 1}</Text>
              <Text style={styles.unitTitle}>{unit.title}</Text>
              <Text style={styles.unitDesc}>{unit.comingSoon ? 'Coming soon' : unit.description}</Text>
            </View>

            {unit.lessons.map((lesson, i) => {
              const done = !!progress.lessons[lesson.id];
              const unlocked = isLessonUnlocked(lesson.id);
              const isNext = lesson.id === nextLesson?.id;
              // gentle zig-zag path
              const offset = Math.round(Math.sin(i * 1.2) * 70);
              return (
                <View key={lesson.id} style={[styles.nodeWrap, { transform: [{ translateX: offset }] }]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${lesson.title}${unlocked ? '' : ', locked'}`}
                    disabled={!unlocked}
                    onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
                    style={({ pressed }) => [
                      styles.node,
                      {
                        backgroundColor: done ? colors.gold : unlocked ? colors.primary : colors.locked,
                        borderColor: isNext ? colors.accent : 'transparent',
                        transform: [{ scale: pressed ? 0.95 : 1 }],
                      },
                    ]}
                  >
                    <Text style={styles.nodeIcon}>{done ? '✓' : !unlocked ? '🔒' : lesson.isReview ? '💬' : '★'}</Text>
                  </Pressable>
                  <Text style={[styles.nodeTitle, !unlocked && { color: colors.muted }]}>{lesson.title}</Text>
                  {isNext && <Text style={styles.start}>START</Text>}
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  title: { fontSize: 26, fontWeight: '800', color: colors.primaryDark },
  tagline: { fontSize: 13, color: colors.muted },
  stat: { fontSize: 17, fontWeight: '700', color: colors.text },
  gear: { fontSize: 24 },
  unit: { marginTop: 18, alignItems: 'center' },
  unitBanner: { alignSelf: 'stretch', borderRadius: radius.lg, padding: 16, marginBottom: 12 },
  unitLabel: { color: '#ffffffcc', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  unitTitle: { color: '#fff', fontWeight: '800', fontSize: 22 },
  unitDesc: { color: '#ffffffdd', fontSize: 14, marginTop: 2 },
  nodeWrap: { alignItems: 'center', marginVertical: 10, width: 180 },
  node: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  nodeIcon: { fontSize: 28, color: '#fff', fontWeight: '800' },
  nodeTitle: { marginTop: 6, fontSize: 14, fontWeight: '600', color: colors.text, textAlign: 'center' },
  start: { marginTop: 2, fontSize: 12, fontWeight: '800', color: colors.accent, letterSpacing: 1 },
});
