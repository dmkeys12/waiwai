import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { useApp } from '@/state/AppState';
import { currentLevel, levelStatuses } from '@/state/levels';
import { makeStyles } from '@/state/theme';
import { LevelBadge } from './LevelBadge';
import { asWidth, useGlide } from './motion';

/**
 * Your level badge with how far along you are: the shield, then a thin bar and the % under it
 * (once you've started). Tap it for your Cantonese journey. Learn shows it beside WaiWai's speech
 * bubble; World and Chat in their top-right corner. Anything passed in goes under it.
 */
export function LevelCorner({ children, size = 'sm', showPercent = true, onPicture = false }: { children?: ReactNode; size?: 'sm' | 'md'; /** false: just the bar (Journey has the number) */ showPercent?: boolean; /** over a picture: the % in white so it reads */ onPicture?: boolean }) {
  const styles = useStyles();
  const router = useRouter();
  const { progress, world, chat } = useApp();
  const level = currentLevel(levelStatuses(progress, world, chat));
  const pct = Math.round(level.progress * 100);
  const started = level.earned || pct > 0;
  const bar = useGlide(level.earned ? 1 : level.progress, { focusGated: true, delay: 250, duration: 600 });
  const width = size === 'md' ? 54 : 44;
  return (
    <View style={styles.corner}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${level.earned ? `${level.level.label} earned` : `Working towards ${level.level.label}, ${pct}%`}. Open your ${lang().name} journey`}
        onPress={() => router.push('/journey')}
        hitSlop={6}
        style={styles.badgeWrap}
      >
        <LevelBadge label={level.level.label} color={level.level.color} progress={level.progress} earned={level.earned} size={size} />
        {started && (
          <>
            <View style={[styles.track, { width }]}>
              <Animated.View style={[styles.fill, { width: asWidth(bar), backgroundColor: level.level.color }]} />
            </View>
            {showPercent && <Text style={[styles.pct, onPicture ? styles.pctOnPicture : { color: level.level.color }]}>{level.earned ? '✓' : `${pct}%`}</Text>}
          </>
        )}
      </Pressable>
      {children}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    corner: { alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingTop: 2 },
    badgeWrap: { alignItems: 'center', gap: 3 },
    track: { height: 4, borderRadius: 2, backgroundColor: colors.border, overflow: 'hidden', marginTop: 2 },
    fill: { height: '100%', borderRadius: 2 },
    pct: { fontSize: 11, fontWeight: '800' },
    pctOnPicture: { color: 'rgba(255, 255, 255, 0.92)', textShadowColor: 'rgba(0, 0, 0, 0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  }),
);
