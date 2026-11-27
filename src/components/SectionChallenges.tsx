import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius } from '@/config/brand';
import { COURSE, Section, SKILL_INFO, SKILL_PASS, skillChallengeId, SKILLS } from '@/content';
import { useApp } from '@/state/AppState';
import { sectionSkills } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

/**
 * The end of a section on Learn: three short optional challenges (Listening, Speaking, Reading) over
 * the whole section. Locked until the section's lessons are done; never needed to go on.
 * Passing Listening and Speaking masters the section (🏅); Reading is a bonus.
 */
export function SectionChallenges({ section, open }: { section: Section; open: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { progress } = useApp();
  const { best, passed, mastered, all } = sectionSkills(progress, section.id);
  const numbers = section.unitIds.map((id) => COURSE.findIndex((u) => u.id === id) + 1).filter((n) => n > 0);
  const units = numbers.length > 1 ? `Units ${numbers[0]}–${numbers[numbers.length - 1]}` : `Unit ${numbers[0]}`;

  if (!open) {
    return (
      <View style={[styles.card, styles.locked]} accessible accessibilityLabel="Section challenge, locked. Finish this section to unlock it.">
        <Text style={styles.title}>🏅 Section challenge</Text>
        <Text style={styles.muted}>🔒 Finish this section to test your Listening, Speaking and Reading.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { borderColor: mastered ? colors.gold : section.color }]}>
      <View style={styles.head}>
        <Text style={styles.title}>🏅 Section challenge</Text>
        {mastered && <Text style={[styles.tag, { color: colors.gold }]}>{all ? 'Mastered ★' : 'Mastered'}</Text>}
      </View>
      <Text style={styles.muted}>
        Test what you’ve learned across {units}. Optional, about 3 minutes each. Pass Listening and Speaking to master the section.
      </Text>
      {SKILLS.map((k) => {
        const info = SKILL_INFO[k];
        const score = best[k];
        const ok = passed(k);
        const status = ok ? `✓ ${Math.round((score ?? 0) * 100)}%` : score !== null ? `Best ${Math.round(score * 100)}%` : '';
        return (
          <Pressable
            key={k}
            accessibilityRole="button"
            accessibilityLabel={`${info.label} challenge. ${info.description}. ${ok ? 'Passed' : score !== null ? `Best score ${Math.round(score * 100)} percent, pass mark ${Math.round(SKILL_PASS * 100)}` : 'Not tried yet'}`}
            onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: skillChallengeId(section.id, k) } })}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.icon, { backgroundColor: `${section.color}2E` }]}>
              <Text style={styles.iconText}>{info.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>
                {info.label}
                {k === 'reading' ? <Text style={styles.bonus}>  bonus</Text> : null}
                {status ? <Text style={[styles.status, ok && { color: colors.correct }]}>{`  ${status}`}</Text> : null}
              </Text>
              <Text style={styles.muted} numberOfLines={1}>
                {info.description}
              </Text>
            </View>
            <View style={[styles.go, { backgroundColor: ok ? colors.card : section.color, borderColor: section.color }]}>
              <Text style={[styles.goText, ok && { color: section.color }]}>{score === null ? 'Start' : 'Retry'}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, padding: 14, gap: 8, marginTop: 6 },
    locked: { borderColor: colors.border, borderStyle: 'dashed' },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    title: { fontSize: 16, fontWeight: '800', color: colors.text },
    tag: { fontSize: 13, fontWeight: '900' },
    muted: { fontSize: 13, color: colors.muted },
    row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
    icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    iconText: { fontSize: 20 },
    rowTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
    bonus: { fontSize: 11, fontWeight: '800', color: colors.muted },
    status: { fontSize: 13, fontWeight: '800', color: colors.muted },
    go: { borderRadius: radius.md, borderWidth: 2, paddingVertical: 6, paddingHorizontal: 12, minWidth: 64, alignItems: 'center' },
    goText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  }),
);
