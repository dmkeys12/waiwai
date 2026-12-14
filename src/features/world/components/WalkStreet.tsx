import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useApp } from '@/state/AppState';
import { DISTRICTS } from '../art/districts';
import { CHARACTERS, LOCATIONS } from '../data/world';
import { useReducedMotion } from './anim';
import { lang } from '@/languages';
import { Someone, useStreetSound } from './StreetPeople';

import { useWalk, Walker } from './Walker';

/** Good morning till noon, then hello */
const greeting = () => (new Date().getHours() < 12 ? lang().greetings.morning : lang().greetings.hello);
/** Who you've said hello to, while the app's open */
const met: Record<string, boolean> = {};
const meet = (id: string) => {
  met[id] = true;
};

/**
 * A try-out of walking along a street (not linked from the app: open /walk-test). You walk (twelve drawn pictures,
 * one after another as you go, so your feet keep pace with the street; turning round through facing you) where you tap, or while you hold an arrow; the street slides along behind you, the hills more slowly. People
 * stand outside their places with a "!" over them, turn to you as you come near, and say hello when you tap them.
 * Their place's own scene (breathing, blinking, talking) is a tap further on.
 */

/** How much of the street shows across a phone: closer than World, so the people are big enough to see */
const VIEW = 500;
/** How tall a person stands, and where their feet are, in the street picture's pixels */
const PERSON = 122;
const FEET_THEM = 679;
const FEET_YOU = 701;
/** Where each place's door is along the street */
const DOORS: Record<string, number> = { home: 222, cafe: 572, office: 828, market: 1178, park: 1470 };
const AMBIENCE = require('../../../../assets/sounds/street-neighbourhood.mp3');

interface Person {
  id: 'ling' | 'chanbaak';
  place: string;
  x: number;
}
const PEOPLE: Person[] = [
  { id: 'ling', place: 'cafe', x: 640 },
  { id: 'chanbaak', place: 'park', x: 1560 },
];

export function WalkStreet({ onBack }: { onBack: () => void }) {
  const district = DISTRICTS[0];
  const { w: W, h: H } = district;
  const layers = district.layers!;
  const router = useRouter();
  const { speak } = useApp();
  const reduced = useReducedMotion();
  const [area, setArea] = useState({ width: 0, height: 0 });

  const k = Math.max(area.width / VIEW, area.height ? (area.height * 0.5) / H : 0);
  const width = W * k;
  const height = H * k;
  const furthest = Math.max(0, width - area.width);
  // the hills and towers behind, as World has them
  const ground = (H - district.signs) * k;
  const roofs = (district.signs - district.roofs) * k;
  const squash = Math.min(1, (area.height * 0.72 - ground) / (roofs * layers.back[0].height));
  const behind = layers.back.map((l, i) => {
    const drift = reduced ? 0 : l.drift;
    const wide = area.width + furthest * drift;
    const scale = wide / l.w;
    const bottom = ground + roofs * l.height * (i ? Math.max(squash, 0.8) : squash) - (l.h - l.peak) * scale;
    return { ...l, wide, tall: l.h * scale, bottom, drift };
  });

  const [cam] = useState(() => new Animated.Value(0));
  const camAt = useRef(0);
  const box = useRef<unknown>(null);
  const [talking, setTalking] = useState<Person | null>(null);
  const [, setMet] = useState(0);
  // what happens when you reach someone you walked up to, and when you go into the building behind you
  const arrive = useRef((_p: Person) => {});
  const goIn = useRef(() => {});
  // the street keeps you a little behind the middle, so you can see where you're going
  const walk = useWalk({
    start: 250,
    person: PERSON,
    min: 60,
    max: W - 60,
    onFrame: (at, face, _moving, dt) => {
      const want = Math.max(0, Math.min(furthest, at * k - area.width * (0.5 - face * 0.08)));
      camAt.current += (want - camAt.current) * (1 - Math.exp(-dt * 6));
      cam.setValue(camAt.current);
    },
  });
  const youAt = walk.at;

  // the street's own sounds, quietly, once you've touched the page (a browser won't play anything before)
  const sounds = useStreetSound(AMBIENCE, true);
  const startSound = sounds.start;
  const sound = sounds.on;
  const toggleSound = sounds.toggle;

  // nothing may scroll the page itself sideways (bringing someone off the edge into view, say): the street does the moving
  useEffect(() => {
    const el = box.current as HTMLElement | null;
    if (Platform.OS !== 'web' || !el?.addEventListener) return;
    const back = () => {
      if (el.scrollLeft || el.scrollTop) el.scrollTo(0, 0);
    };
    el.addEventListener('scroll', back);
    return () => el.removeEventListener('scroll', back);
  }, []);

  // the arrow keys, on a computer
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') goIn.current();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        walk.hold(e.key === 'ArrowLeft' ? -1 : 1);
        startSound();
        setTalking(null);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') walk.hold(0);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  });

  const walkTo = (x: number, then: Person | null = null) => {
    startSound();
    setTalking(null);
    walk.to(x, then ? () => arrive.current(then) : undefined);
  };
  const tapStreet = (e: { nativeEvent: { pageX: number; locationX: number } }) => {
    // on the web the tap is measured from whatever was under the finger, so measure from the page instead
    const left = Platform.OS === 'web' ? ((box.current as unknown as HTMLElement | null)?.getBoundingClientRect?.().left ?? 0) : 0;
    const screenX = Platform.OS === 'web' ? e.nativeEvent.pageX - left : e.nativeEvent.locationX;
    walkTo((screenX + camAt.current) / k);
  };
  const greet = (p: Person) => {
    speak(greeting().target, { gender: CHARACTERS[p.id].voice, who: p.id });
    meet(p.id);
    setMet((n) => n + 1);
  };
  useEffect(() => {
    arrive.current = (p: Person) => {
      setTalking(p);
      greet(p);
    };
  });
  const goUpTo = (p: Person) => {
    // stand just in front of them, on the side you're coming from
    const side = youAt < p.x ? -1 : 1;
    walkTo(p.x + side * 62, p);
  };

  const near = PEOPLE.find((p) => Math.abs(p.x - youAt) < 130);
  const place = district.places.find((p) => youAt >= p.from && youAt < p.to);
  const placeInfo = place && LOCATIONS.find((l) => l.id === place.id && l.available);
  const ready = area.width > 0;
  // up: walk to the door of the place behind you, turn to it and go in
  useEffect(() => {
    goIn.current = () => {
      if (!placeInfo || !place || walk.busy()) return;
      startSound();
      setTalking(null);
      // walk to the door first, and in
      const door = DOORS[place.id] ?? place.sign;
      walk.door(door, () => {
        router.push({ pathname: '/place/[id]', params: { id: placeInfo.id } });
        // back out on the street when you come back
        setTimeout(() => walk.stand(door), 700);
      });
    };
  });

  return (
    <View
      ref={box as never}
      style={styles.fill}
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        if (w && h) setArea({ width: w, height: h });
      }}>
      {ready && (
        <>
          <Svg style={StyleSheet.absoluteFill} width={area.width} height={area.height}>
            <Defs>
              <LinearGradient id="walk-sky" x1="0" y1="0" x2="0" y2="1">
                <Stop offset={0} stopColor={layers.sky[0]} />
                <Stop offset={1} stopColor={district.sky[2]} />
              </LinearGradient>
            </Defs>
            <Rect width={area.width} height={area.height} fill="url(#walk-sky)" />
          </Svg>
          {behind.map((l, i) => (
            <Animated.View
              key={i}
              pointerEvents="none"
              style={{ position: 'absolute', left: 0, bottom: l.bottom, width: l.wide, height: l.tall, transform: [{ translateX: Animated.multiply(cam, -l.drift) }] }}>
              <Image source={l.picture} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
            </Animated.View>
          ))}
          <Pressable accessibilityLabel="Walk here" onPress={tapStreet} style={StyleSheet.absoluteFill}>
            <Animated.View style={{ position: 'absolute', left: 0, bottom: 0, width, height, transform: [{ translateX: Animated.multiply(cam, -1) }] }}>
              <Image source={layers.front} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
              {PEOPLE.map((p) => (
                <Someone key={p.id} id={p.id} x={p.x} feet={FEET_THEM} person={PERSON} k={k} youAt={youAt} reduced={reduced} />
              ))}
              <Walker walk={walk} k={k} feet={FEET_YOU} person={PERSON} />
            </Animated.View>
          </Pressable>
        </>
      )}

      <View style={styles.top} pointerEvents="box-none">
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.round}>
          <Text style={styles.roundText}>‹</Text>
        </Pressable>
        <View style={styles.title}>
          <Text style={styles.titleText}>
            {district.name} · {district.targetName}
          </Text>
          <Text style={styles.titleSmall}>Try-out: tap the street to walk</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={sound ? 'Turn the street sounds off' : 'Turn the street sounds on'} onPress={toggleSound} style={styles.round}>
          <Text style={styles.roundText}>{sound ? '🔊' : '🔇'}</Text>
        </Pressable>
      </View>

      <View style={styles.bottom} pointerEvents="box-none">
        {talking ? (
          <View style={styles.card}>
            <Text style={styles.cardName}>
              {CHARACTERS[talking.id].name} · {CHARACTERS[talking.id].targetName}
            </Text>
            <Text style={styles.cardLine}>{greeting().target}</Text>
            <Text style={styles.cardRoman}>{greeting().roman}</Text>
            <View style={styles.row}>
              <Pressable onPress={() => greet(talking)} style={[styles.button, styles.ghost]}>
                <Text numberOfLines={1} style={styles.ghostText}>Hear again</Text>
              </Pressable>
              <Pressable onPress={() => router.push({ pathname: '/place/[id]', params: { id: talking.place } })} style={styles.button}>
                <Text style={styles.buttonText}>Go in with {CHARACTERS[talking.id].name} ›</Text>
              </Pressable>
            </View>
          </View>
        ) : near ? (
          <Pressable onPress={() => goUpTo(near)} style={styles.pill}>
            <Text style={styles.pillText}>Talk to {CHARACTERS[near.id].name}</Text>
          </Pressable>
        ) : placeInfo ? (
          <Pressable onPress={() => goIn.current()} style={styles.pill}>
            <Text style={styles.pillText}>
              {placeInfo.icon} {placeInfo.name} · {placeInfo.targetName} — go in
            </Text>
          </Pressable>
        ) : null}
        {!talking && (
        <View style={styles.arrows} pointerEvents="box-none">
          {([-1, 1] as const).map((d) => [
            d > 0 && placeInfo ? (
              <Pressable key="in" accessibilityRole="button" accessibilityLabel={`Go into the ${placeInfo.name}`} onPress={() => goIn.current()} style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.75 }]}>
                <Text style={styles.arrowText}>▲</Text>
              </Pressable>
            ) : null,
            (
            <Pressable
              key={d}
              accessibilityRole="button"
              accessibilityLabel={d < 0 ? 'Walk left' : 'Walk right'}
              onPressIn={() => {
                startSound();
                setTalking(null);
                walk.hold(d);
              }}
              onPressOut={() => walk.hold(0)}
              style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.75 }]}>
              <Text style={styles.arrowText}>{d < 0 ? '◀' : '▶'}</Text>
            </Pressable>
            ),
          ])}
        </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden', backgroundColor: '#AFB9EE' },
  top: { position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.88)', alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 20, color: '#3a3355', fontWeight: '700' },
  title: { flex: 1, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 14, paddingVertical: 6, paddingHorizontal: 12 },
  titleText: { fontSize: 15, fontWeight: '700', color: '#3a3355' },
  titleSmall: { fontSize: 12, color: '#6b6585' },
  bottom: { position: 'absolute', left: 12, right: 12, bottom: 14, alignItems: 'center', gap: 10 },
  pill: { backgroundColor: '#fff', borderRadius: 22, paddingVertical: 10, paddingHorizontal: 18, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  pillText: { fontSize: 15, fontWeight: '700', color: '#3a3355' },
  card: { alignSelf: 'stretch', maxWidth: 460, width: '100%', backgroundColor: '#fff', borderRadius: 18, padding: 14, gap: 6, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 2 } },
  cardName: { fontSize: 13, fontWeight: '700', color: '#6b6585' },
  cardLine: { fontSize: 26, color: '#2b2540' },
  cardRoman: { fontSize: 14, color: '#6b6585' },
  row: { flexDirection: 'row', gap: 8, marginTop: 4 },
  button: { flexGrow: 1, backgroundColor: '#E8804A', borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  ghost: { flexGrow: 0, paddingHorizontal: 16, backgroundColor: '#F1EEF8' },
  ghostText: { color: '#3a3355', fontWeight: '700', fontSize: 14 },
  arrows: { flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-between' },
  arrow: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 24, color: '#3a3355' },
});
