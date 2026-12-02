import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DISTRICTS } from '@/features/world/art/districts';
import { nextConversation } from '@/features/world/components/nextConversation';
import { StreetMap } from '@/features/world/components/StreetMap';
import { useApp } from '@/state/AppState';
import { makeStyles } from '@/state/theme';

/** World: the city's districts, each a street you walk along. It opens in the one with your next conversation. */
export default function WorldScreen() {
  const styles = useStyles();
  const { progress, world } = useApp();
  const [districtId, setDistrictId] = useState(() => {
    const next = nextConversation(progress, world);
    return DISTRICTS.find((d) => d.places.some((p) => p.id === next?.locationId))?.id ?? DISTRICTS[0].id;
  });
  const district = DISTRICTS.find((d) => d.id === districtId) ?? DISTRICTS[0];
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StreetMap key={district.id} district={district} onPick={setDistrictId} />
    </SafeAreaView>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
  }),
);
