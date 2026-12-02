import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui';
import { radius } from '@/config/brand';
import { makeStyles } from '@/state/theme';
import { forTime } from '../data/evening';
import { CHARACTERS, LOCATIONS } from '../data/world';
import { useNight } from './useNight';
import { WorldMission } from '../types';

/**
 * Points from Learn to a World mission: "You're ready to use this for real".
 * Shown when a lesson is finished, and on the home screen for missions you're ready for.
 */
export function MissionLinkCard({
  mission: any,
  heading = 'Ready for a real conversation',
  done = false,
  onGo,
}: {
  mission: WorldMission;
  heading?: string;
  /** Already completed: the button offers a replay instead */
  done?: boolean;
  onGo: () => void;
}) {
  const styles = useStyles();
  const [night] = useNight();
  const mission = forTime(any, night);
  const place = LOCATIONS.find((l) => l.id === mission.locationId);
  if (!place?.available) return null;
  const host = place.characterId ? CHARACTERS[place.characterId] : undefined;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.icon}>{place.icon ?? '🗺️'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>{heading}</Text>
          <Text style={styles.title}>
            {mission.title} · {place.name}
          </Text>
          <Text style={styles.sub}>
            {host ? `Talk to ${host.name} ${host.nameCantonese}. ` : ''}
            {mission.description}
          </Text>
        </View>
      </View>
      <Button
        label={done ? `Practise again · ${place.name}` : host ? `Talk to ${host.name}` : 'Start'}
        variant={done ? 'secondary' : undefined}
        onPress={onGo}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.noteBg,
      borderRadius: radius.lg,
      padding: 14,
      gap: 12,
    },
    row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
    icon: { fontSize: 34, lineHeight: 42 },
    heading: {
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 1,
      color: colors.primaryText,
      textTransform: 'uppercase',
    },
    title: {
      fontSize: 17,
      fontWeight: '800',
      color: colors.text,
      marginTop: 2,
    },
    sub: { fontSize: 14, color: colors.text, marginTop: 4, lineHeight: 19 },
  }),
);
