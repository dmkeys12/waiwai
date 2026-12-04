import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius } from '@/config/brand';
import { COURSE, Section, SKILL_INFO, SKILL_PASS, skillChallengeId, SKILLS } from '@/content';
import { useApp } from '@/state/AppState';
import { SkillBadge } from './SkillBadge';
import { sectionSkills } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

/**
 * The end of a section on Learn: three short optional challenges (Listening, Speaking, Reading) over
 * the whole section. One quiet line until the section's lessons are done; never needed to go on.
 * `canExpand` (testers with everything unlocked): tapping that line opens it early.
 * Passing Listening and Speaking masters the section (🏅); Reading is a bonus.
 * `celebrating`: you've just finished the section's last lesson, so it says so and offers them.
 */
export function SectionChallenges({ section, open, canExpand, celebrating }: { section: Section; open: boolean; canExpand?: boolean; celebrating?: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const { progress } = useApp();
  const { best, passed, mastered, all } = sectionSkills(progress, section.id);
  const numbers = section.unitIds.map((id) => COURSE.findIndex((u) => u.id === id) + 1).filter((n) => n > 0);
  const units = numbers.length > 1 ? `Units ${numbers[0]}–${numbers[numbers.length - 1]}` : `Unit ${numbers[0]}`;

  if (!open && !expanded) {
    return (
      <Pressable
        accessibilityRole={canExpand ? 'button' : undefined}
        accessibilityLabel={`Section challenge, ${canExpand ? 'tap to open' : 'locked. Finish this section to unlock it'}`}
        disabled={!canExpand}
        onPress={() => setExpanded(true)}
        style={styles.line}
      >
        <View style={styles.titleRow}>
          <SkillBadge won={false} size={28} fade={0.6} />
          <Text style={styles.lineText}>Section challenge</Text>
        </View>
        <Text style={styles.muted}>{canExpand ? 'Open ›' : '🔒'}</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.card, { borderColor: mastered ? colors.gold : section.color }]}>
      {celebrating && (
        <View style={styles.cheer}>
          <Text style={styles.cheerTitle}>🎉 {section.title} complete!</Text>
          <Text style={styles.muted}>{mastered ? 'You’ve earned its badges. Retry any time, or carry on below.' : 'Want to test yourself before you go on?'}</Text>
        </View>
      )}
      <View style={styles.head}>
        <View style={styles.titleRow}>
          <SkillBadge won size={28} />
          <Text style={styles.title}>Section challenge</Text>
        </View>
        {mastered && <Text style={[styles.tag, { color: colors.gold }]}>{all ? 'Mastered ★' : 'Mastered'}</Text>}
      </View>
      <Text style={styles.muted}>
        Test what you’ve learned across {units}. Optional, about 3 minutes each.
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
            {/* the badge it wins: faded until it's won */}
            <SkillBadge skill={k} won={ok} size={40} fade={0.55} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>
                {info.label}
                {k === 'reading' ? <Text style={styles.bonus}>  bonus</Text> : null}
                {status ? <Text style={[styles.status, ok && { color: colors.correct }]}>{`  ${status}`}</Text> : null}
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
    cheer: { gap: 2, paddingBottom: 4 },
    cheerTitle: { fontSize: 18, fontWeight: '900', color: colors.text },
    card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, padding: 14, gap: 8 },
    line: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.bg, borderRadius: radius.lg, paddingHorizontal: 16 },
    lineText: { fontSize: 15, fontWeight: '600', color: colors.muted },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    title: { fontSize: 16, fontWeight: '800', color: colors.text },
    tag: { fontSize: 13, fontWeight: '900' },
    muted: { fontSize: 13, color: colors.muted },
    row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    rowTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
    bonus: { fontSize: 11, fontWeight: '800', color: colors.muted },
    status: { fontSize: 13, fontWeight: '800', color: colors.muted },
    go: { borderRadius: radius.md, borderWidth: 2, paddingVertical: 6, paddingHorizontal: 12, minWidth: 64, alignItems: 'center' },
    goText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  }),
);
