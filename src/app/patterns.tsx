import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getLesson, getSentence, PATTERNS, sentenceItem, unitOfLesson } from '@/content';
import { PatternTitle } from '@/components/exercises';
import { RoleEnglish, RoleLine, Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { PATTERN_PRACTICE_PREFIX, PATTERN_STRONG_DAYS, patternState } from '@/engine/buildLesson';
import { STATE_LABEL, stateColors } from '@/components/WordHead';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * My Patterns: every sentence frame the course teaches, in course order. One you've met (its lesson is done) opens
 * its playground, to swap the parts and hear new sentences; the rest show what's coming and where.
 */
export default function PatternsScreen() {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const router = useRouter();
  const { progress, settings } = useApp();
  const rows = useMemo(
    () =>
      PATTERNS.map((p) => {
        const unit = unitOfLesson(p.lessonId);
        return { p, unit, no: Number(unit?.id.replace(/\D/g, '') ?? 0), lesson: getLesson(p.lessonId), example: sentenceItem(getSentence(p.example)), state: patternState(p, progress.lessons), met: !!progress.lessons[p.lessonId], open: !!progress.lessons[p.lessonId] || !!settings.unlockAll };
      }).sort((a, b) => a.no - b.no),
    [progress.lessons, settings.unlockAll],
  );
  const met = rows.filter((r) => r.met).length;
  const practised = (id: string) => progress.lessons[`${PATTERN_PRACTICE_PREFIX}${id}`]?.completions ?? 0;
  const next = rows.find((r) => !r.met);
  const palette = stateColors(colors);
  const strong = rows.filter((r) => r.state === 'strong').length;
  const growing = rows.filter((r) => r.state === 'growing').length;
  const fading = rows.filter((r) => r.state === 'review').length;

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My Patterns</Text>
          <Text style={styles.muted}>Swap the parts, make new sentences</Text>
        </View>
      </View>
      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 10 }}>
        <View style={styles.summary} accessible accessibilityLabel={`${met} of ${rows.length} patterns met`}>
          <Text style={styles.summaryValue}>
            {met}
            <Text style={styles.summaryOf}> / {rows.length}</Text>
          </Text>
          <Text style={[styles.muted, { flex: 1 }]}>
            {met === 0 ? 'Your first pattern comes in Unit ' + (next?.no ?? 1) + '.' : met === rows.length ? 'You’ve met every pattern.' : 'patterns met. Tap one to play with it.'}
            {met > 0 && `\n${strong} strong, ${growing} getting there${fading ? `, ${fading} need${fading === 1 ? 's' : ''} practice` : ''}. Practise one on ${PATTERN_STRONG_DAYS} different days to make it strong; leave it too long and it needs practice again.`}
          </Text>
        </View>
        {rows.map(({ p, unit, no, lesson, example, state, met: isMet, open }) => (
          <Pressable
            key={p.id}
            disabled={!open}
            accessibilityRole="button"
            accessibilityState={{ disabled: !open }}
            accessibilityLabel={open ? `Unit ${no}, ${p.title}: ${example.target}, ${example.english}.${isMet ? ` ${STATE_LABEL[state]}.` : ' Not met yet.'} Open` : `Unit ${no}, ${p.title}. Comes in ${lesson?.title ?? 'a later lesson'}`}
            onPress={() => router.push({ pathname: '/pattern/[id]', params: { id: p.id } })}
            style={({ pressed }) => [styles.row, !open && styles.locked, pressed && { transform: [{ scale: 0.98 }] }]}
          >
            <View style={[styles.unit, { backgroundColor: isMet ? (unit?.color ?? colors.primary) : colors.border }]}>
              <Text style={styles.unitText}>{no}</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              {isMet && (
                <View style={[styles.pill, { backgroundColor: palette[state].bg }]}>
                  <Text style={[styles.pillText, { color: palette[state].ink }]}>{STATE_LABEL[state]}</Text>
                </View>
              )}
              <PatternTitle slots={p.slots} title={p.title} style={styles.heading} />
              {open ? (
                <>
                  <Text style={styles.example}>
                    <RoleLine target={example.target} roman={example.roman} />
                  </Text>
                  <Text style={styles.english} numberOfLines={2}>
                    <RoleEnglish english={example.english} target={example.target} roman={example.roman} />
                  </Text>
                  {!isMet && <Text style={styles.muted}>Not met yet: Unit {no}{lesson ? `, ${lesson.title}` : ''}</Text>}
                  {isMet && !!practised(p.id) && <Text style={styles.muted}>Practised {practised(p.id) === 1 ? 'once' : `${practised(p.id)} times`}</Text>}
                </>
              ) : (
                <Text style={styles.muted}>Comes in Unit {no}{lesson ? `: ${lesson.title}` : ''}</Text>
              )}
            </View>
            {open && <Text style={styles.chevron}>›</Text>}
          </Pressable>
        ))}
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    title: { fontSize: 24, fontWeight: '800', color: colors.text },
    muted: { fontSize: 13, color: colors.muted },
    summary: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 14 },
    summaryValue: { fontSize: 28, fontWeight: '900', color: colors.text },
    summaryOf: { fontSize: 16, fontWeight: '700', color: colors.muted },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 12 },
    locked: { opacity: 0.55 },
    unit: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    unitText: { color: '#fff', fontWeight: '900', fontSize: 15 },
    heading: { fontSize: 14, fontWeight: '800' },
    pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
    pillText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
    example: { fontSize: 20, fontWeight: '700', color: colors.text },
    english: { fontSize: 14, color: colors.text },
    chevron: { fontSize: 22, color: colors.muted },
  }),
);
