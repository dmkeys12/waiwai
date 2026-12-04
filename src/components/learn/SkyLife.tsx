import { useIsFocused } from 'expo-router';
import { memo, useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { NATIVE } from '@/features/world/components/anim';

/**
 * Small signs of life in Learn's sky, one for each time of day: a few birds in the morning, clouds drifting by
 * in the afternoon, the sun's glow breathing, and at night stars twinkling and now and then a shooting star.
 * All slow and quiet, since the lessons are what you're there for. They only run when you can see them: at
 * their time of day, not on another tab, and not with reduced motion on (DaySky leaves them out).
 */

type Opacity = number | Animated.AnimatedInterpolation<number>;
type Fade = (from: number, to: number, a: number, b: number) => Opacity;

/** The moments in the day (0 morning … 3 night) when something starts or stops */
const MARKS = [0.35, 0.7, 1, 1.4, 1.7, 2, 2.1, 2.35, 2.6];

/**
 * The time of day the page is scrolled to, or null while it's hidden. Only to the nearest mark, so scrolling
 * doesn't redraw anything until something has to start or stop.
 */
export function useTimeOfSky(scroll: Animated.Value, nightAt: number): number | null {
  const focused = useIsFocused();
  const [time, setTime] = useState<number | null>(null);
  useEffect(() => {
    if (!focused) return;
    const look = (y: number) => {
      const now = Math.max(0, (y / nightAt) * 3);
      setTime([...MARKS].reverse().find((m) => now >= m) ?? 0);
    };
    const id = scroll.addListener(({ value }) => look(value));
    // where it is now, in case it doesn't move
    scroll.stopAnimation(look);
    return () => {
      scroll.removeListener(id);
      setTime(null);
    };
  }, [scroll, nightAt, focused]);
  return time;
}

/** A value that breathes 0 → 1 → 0 while `active`, and holds where it is when not */
export function useBreath(active: boolean, ms: number, start = 0): Animated.Value {
  const [v] = useState(() => new Animated.Value(start));
  const at = useRef(start);
  useEffect(() => {
    if (!active) return;
    const to = (toValue: number, part = 1) => Animated.timing(v, { toValue, duration: (ms / 2) * part, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
    // finish the breath it was on (straight away if it wasn't), then keep going
    const first = to(0, at.current);
    const loop = Animated.loop(Animated.sequence([to(1), to(0)]));
    first.start(({ finished }) => finished && loop.start());
    return () => {
      first.stop();
      loop.stop();
      v.stopAnimation((value) => {
        at.current = value;
      });
    };
  }, [active, ms, v]);
  return v;
}

/** A value that drifts steadily 0 → 1 and starts again while `active`, and holds where it is when not */
export function useDrift(active: boolean, ms: number, start: number): Animated.Value {
  const [v] = useState(() => new Animated.Value(start));
  const at = useRef(start);
  useEffect(() => {
    if (!active) return;
    let on = true;
    const run = () => {
      Animated.timing(v, { toValue: 1, duration: Math.max(1, (1 - at.current) * ms), easing: Easing.linear, useNativeDriver: NATIVE }).start(({ finished }) => {
        if (!on || !finished) return;
        at.current = 0;
        v.setValue(0);
        run();
      });
    };
    run();
    return () => {
      on = false;
      v.stopAnimation((value) => {
        at.current = value;
      });
    };
  }, [active, ms, v]);
  return v;
}

export const SkyLife = memo(function SkyLife({ scroll, nightAt, width, skyline, fade }: { scroll: Animated.Value; nightAt: number; width: number; /** where the buildings start */ skyline: number; fade: Fade }) {
  const time = useTimeOfSky(scroll, nightAt);
  const during = (from: number, to: number) => time !== null && time >= from && time < to;
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade(0.25, 0.7, 1, 0) }]}>
        <Birds active={during(0, 0.7)} width={width} top={skyline * 0.5} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade(0.35, 0.9, 0, 1) }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade(1.15, 1.7, 1, 0) }]}>
          <Cloud active={during(0.35, 1.7)} width={width} top={skyline * 0.1} size={150} ms={95000} start={0.22} />
          <Cloud active={during(0.35, 1.7)} width={width} top={skyline * 0.56} size={110} ms={130000} start={0.68} />
        </Animated.View>
      </Animated.View>
      {/* heading home at sunset, the other way */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade(1.4, 1.75, 0, 1) }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade(2.05, 2.35, 1, 0) }]}>
          <Birds active={during(1.4, 2.35)} width={width} top={skyline * 0.42} home />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade(2.1, 2.7, 0, 1) }]}>
        <Stars active={during(2.1, 4)} width={width} height={skyline * 0.95} />
        <Sparkles active={during(2.1, 4)} width={width} height={skyline} />
        <Plane active={during(2.1, 4)} width={width} top={skyline * 0.3} />
        <ShootingStar active={during(2.6, 4)} width={width} height={skyline} />
      </Animated.View>
    </View>
  );
});

/** Scattered the same way every time */
const spot = (i: number) => {
  const x = Math.sin(i * 127.1 + 3) * 43758.5;
  return x - Math.floor(x);
};
const STARS = Array.from({ length: 66 }, (_, i) => ({ x: spot(i + 11), y: spot(i + 400), r: 0.5 + spot(i + 5) * 0.8 }));
/** Three lots of stars, each twinkling at its own pace, so it never looks in step */
const PACES = [3100, 4300, 5700];

export function Stars({ active, width, height }: { active: boolean; width: number; height: number }) {
  return (
    <>
      {PACES.map((ms, n) => (
        <StarGroup key={ms} active={active} ms={ms} group={n} width={width} height={height} />
      ))}
    </>
  );
}

function StarGroup({ active, ms, group, width, height }: { active: boolean; ms: number; group: number; width: number; height: number }) {
  const breath = useBreath(active, ms, group * 0.42);
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: 0, opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.95, 0.22] }) }}>
      <Svg width={width} height={height}>
        {STARS.map((s, i) =>
          i % PACES.length !== group ? null : (
            <Circle key={i} cx={s.x * width} cy={s.y * height} r={s.r} fill="#FFFFFF" />
          ),
        )}
      </Svg>
    </Animated.View>
  );
}

/** A few brighter stars that glint now and then, one after another */
const BRIGHT = [
  { x: 0.2, y: 0.12, size: 15 },
  { x: 0.86, y: 0.3, size: 13 },
  { x: 0.55, y: 0.46, size: 11 },
  { x: 0.4, y: 0.74, size: 12 },
  { x: 0.93, y: 0.68, size: 11 },
];

function Sparkles({ active, width, height }: { active: boolean; width: number; height: number }) {
  const turn = useDrift(active, 13000, 0.05);
  return (
    <>
      {BRIGHT.map((s, i) => {
        const peak = (i + 0.5) / BRIGHT.length;
        const glint = (rest: number, full: number) => turn.interpolate({ inputRange: [0, peak - 0.075, peak, peak + 0.075, 1], outputRange: [rest, rest, full, rest, rest] });
        return (
          <Animated.View key={s.x} style={{ position: 'absolute', left: s.x * width - s.size / 2, top: s.y * height - s.size / 2, opacity: glint(0.5, 1), transform: [{ scale: glint(0.55, 1.25) }] }}>
            <Svg width={s.size} height={s.size} viewBox="0 0 20 20">
              <Path d="M10 0 Q10.7 9.3 20 10 Q10.7 10.7 10 20 Q9.3 10.7 0 10 Q9.3 9.3 10 0 Z" fill="#FFFDF2" />
            </Svg>
          </Animated.View>
        );
      })}
    </>
  );
}

/** A plane high up, crossing every minute or so: a steady light, with a white and a red one blinking */
function Plane({ active, width, top }: { active: boolean; width: number; top: number }) {
  const across = useDrift(active, 76000, 0.88);
  const blink = useBreath(active, 1500);
  const x = across.interpolate({ inputRange: [0, 0.4, 1], outputRange: [width + 10, -20, -20] });
  const y = across.interpolate({ inputRange: [0, 0.4, 1], outputRange: [top, top - width * 0.13, top - width * 0.13] });
  const dot = (left: number, size: number, color: string) => ({ position: 'absolute' as const, left, top: 3 - size / 2, width: size, height: size, borderRadius: size, backgroundColor: color });
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: 12, height: 6, transform: [{ translateX: x }, { translateY: y }, { rotate: '7deg' }] }}>
      <View style={[dot(1, 1.8, '#FFF4D2'), { opacity: 0.8 }]} />
      <Animated.View style={[dot(4.5, 3.2, '#FF5A4D'), { opacity: blink.interpolate({ inputRange: [0, 0.78, 0.9, 1], outputRange: [0.12, 0.12, 1, 1] }) }]} />
      <Animated.View style={[dot(9, 2.6, '#FFFFFF'), { opacity: blink.interpolate({ inputRange: [0, 0.1, 0.22, 1], outputRange: [1, 1, 0.1, 0.1] }) }]} />
    </Animated.View>
  );
}

/** Now and then a thin cloud drifts past the moon, which dims behind it and lights up its edges */
export function MoonCloud({ active, moon, width }: { active: boolean; /** the size of the moon's box, which this is drawn in */ moon: number; width: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const across = useDrift(active, 62000, 0.96);
  const w = 190;
  const h = 64;
  // from off the left edge to the middle of the sky, where it thins away; then a clear moon for a while
  const start = -w - 30;
  const end = Math.min(width * 0.5, 240);
  const x = across.interpolate({ inputRange: [0, 0.5, 1], outputRange: [start, end, end] });
  const show = across.interpolate({ inputRange: [0, 0.3, 0.5, 1], outputRange: [1, 1, 0, 0] });
  // brightest when it's right over the moon
  const over = (0.5 * (moon / 2 - w / 2 - start)) / (end - start);
  const lit = across.interpolate({ inputRange: [0, over * 0.35, over, over * 1.65, 1], outputRange: [0, 0.1, 1, 0.1, 0] });
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: moon / 2 - h / 2 + 5, width: w, height: h, opacity: show, transform: [{ translateX: x }] }}>
      <Svg width={w} height={h} viewBox="0 0 190 64">
        <Defs>
          <RadialGradient id={`${id}a`} cx="0.5" cy="0.5" r="0.5">
            <Stop offset={0} stopColor="#2C4A63" stopOpacity={0.82} />
            <Stop offset={0.55} stopColor="#2C4A63" stopOpacity={0.5} />
            <Stop offset={1} stopColor="#2C4A63" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <G fill={`url(#${id}a)`}>
          <Ellipse cx={96} cy={36} rx={92} ry={11} />
          <Ellipse cx={74} cy={28} rx={48} ry={13} />
          <Ellipse cx={122} cy={32} rx={46} ry={12} />
          <Ellipse cx={108} cy={46} rx={62} ry={8} />
          <Ellipse cx={50} cy={42} rx={42} ry={8} />
        </G>
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: lit }]}>
        <Svg width={w} height={h} viewBox="0 0 190 64">
          <Defs>
            <RadialGradient id={`${id}b`} cx="0.5" cy="0.5" r="0.5">
              <Stop offset={0} stopColor="#E6E6D2" stopOpacity={0.5} />
              <Stop offset={1} stopColor="#B9C8D0" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <G fill={`url(#${id}b)`}>
            <Ellipse cx={78} cy={22} rx={42} ry={6} />
            <Ellipse cx={122} cy={27} rx={36} ry={5} />
            <Ellipse cx={104} cy={51} rx={52} ry={4.5} />
            <Ellipse cx={52} cy={44} rx={34} ry={4} />
          </G>
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

/** A streak across the upper sky, every half a minute or so */
export function ShootingStar({ active, width, height, rare = false }: { active: boolean; width: number; height: number; /** once every few minutes, not every half minute */ rare?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [v] = useState(() => new Animated.Value(0));
  const [from, setFrom] = useState({ x: 0.3, y: 0.15 });
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    let n = 0;
    const next = () => {
      timer = setTimeout(
        () => {
          setFrom({ x: 0.05 + Math.random() * 0.5, y: 0.06 + Math.random() * 0.4 });
          v.setValue(0);
          Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }).start(() => v.setValue(0));
          next();
        },
        // the first comes a little sooner, so you don't have to wait to find out they're there
        rare ? (n++ ? 150000 : 20000) + Math.random() * 90000 : n++ ? 24000 + Math.random() * 16000 : 5000 + Math.random() * 4000,
      );
    };
    next();
    return () => {
      clearTimeout(timer);
      v.stopAnimation();
      v.setValue(0);
    };
  }, [active, v, rare]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: from.x * width,
        top: from.y * height,
        opacity: v.interpolate({ inputRange: [0, 0.12, 0.55, 1], outputRange: [0, 0.9, 0.75, 0] }),
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, width * 0.42] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, width * 0.2] }) },
          { rotate: '25.5deg' },
        ],
      }}
    >
      <Svg width={84} height={4} viewBox="0 0 84 4">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset={0} stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset={1} stopColor="#FFFDF0" stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={1.2} width={82} height={1.6} rx={0.8} fill={`url(#${id})`} />
        <Circle cx={82} cy={2} r={1.7} fill="#FFFDF0" />
      </Svg>
    </Animated.View>
  );
}

/** Three small birds crossing high up, then a good long gap */
export function Birds({ active, width, top, home = false }: { active: boolean; width: number; top: number; /** sunset: right to left, and darker against the sky */ home?: boolean }) {
  const across = useDrift(active, 34000, 0.08);
  const flap = useBreath(active, 620);
  // over in the first half of the drift; the rest of it is the gap
  const x = across.interpolate({ inputRange: [0, 0.5, 1], outputRange: home ? [width + 20, -70, -70] : [-70, width + 20, width + 20] });
  const y = across.interpolate({ inputRange: [0, 0.25, 0.5, 1], outputRange: [top, top - 26, top - 44, top - 44] });
  const wings = flap.interpolate({ inputRange: [0, 1], outputRange: [1, 0.45] });
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: 64, height: 40, transform: [{ translateX: x }, { translateY: y }, { scaleX: home ? -1 : 1 }] }}>
      {[
        { left: 44, top: 8, size: 15 },
        { left: 24, top: 0, size: 12 },
        { left: 6, top: 14, size: 11 },
      ].map((b) => (
        <Animated.View key={b.left} style={{ position: 'absolute', left: b.left, top: b.top, transform: [{ scaleY: wings }] }}>
          <Svg width={b.size} height={b.size * 0.6} viewBox="0 0 20 12">
            <Path d="M1 4 Q5.5 1 10 8 Q14.5 1 19 4" stroke={home ? '#3A2748' : '#4A5A78'} strokeOpacity={0.75} strokeWidth={2} strokeLinecap="round" fill="none" />
          </Svg>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

/** A soft cloud drifting right across the sky, and round again */
export function Cloud({ active, width, top, size, ms, start }: { active: boolean; width: number; top: number; size: number; ms: number; start: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const across = useDrift(active, ms, start);
  return (
    <Animated.View style={{ position: 'absolute', left: 0, top, transform: [{ translateX: across.interpolate({ inputRange: [0, 1], outputRange: [-size, width] }) }] }}>
      <Svg width={size} height={size * 0.42} viewBox="0 0 100 42">
        <Defs>
          <RadialGradient id={id} cx="0.5" cy="0.5" r="0.5">
            <Stop offset={0} stopColor="#FFFFFF" stopOpacity={0.75} />
            <Stop offset={0.6} stopColor="#FFFFFF" stopOpacity={0.42} />
            <Stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <G fill={`url(#${id})`}>
          <Ellipse cx={50} cy={27} rx={50} ry={13} />
          <Ellipse cx={38} cy={20} rx={24} ry={17} />
          <Ellipse cx={62} cy={22} rx={21} ry={14} />
          <Ellipse cx={26} cy={26} rx={20} ry={11} />
        </G>
      </Svg>
    </Animated.View>
  );
}
