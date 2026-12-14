import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { NATIVE, useLoop } from './anim';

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
interface Rig {
  /** The box it stands in, where its feet touch the ground, and which way the pieces were drawn facing */
  box: { w: number; h: number; ground: number };
  faces: 1 | -1;
  head: PieceInfo;
  torso: PieceInfo & { neck: Pt; shoulder: Pt };
  upperArm: PieceInfo & { elbow: Pt };
  forearm: PieceInfo;
  thigh: PieceInfo & { knee: Pt };
  shin: PieceInfo & { foot: Pt };
  pics: Record<(typeof ORDER)[number][0], number>;
}

export type RigName = 'paper' | 'drawn';
const RIGS: Record<RigName, Rig> = {
  // cut from an AI-drawn sheet of separate parts, resized to fit together
  paper: {
    box: { w: 240, h: 480, ground: 472 },
    faces: -1,
    head: { w: 83, h: 95, pivot: [40, 88.2] },
    torso: { w: 107, h: 171, pivot: [39.6, 154.8], neck: [25.2, 7.9], shoulder: [59, 41.4] },
    upperArm: { w: 31, h: 97, pivot: [16.8, 10.6], elbow: [15.5, 90.5] },
    forearm: { w: 27, h: 108, pivot: [16.2, 7.5] },
    thigh: { w: 35, h: 124, pivot: [17.5, 9.5], knee: [18.2, 117.3] },
    shin: { w: 51, h: 136, pivot: [36, 10.7], foot: [36, 128] },
    pics: {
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
    },
  },
  // cut out of one frame of the AI-drawn walk (mid-step, the near leg straight and the arm hanging), so it keeps that
  // drawing's shape; the jacket behind the arm is filled in plain
  drawn: {
    box: { w: 240, h: 420, ground: 411 },
    faces: 1,
    head: { w: 73, h: 85, pivot: [39, 78] },
    torso: { w: 96, h: 144, pivot: [73, 145], neck: [65, 7], shoulder: [53, 29] },
    upperArm: { w: 46, h: 73, pivot: [24, 16], elbow: [24, 64] },
    forearm: { w: 65, h: 105, pivot: [24, 11] },
    thigh: { w: 43, h: 95, pivot: [19, 7], knee: [25, 81] },
    shin: { w: 65, h: 124, pivot: [16, 11], foot: [25, 120] },
    pics: {
      head: require('../../../../assets/world/walk/rig2/head.webp'),
      torso: require('../../../../assets/world/walk/rig2/torso.webp'),
      upperArm: require('../../../../assets/world/walk/rig2/upperArm.webp'),
      forearm: require('../../../../assets/world/walk/rig2/forearm.webp'),
      thigh: require('../../../../assets/world/walk/rig2/thigh.webp'),
      shin: require('../../../../assets/world/walk/rig2/shin.webp'),
      upperArmBack: require('../../../../assets/world/walk/rig2/upperArm-back.webp'),
      forearmBack: require('../../../../assets/world/walk/rig2/forearm-back.webp'),
      thighBack: require('../../../../assets/world/walk/rig2/thigh-back.webp'),
      shinBack: require('../../../../assets/world/walk/rig2/shin-back.webp'),
    },
  },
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
  walk: { legs: 22, knees: 44, arms: 15, elbows: 10, lean: 3, cycle: 1.0, bounce: 0 },
  run: { legs: 36, knees: 85, arms: 38, elbows: 70, lean: 11, cycle: 0.62, bounce: 9 },
};
type Params = (typeof GAITS)['walk'];

const rad = (a: number) => (a * Math.PI) / 180;
const turn = ([x, y]: Pt, a: number): Pt => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];
const plus = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const minus = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];

/** Where every piece is, and at what angle, a fraction `ph` (in radians) of the way through a stride */
export function poseAt(ph: number, g: Params, rig: Rig) {
  // the angles are worked out for a person facing left (forward is clockwise): mirrored for one drawn facing right
  const d = -rig.faces;
  const leg = (p: number) => ({ thigh: d * g.legs * Math.sin(p), knee: -d * (5 * Math.min(1, g.legs / 10) + g.knees * Math.max(0, Math.cos(p - 0.6)) ** 1.5) });
  // the forearm follows the upper arm a moment late, bending most as the arm comes forward
  const arm = (p: number) => ({ upper: d * g.arms * Math.sin(p), lower: d * (4 + g.elbows * (0.3 + 0.7 * Math.max(0, Math.sin(p - 0.45))) * Math.min(1, g.arms / 10)) });
  const legs = { near: leg(ph), far: leg(ph + Math.PI) };
  const arms = { near: arm(ph + Math.PI), far: arm(ph) };
  const feet = (hip: Pt) =>
    (['near', 'far'] as const).map((s) => {
      const knee = plus(hip, turn(minus(rig.thigh.knee, rig.thigh.pivot), legs[s].thigh));
      return { knee, foot: plus(knee, turn(minus(rig.shin.foot, rig.shin.pivot), legs[s].thigh + legs[s].knee)) };
    });
  // stand on the lower foot (and, running, spring off it)
  const lowest = Math.max(...feet([0, 0]).map((f) => f.foot[1]));
  const hip: Pt = [130, rig.box.ground - lowest - g.bounce * Math.abs(Math.sin(ph * 2))];
  const [near, far] = feet(hip);
  const lean = d * g.lean;
  const shoulder = plus(hip, turn(minus(rig.torso.shoulder, rig.torso.pivot), lean));
  const neck = plus(hip, turn(minus(rig.torso.neck, rig.torso.pivot), lean));
  const elbow = (a: number) => plus(shoulder, turn(minus(rig.upperArm.elbow, rig.upperArm.pivot), a + lean));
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
export function Puppet({ gait, height, facing = 1, slow = 1, rig: rigName = 'drawn', onMove }: { gait: Gait; height: number; facing?: 1 | -1; slow?: number; rig?: RigName; onMove?: (dx: number) => void }) {
  const rig = RIGS[rigName];
  const k = height / rig.box.h;
  const [vals] = useState(() => ORDER.map(() => ({ x: new Animated.Value(0), y: new Animated.Value(0), a: new Animated.Value(0) })));
  const live = useRef({ gait, slow, k, onMove, facing, rig });
  useEffect(() => {
    live.current = { gait, slow, k, onMove, facing, rig };
  });
  // turning round: a quick paper flip, narrowing to its edge and opening out the other way
  const [flip] = useState(() => new Animated.Value(facing));
  useEffect(() => {
    const a = Animated.timing(flip, { toValue: facing, duration: 320 * slow, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [facing, flip, slow]);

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
      const { at, planted } = poseAt(ph, params, live.current.rig);
      at.forEach(([p, a], i) => {
        vals[i].x.setValue(p[0]);
        vals[i].y.setValue(p[1]);
        vals[i].a.setValue(a);
      });
      if (planted.which === was.which) live.current.onMove?.((planted.x - was.x) * live.current.k * live.current.facing * live.current.rig.faces);
      was = planted;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [vals]);

  return (
    <View pointerEvents="none" style={{ width: rig.box.w * k, height, overflow: 'visible' }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: rig.box.w, height: rig.box.h, transform: [{ translateX: (-rig.box.w / 2) * (1 - k) }, { translateY: (-rig.box.h / 2) * (1 - k) }, { scale: k }, { scaleX: Animated.multiply(flip, rig.faces) }] }}>
        {ORDER.map(([pic, piece], i) => {
          const r: PieceInfo = rig[piece];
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
              <Image source={rig.pics[pic]} style={{ width: r.w, height: r.h }} contentFit="fill" accessible={false} />
            </Animated.View>
          );
        })}
      </Animated.View>
    </View>
  );
}

/**
 * The same person drawn by AI as a run of pictures, shown one after another (a classic sprite sheet), and standing
 * still in a picture of their own. `first`: 8 pictures from a description of a walk; `twelve`: 12, each drawn from a
 * pose worked out like the puppet's (so every one is a different moment of the stride), with a standing picture;
 * `paint`: 12 drawn over the puppet at each moment, so the legs move evenly and the planted foot stays put;
 * `blur`: the same, with the legs smeared a little along the way they are moving.
 */
export type SheetName = 'first' | 'twelve' | 'paint' | 'blur';
const SHEETS: Record<SheetName, { image: number; frames: number; cell: { w: number; h: number }; stride: number; stand: number | null; standFrame: number }> = {
  first: { image: require('../../../../assets/world/walk/you-walk-sheet.webp'), frames: 8, cell: { w: 240, h: 420 }, stride: 320, stand: null, standFrame: 3 },
  twelve: { image: require('../../../../assets/world/walk/you-walk12.webp'), frames: 12, cell: { w: 280, h: 420 }, stride: 300, stand: require('../../../../assets/world/walk/you-stand.webp'), standFrame: 0 },
  paint: { image: require('../../../../assets/world/walk/you-walk-po.webp'), frames: 12, cell: { w: 280, h: 420 }, stride: 300, stand: require('../../../../assets/world/walk/you-stand.webp'), standFrame: 0 },
  blur: { image: require('../../../../assets/world/walk/you-walk-po-blur.webp'), frames: 12, cell: { w: 280, h: 420 }, stride: 300, stand: require('../../../../assets/world/walk/you-stand.webp'), standFrame: 0 },
};
/** The walk the street uses (A3), and where in its pictures the feet and the top of the head are */
export const STREET_WALK = {
  ...SHEETS.paint,
  ground: 411,
  head: 20,
  middle: 133,
  /** Standing pictures for turning round and going in: three-quarters towards you, facing you, and from behind */
  turn: require('../../../../assets/world/walk/you-turn.webp') as number,
};

/** It has no pictures of turning round, so it just flips to face the other way */
export function SpriteWalker({ gait, height, facing = 1, slow = 1, sheet = 'twelve', onMove }: { gait: Gait; height: number; facing?: 1 | -1; slow?: number; sheet?: SheetName; onMove?: (dx: number) => void }) {
  const sh = SHEETS[sheet];
  const k = height / sh.cell.h;
  const [frame, setFrame] = useState(-1);
  const live = useRef({ gait, slow, k, onMove, facing, sh });
  useEffect(() => {
    live.current = { gait, slow, k, onMove, facing, sh };
  });
  useEffect(() => {
    let raf = 0;
    let last = 0;
    let at = 0;
    let shown = -2;
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000) / live.current.slow;
      last = t;
      const { gait: g, sh: s } = live.current;
      const cycle = g === 'run' ? 0.62 : 1.0;
      let f = -1;
      if (g !== 'stand') {
        at = (at + (dt / cycle) * s.frames) % s.frames;
        f = Math.floor(at);
        live.current.onMove?.(-(dt / cycle) * s.stride * live.current.k * live.current.facing);
      }
      if (f !== shown) {
        shown = f;
        setFrame(f);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  // standing: its own picture if it has one, breathing gently
  const breathe = useLoop(3400, frame < 0);
  const standing = frame < 0;
  const f = standing ? sh.standFrame : frame;
  return (
    <View pointerEvents="none" style={{ width: sh.cell.w * k, height, overflow: 'hidden', transform: [{ scaleX: facing }] }}>
      {standing && sh.stand ? (
        <Animated.View style={{ position: 'absolute', left: 0, bottom: 0, width: sh.cell.w * k, height, transformOrigin: 'bottom', transform: [{ scaleY: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.008] }) }] }}>
          <Image source={sh.stand} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
        </Animated.View>
      ) : (
        <Image source={sh.image} style={{ position: 'absolute', left: -f * sh.cell.w * k, top: 0, width: sh.cell.w * sh.frames * k, height }} contentFit="fill" accessible={false} />
      )}
    </View>
  );
}
