import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { useEntrance, useReducedMotion } from '@/features/world/components/anim';
import { LocationScene } from '@/features/world/components/LocationScene';
import { MissionSheet } from '@/features/world/components/MissionSheet';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles } from '@/state/theme';

/** A place on the World map (café, office, …): its scene, its character, and its missions */
export default function PlaceScreen() {
  // `talk=1` (e.g. coming from a finished lesson) opens the conversation list straight away
  const { id, talk: openTalk } = useLocalSearchParams<{ id: string; talk?: string }>();
  const styles = useStyles();
  const router = useRouter();
  const goBack = useGoBack();
  const { speak } = useApp();
  const reduced = useReducedMotion();
  const enter = useEntrance(420, 0, reduced);
  const [sheet, setSheet] = useState(openTalk === '1');

  const location = LOCATIONS.find((l) => l.id === id && l.available);
  const character = location?.characterId ? CHARACTERS[location.characterId] : undefined;

  if (!location || !character) {
    return (
      <Screen>
        <View style={styles.topBar}>
          <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back to the map">
            <Text style={styles.back}>‹ Map</Text>
          </Pressable>
        </View>
        <Text style={styles.body}>This place isn’t open yet.</Text>
      </Screen>
    );
  }

  const greeting = new Date().getHours() < 12 ? '早晨！' : '你好！';
  const talk = () => {
    speak(greeting, { gender: character.voice, who: character.id });
    setSheet(true);
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back to the map">
          <Text style={styles.back}>‹ Map</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>
            {location.name} · {location.nameCantonese}
          </Text>
        </View>
      </View>

      <ScrollArea contentContainerStyle={{ gap: 14, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            opacity: enter,
            transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
          }}
        >
          <LocationScene
            locationId={location.id}
            characterName={character.description}
            expression="waving"
            onTapCharacter={talk}
            tapHint="Tap to talk"
          />
        </Animated.View>

        <Animated.View style={[styles.card, { opacity: enter }]}>
          <Text style={styles.cardTitle}>
            {character.name} · {character.nameCantonese}
          </Text>
          {location.intro && <Text style={styles.body}>{location.intro}</Text>}
          <Button label={`Talk to ${character.name}`} onPress={talk} />
        </Animated.View>
      </ScrollArea>

      <MissionSheet
        locationId={location.id}
        visible={sheet}
        onClose={() => setSheet(false)}
        onStart={(m, mode) => {
          setSheet(false);
          router.push({ pathname: '/mission/[id]', params: { id: m.id, mode } });
        }}
        onGoToLesson={(lessonId) => {
          setSheet(false);
          router.push({ pathname: '/lesson/[id]', params: { id: lessonId } });
        }}
      />
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '700' },
    title: { fontSize: 21, fontWeight: '800', color: colors.text },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 16,
      gap: 10,
    },
    cardTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    body: { fontSize: 15, color: colors.text, lineHeight: 21 },
  }),
);
