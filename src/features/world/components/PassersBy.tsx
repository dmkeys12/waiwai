import { Image } from 'expo-image';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { LAMPLIGHT, NIGHT_BLUE, nightOver } from '@/features/world/art/nightLight';
import { STREET_WALK } from './Puppet';
import { useLoop } from './anim';

/**
 * People going about their day along the street: two to five at a time, slower than you. Some walk from one end to
 * the other, some come out of a door and go on their way, some walk up to a door, turn their back to us and go in.
 * Each is twelve drawn pictures of a walk, laid out like yours (assets/world/walk/passer-*.webp), so they're sized and
 * placed the same, and two of turning away (three-quarters, then their back: passer-*-turn.webp).
 */

const WALKERS: { id: string; image: number; turn: number }[] = [
  { id: 'office', image: require('../../../../assets/world/walk/passer-office.webp'), turn: require('../../../../assets/world/walk/passer-office-turn.webp') },
  { id: 'student', image: require('../../../../assets/world/walk/passer-student.webp'), turn: require('../../../../assets/world/walk/passer-student-turn.webp') },
  { id: 'auntie', image: require('../../../../assets/world/walk/passer-auntie.webp'), turn: require('../../../../assets/world/walk/passer-auntie-turn.webp') },
  { id: 'hoodie', image: require('../../../../assets/world/walk/passer-hoodie.webp'), turn: require('../../../../assets/world/walk/passer-hoodie-turn.webp') },
  { id: 'cardigan', image: require('../../../../assets/world/walk/passer-cardigan.webp'), turn: require('../../../../assets/world/walk/passer-cardigan-turn.webp') },
  { id: 'grandpa', image: require('../../../../assets/world/walk/passer-grandpa.webp'), turn: require('../../../../assets/world/walk/passer-grandpa-turn.webp') },
  { id: 'courier', image: require('../../../../assets/world/walk/passer-courier.webp'), turn: require('../../../../assets/world/walk/passer-courier-turn.webp') },
  { id: 'blazer', image: require('../../../../assets/world/walk/passer-blazer.webp'), turn: require('../../../../assets/world/walk/passer-blazer-turn.webp') },
  { id: 'kid', image: require('../../../../assets/world/walk/passer-kid.webp'), turn: require('../../../../assets/world/walk/passer-kid-turn.webp') },
  { id: 'uncle', image: require('../../../../assets/world/walk/passer-uncle.webp'), turn: require('../../../../assets/world/walk/passer-uncle-turn.webp') },
];
/** What `pose` means past the walk's twelve pictures: turned three-quarters away, and their back to us */
const QUARTER = 20;
const BACK = 21;

/** Your pace and height on the Neighbourhood's street (as in Walker), and how fast they go against that */
const SPEED = 215;
const PERSON = 122;
const PACE: [number, number] = [0.29, 0.41];
/** How far they go for one run through the pictures (two steps), for someone `PERSON` tall: shorter steps than yours */
const CYCLE = ((STREET_WALK.stride * PERSON) / (STREET_WALK.ground - STREET_WALK.head)) * 0.85;
/** How far up the pavement they walk from your line (further back than you), for someone `PERSON` tall */
const LANES: [number, number] = [6, 18];
/** Going in, in seconds: turning three-quarters away, then their back to the door for a moment, then gone; and coming
 * out, how long they take to appear */
const TURNING = 0.12;
const FACING_IN = 0.4;
const GOING = 0.2;
const APPEAR = 0.2;
/** Stopped to talk: the picture of their walk they stand in (feet together), and how long they wait for you */
const STAND = 1;
const WAIT = 8;
/** How long until someone else comes along, in seconds */
const GAP: [number, number] = [0.8, 4];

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
  /** 0 there, 1 gone (in through a door, or not yet out of one) */
  gone: Animated.Value;
}
interface Going {
  passer: Passer;
  plan: Plan;
  at: number;
  dir: 1 | -1;
  to: number;
  speed: number;
  step: number;
  /** going in at a door (or coming out of one): how long it's been, in seconds; -1 while walking */
  door: number;
  /** stopped to talk to you: how long they'll wait for you to come up (seconds), or 0 walking on */
  held: number;
}

/** One you've stopped (by tapping them): who they are, and where they are along the street */
export interface Stopped {
  walker: string;
  x: number;
}

/**
 * `W` is how long the street is, `doors` where you can go in along it, `feet` how far down it everyone walks, and
 * `person` how tall you are, all in the street picture's pixels; `k` is how big it's drawn. Whoever walks further up
 * the pavement than `behind` is drawn before `between` (the lamp posts), and everyone else after it.
 */
export function PassersBy({ W, doors, feet, slope, person, k, active, dusk, light, behind, between, canStop, onStop }: { W: number; doors: number[]; feet: number; slope?: [number, number, number]; person: number; k: number; active: boolean; dusk?: Animated.Value; light?: { inputRange: number[]; outputRange: number[] }; behind: number; between: ReactNode; /** whether this walker can be stopped to talk to, here */ canStop?: (walker: string) => boolean; /** you've stopped one: where they'll wait for you (the x you'll stand at), or null if you can't go to them now */ onStop?: (them: Stopped) => number | null }) {
  const [shown, setShown] = useState<Passer[]>([]);
  const live = useRef({ W, doors, person, onStop });
  useEffect(() => {
    live.current = { W, doors, person, onStop };
  });
  // stopping someone, by their key: they stop, and turn to face where you'll come and stand
  const stop = useRef<(key: number) => void>(() => {});

  useEffect(() => {
    if (!active) return;
    const size = () => live.current.person / PERSON;
    const off = () => 0.6 * live.current.person;
    let key = 0;
    const going: Going[] = [];
    // how many there are on this street: two to five, and when the next one comes along
    const most = 3 + Math.floor(Math.random() * 4);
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
        gone: new Animated.Value(plan === 'out' && !already ? 1 : 0),
      };
      going.push({ passer, plan, at, dir, to, speed: rand(PACE), step: Math.random() * STREET_WALK.frames, door: plan === 'out' && !already ? 0 : -1, held: 0 });
    };
    stop.current = (k) => {
      const g = going.find((q) => q.passer.key === k);
      // not while going in or coming out of a door, or already stopped
      if (!g || g.door >= 0 || g.held > 0) return;
      const spot = live.current.onStop?.({ walker: WALKERS[g.passer.who].id, x: g.at });
      if (spot == null) return;
      g.held = WAIT;
      g.passer.pose.setValue(STAND);
      g.passer.flip.setValue(spot < g.at ? -1 : 1);
    };
    // some there already as you arrive
    for (let n = 2 + Math.floor(Math.random() * Math.min(3, most - 1)); n > 0; n--) start(true);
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
        if (g.door >= 0 && g.plan === 'in') {
          // at the door: turn away, a moment with their back to us, and in they go
          g.door += dt;
          const t = g.door;
          p.pose.setValue(t < TURNING ? QUARTER : BACK);
          p.gone.setValue(Math.min(1, Math.max(0, (t - TURNING - FACING_IN) / GOING)));
          if (t >= TURNING + FACING_IN + GOING) {
            going.splice(i, 1);
            changed = true;
          }
          continue;
        }
        if (g.held > 0) {
          // waiting for you to come up and talk; and if you don't, on their way again
          g.held -= dt;
          if (g.held <= 0) p.flip.setValue(g.dir);
          continue;
        }
        if (g.door >= 0) {
          // just out of a door, side on, already on their way
          g.door += dt;
          p.gone.setValue(Math.max(0, 1 - g.door / APPEAR));
          if (g.door >= APPEAR) g.door = -1;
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
      stop.current = () => {};
      setShown([]);
    };
  }, [active]);

  const size = person / PERSON;
  const back = (p: Passer) => feet - p.lane * size < behind;
  const draw = (p: Passer) => (
    <Someone key={p.key} p={p} feet={feet} slope={slope} person={person} k={k} dusk={dusk} light={light} onPress={canStop?.(WALKERS[p.who].id) ? () => stop.current(p.key) : undefined} />
  );
  return (
    <>
      {shown.filter(back).map(draw)}
      {between}
      {shown.filter((p) => !back(p)).map(draw)}
    </>
  );
}

function Someone({ p, feet, slope, person, k, dusk, light, onPress }: { p: Passer; feet: number; slope?: [number, number, number]; person: number; k: number; dusk?: Animated.Value; light?: { inputRange: number[]; outputRange: number[] }; onPress?: () => void }) {
  const s = STREET_WALK;
  const size = person / PERSON;
  const c = (person * k) / (s.ground - s.head);
  const w = s.cell.w * c;
  const h = s.cell.h * c;
  const body = (h * 135) / 480;
  const { image, turn } = WALKERS[p.who];
  // made again when the street is zoomed, so the walk's pictures and where they are keep in step with its new size
  const along = useMemo(() => p.pose.interpolate({ inputRange: [0, s.frames - 1], outputRange: [0, -(s.frames - 1) * w], extrapolate: 'clamp' }), [p.pose, s.frames, w]);
  const [walking] = useState(() => p.pose.interpolate({ inputRange: [s.frames - 1, s.frames - 0.99], outputRange: [1, 0], extrapolate: 'clamp' }));
  const [turning] = useState(() => p.pose.interpolate({ inputRange: [QUARTER - 0.01, QUARTER], outputRange: [0, 1], extrapolate: 'clamp' }));
  const turnAlong = useMemo(() => p.pose.interpolate({ inputRange: [QUARTER, BACK], outputRange: [0, -w], extrapolate: 'clamp' }), [p.pose, w]);
  const x = useMemo(() => Animated.multiply(p.x, k), [p.x, k]);
  const [over] = useState(() => dusk && nightOver(dusk, light ? p.x.interpolate({ ...light, extrapolate: 'clamp' }) : 0));
  const strip = (tint?: string) => (
    <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden' }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w * s.frames, height: h, opacity: walking, transform: [{ translateX: along }] }}>
        <Image source={image} tintColor={tint} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: w * 2, height: h, opacity: turning, transform: [{ translateX: turnAlong }] }}>
        <Image source={turn} tintColor={tint} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      </Animated.View>
    </View>
  );
  return (
    <Animated.View
      pointerEvents={onPress ? 'box-none' : 'none'}
      style={{
        position: 'absolute',
        left: -s.middle * c,
        top: (feet - p.lane * size) * k - s.ground * c,
        width: w,
        height: h,
        opacity: p.gone.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [
          { translateX: x },
          { translateY: slope ? p.x.interpolate({ inputRange: [slope[0], slope[1]], outputRange: [0, slope[2] * k], extrapolate: 'clamp' }) : 0 },
          { scaleX: p.flip },
        ],
      }}
    >
      <View style={{ position: 'absolute', left: s.middle * c - body / 2, width: body, top: 0, height: s.ground * c }}>
        <View style={{ position: 'absolute', left: body * 0.08, right: body * 0.08, bottom: -body * 0.06, height: body * 0.14, borderRadius: body, backgroundColor: 'rgba(40,30,60,0.2)' }} />
      </View>
      {strip()}
      {/* after dark, in the evening's blue, and warmer under the lamps, as you are */}
      {over && <Animated.View style={[StyleSheet.absoluteFill, { opacity: over.shade }]}>{strip(NIGHT_BLUE)}</Animated.View>}
      {over && <Animated.View style={[StyleSheet.absoluteFill, { opacity: over.warm }]}>{strip(LAMPLIGHT)}</Animated.View>}
      {/* someone you can stop and talk to: a little speech bubble over their head, and tap them (or it) */}
      {onPress && <Chatty p={p} x={s.middle * c} top={s.head * c} body={body} />}
      {onPress && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Someone walking by. Stop them to talk"
          onPress={onPress}
          style={{ position: 'absolute', left: s.middle * c - body * 0.9, width: body * 1.8, top: s.head * c - body * 0.95, height: (s.ground - s.head) * c + body * 1.15 }}
        />
      )}
    </Animated.View>
  );
}

/** A speech bubble over the head of someone you can talk to: bobbing gently, its dots coming and going */
function Chatty({ p, x, top, body }: { p: Passer; x: number; top: number; body: number }) {
  const bob = useLoop(1800);
  const dots = useLoop(1200, true, 300);
  const w = Math.max(26, body * 0.62);
  const h = w * 0.62;
  const dot = h * 0.2;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - w / 2 + body * 0.18,
        top: top - h - body * 0.22,
        width: w,
        height: h,
        // kept the right way round, whichever way they're walking
        transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.14] }) }, { scaleX: p.flip }],
      }}
    >
      <View style={[styles.bubble, { borderRadius: h / 2, gap: dot * 0.55 }]}>
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            style={{ width: dot, height: dot, borderRadius: dot, backgroundColor: '#0E7C74', opacity: dots.interpolate({ inputRange: [0, 1], outputRange: i === 1 ? [1, 0.45] : [0.45, 1] }) }}
          />
        ))}
      </View>
      {/* its tail, towards their head */}
      <View style={[styles.tail, { left: w * 0.22, bottom: -h * 0.16, width: h * 0.34, height: h * 0.34 }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFBF3',
    borderWidth: 1.5,
    borderColor: 'rgba(14,124,116,0.35)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
    zIndex: 1,
  },
  tail: { position: 'absolute', backgroundColor: '#FFFBF3', borderRightWidth: 1.5, borderBottomWidth: 1.5, borderColor: 'rgba(14,124,116,0.35)', transform: [{ rotate: '45deg' }], zIndex: 2 },
});
