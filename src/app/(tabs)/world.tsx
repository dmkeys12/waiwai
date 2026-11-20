import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { MAP_AREAS, MAP_BADGES, MAP_H, MAP_IMAGE, MAP_W } from '@/features/world/art/mapLayout';
import { NATIVE, useLoop, useReducedMotion } from '@/features/world/components/anim';
import { MISSIONS } from '@/features/world/data/missions';
import { LOCATIONS } from '@/features/world/data/world';
import { WorldLocation } from '@/features/world/types';
import { useApp } from '@/state/AppState';
import { makeStyles } from '@/state/theme';

const BADGE_BOX = 160;

/** Small badge under a place's painted name: "Tap to enter" (pulsing) or "Soon" */
function StatusBadge({ loc, scale, reduced }: { loc: WorldLocation; scale: number; reduced: boolean }) {
  const styles = useStyles();
  const spot = MAP_BADGES[loc.id];
  const pulse = useLoop(1400, loc.available && !reduced);
  if (!spot) return null;
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: spot.x * scale - BADGE_BOX / 2, top: spot.y * scale, width: BADGE_BOX, alignItems: 'center' }}
    >
      <Animated.View
        style={[
          styles.badge,
          loc.available ? styles.badgeOpen : styles.badgeSoon,
          loc.available && { transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }] },
        ]}
      >
        <Text style={[styles.badgeText, loc.available && { color: '#fff' }]}>
          {loc.available ? '👆 Tap to enter' : '🔒 Soon'}
        </Text>
      </Animated.View>
    </View>
  );
}

/** Tap area over a building */
function LocationHit({ loc, scale, onPress }: { loc: WorldLocation; scale: number; onPress: () => void }) {
  const area = MAP_AREAS[loc.id];
  const press = useRef(new Animated.Value(0)).current;
  if (!area) return null;
  const flash = (to: number) => Animated.timing(press, { toValue: to, duration: 120, useNativeDriver: NATIVE }).start();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={loc.available ? `${loc.name}. Tap to go inside.` : `${loc.name}. Coming soon.`}
      onPress={onPress}
      onPressIn={() => flash(1)}
      onPressOut={() => flash(0)}
      style={{ position: 'absolute', left: area.x * scale, top: area.y * scale, width: area.w * scale, height: area.h * scale }}
    >
      {/* soft glow while pressed, so you can see what you tapped */}
      <Animated.View
        style={[StyleSheet.absoluteFill, { borderRadius: 24, backgroundColor: '#FFF6D8', opacity: press.interpolate({ inputRange: [0, 1], outputRange: [0, 0.28] }) }]}
      />
    </Pressable>
  );
}

export default function WorldScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { world } = useApp();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scale = width / MAP_W;
  const done = MISSIONS.filter((m) => world.missions[m.id]).length;

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastAnim.setValue(0);
    Animated.timing(toastAnim, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    toastTimer.current = setTimeout(() => {
      Animated.timing(toastAnim, { toValue: 0, duration: 220, useNativeDriver: NATIVE }).start(() => setToast(null));
    }, 2600);
  };

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const openLocation = (loc: WorldLocation) => (loc.available ? router.push({ pathname: '/place/[id]', params: { id: loc.id } }) : showToast(loc.comingSoon));

  // park first so the buildings' tap areas sit on top of it
  const hitOrder = Object.keys(MAP_AREAS)
    .map((id) => LOCATIONS.find((l) => l.id === id))
    .filter((l): l is WorldLocation => !!l);

  return (
    <Screen withBottomInset={false}>
      <View style={styles.header}>
        <Text style={styles.title}>World</Text>
        <Text style={styles.subtitle}>Practise your Cantonese in real-life places</Text>
        <View style={styles.chip}>
          <Text style={styles.chipText}>
            🗺️ Missions: {done} of {MISSIONS.length} done
          </Text>
        </View>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.mapCard} onLayout={onLayout}>
          {width > 0 && (
            <View style={{ width, height: width * (MAP_H / MAP_W) }}>
              <Image
                source={MAP_IMAGE}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={250}
                accessible={false}
              />
              {hitOrder.map((loc) => (
                <LocationHit key={`hit-${loc.id}`} loc={loc} scale={scale} onPress={() => openLocation(loc)} />
              ))}
              {LOCATIONS.map((loc) => (
                <StatusBadge key={loc.id} loc={loc} scale={scale} reduced={reduced} />
              ))}
            </View>
          )}
          {toast && (
            <Animated.View
              accessibilityLiveRegion="polite"
              style={[
                styles.toast,
                {
                  opacity: toastAnim,
                  transform: [{ translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
                },
              ]}
            >
              <Text style={styles.toastText}>{toast}</Text>
            </Animated.View>
          )}
        </View>
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    header: { paddingTop: 12, paddingBottom: 12, gap: 2 },
    title: { fontSize: 26, fontWeight: '800', color: colors.primaryText },
    subtitle: { fontSize: 14, color: colors.muted },
    chip: {
      alignSelf: 'flex-start',
      marginTop: 8,
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderWidth: 1.5,
      borderRadius: 999,
      paddingVertical: 4,
      paddingHorizontal: 12,
    },
    chipText: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.text },
    mapCard: {
      borderRadius: radius.lg,
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: '#F8EFE2',
    },
    badge: {
      paddingVertical: 3,
      paddingHorizontal: 9,
      borderRadius: 999,
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 3,
      shadowOffset: { width: 0, height: 1 },
      elevation: 3,
    },
    badgeOpen: { backgroundColor: '#D9483B' },
    badgeSoon: { backgroundColor: '#FFFDF8E6', borderWidth: 1, borderColor: '#D9C3A0' },
    badgeText: { fontSize: 11, lineHeight: 15, fontWeight: '800', color: '#6B5A4C' },
    toast: {
      position: 'absolute',
      left: 12,
      right: 12,
      bottom: 12,
      backgroundColor: '#2E2A28',
      borderRadius: radius.md,
      paddingVertical: 12,
      paddingHorizontal: 14,
    },
    toastText: { color: '#FFFDF8', fontSize: 15, lineHeight: 21, fontWeight: '600', textAlign: 'center' },
  }),
);
