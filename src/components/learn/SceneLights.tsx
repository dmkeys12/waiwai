import { memo, useEffect, useId, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { NATIVE } from '@/features/world/components/anim';
import { useBreath, useTimeOfSky } from './SkyLife';
import { sceneKey } from './sceneKey';

/**
 * One living thing in each section's place: lanterns and lamps glowing softly in and out,
 * a window going dark, fireflies. Soft lights laid over the paintings, which stay as they are.
 *
 * Every position is in the painting's own pixels (1024 × 1536).
 */

const W = 1024;
const H = 1536;

interface Lights {
  /** Lamps, lanterns, clock faces: centre and how far the glow reaches */
  glows?: { x: number; y: number; r: number }[];
  glowColor?: string;
  /** Windows that go dark for a while: left, top, right, bottom */
  windows?: [number, number, number, number][];
  /** Where fireflies wander */
  fireflies?: [number, number][];
}

const LIGHTS: Record<string, Lights> = {
  // the harbour: the hub of the big wheel (its water and boats are in MovingScene)
  s1: {
    glows: [{ x: 643, y: 1229, r: 46 }],
  },
  // the tram street: the snack stall's lamp, and people going to bed and getting up for a glass of water
  s2: {
    glows: [{ x: 905, y: 1308, r: 78 }],
    windows: [[262, 1003, 309, 1043], [644, 957, 708, 1000], [460, 1048, 496, 1097], [925, 1158, 977, 1204]],
  },
  // the Clock Tower's face
  s3: { glows: [{ x: 870, y: 1051, r: 62 }] },
  // the estate: the pavilion's lamp, and windows
  s4: {
    glows: [{ x: 283, y: 1226, r: 74 }],
    windows: [[723, 896, 748, 918], [547, 1003, 568, 1022], [213, 1046, 232, 1063], [832, 1128, 858, 1150]],
  },
  // the beach: the lifeguard's lamp, and the kiosk
  s5: {
    glows: [{ x: 908, y: 1107, r: 62 }, { x: 133, y: 1228, r: 86 }],
  },
  // the village: the street lamp, and fireflies by the garden wall
  s6: {
    glows: [{ x: 986, y: 1199, r: 60 }],
    fireflies: [[140, 1330], [250, 1300], [345, 1345], [430, 1312], [560, 1340], [640, 1306], [735, 1345], [830, 1318], [905, 1350], [60, 1300]],
  },
  // the town square: the market's lamps and the bank's clock
  s7: { glows: [{ x: 332, y: 1343, r: 30 }, { x: 418, y: 1343, r: 30 }, { x: 510, y: 1343, r: 30 }, { x: 600, y: 1343, r: 30 }, { x: 688, y: 1343, r: 30 }, { x: 887, y: 1197, r: 40 }] },
  // the hotel: its lamps by the door
  s8: {
    glows: [{ x: 942, y: 1242, r: 40 }, { x: 975, y: 1242, r: 40 }],
  },
  // the tea house: its red lanterns, and the stone lantern
  s9: {
    glowColor: '#FF8A50',
    glows: [{ x: 684, y: 1316, r: 34 }, { x: 741, y: 1316, r: 34 }, { x: 807, y: 1316, r: 34 }, { x: 859, y: 1316, r: 34 }, { x: 925, y: 1316, r: 34 }, { x: 978, y: 1316, r: 34 }, { x: 64, y: 1361, r: 46 }],
  },
};

type Opacity = number | Animated.AnimatedInterpolation<number>;

export const SceneLights = memo(function SceneLights({ sectionId, scroll, nightAt, width, fade }: { sectionId: string; scroll: Animated.Value; nightAt: number; width: number; fade: (from: number, to: number, a: number, b: number) => Opacity }) {
  const time = useTimeOfSky(scroll, nightAt);
  const night = time !== null && time >= 2.1;
  const lights = LIGHTS[sceneKey(sectionId)] ?? {};
  const k = width / W;
  return (
    <View style={{ position: 'absolute', left: 0, bottom: 0, width, height: H * k }}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade(2.1, 2.7, 0, 1) }]}>
        {lights.windows?.map((w, i) => (
          <DarkWindow key={i} active={night} box={w} k={k} turn={i} />
        ))}
        {lights.glows && <Glows active={night} glows={lights.glows} color={lights.glowColor ?? '#FFD27A'} k={k} />}
        {lights.fireflies && <Fireflies active={night} spots={lights.fireflies} k={k} />}
      </Animated.View>
    </View>
  );
});

/** Lamps and lanterns glowing softly in and out, in two lots that aren't in step */
function Glows({ active, glows, color, k }: { active: boolean; glows: { x: number; y: number; r: number }[]; color: string; k: number }) {
  return (
    <>
      <GlowLot active={active} glows={glows.filter((_, i) => i % 2 === 0)} color={color} k={k} ms={3800} start={0.1} />
      <GlowLot active={active} glows={glows.filter((_, i) => i % 2 === 1)} color={color} k={k} ms={4700} start={0.7} />
    </>
  );
}

function GlowLot({ active, glows, color, k, ms, start }: { active: boolean; glows: { x: number; y: number; r: number }[]; color: string; k: number; ms: number; start: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const breath = useBreath(active, ms, start);
  if (!glows.length) return null;
  return (
    <Animated.View style={{ opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.85] }) }}>
      <Svg width={W * k} height={H * k} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <RadialGradient id={id} cx="0.5" cy="0.5" r="0.5">
            <Stop offset={0} stopColor={color} stopOpacity={0.85} />
            <Stop offset={0.4} stopColor={color} stopOpacity={0.4} />
            <Stop offset={1} stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {glows.map((g) => (
          <Circle key={`${g.x}-${g.y}`} cx={g.x} cy={g.y} r={g.r * 1.35} fill={`url(#${id})`} />
        ))}
      </Svg>
    </Animated.View>
  );
}

/** A lit window that goes dark for a while, each at its own times */
function DarkWindow({ active, box: [l, t, r, b], k, turn }: { active: boolean; box: [number, number, number, number]; k: number; turn: number }) {
  const [dark] = useState(() => new Animated.Value(turn % 2));
  useEffect(() => {
    if (!active) return;
    const to = (toValue: number, delay: number) => Animated.timing(dark, { toValue, delay, duration: 180, useNativeDriver: NATIVE });
    const loop = Animated.loop(Animated.sequence([to(turn % 2 ? 0 : 1, 3500 + turn * 2600), to(turn % 2 ? 1 : 0, 9000 + turn * 3100), to(turn % 2, 4000)]));
    loop.start();
    return () => loop.stop();
  }, [active, dark, turn]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: l * k,
        top: t * k,
        width: (r - l) * k,
        height: (b - t) * k,
        borderRadius: 1,
        backgroundColor: '#20323F',
        opacity: dark.interpolate({ inputRange: [0, 1], outputRange: [0, 0.78] }),
      }}
    />
  );
}

/** Fireflies: warm dots that fade in, wander a little and fade out, in three lots */
function Fireflies({ active, spots, k }: { active: boolean; spots: [number, number][]; k: number }) {
  return (
    <>
      {[4300, 5300, 6700].map((ms, lot) => (
        <FireflyLot key={ms} active={active} spots={spots.filter((_, i) => i % 3 === lot)} k={k} ms={ms} lot={lot} />
      ))}
    </>
  );
}

function FireflyLot({ active, spots, k, ms, lot }: { active: boolean; spots: [number, number][]; k: number; ms: number; lot: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const light = useBreath(active, ms, lot * 0.4);
  const roam = useBreath(active, ms * 1.7, lot * 0.3);
  const side = lot === 1 ? -1 : 1;
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        opacity: light.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 0.2, 1] }),
        transform: [
          { translateX: roam.interpolate({ inputRange: [0, 1], outputRange: [0, 13 * side] }) },
          { translateY: roam.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -9, -4] }) },
        ],
      }}
    >
      <Svg width={W * k} height={H * k} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <RadialGradient id={id} cx="0.5" cy="0.5" r="0.5">
            <Stop offset={0} stopColor="#FFF6B0" stopOpacity={1} />
            <Stop offset={0.28} stopColor="#F4F08A" stopOpacity={0.85} />
            <Stop offset={1} stopColor="#E6F07A" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {spots.map(([x, y]) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={11} fill={`url(#${id})`} />
        ))}
      </Svg>
    </Animated.View>
  );
}
