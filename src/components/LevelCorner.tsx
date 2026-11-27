import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/state/AppState';
import { currentLevel, levelStatuses } from '@/state/levels';
import { makeStyles } from '@/state/theme';
import { LevelBadge } from './LevelBadge';

/**
 * The top-right corner of Learn, World and Chat: your level badge (it fills up as you finish the
 * level's lessons and can-do goals, with the % under it; tap it for your Cantonese journey), and anything the screen
 * adds under it (Learn adds the 🔥 streak). Settings lives on Learn, beside the WaiWai logo.
 */
export function LevelCorner({ children }: { children?: ReactNode }) {
  const styles = useStyles();
  const router = useRouter();
  const { progress, world, chat } = useApp();
  const level = currentLevel(levelStatuses(progress, world, chat));
  const pct = Math.round(level.progress * 100);
  return (
    <View style={styles.corner}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${level.earned ? `${level.level.label} earned` : `Working towards ${level.level.label}, ${pct}%`}. Open your Cantonese journey`}
        onPress={() => router.push('/journey')}
        hitSlop={6}
        style={styles.badgeWrap}
      >
        <LevelBadge label={level.level.label} color={level.level.color} progress={level.progress} earned={level.earned} />
        <Text style={[styles.pct, { color: level.level.color }]}>{level.earned ? '✓' : `${pct}%`}</Text>
      </Pressable>
      {children}
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    corner: { alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingTop: 2 },
    badgeWrap: { alignItems: 'center', gap: 1 },
    pct: { fontSize: 11, fontWeight: '800' },
  }),
);
