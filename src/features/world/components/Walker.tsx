import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { LAMPLIGHT, NIGHT_BLUE, nightOver } from '@/features/world/art/nightLight';
import { STREET_WALK } from './Puppet';

/**
 * You, walking along a street: twelve drawn pictures one after another as you go, turning round through facing us,
 * and walking up to a door from behind. Everything is in the street picture's own pixels; `person` is how tall you
 * stand in them, and the pace and the steps are scaled to that.
 */

/** How fast you walk, and how tall you are, on the Neighbourhood's street (the others are scaled to match) */
const SPEED = 215;
const PERSON = 122;
/** How far the street moves for one run through the pictures (two steps), for someone `PERSON` tall */
const CYCLE = (STREET_WALK.stride * PERSON) / (STREET_WALK.ground - STREET_WALK.head);
/**
 * Each step is drawn this much longer than the pictures' own: between a walk and a jog, the legs keep a calmer beat
 * (about 3.3 steps a second) than they would locked to the street, and the planted foot slides only a little
 */
const STEP_LONGER = 1.4;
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
/** How far up the street a doorstep is from where you walk, for someone `PERSON` tall */
const DOORSTEP = 38;

export interface Walk {
  /** Where you are along the street, in its pixels */
  x: Animated.Value;
  /** Which picture of you shows (see QUARTER), which way you face, and how far you've gone up to a door */
  pose: Animated.Value;
  flip: Animated.Value;
  inside: Animated.Value;
  /** Where you are, to the nearest 10 pixels, for what's around you */
  at: number;
  /** Walk to a point, and then do something */
  to: (x: number, then?: () => void) => void;
  /** Keep walking one way (-1 or 1) until let go (0) */
  hold: (dir: -1 | 0 | 1) => void;
  /** Walk to a door, turn to it, step up to it, and then go in (with `steps` false, at a counter or a stand, only turn to it) */
  door: (x: number, then: () => void, steps?: boolean) => void;
  /** Stop where you are */
  stop: () => void;
  /** Stand somewhere, facing a way: on coming back out of a door, or arriving on a street */
  stand: (x: number, face?: 1 | -1) => void;
  /** Whether you're on your way in through a door */
  busy: () => boolean;
}

/**
 * Walking, a frame at a time, kept out of React so it doesn't redraw the page. `onFrame` hears where you are each
 * frame and which way you face, and whether you're on the move, to bring the street along with you.
 */
/** An iPhone or iPad, in Safari (see onScreen) */
const APPLE_TOUCH = Platform.OS === 'web' && typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/**
 * Where you are on the street, in screen points. Safari on an iPhone or iPad scrolls the street in whole points only,
 * so there you're kept to whole points too, or you'd slip against the street by part of one each frame (a jitter).
 */
function onScreen(x: Animated.Value, k: number) {
  const v = Animated.add(Animated.multiply(x, k), 0.5);
  return APPLE_TOUCH ? Animated.subtract(v, Animated.modulo(v, 1)) : Animated.multiply(x, k);
}

export function useWalk({ start, person, min, max, onFrame }: { start: number; person: number; min: number; max: number; onFrame?: (x: number, face: 1 | -1, moving: boolean, dt: number) => void }): Walk {
  const me = useRef({ x: start, target: null as number | null, hold: 0, then: null as (() => void) | null, door: null as (() => void) | null, steps: true, entering: -1, face: 1 as 1 | -1 });
  const [x] = useState(() => new Animated.Value(start));
  const [pose] = useState(() => new Animated.Value(-1));
  const [flip] = useState(() => new Animated.Value(1));
  const [inside] = useState(() => new Animated.Value(0));
  const [at, setAt] = useState(Math.round(start / 10) * 10);
  const live = useRef({ person, min, max, onFrame });
  useEffect(() => {
    live.current = { person, min, max, onFrame };
  });

  useEffect(() => {
    let raf = 0;
    let last = 0;
    let shown = -1;
    let step = 0;
    let picture = -1;
    // turning round: how long it's been going (-1: not turning), and which way you'll face
    let turning = -1;
    let turnTo: 1 | -1 = 1;
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      const m = me.current;
      const { person: tall, min: lo, max: hi } = live.current;
      const size = tall / PERSON;
      let dir = m.hold;
      if (!dir && m.target != null) {
        const d = m.target - m.x;
        if (Math.abs(d) < 3) {
          m.target = null;
          if (m.door) m.entering = 0;
          const then = m.then;
          m.then = null;
          then?.();
        } else dir = Math.sign(d);
      }
      let now = -1;
      if (m.entering >= 0) {
        // turned to the door, a few steps up to it, then in
        dir = 0;
        m.entering += dt;
        // at a counter or a stand you only turn to it: no steps up
        const stepping = m.steps ? Math.max(0, m.entering - DOOR_TURN) / DOOR_STEP : m.entering < DOOR_TURN ? 0 : DOOR_STEPS;
        const n = Math.floor(stepping);
        now = m.entering < DOOR_TURN || n >= DOOR_STEPS ? BACK : BACK_STEP;
        flip.setValue(n % 2 ? -1 : 1);
        inside.setValue(m.steps ? Math.min(1, stepping / DOOR_STEPS) : 0);
        if (n >= DOOR_STEPS && m.door) {
          const go = m.door;
          m.door = null;
          go();
        }
      } else if (dir && dir !== m.face && turning < 0) {
        turning = 0;
        turnTo = dir as 1 | -1;
      }
      if (turning >= 0) {
        // stop, turn to face us, and round the other way
        turning += dt;
        const stage = Math.floor(turning / TURN_STEP);
        if (stage >= 3) {
          m.face = turnTo;
          turning = -1;
        } else {
          now = stage === 1 ? FRONT : QUARTER;
          flip.setValue(stage === 2 ? turnTo : m.face);
          dir = 0;
        }
      }
      if (dir) {
        const move = Math.min(SPEED * size * dt, m.target != null && !m.hold ? Math.abs(m.target - m.x) : Infinity);
        m.x = Math.max(lo, Math.min(hi, m.x + dir * move));
        // at the end of the street, stop
        if ((m.x <= lo && dir < 0) || (m.x >= hi && dir > 0)) {
          m.target = null;
          m.hold = 0;
        }
        step = (step + (move / (CYCLE * size * STEP_LONGER)) * STREET_WALK.frames) % STREET_WALK.frames;
        now = Math.floor(step);
      } else step = 0;
      if (m.entering < 0 && turning < 0) flip.setValue(m.face);
      if (now !== picture) {
        picture = now;
        pose.setValue(now);
      }
      x.setValue(m.x);
      live.current.onFrame?.(m.x, m.face, !!dir || turning >= 0 || m.entering >= 0, dt);
      const rounded = Math.round(m.x / 10) * 10;
      if (rounded !== shown) {
        shown = rounded;
        setAt(rounded);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [x, pose, flip, inside]);

  const [controls] = useState(() => {
    const free = () => me.current.entering < 0;
    return {
      to: (to: number, then?: () => void) => {
        if (!free()) return;
        me.current.hold = 0;
        me.current.door = null;
        me.current.then = then ?? null;
        me.current.target = Math.max(live.current.min, Math.min(live.current.max, to));
      },
      hold: (dir: -1 | 0 | 1) => {
        if (!free()) return;
        if (!dir) {
          me.current.hold = 0;
          return;
        }
        me.current.target = null;
        me.current.then = null;
        me.current.door = null;
        me.current.hold = dir;
      },
      door: (to: number, then: () => void, steps = true) => {
        if (!free()) return;
        me.current.steps = steps;
        me.current.hold = 0;
        me.current.then = null;
        me.current.door = then;
        me.current.target = to;
      },
      stop: () => {
        if (!free()) return;
        me.current.hold = 0;
        me.current.target = null;
        me.current.then = null;
        me.current.door = null;
      },
      stand: (to: number, face?: 1 | -1) => {
        me.current.x = to;
        me.current.target = null;
        me.current.then = null;
        me.current.door = null;
        me.current.hold = 0;
        me.current.entering = -1;
        if (face) me.current.face = face;
        inside.setValue(0);
      },
      busy: () => !free(),
    };
  });
  return { x, pose, flip, inside, at, ...controls };
}

/**
 * You, drawn: `k` is how big the street is drawn, `feet` how far down its picture you walk, and `person` how tall
 * you are, both in its pixels
 */
export function Walker({ walk, k, feet, person, dusk, light, slope }: { walk: Walk; k: number; feet: number; person: number; /** 0 day … 1 night: you're in the shade after dark */ dusk?: Animated.Value; /** how lit you are along the street after dark (nightLight's lightAlong) */ light?: { inputRange: number[]; outputRange: number[] }; /** where the pavement steps down: from x, to x, by how much */ slope?: [number, number, number] }) {
  const s = STREET_WALK;
  const c = (person * k) / (s.ground - s.head);
  const w = s.cell.w * c;
  const h = s.cell.h * c;
  const body = (h * 135) / 480;
  const last = s.frames - 1;
  const { pose, flip, inside } = walk;
  const standing = pose.interpolate({ inputRange: [-1, -0.99], outputRange: [1, 0], extrapolate: 'clamp' });
  const walking = pose.interpolate({ inputRange: [-1, -0.01, 0, last, last + 0.01], outputRange: [0, 0, 1, 1, 0], extrapolate: 'clamp' });
  const along = pose.interpolate({ inputRange: [0, last], outputRange: [0, -last * w], extrapolate: 'clamp' });
  const turning = pose.interpolate({ inputRange: [QUARTER - 0.01, QUARTER], outputRange: [0, 1], extrapolate: 'clamp' });
  const turnAlong = pose.interpolate({ inputRange: [QUARTER, BACK_STEP], outputRange: [0, -(BACK_STEP - QUARTER) * w], extrapolate: 'clamp' });
  const [x] = useState(() => onScreen(walk.x, k));
  const [scaled, setScaled] = useState({ k, x });
  const [night, setNight] = useState({ dusk, light, over: dusk && nightOver(dusk, light ? walk.x.interpolate({ ...light, extrapolate: 'clamp' }) : 0) });
  if (night.dusk !== dusk || night.light !== light) setNight({ dusk, light, over: dusk && nightOver(dusk, light ? walk.x.interpolate({ ...light, extrapolate: 'clamp' }) : 0) });
  if (scaled.k !== k) setScaled({ k, x: onScreen(walk.x, k) });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: -s.middle * c,
        top: feet * k - s.ground * c,
        width: w,
        height: h,
        transform: [
          { translateX: scaled.x },
          // down the step, where the pavement drops
          { translateY: slope ? walk.x.interpolate({ inputRange: [slope[0], slope[1]], outputRange: [0, slope[2] * k], extrapolate: 'clamp' }) : 0 },
          // up to the doorstep, a little smaller as you go further away
          { translateY: inside.interpolate({ inputRange: [0, 1], outputRange: [0, (-DOORSTEP * person * k) / PERSON] }) },
          { translateY: h / 2 },
          { scale: inside.interpolate({ inputRange: [0, 1], outputRange: [1, 0.93] }) },
          { translateY: -h / 2 },
          { scaleX: flip },
        ],
      }}
    >
      <View style={{ position: 'absolute', left: s.middle * c - body / 2, width: body, top: 0, height: s.ground * c }}>
        <View style={{ position: 'absolute', left: body * 0.08, right: body * 0.08, bottom: -body * 0.06, height: body * 0.14, borderRadius: body, backgroundColor: 'rgba(40,30,60,0.22)' }} />
      </View>
      <Pictures w={w} h={h} walking={walking} along={along} standing={standing} turning={turning} turnAlong={turnAlong} />
      {/* after dark, the same in the evening's blue over the top, and warmer under the lamps */}
      {night.over && (
        <>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: night.over.shade }]}>
            <Pictures w={w} h={h} walking={walking} along={along} standing={standing} turning={turning} turnAlong={turnAlong} tint={NIGHT_BLUE} />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: night.over.warm }]}>
            <Pictures w={w} h={h} walking={walking} along={along} standing={standing} turning={turning} turnAlong={turnAlong} tint={LAMPLIGHT} />
          </Animated.View>
        </>
      )}
    </Animated.View>
  );
}

type Fade = Animated.AnimatedInterpolation<number>;
/** The walk, the standing picture and the turning ones, one showing at a time */
function Pictures({ w, h, walking, along, standing, turning, turnAlong, tint }: { w: number; h: number; walking: Fade; along: Fade; standing: Fade; turning: Fade; turnAlong: Fade; tint?: string }) {
  const s = STREET_WALK;
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden' }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w * s.frames, height: h, opacity: walking, transform: [{ translateX: along }] }}>
        <Image source={s.image} tintColor={tint} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: standing }}>
        <Image source={s.stand} tintColor={tint} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w * 4, height: h, opacity: turning, transform: [{ translateX: turnAlong }] }}>
        <Image source={s.turn} tintColor={tint} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      </Animated.View>
    </View>
  );
}
