import { Image } from 'expo-image';
import { LevelCorner } from '@/components/LevelCorner';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { WORLD_MAPS, WorldMap } from '@/features/world/art/mapLayout';
import { NATIVE, useLoop, useReducedMotion } from '@/features/world/components/anim';
import { MISSIONS } from '@/features/world/data/missions';
import { LOCATIONS } from '@/features/world/data/world';
import { WorldLocation } from '@/features/world/types';
import { useApp } from '@/state/AppState';
import { makeStyles } from '@/state/theme';

const BADGE_BOX = 160;

/** Small badge under a place's painted name: "Tap to enter" (pulsing) or "Soon" */
function StatusBadge({ map, loc, scale, reduced }: { map: WorldMap; loc: WorldLocation; scale: number; reduced: boolean }) {
  const styles = useStyles();
  const spot = map.badges[loc.id];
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

/** A place's name written on its blank signboard (maps without painted names) */
function SignLabel({ map, loc, scale }: { map: WorldMap; loc: WorldLocation; scale: number }) {
  const styles = useStyles();
  const sign = map.signs?.[loc.id];
  if (!sign) return null;
  const size = Math.max(7, sign.h * scale * 0.38);
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: sign.x * scale,
        top: sign.y * scale,
        width: sign.w * scale,
        height: sign.h * scale,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate: `${sign.angle ?? 0}deg` }],
      }}
    >
      <Text numberOfLines={1} style={[styles.signText, { fontSize: size, lineHeight: size * 1.15 }]}>
        {loc.name}
      </Text>
      <Text numberOfLines={1} style={[styles.signText, { fontSize: size, lineHeight: size * 1.15 }]}>
        {loc.nameCantonese}
      </Text>
    </View>
  );
}

/** Tap area over a building */
function LocationHit({ map, loc, scale, onPress }: { map: WorldMap; loc: WorldLocation; scale: number; onPress: () => void }) {
  const area = map.areas[loc.id];
  const [press] = useState(() => new Animated.Value(0));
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
  const { world, isLessonUnlocked } = useApp();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [mapId, setMapId] = useState(WORLD_MAPS[0].id);
  const map = WORLD_MAPS.find((m) => m.id === mapId) ?? WORLD_MAPS[0];
  const mapOpen = (m: WorldMap) => !m.unlockLessonId || isLessonUnlocked(m.unlockLessonId);
  const locked = !mapOpen(map);
  // `n` changes on every show, so tapping the same place again restarts the timer
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const [toastAnim] = useState(() => new Animated.Value(0));

  const scale = width / map.w;
  const done = MISSIONS.filter((m) => world.missions[m.id]).length;

  const showToast = (text: string) => {
    setToast((t) => ({ text, n: (t?.n ?? 0) + 1 }));
    toastAnim.setValue(0);
    Animated.timing(toastAnim, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  };

  // hide the toast a little while after it appears
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      Animated.timing(toastAnim, { toValue: 0, duration: 220, useNativeDriver: NATIVE }).start(() => setToast(null));
    }, 2600);
    return () => clearTimeout(timer);
  }, [toast, toastAnim]);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const openLocation = (loc: WorldLocation) => (loc.available ? router.push({ pathname: '/place/[id]', params: { id: loc.id } }) : showToast(loc.comingSoon));

  // in the layout's order (e.g. the park first, so the buildings' tap areas sit on top of it)
  const hitOrder = Object.keys(map.areas)
    .map((id) => LOCATIONS.find((l) => l.id === id))
    .filter((l): l is WorldLocation => !!l);

  return (
    <Screen withBottomInset={false}>
      <View style={styles.header}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.title}>World</Text>
          <Text style={styles.subtitle}>Practise your Cantonese in real-life places</Text>
          <View style={styles.chip}>
            <Text style={styles.chipText}>
              🗺️ Missions: {done} of {MISSIONS.length} done
            </Text>
          </View>
        </View>
        <LevelCorner />
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.tabs} accessibilityRole="tablist">
          {WORLD_MAPS.map((m) => {
            const active = m.id === map.id;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${m.name}${mapOpen(m) ? '' : ', locked'}`}
                onPress={() => setMapId(m.id)}
                style={[styles.tab, active && styles.tabActive]}
              >
                {/* two tabs to a row, so the full English name fits on a phone, with the Cantonese underneath */}
                <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                  {mapOpen(m) ? m.icon : '🔒'} {m.name}
                </Text>
                <Text style={[styles.tabSub, active && styles.tabTextActive]} numberOfLines={1}>
                  {m.nameCantonese}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.mapCard} onLayout={onLayout}>
          {width > 0 && (
            <View style={{ width, height: width * (map.h / map.w) }}>
              <Image
                source={map.image}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={250}
                accessible={false}
              />
              {hitOrder.map((loc) => (
                <SignLabel key={`sign-${loc.id}`} map={map} loc={loc} scale={scale} />
              ))}
              {!locked &&
                hitOrder.map((loc) => (
                  <LocationHit key={`hit-${loc.id}`} map={map} loc={loc} scale={scale} onPress={() => openLocation(loc)} />
                ))}
              {!locked &&
                hitOrder.map((loc) => <StatusBadge key={loc.id} map={map} loc={loc} scale={scale} reduced={reduced} />)}
              {locked && (
                <View style={styles.lockCover}>
                  <View style={styles.lockCard}>
                    <Text style={styles.lockIcon}>⛴️</Text>
                    <Text style={styles.lockTitle}>
                      {map.name} · {map.nameCantonese}
                    </Text>
                    <Text style={styles.lockText}>{map.lockedText}</Text>
                  </View>
                </View>
              )}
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
              <Text style={styles.toastText}>{toast.text}</Text>
            </Animated.View>
          )}
        </View>
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 8, paddingBottom: 10 },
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
    tabs: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 4,
      padding: 4,
      marginBottom: 10,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    tab: { flexGrow: 1, flexBasis: '45%', paddingVertical: 6, paddingHorizontal: 6, borderRadius: radius.md - 4, alignItems: 'center' },
    tabActive: { backgroundColor: colors.primary },
    tabText: { fontSize: 14, lineHeight: 19, fontWeight: '700', color: colors.text },
    tabSub: { fontSize: 12, lineHeight: 16, fontWeight: '600', color: colors.muted },
    tabTextActive: { color: '#fff' },
    signText: { fontWeight: '800', color: '#5A3E2B', textAlign: 'center' },
    lockCover: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: 'rgba(20, 24, 30, 0.55)',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: 24,
      paddingTop: 90,
    },
    lockCard: {
      backgroundColor: '#FFFDF8',
      borderRadius: radius.lg,
      paddingVertical: 18,
      paddingHorizontal: 20,
      alignItems: 'center',
      gap: 6,
      maxWidth: 320,
    },
    lockIcon: { fontSize: 36 },
    lockTitle: { fontSize: 17, fontWeight: '800', color: '#2E2A28', textAlign: 'center' },
    lockText: { fontSize: 15, lineHeight: 21, color: '#5A4E46', textAlign: 'center' },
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
