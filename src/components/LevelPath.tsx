import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { radius } from '@/config/brand';
import { LevelStatus } from '@/state/levels';
import { makeStyles } from '@/state/theme';
import { LevelBadge } from './LevelBadge';

/**
 * Every level badge in order, from Stone to Jade, so you can see where you are and what's ahead: earned
 * ones solid, the one you're on filling up, the rest faded in their own colours. With `onSelect` (Journey)
 * each is a button and shows how far along it is; without it (Home) it's just a picture of the path.
 */
export function LevelPath({ statuses, currentId, selectedId, onSelect }: { statuses: LevelStatus[]; currentId: string; selectedId?: string; onSelect?: (id: string) => void }) {
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const narrow = width < 360;
  return (
    <View style={styles.path}>
      {statuses.map((st) => {
        const { level } = st;
        const current = level.id === currentId;
        const future = !st.earned && !current;
        const state = st.earned ? '✓' : !st.available ? 'Soon' : current || st.progress > 0 ? `${Math.round(st.progress * 100)}%` : '';
        const spoken = st.earned ? 'earned' : !st.available ? 'coming soon' : current ? `current, ${Math.round(st.progress * 100)}%` : 'still to come';
        const body = (
          <>
            <LevelBadge label={level.label} color={level.color} progress={st.progress} earned={st.earned || future} locked={future} size={narrow ? 'xs' : 'sm'} />
            <Text style={[styles.name, narrow && { fontSize: 9 }, !future && styles.nameReached]} numberOfLines={1}>
              {level.material}
            </Text>
            {onSelect && <Text style={styles.state}>{state}</Text>}
          </>
        );
        const label = `${level.label}, ${level.material} badge, ${spoken}`;
        return onSelect ? (
          <Pressable
            key={level.id}
            accessibilityRole="button"
            aria-selected={level.id === selectedId}
            accessibilityLabel={label}
            onPress={() => onSelect(level.id)}
            style={({ pressed }) => [styles.step, level.id === selectedId && { borderColor: level.color }, pressed && { opacity: 0.7 }]}
          >
            {body}
          </Pressable>
        ) : (
          <View key={level.id} accessible accessibilityLabel={label} style={styles.step}>
            {body}
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    path: { flexDirection: 'row', justifyContent: 'space-between' },
    step: { flex: 1, minWidth: 0, alignItems: 'center', gap: 3, paddingVertical: 4, borderRadius: radius.sm, borderWidth: 2, borderColor: 'transparent' },
    name: { fontSize: 11, fontWeight: '600', color: colors.muted },
    nameReached: { fontWeight: '800', color: colors.text },
    state: { fontSize: 11, lineHeight: 14, fontWeight: '700', color: colors.muted },
  }),
);
