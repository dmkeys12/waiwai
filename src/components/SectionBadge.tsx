import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/state/theme';
import { IconArt } from './IconArt';

/**
 * A section's badge: a round medal in the section's colour with its icon (🌱, 🍜…), with a thin rim.
 * Faded while you work on it, solid once its lessons are done, and ringed in gold with a 🏅 once you've mastered it
 * (Listening and Speaking challenges passed).
 */
export function SectionBadge({
  icon,
  artId = '',
  color,
  complete,
  mastered = false,
  size = 'sm',
}: {
  icon: string;
  /** The section id, for its illustrated icon if it has one */
  artId?: string;
  color: string;
  complete: boolean;
  mastered?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const colors = useColors();
  const d = { sm: 40, md: 52, lg: 96 }[size];
  return (
    <View
      style={[
        styles.medal,
        {
          width: d,
          height: d,
          borderRadius: d / 2,
          borderWidth: size === 'lg' ? 4 : mastered ? 2.5 : 1.5,
          borderColor: mastered ? colors.gold : color,
          backgroundColor: complete ? color : `${color}2E`,
        },
      ]}
    >
      <IconArt id={artId} emoji={icon} size={d * 0.48} opacity={complete ? 1 : 0.6} />
      {mastered && (
        <View style={[styles.pin, { width: d * 0.42, height: d * 0.42, borderRadius: d * 0.21, backgroundColor: colors.card }]}>
          <Text style={{ fontSize: d * 0.26 }}>🏅</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  medal: { alignItems: 'center', justifyContent: 'center' },
  pin: { position: 'absolute', right: -4, bottom: -4, alignItems: 'center', justifyContent: 'center' },
});
