import { Image } from 'expo-image';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { STREET_WALK } from './Puppet';

/**
 * People going about their day along the street: two to five at a time, slower than you. Some walk from one end to
 * the other, some come out of a door and go on their way, some walk up to a door and go in. Each is twelve drawn
 * pictures of a walk, laid out like yours (assets/world/walk/passer-*.webp), so they're sized and placed the same.
 */

const WALKERS: { id: string; image: number }[] = [
  { id: 'office', image: require('../../../../assets/world/walk/passer-office.webp') },
  { id: 'student', image: require('../../../../assets/world/walk/passer-student.webp') },
  { id: 'auntie', image: require('../../../../assets/world/walk/passer-auntie.webp') },
  { id: 'hoodie', image: require('../../../../assets/world/walk/passer-hoodie.webp') },
  { id: 'cardigan', image: require('../../../../assets/world/walk/passer-cardigan.webp') },
  { id: 'grandpa', image: require('../../../../assets/world/walk/passer-grandpa.webp') },
];

/** Your pace and height on the Neighbourhood's street (as in Walker), and how fast they go against that */
const SPEED = 215;
const PERSON = 122;
const PACE: [number, number] = [0.42, 0.58];
/** How far they go for one run through the pictures (two steps), for someone `PERSON` tall: shorter steps than yours */
const CYCLE = ((STREET_WALK.stride * PERSON) / (STREET_WALK.ground - STREET_WALK.head)) * 0.85;
/** How far up the pavement they walk from your line (further back than you), for someone `PERSON` tall */
const LANES: [number, number] = [6, 18];
/** A doorstep, as yours, and how long stepping up to it (or down from it) takes, in seconds */
const DOORSTEP = 38;
const DOOR_TIME = 0.7;
/** How long until someone else comes along, in seconds */
const GAP: [number, number] = [1.5, 7];

const rand = ([a, b]: [number, number]) => a + Math.random() * (b - a);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

type Plan = 'across' | 'in' | 'out';
interface Passer {
  key: number;
  who: number;
  lane: number;
  /** Their own moving parts */
  x: Animated.Value;
  pose: Animated.Value;
  flip: Animated.Value;
  /** 0 on the pavement, 1 at a doorstep (and gone) */
  inside: Animated.Value;
}
interface Going {
  passer: Passer;
  plan: Plan;
  at: number;
  dir: 1 | -1;
  to: number;
  speed: number;
  step: number;
  /** stepping up to (or down from) a door: how far through, in seconds; -1 while walking */
  door: number;
}

/**
 * `W` is how long the street is, `doors` where you can go in along it, `feet` how far down it everyone walks, and
 * `person` how tall you are, all in the street picture's pixels; `k` is how big it's drawn. Whoever walks further up
 * the pavement than `behind` is drawn before `between` (the lamp posts), and everyone else after it.
 */
export function PassersBy({ W, doors, feet, slope, person, k, active, dusk, behind, between }: { W: number; doors: number[]; feet: number; slope?: [number, number, number]; person: number; k: number; active: boolean; dusk?: Animated.Value; behind: number; between: ReactNode }) {
  const [shown, setShown] = useState<Passer[]>([]);
  const live = useRef({ W, doors, person });
  useEffect(() => {
    live.current = { W, doors, person };
  });

  useEffect(() => {
    if (!active) return;
    const size = () => live.current.person / PERSON;
    const off = () => 0.6 * live.current.person;
    let key = 0;
    const going: Going[] = [];
    // how many there are on this street: two to five, and when the next one comes along
    const most = 2 + Math.floor(Math.random() * 4);
    let next = rand(GAP);
    const update = () => setShown(going.map((g) => g.passer));
    // who's out: not the same person twice at once, if there's anyone else
    const someone = () => {
      const out = new Set(going.map((g) => g.passer.who));
      const free = WALKERS.map((_, i) => i).filter((i) => !out.has(i));
      return pick(free.length ? free : WALKERS.map((_, i) => i));
    };
    const start = (already: boolean) => {
      const { W: long, doors: ds } = live.current;
      const plan: Plan = ds.length ? pick<Plan>(['across', 'across', 'in', 'out']) : 'across';
      const end = Math.random() < 0.5 ? -off() : long + off();
      const door = pick(ds);
      let at = plan === 'out' ? door : end;
      let to = plan === 'in' ? door : plan === 'out' ? (Math.random() < 0.5 ? -off() : long + off()) : long - end;
      // when the street first shows, some are already partway along it
      if (already && plan !== 'out') at = at + (to - at) * rand([0.1, 0.8]);
      if (Math.abs(to - at) < 20) to = at < long / 2 ? long + off() : -off();
      const dir = to > at ? 1 : -1;
      const passer: Passer = {
        key: key++,
        who: someone(),
        lane: rand(LANES),
        x: new Animated.Value(at),
        pose: new Animated.Value(0),
        flip: new Animated.Value(dir),
        inside: new Animated.Value(plan === 'out' && !already ? 1 : 0),
      };
      going.push({ passer, plan, at, dir, to, speed: rand(PACE), step: Math.random() * STREET_WALK.frames, door: plan === 'out' && !already ? 0 : -1 });
    };
    // some there already as you arrive
    for (let n = 1 + Math.floor(Math.random() * Math.min(3, most)); n > 0; n--) start(true);
    update();

    let raf = 0;
    let last = 0;
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      let changed = false;
      for (let i = going.length - 1; i >= 0; i--) {
        const g = going[i];
        const p = g.passer;
        if (g.door >= 0) {
          // stepping down from a door, out onto the pavement, or up to one and in
          g.door += dt;
          const through = Math.min(1, g.door / DOOR_TIME);
          p.inside.setValue(g.plan === 'out' ? 1 - through : through);
          if (through < 1) continue;
          g.door = -1;
          if (g.plan === 'in') {
            going.splice(i, 1);
            changed = true;
            continue;
          }
        }
        const move = Math.min(SPEED * size() * g.speed * dt, Math.abs(g.to - g.at));
        g.at += g.dir * move;
        g.step = (g.step + (move / (CYCLE * size())) * STREET_WALK.frames) % STREET_WALK.frames;
        p.x.setValue(g.at);
        p.pose.setValue(Math.floor(g.step));
        if (Math.abs(g.to - g.at) < 0.5) {
          if (g.plan === 'in') g.door = 0;
          else {
            going.splice(i, 1);
            changed = true;
          }
        }
      }
      next -= dt;
      if (next <= 0) {
        next = rand(GAP);
        if (going.length < most) {
          start(false);
          changed = true;
        }
      }
      if (changed) update();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      setShown([]);
    };
  }, [active]);

  const size = person / PERSON;
  const back = (p: Passer) => feet - p.lane * size < behind;
  const draw = (p: Passer) => <Someone key={p.key} p={p} feet={feet} slope={slope} person={person} k={k} dusk={dusk} />;
  return (
    <>
      {shown.filter(back).map(draw)}
      {between}
      {shown.filter((p) => !back(p)).map(draw)}
    </>
  );
}

function Someone({ p, feet, slope, person, k, dusk }: { p: Passer; feet: number; slope?: [number, number, number]; person: number; k: number; dusk?: Animated.Value }) {
  const s = STREET_WALK;
  const size = person / PERSON;
  const c = (person * k) / (s.ground - s.head);
  const w = s.cell.w * c;
  const h = s.cell.h * c;
  const body = (h * 135) / 480;
  const image = WALKERS[p.who].image;
  const [along] = useState(() => p.pose.interpolate({ inputRange: [0, s.frames - 1], outputRange: [0, -(s.frames - 1) * w] }));
  const [x] = useState(() => Animated.multiply(p.x, k));
  const strip = (tint?: string) => (
    <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden' }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w * s.frames, height: h, transform: [{ translateX: along }] }}>
        <Image source={image} tintColor={tint} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      </Animated.View>
    </View>
  );
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: -s.middle * c,
        top: (feet - p.lane * size) * k - s.ground * c,
        width: w,
        height: h,
        opacity: p.inside.interpolate({ inputRange: [0, 0.55, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateX: x },
          { translateY: slope ? p.x.interpolate({ inputRange: [slope[0], slope[1]], outputRange: [0, slope[2] * k], extrapolate: 'clamp' }) : 0 },
          { translateY: p.inside.interpolate({ inputRange: [0, 1], outputRange: [0, -DOORSTEP * size * k] }) },
          { translateY: h / 2 },
          { scale: p.inside.interpolate({ inputRange: [0, 1], outputRange: [1, 0.93] }) },
          { translateY: -h / 2 },
          { scaleX: p.flip },
        ],
      }}
    >
      <View style={{ position: 'absolute', left: s.middle * c - body / 2, width: body, top: 0, height: s.ground * c }}>
        <View style={{ position: 'absolute', left: body * 0.08, right: body * 0.08, bottom: -body * 0.06, height: body * 0.14, borderRadius: body, backgroundColor: 'rgba(40,30,60,0.2)' }} />
      </View>
      {strip()}
      {/* after dark, in the evening's blue, as you are */}
      {dusk && <Animated.View style={[StyleSheet.absoluteFill, { opacity: dusk.interpolate({ inputRange: [0, 1], outputRange: [0, 0.42] }) }]}>{strip('#1B2150')}</Animated.View>}
    </Animated.View>
  );
}
