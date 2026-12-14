import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { effectsEnabled, newPlayer, onSpeech } from '@/audio/speech';
import { lang } from '@/languages';
import { useApp } from '@/state/AppState';
import { DISTRICTS } from '../art/districts';
import { CHARACTERS, LOCATIONS } from '../data/world';
import { NATIVE, useLoop, useReducedMotion } from './anim';
import { STREET_WALK } from './Puppet';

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
const FEET_THEM = 668;
const FEET_YOU = 690;
/** How fast you walk, in the picture's pixels a second */
const SPEED = 180;
/** How far the street moves for one run through the walk's pictures (two steps), so a planted foot stays put */
const CYCLE = (STREET_WALK.stride * PERSON) / (STREET_WALK.ground - STREET_WALK.head);
/**
 * For trying speeds out (temporary): how fast, and how much longer each step is than the pictures' own (longer steps
 * mean the legs keep a calmer beat, at the cost of the planted foot sliding a little)
 */
const PACES = [
  { name: 'A', speed: SPEED, stride: 1 },
  { name: 'B', speed: 180, stride: 1.3 },
  { name: 'C', speed: 215, stride: 1.4 },
  { name: 'D', speed: 250, stride: 1.55 },
  { name: 'E', speed: 285, stride: 1.7 },
];
/** Steps a second at a pace (two steps to a run through the pictures) */
const stepsPerSecond = (p: (typeof PACES)[number]) => (2 * p.speed) / (CYCLE * p.stride);
/** How long each picture of turning round shows, in seconds: three-quarters, facing you, three-quarters the other way */
const TURN_STEP = 0.05;
/** What `pose` means: -1 standing, 0–11 a picture of the walk, or one of these */
const QUARTER = 20;
const FRONT = 21;
const BACK = 22;
const BACK_STEP = 23;
/** Going in: a moment turned to the door, then three steps up to it (each this long, in seconds) */
const DOOR_TURN = 0.15;
const DOOR_STEP = 0.2;
const DOOR_STEPS = 3;
/** Where each place's door is along the street, and how far up the picture its step is from where you walk */
const DOORS: Record<string, number> = { home: 222, cafe: 572, office: 828, market: 1178, park: 1470 };
const DOORSTEP = 38;
/** How close you need to be for someone to notice you */
const NEAR = 130;

const SPRITES = {
  ling: { image: require('../../../../assets/world/walk/ling.webp'), w: 91, h: 480 },
  chanbaak: { image: require('../../../../assets/world/walk/chanbaak.webp'), w: 117, h: 480 },
};
const AMBIENCE = require('../../../../assets/sounds/street-neighbourhood.mp3');

/** Good morning till noon, then hello */
const greeting = () => (new Date().getHours() < 12 ? lang().greetings.morning : lang().greetings.hello);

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

  // where you are and where you're going, kept out of React so walking doesn't redraw the page
  const me = useRef({ x: 250, target: null as number | null, hold: 0, then: null as Person | null, door: null as string | null, entering: -1 });
  const [cam] = useState(() => new Animated.Value(0));
  const camAt = useRef(0);
  const box = useRef<unknown>(null);
  const [youX] = useState(() => new Animated.Value(250));
  // which picture of you shows (see QUARTER), which way you face, and how far you've gone in through a door
  const [pose] = useState(() => new Animated.Value(-1));
  const [flip] = useState(() => new Animated.Value(1));
  const [inside] = useState(() => new Animated.Value(0));
  const [youAt, setYouAt] = useState(250);
  const [talking, setTalking] = useState<Person | null>(null);
  const [met, setMet] = useState<Record<string, boolean>>({});
  const view = useRef({ k: 0, width: 0, furthest: 0 });
  useEffect(() => {
    view.current = { k, width: area.width, furthest };
  });
  // what happens when you reach someone you walked up to, and when you go into the building behind you
  const arrive = useRef((_p: Person) => {});
  const goIn = useRef(() => {});
  const [paceAt, setPaceAt] = useState(0);
  const pace = useRef(PACES[0]);
  useEffect(() => {
    pace.current = PACES[paceAt];
  });
  const atDoor = useRef((_id: string) => {});

  // walking: one step a frame
  useEffect(() => {
    let raf = 0;
    let last = 0;
    let shown = -1;
    let at = 0;
    let picture = -1;
    let face: 1 | -1 = 1;
    // turning round: how long it's been going (-1: not turning), and which way you'll face
    let turning = -1;
    let turnTo: 1 | -1 = 1;
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      const m = me.current;
      let dir = m.hold;
      if (!dir && m.target != null) {
        const d = m.target - m.x;
        if (Math.abs(d) < 3) {
          m.target = null;
          if (m.door) m.entering = 0;
          if (m.then) {
            const p = m.then;
            m.then = null;
            arrive.current(p);
          }
        } else dir = Math.sign(d);
      }
      let now = -1;
      if (m.entering >= 0) {
        // turned to the door, a few steps up to it, then in
        dir = 0;
        m.entering += dt;
        const stepping = Math.max(0, m.entering - DOOR_TURN) / DOOR_STEP;
        const n = Math.floor(stepping);
        now = m.entering < DOOR_TURN || n >= DOOR_STEPS ? BACK : BACK_STEP;
        flip.setValue(n % 2 ? -1 : 1);
        inside.setValue(Math.min(1, stepping / DOOR_STEPS));
        if (n >= DOOR_STEPS && m.door) {
          const id = m.door;
          m.door = null;
          atDoor.current(id);
        }
      } else if (dir && dir !== face && turning < 0) {
        turning = 0;
        turnTo = dir as 1 | -1;
      }
      if (turning >= 0) {
        // stop, turn to face us, and round the other way
        turning += dt;
        const stage = Math.floor(turning / TURN_STEP);
        if (stage >= 3) {
          face = turnTo;
          turning = -1;
        } else {
          now = stage === 1 ? FRONT : QUARTER;
          flip.setValue(stage === 2 ? turnTo : face);
          dir = 0;
        }
      }
      if (dir) {
        const move = Math.min(pace.current.speed * dt, m.target != null && !m.hold ? Math.abs(m.target - m.x) : Infinity);
        m.x = Math.max(60, Math.min(W - 60, m.x + dir * move));
        at = (at + (move / (CYCLE * pace.current.stride)) * STREET_WALK.frames) % STREET_WALK.frames;
        now = Math.floor(at);
        flip.setValue(face);
      } else at = 0;
      if (m.entering < 0 && turning < 0) flip.setValue(face);
      if (now !== picture) {
        picture = now;
        pose.setValue(now);
      }
      const kk = view.current.k;
      youX.setValue(m.x * kk);
      // the street keeps you a little behind the middle, so you can see where you're going
      const want = Math.max(0, Math.min(view.current.furthest, m.x * kk - view.current.width * (0.5 - face * 0.08)));
      camAt.current += (want - camAt.current) * (1 - Math.exp(-dt * 6));
      cam.setValue(camAt.current);
      const rounded = Math.round(m.x / 10) * 10;
      if (rounded !== shown) {
        shown = rounded;
        setYouAt(rounded);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [W, cam, youX, pose, flip, inside]);

  // the street's own sounds, quietly, once you've touched the page (a browser won't play anything before)
  const [sound, setSound] = useState(effectsEnabled());
  const ambience = useRef<ReturnType<typeof newPlayer> | null>(null);
  const startSound = () => {
    if (!sound || ambience.current) return;
    const p = newPlayer();
    (p as unknown as { loop: boolean }).loop = true;
    p.replace(AMBIENCE);
    p.volume = 0.35;
    p.play();
    ambience.current = p;
  };
  const toggleSound = () => {
    if (sound) {
      ambience.current?.pause();
      ambience.current = null;
    }
    setSound(!sound);
  };
  useEffect(() => () => ambience.current?.pause(), []);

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
        if (me.current.entering >= 0) return;
        me.current.hold = e.key === 'ArrowLeft' ? -1 : 1;
        me.current.target = null;
        me.current.door = null;
        startSound();
        setTalking(null);
      }
    };
    const up = (e: KeyboardEvent) => {
      if ((e.key === 'ArrowLeft' && me.current.hold < 0) || (e.key === 'ArrowRight' && me.current.hold > 0)) me.current.hold = 0;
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
    if (me.current.entering >= 0) return;
    me.current.hold = 0;
    me.current.door = null;
    me.current.then = then;
    me.current.target = Math.max(60, Math.min(W - 60, x));
  };
  const tapStreet = (e: { nativeEvent: { pageX: number; locationX: number } }) => {
    // on the web the tap is measured from whatever was under the finger, so measure from the page instead
    const left = Platform.OS === 'web' ? ((box.current as unknown as HTMLElement | null)?.getBoundingClientRect?.().left ?? 0) : 0;
    const screenX = Platform.OS === 'web' ? e.nativeEvent.pageX - left : e.nativeEvent.locationX;
    walkTo((screenX + camAt.current) / k);
  };
  const greet = (p: Person) => {
    speak(greeting().target, { gender: CHARACTERS[p.id].voice, who: p.id });
    setMet((m) => ({ ...m, [p.id]: true }));
  };
  useEffect(() => {
    arrive.current = (p: Person) => {
      setTalking(p);
      greet(p);
    };
  });
  const meet = (p: Person) => {
    // stand just in front of them, on the side you're coming from
    const side = me.current.x < p.x ? -1 : 1;
    walkTo(p.x + side * 62, p);
  };

  const near = PEOPLE.find((p) => Math.abs(p.x - youAt) < NEAR);
  const place = district.places.find((p) => youAt >= p.from && youAt < p.to);
  const placeInfo = place && LOCATIONS.find((l) => l.id === place.id && l.available);
  const ready = area.width > 0;
  // up: walk to the door of the place behind you, turn to it and go in
  useEffect(() => {
    goIn.current = () => {
      const m = me.current;
      if (!placeInfo || !place || m.entering >= 0) return;
      startSound();
      setTalking(null);
      // walk to the door first
      m.hold = 0;
      m.then = null;
      m.door = placeInfo.id;
      m.target = DOORS[place.id] ?? (place.from + place.to) / 2;
    };
    atDoor.current = (id: string) => {
      router.push({ pathname: '/place/[id]', params: { id } });
      // back out on the street when you come back
      setTimeout(() => {
        me.current.entering = -1;
        inside.setValue(0);
      }, 700);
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
                <Someone key={p.id} person={p} k={k} youAt={youAt} met={!!met[p.id]} reduced={reduced} onPress={() => meet(p)} />
              ))}
              <You k={k} x={youX} pose={pose} flip={flip} inside={inside} />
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

      <View style={styles.paces} pointerEvents="box-none">
        {PACES.map((p, i) => (
          <Pressable key={p.name} accessibilityRole="button" accessibilityLabel={`Pace ${p.name}`} onPress={() => setPaceAt(i)} style={[styles.paceChip, i === paceAt && styles.paceOn]}>
            <Text style={[styles.paceName, i === paceAt && styles.paceTextOn]}>{p.name}</Text>
            <Text style={[styles.paceInfo, i === paceAt && styles.paceTextOn]}>
              {Math.round((p.speed / SPEED) * 100)}%·{stepsPerSecond(p).toFixed(1)}/s
            </Text>
          </Pressable>
        ))}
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
          <Pressable onPress={() => meet(near)} style={styles.pill}>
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
                if (me.current.entering >= 0) return;
                me.current.target = null;
                me.current.door = null;
                me.current.hold = d;
              }}
              onPressOut={() => {
                if (me.current.hold === d) me.current.hold = 0;
              }}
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

/** You: walking through the twelve pictures as you go, or standing in a picture of your own; turning round through
 * facing us, and walking up to a door from behind */
function You({ k, x, pose, flip, inside }: { k: number; x: Animated.Value; pose: Animated.Value; flip: Animated.Value; inside: Animated.Value }) {
  const s = STREET_WALK;
  const c = (PERSON * k) / (s.ground - s.head);
  const w = s.cell.w * c;
  const h = s.cell.h * c;
  const body = (h * 135) / 480;
  const last = s.frames - 1;
  const standing = pose.interpolate({ inputRange: [-1, -0.99], outputRange: [1, 0], extrapolate: 'clamp' });
  const walking = pose.interpolate({ inputRange: [-1, -0.01, 0, last, last + 0.01], outputRange: [0, 0, 1, 1, 0], extrapolate: 'clamp' });
  const along = pose.interpolate({ inputRange: [0, last], outputRange: [0, -last * w], extrapolate: 'clamp' });
  const turning = pose.interpolate({ inputRange: [QUARTER - 0.01, QUARTER], outputRange: [0, 1], extrapolate: 'clamp' });
  const turnAlong = pose.interpolate({ inputRange: [QUARTER, BACK_STEP], outputRange: [0, -(BACK_STEP - QUARTER) * w], extrapolate: 'clamp' });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: -s.middle * c,
        top: FEET_YOU * k - s.ground * c,
        width: w,
        height: h,
        transform: [
          { translateX: x },
          // up the street to the doorstep, a little smaller as you go further away
          { translateY: inside.interpolate({ inputRange: [0, 1], outputRange: [0, -DOORSTEP * k] }) },
          { translateY: h / 2 },
          { scale: inside.interpolate({ inputRange: [0, 1], outputRange: [1, 0.93] }) },
          { translateY: -h / 2 },
          { scaleX: flip },
        ],
      }}>
      <View style={{ position: 'absolute', left: s.middle * c - body / 2, width: body, top: 0, height: s.ground * c }}>
        <Shadow w={body} />
      </View>
      <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden' }}>
        <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w * s.frames, height: h, opacity: walking, transform: [{ translateX: along }] }}>
          <Image source={s.image} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
        </Animated.View>
        <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: standing }}>
          <Image source={s.stand} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
        </Animated.View>
        <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w * 4, height: h, opacity: turning, transform: [{ translateX: turnAlong }] }}>
          <Image source={s.turn} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

/** Someone standing outside their place: breathing, a "!" until you've met, turning to you when you come near */
function Someone({ person, k, youAt, met, reduced, onPress }: { person: Person; k: number; youAt: number; met: boolean; reduced: boolean; onPress: () => void }) {
  const s = SPRITES[person.id];
  const h = PERSON * k * (person.id === 'chanbaak' ? 0.95 : 0.97);
  const w = (h * s.w) / s.h;
  const near = Math.abs(person.x - youAt) < NEAR;
  // they face down the street until you come near, then turn to you
  const face = near ? (youAt < person.x ? -1 : 1) : -1;
  const breathe = useLoop(3400, !reduced);
  const hop = useLoop(900, !reduced && !met);
  const [turn] = useState(() => new Animated.Value(face));
  useEffect(() => {
    // a quick paper turn: thin, then round
    Animated.timing(turn, { toValue: face, duration: 220, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }).start();
  }, [face, turn]);
  // a bounce while they're speaking
  const [talk] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    const off = onSpeech((say) => {
      loop?.stop();
      if (say?.who === person.id) {
        const to = (v: number, ms: number) => Animated.timing(talk, { toValue: v, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
        loop = Animated.loop(Animated.sequence([to(1, 140), to(0, 160)]));
        loop.start();
      } else Animated.timing(talk, { toValue: 0, duration: 120, useNativeDriver: NATIVE }).start();
    });
    return () => {
      off();
      loop?.stop();
    };
  }, [person.id, talk]);

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Talk to ${CHARACTERS[person.id].name}`} onPress={onPress} style={{ position: 'absolute', left: person.x * k - w / 2 - 10, top: FEET_THEM * k - h - 34 * k, width: w + 20, height: h + 34 * k }}>
      <Animated.View
        style={{
          position: 'absolute',
          left: 10,
          bottom: 0,
          width: w,
          height: h,
          transform: [
            { translateY: talk.interpolate({ inputRange: [0, 1], outputRange: [0, -4 * k] }) },
            { translateY: h / 2 },
            { scaleY: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.012] }) },
            { translateY: -h / 2 },
            { scaleX: turn },
          ],
        }}>
        <Shadow w={w} />
        <Image source={s.image} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />
      </Animated.View>
      {!met && (
        <Animated.View style={[styles.bang, { left: (w + 20) / 2 - 13, transform: [{ translateY: hop.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -6, 0] }) }] }]}>
          <Text style={styles.bangText}>!</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

function Shadow({ w }: { w: number }) {
  return <View style={{ position: 'absolute', left: w * 0.08, right: w * 0.08, bottom: -w * 0.06, height: w * 0.14, borderRadius: w, backgroundColor: 'rgba(40,30,60,0.22)' }} />;
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden', backgroundColor: '#AFB9EE' },
  top: { position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.88)', alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 20, color: '#3a3355', fontWeight: '700' },
  title: { flex: 1, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 14, paddingVertical: 6, paddingHorizontal: 12 },
  titleText: { fontSize: 15, fontWeight: '700', color: '#3a3355' },
  titleSmall: { fontSize: 12, color: '#6b6585' },
  paces: { position: 'absolute', top: 62, left: 12, right: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },
  paceChip: { backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 12, paddingVertical: 4, paddingHorizontal: 6, alignItems: 'center' },
  paceOn: { backgroundColor: '#3a3355' },
  paceName: { fontSize: 13, fontWeight: '700', color: '#3a3355' },
  paceInfo: { fontSize: 10, color: '#6b6585' },
  paceTextOn: { color: '#fff' },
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
  bang: { position: 'absolute', top: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: '#F6C343', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  bangText: { fontSize: 16, fontWeight: '900', color: '#3a3355' },
});
