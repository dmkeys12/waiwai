import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { lang } from '@/languages';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/ui';
import { LocationScene } from '@/features/world/components/LocationScene';
import { ScenePage, ScenePill } from '@/features/world/components/ScenePage';
import { MissionList } from '@/features/world/components/MissionList';
import { NightPalette } from '@/features/world/components/NightPalette';
import { keepMusic } from '@/features/world/components/streetMusic';
import { useNight } from '@/features/world/components/useNight';
import { MISSIONS } from '@/features/world/data/missions';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles } from '@/state/theme';

/** A place on the World map (café, office, …): its scene, its character, and its missions */
export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <NightPalette locationId={id ?? ''}>
      <PlacePage id={id ?? ''} />
    </NightPalette>
  );
}

function PlacePage({ id }: { id: string }) {
  const styles = useStyles();
  const router = useRouter();
  const goBack = useGoBack();
  const { speak, settings } = useApp();
  const [night] = useNight();
  // the street's music carries on in here, and fades away once you start a conversation
  const focused = useIsFocused();
  useEffect(() => (focused ? keepMusic() : undefined), [focused]);

  const location = LOCATIONS.find((l) => l.id === id && l.available);
  const character = location?.characterId ? CHARACTERS[location.characterId] : undefined;

  const greet = () => {
    if (character) speak(!night && new Date().getHours() < 12 ? lang().greetings.morning.target : lang().greetings.hello.target, { gender: character.voice, who: character.id });
  };
  // they say hello as you walk in
  useEffect(() => {
    if (!settings.autoPlayAudio) return;
    const t = setTimeout(greet, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!location || !character) {
    return (
      <Screen>
        <View style={styles.topBar}>
          <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back to the map">
            <Text style={styles.back}>‹ Map</Text>
          </Pressable>
        </View>
        <Text style={styles.body}>{LOCATIONS.find((l) => l.id === id)?.comingSoon || 'This place isn’t open yet.'}</Text>
      </Screen>
    );
  }

  return (
    <ScenePage
      enter
      floating={<ScenePill label="Back to the map" text="‹ Map" onPress={goBack} />}
      scene={<LocationScene locationId={location.id} characterName={character.description} expression="waving" onTapCharacter={greet} night={night} cinematic floor={58} />}
    >
      <View style={styles.head}>
        <Text style={styles.title} numberOfLines={1}>
          {location.name} · {location.targetName}
        </Text>
        <Text style={styles.host} numberOfLines={1}>
          with {character.name} {character.targetName}
        </Text>
      </View>
      <MissionList
        locationId={location.id}
        onStart={(m, mode) => router.push({ pathname: '/mission/[id]', params: { id: m.id, mode, from: 'place' } })}
        onLesson={(lessonId) => router.push({ pathname: '/lesson/[id]', params: { id: lessonId } })}
      />
      {/* Grandma's mahjong table (Cantonese only): learn the tiles, then play */}
      {location.id === 'family' && lang().id === 'yue' && (
        <View style={styles.mahjong}>
          <Text style={styles.mahjongTitle}>🀄 Mahjong table · 打麻雀</Text>
          <Text style={styles.body}>Learn the tiles and calls, then play a beginner’s game with Grandma, Kit and Ah Si.</Text>
          <Pressable style={[styles.mahjongButton, styles.mahjongLearn]} onPress={() => router.push('/mahjong/learn')} accessibilityRole="button">
            <Text style={styles.mahjongButtonText}>📖 Learn the tiles</Text>
          </Pressable>
          <View style={styles.mahjongButtons}>
            <Pressable style={styles.mahjongButton} onPress={() => router.push('/mahjong/drills')} accessibilityRole="button">
              <Text style={styles.mahjongButtonText}>Tile drills</Text>
            </Pressable>
            <Pressable style={[styles.mahjongButton, styles.mahjongPlay]} onPress={() => router.push('/mahjong/game')} accessibilityRole="button">
              <Text style={[styles.mahjongButtonText, { color: '#fff' }]}>Play a game</Text>
            </Pressable>
          </View>
        </View>
      )}
      {!MISSIONS.some((m) => m.locationId === location.id) && <Text style={[styles.body, { marginTop: 8 }]}>{location.comingSoon || 'Conversations here are coming soon.'}</Text>}
    </ScenePage>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '700' },
    head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 12, paddingHorizontal: 4 },
    title: { fontSize: 22, fontWeight: '800', color: colors.text },
    host: { fontSize: 15, fontWeight: '700', color: colors.primaryText },
    body: { fontSize: 15, color: colors.text, lineHeight: 21 },
    mahjong: { marginTop: 14, padding: 14, borderRadius: 16, backgroundColor: colors.card, gap: 8 },
    mahjongTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
    mahjongButtons: { flexDirection: 'row', gap: 10 },
    mahjongButton: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: colors.primarySoft },
    mahjongLearn: { flex: 0, borderWidth: 2, borderColor: colors.primary },
    mahjongPlay: { backgroundColor: colors.primary },
    mahjongButtonText: { fontSize: 16, fontWeight: '800', color: colors.primaryText },
  }),
);
