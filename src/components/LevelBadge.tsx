import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/state/theme';

/**
 * A level badge (A1.1, A1.2…): a little shield in the level's colour. While you work towards it, it
 * fills up from the bottom as you finish the level's lessons; once you pass the checkpoint it's solid.
 * Not started (or coming later), it's an outline.
 */
export function LevelBadge({
  label,
  color,
  progress = 0,
  earned = false,
  locked = false,
  size = 'sm',
}: {
  label: string;
  color: string;
  /** 0..1 of the level's lessons done */
  progress?: number;
  earned?: boolean;
  /** Coming later: faded, in its own colour */
  locked?: boolean;
  size?: 'xs' | 'sm' | 'lg';
}) {
  const colors = useColors();
  const dims = { xs: { w: 34, h: 38, font: 11 }, sm: { w: 44, h: 50, font: 13 }, lg: { w: 116, h: 132, font: 34 } }[size];
  // a badge you can't get yet still shows its colour, faded, so there's something to aim for
  const tone = color;
  const fill = earned ? 1 : Math.max(0, Math.min(1, progress));
  return (
    <View
      accessible
      accessibilityLabel={`${label} badge, ${earned ? 'earned' : locked ? 'coming later' : `${Math.round(fill * 100)}% of the way`}`}
      style={[
        styles.shield,
        locked && { opacity: 0.45 },
        {
          width: dims.w,
          height: dims.h,
          borderColor: tone,
          borderWidth: size === 'lg' ? 4 : 2,
          borderBottomLeftRadius: dims.w / 2,
          borderBottomRightRadius: dims.w / 2,
          borderTopLeftRadius: dims.w * 0.22,
          borderTopRightRadius: dims.w * 0.22,
          backgroundColor: colors.card,
        },
      ]}
    >
      {/* fills from the bottom as you go */}
      <View style={[styles.fill, { height: `${fill * 100}%`, backgroundColor: tone, opacity: earned ? 1 : 0.55 }]} />
      <Text style={[styles.label, { fontSize: dims.font, color: earned ? '#FFFFFF' : locked ? color : colors.text }]}>{label}</Text>
      {earned && size === 'lg' && <Text style={styles.tick}>✓</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  shield: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  label: { fontWeight: '900', letterSpacing: 0.3 },
  tick: { color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: -2 },
});
