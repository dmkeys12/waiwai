import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';

/**
 * A paper cut-out person: head, body, and an upper and lower piece for each arm and leg, each turning at its joint.
 * The walk is worked out afresh every frame rather than drawn, so it is as smooth as the screen, and it can blend
 * into a run or slow to a stop. The pieces were cut from one AI-drawn sheet of parts and sized to match, all in a
 * 240×480 box, facing left; it's flipped to face right.
 */

export type Gait = 'stand' | 'walk' | 'run';

type Pt = [number, number];
interface PieceInfo {
  w: number;
  h: number;
  pivot: Pt;
}
const RIG = {
  head: { w: 83, h: 95, pivot: [40, 88.2] as Pt },
  torso: { w: 107, h: 171, pivot: [39.6, 154.8] as Pt, neck: [25.2, 7.9] as Pt, shoulder: [59, 41.4] as Pt },
  upperArm: { w: 31, h: 97, pivot: [16.8, 10.6] as Pt, elbow: [15.5, 90.5] as Pt },
  forearm: { w: 27, h: 108, pivot: [16.2, 7.5] as Pt },
  thigh: { w: 35, h: 124, pivot: [17.5, 9.5] as Pt, knee: [18.2, 117.3] as Pt },
  shin: { w: 51, h: 136, pivot: [36, 10.7] as Pt, foot: [36, 128] as Pt },
};
const PICS = {
  head: require('../../../../assets/world/walk/rig/head.webp'),
  torso: require('../../../../assets/world/walk/rig/torso.webp'),
  upperArm: require('../../../../assets/world/walk/rig/upperArm.webp'),
  forearm: require('../../../../assets/world/walk/rig/forearm.webp'),
  thigh: require('../../../../assets/world/walk/rig/thigh.webp'),
  shin: require('../../../../assets/world/walk/rig/shin.webp'),
  upperArmBack: require('../../../../assets/world/walk/rig/upperArm-back.webp'),
  forearmBack: require('../../../../assets/world/walk/rig/forearm-back.webp'),
  thighBack: require('../../../../assets/world/walk/rig/thigh-back.webp'),
  shinBack: require('../../../../assets/world/walk/rig/shin-back.webp'),
};

/** Back to front: the far arm and leg (in shadow), the near leg, the body, the head, the near arm */
const ORDER = [
  ['upperArmBack', 'upperArm'],
  ['forearmBack', 'forearm'],
  ['thighBack', 'thigh'],
  ['shinBack', 'shin'],
  ['thigh', 'thigh'],
  ['shin', 'shin'],
  ['torso', 'torso'],
  ['head', 'head'],
  ['upperArm', 'upperArm'],
  ['forearm', 'forearm'],
] as const;

/** How each gait moves: how far the legs and arms swing, how much the knees and elbows bend, the lean, how long a
 * full stride (two steps) takes, and how high it bounces */
const GAITS = {
  stand: { legs: 0, knees: 0, arms: 0, elbows: 0, lean: 1, cycle: 1.0, bounce: 0 },
  walk: { legs: 22, knees: 44, arms: 20, elbows: 14, lean: 3, cycle: 1.0, bounce: 0 },
  run: { legs: 36, knees: 85, arms: 38, elbows: 70, lean: 11, cycle: 0.62, bounce: 9 },
};
type Params = (typeof GAITS)['walk'];

const rad = (a: number) => (a * Math.PI) / 180;
const turn = ([x, y]: Pt, a: number): Pt => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];
const plus = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const minus = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];

/** Where every piece is, and at what angle, a fraction `ph` (in radians) of the way through a stride */
export function poseAt(ph: number, g: Params) {
  const leg = (p: number) => ({ thigh: g.legs * Math.sin(p), knee: -(5 * Math.min(1, g.legs / 10) + g.knees * Math.max(0, Math.cos(p - 0.6)) ** 1.5) });
  const arm = (p: number) => ({ upper: g.arms * Math.sin(p), lower: 6 + g.elbows * (0.35 + 0.65 * Math.max(0, Math.sin(p))) * Math.min(1, g.arms / 10) });
  const legs = { near: leg(ph), far: leg(ph + Math.PI) };
  const arms = { near: arm(ph + Math.PI), far: arm(ph) };
  const feet = (hip: Pt) =>
    (['near', 'far'] as const).map((s) => {
      const knee = plus(hip, turn(minus(RIG.thigh.knee, RIG.thigh.pivot), legs[s].thigh));
      return { knee, foot: plus(knee, turn(minus(RIG.shin.foot, RIG.shin.pivot), legs[s].thigh + legs[s].knee)) };
    });
  // stand on the lower foot (and, running, spring off it)
  const lowest = Math.max(...feet([0, 0]).map((f) => f.foot[1]));
  const hip: Pt = [130, 472 - lowest - g.bounce * Math.abs(Math.sin(ph * 2))];
  const [near, far] = feet(hip);
  const lean = g.lean;
  const shoulder = plus(hip, turn(minus(RIG.torso.shoulder, RIG.torso.pivot), lean));
  const neck = plus(hip, turn(minus(RIG.torso.neck, RIG.torso.pivot), lean));
  const elbow = (a: number) => plus(shoulder, turn(minus(RIG.upperArm.elbow, RIG.upperArm.pivot), a + lean));
  const at: [Pt, number][] = [
    [shoulder, arms.far.upper + lean],
    [elbow(arms.far.upper), arms.far.upper + lean + arms.far.lower],
    [hip, legs.far.thigh],
    [far.knee, legs.far.thigh + legs.far.knee],
    [hip, legs.near.thigh],
    [near.knee, legs.near.thigh + legs.near.knee],
    [hip, lean],
    [neck, -lean * 0.4],
    [shoulder, arms.near.upper + lean],
    [elbow(arms.near.upper), arms.near.upper + lean + arms.near.lower],
  ];
  // the foot on the ground, which is what moves you along
  const planted = near.foot[1] >= far.foot[1] ? { which: 0, x: near.foot[0] } : { which: 1, x: far.foot[0] };
  return { at, planted };
}

const mix = (a: Params, b: Params, t: number): Params => {
  const o = { ...a };
  (Object.keys(a) as (keyof Params)[]).forEach((k) => (o[k] = a[k] + (b[k] - a[k]) * t));
  return o;
};

/**
 * The cut-out person, `height` tall, walking on the spot (the ground moves under them: `onMove` says how far each
 * frame, in screen pixels). Changing gait eases from one to the other.
 */
export function Puppet({ gait, height, facing = 1, slow = 1, onMove }: { gait: Gait; height: number; facing?: 1 | -1; slow?: number; onMove?: (dx: number) => void }) {
  const k = height / 480;
  const [vals] = useState(() => ORDER.map(() => ({ x: new Animated.Value(0), y: new Animated.Value(0), a: new Animated.Value(0) })));
  const live = useRef({ gait, slow, k, onMove, facing });
  useEffect(() => {
    live.current = { gait, slow, k, onMove, facing };
  });

  useEffect(() => {
    let frame = 0;
    let last = 0;
    let ph = 0;
    let params: Params = { ...GAITS.stand };
    let was = { which: -1, x: 0 };
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000) / live.current.slow;
      last = t;
      // ease towards the gait asked for
      params = mix(params, GAITS[live.current.gait], 1 - Math.exp(-dt * 5));
      ph += (dt / params.cycle) * Math.PI * 2;
      const { at, planted } = poseAt(ph, params);
      at.forEach(([p, a], i) => {
        vals[i].x.setValue(p[0]);
        vals[i].y.setValue(p[1]);
        vals[i].a.setValue(a);
      });
      if (planted.which === was.which) live.current.onMove?.(-(planted.x - was.x) * live.current.k * live.current.facing);
      was = planted;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [vals]);

  return (
    <View pointerEvents="none" style={{ width: 240 * k, height, overflow: 'visible' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, width: 240, height: 480, transform: [{ translateX: -120 * (1 - k) }, { translateY: -240 * (1 - k) }, { scale: k }, { scaleX: -facing }] }}>
        {ORDER.map(([pic, piece], i) => {
          const r: PieceInfo = RIG[piece];
          return (
            <Animated.View
              key={i}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: r.w,
                height: r.h,
                transformOrigin: `${r.pivot[0]}px ${r.pivot[1]}px`,
                transform: [
                  { translateX: Animated.add(vals[i].x, -r.pivot[0]) },
                  { translateY: Animated.add(vals[i].y, -r.pivot[1]) },
                  { rotate: vals[i].a.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) },
                ],
              }}>
              <Image source={PICS[pic]} style={{ width: r.w, height: r.h }} contentFit="fill" accessible={false} />
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

/** The same person drawn as 8 separate pictures by AI, shown one after another (a classic sprite sheet) */
const SHEET = require('../../../../assets/world/walk/you-walk-sheet.webp');
const SHEET_FRAMES = 8;
const CELL = { w: 240, h: 420 };
/** How far one stride (8 frames) carries them, in the sheet's pixels */
const SHEET_STRIDE = 320;

export function SpriteWalker({ gait, height, slow = 1, onMove }: { gait: Gait; height: number; slow?: number; onMove?: (dx: number) => void }) {
  const k = height / CELL.h;
  const [frame, setFrame] = useState(3);
  const live = useRef({ gait, slow, k, onMove });
  useEffect(() => {
    live.current = { gait, slow, k, onMove };
  });
  useEffect(() => {
    let raf = 0;
    let last = 0;
    let at = 3;
    let shown = -1;
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000) / live.current.slow;
      last = t;
      const g = live.current.gait;
      const cycle = g === 'run' ? 0.62 : 1.0;
      if (g === 'stand') at = 3;
      else {
        at = (at + (dt / cycle) * SHEET_FRAMES) % SHEET_FRAMES;
        live.current.onMove?.(-(dt / cycle) * SHEET_STRIDE * live.current.k);
      }
      const f = Math.floor(at);
      if (f !== shown) {
        shown = f;
        setFrame(f);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <View pointerEvents="none" style={{ width: CELL.w * k, height, overflow: 'hidden' }}>
      <Image source={SHEET} style={{ position: 'absolute', left: -frame * CELL.w * k, top: 0, width: CELL.w * SHEET_FRAMES * k, height }} contentFit="fill" accessible={false} />
    </View>
  );
}
