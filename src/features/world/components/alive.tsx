import { Image } from 'expo-image';
import { ReactNode, useEffect, useId, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { onSpeech } from '@/audio/speech';
import { MouthShape, Piece, Talk } from '../data/alive';
import { NATIVE } from './anim';

/**
 * What makes a room and its character move: blinking, talking, listening and nodding, and small things in the room.
 * All slow and quiet. Nothing runs when it can't be seen, or with reduced motion on (LocationScene leaves it out).
 */

/** A piece of the character's picture, laid exactly over it */
function Over({ piece, source, opacity }: { piece: Piece; source: { w: number; h: number }; opacity: Animated.Value | Animated.AnimatedInterpolation<number> }) {
  const [x, y, w, h] = piece.box;
  const pc = (n: number, of: number) => `${(n / of) * 100}%` as const;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: pc(x, source.w), top: pc(y, source.h), width: pc(w, source.w), height: pc(h, source.h), opacity }}>
      <Image source={piece.image} contentFit="fill" accessible={false} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

/** Their eyes, closed for a moment every few seconds (and sometimes twice) */
export function Blink({ piece, source }: { piece: Piece; source: { w: number; h: number } }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let running: Animated.CompositeAnimation | undefined;
    const to = (toValue: number, duration: number, delay = 0) => Animated.timing(v, { toValue, duration, delay, useNativeDriver: NATIVE });
    const next = () => {
      timer = setTimeout(
        () => {
          const once = [to(1, 45), to(0, 70, 80)];
          running = Animated.sequence(Math.random() < 0.18 ? [...once, to(1, 45, 90), to(0, 70, 70)] : once);
          running.start(next);
        },
        2200 + Math.random() * 3600,
      );
    };
    next();
    return () => {
      clearTimeout(timer);
      running?.stop();
    };
  }, [v]);
  return <Over piece={piece} source={source} opacity={v} />;
}

/**
 * Which mouth for how loud they are (0 to 9), twenty times a second: shut when quiet, a little open when soft, and when
 * loud one of the three open shapes, "aa" most, each held at least two ticks so it doesn't flicker.
 */
export function shapeFor(level: number, tick: number, last: MouthShape | null): MouthShape | null {
  if (level <= 1) return null;
  if (level <= 4) return 'small';
  if (level >= 8) return 'aa';
  if (last && last !== 'small' && tick % 2 === 1) return last;
  const r = ((tick * 2654435761) >>> 0) % 100;
  return r < 65 ? 'aa' : r < 85 ? 'ee' : 'oo';
}

/** How loud a line is at this tick: measured, or (the phone's own voice, say) just open and shut, about as fast as people speak */
function loudness(levels: string | undefined, tick: number, ms: number): number {
  return levels ? Number(levels[tick] ?? 0) / 9 : Math.max(0, Math.sin(ms / 62));
}

/** Their mouth, moving with what they're saying */
export function Mouth({ talk, who, source }: { talk: Talk; who: string; source: { w: number; h: number } }) {
  return 'shapes' in talk ? <Shapes shapes={talk.shapes} who={who} source={source} /> : <OpenShut piece={talk.piece} rests={talk.rests} who={who} source={source} />;
}

/** A mouth with two pictures: the one in the picture and the piece, faded between */
function OpenShut({ piece, rests, who, source }: { piece: Piece; rests: 'open' | 'shut'; who: string; source: { w: number; h: number } }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const rest = () => {
      clearInterval(timer);
      Animated.timing(v, { toValue: 0, duration: 120, useNativeDriver: NATIVE }).start();
    };
    const off = onSpeech((s) => {
      if (!s || s.who !== who) return rest();
      clearInterval(timer);
      const from = Date.now();
      timer = setInterval(() => {
        const i = Math.floor(((Date.now() - from) / 1000) * 20 * s.rate);
        const loud = loudness(s.levels, i, Date.now() - from);
        const open = loud < 0.16 ? 0 : Math.min(1, 0.25 + loud);
        Animated.timing(v, { toValue: rests === 'open' ? 1 - open : open, duration: 55, useNativeDriver: NATIVE }).start();
      }, 60);
    });
    return () => {
      off();
      clearInterval(timer);
      v.stopAnimation();
    };
  }, [v, who, rests]);
  return <Over piece={piece} source={source} opacity={v} />;
}

const SHAPES: MouthShape[] = ['small', 'aa', 'oo', 'ee'];
type Shown = MouthShape | 'shut';

/** A mouth with several shapes, each a piece laid over the picture (all there from the start, so none loads mid-word) */
function Shapes({ shapes, who, source }: { shapes: Record<MouthShape, Piece> & { shut?: Piece }; who: string; source: { w: number; h: number } }) {
  const all = (shapes.shut ? [...SHAPES, 'shut'] : SHAPES) as Shown[];
  const [shown] = useState(() => Object.fromEntries(['shut', ...SHAPES].map((m) => [m, new Animated.Value(0)])) as Record<Shown, Animated.Value>);
  const hasShut = !!shapes.shut;
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    // between words a picture with an open mouth shows its shut piece; when they stop, the picture itself
    const show = (m: Shown | null) => (['shut', ...SHAPES] as Shown[]).forEach((x) => shown[x].setValue(x === m ? 1 : 0));
    const off = onSpeech((s) => {
      clearInterval(timer);
      if (!s || s.who !== who) return show(null);
      const from = Date.now();
      let last: MouthShape | null = null;
      timer = setInterval(() => {
        const i = Math.floor(((Date.now() - from) / 1000) * 20 * s.rate);
        last = shapeFor(Math.round(loudness(s.levels, i, Date.now() - from) * 9), i, last);
        show(last ?? (hasShut ? 'shut' : null));
      }, 50);
    });
    return () => {
      off();
      clearInterval(timer);
    };
  }, [shown, who, hasShut]);
  return (
    <>
      {all.map((m) => (
        <Over key={m} piece={shapes[m] as Piece} source={source} opacity={shown[m]} />
      ))}
    </>
  );
}

export function useManner(active: boolean, listening: boolean, nod: boolean) {
  const [lean] = useState(() => new Animated.Value(0));
  const [bow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.timing(lean, { toValue: active && listening ? 1 : 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [active, listening, lean]);
  useEffect(() => {
    if (!active || !nod) return;
    const to = (toValue: number, duration: number) => Animated.timing(bow, { toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
    const a = Animated.sequence([Animated.delay(140), to(1, 170), to(0.1, 170), to(0.7, 150), to(0, 200)]);
    a.start();
    return () => a.stop();
  }, [active, nod, bow]);
  return { lean, bow };
}

/** How far the room has moved behind the character, from -1 to 1: drifting slowly, and following the mouse on a computer */
export function useDepth(active: boolean) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) return;
    if (Platform.OS !== 'web') {
      const to = (toValue: number) => Animated.timing(v, { toValue, duration: 6500, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
      const a = Animated.loop(Animated.sequence([to(0.6), to(-0.6)]));
      a.start();
      return () => a.stop();
    }
    let mouse = 0;
    let at = 0;
    let last = 0;
    let frame = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') mouse = (e.clientX / window.innerWidth) * 2 - 1;
    };
    const step = (t: number) => {
      const dt = Math.min(0.1, (t - (last || t)) / 1000);
      last = t;
      at += (mouse * 0.75 + Math.sin(t / 2600) * 0.28 - at) * (1 - Math.exp(-dt * 2.6));
      v.setValue(at);
      frame = requestAnimationFrame(step);
    };
    window.addEventListener('pointermove', move);
    frame = requestAnimationFrame(step);
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, [active, v]);
  return v;
}

/** 0 → 1 over and over */
function useTurn(ms: number, delay = 0) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    v.setValue(0);
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: NATIVE }));
    const timer = setTimeout(() => a.start(), delay);
    return () => {
      clearTimeout(timer);
      a.stop();
    };
  }, [v, ms, delay]);
  return v;
}

/** Places things by the painting's own pixels */
function At({ x, y, w, h, k, children }: { x: number; y: number; w: number; h: number; k: number; children: ReactNode }) {
  return <View style={{ position: 'absolute', left: x * k, top: y * k, width: w * k, height: h * k }}>{children}</View>;
}

/** One curl of steam, as a painter would draw it: rises, sways and goes */
function Wisp({ size, ms, delay, way }: { size: number; ms: number; delay: number; way: number }) {
  const v = useTurn(ms, delay);
  const curl = 'M50 98 C38 84 62 72 50 58 C38 44 64 34 52 18 C48 12 50 8 52 4';
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: -size / 2,
        top: -size,
        width: size,
        height: size,
        opacity: v.interpolate({ inputRange: [0, 0.22, 0.55, 1], outputRange: [0, 0.85, 0.55, 0] }),
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 0.35, 0.7, 1], outputRange: [size * 0.1 * way, size * 0.2 * way, size * 0.06 * way, size * 0.22 * way] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [size * 0.3, -size * 0.62] }) },
          { scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [0.6 * way, 1.25 * way] }) },
          { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.1] }) },
        ],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={curl} stroke="#8D7F82" strokeOpacity={0.34} strokeWidth={17} strokeLinecap="round" fill="none" />
        <Path d={curl} stroke="#FFFDF8" strokeOpacity={0.45} strokeWidth={13} strokeLinecap="round" fill="none" />
        <Path d={curl} stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={5.5} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

/** Steam, from a point in the painting */
export function Steam({ x, y, size, k }: { x: number; y: number; size: number; k: number }) {
  return (
    <At x={x} y={y} w={0} h={0} k={k}>
      {[0, 1, 2].map((i) => (
        <Wisp key={i} size={size * k} ms={4500} delay={i * 1500} way={i % 2 ? 1 : -1} />
      ))}
    </At>
  );
}

/** The ceiling fan, turning slowly. Its blades are drawn, over a ceiling painted without them. */
export function Fan({ x, y, reach, k, night, ceiling }: { x: number; y: number; reach: number; k: number; night: boolean; ceiling: Piece }) {
  const v = useTurn(7200);
  const r = reach * k;
  const [cx, cy, cw, ch] = ceiling.box;
  const wood = night ? '#5E4335' : '#A47C6C';
  const pale = night ? '#6F5040' : '#BB9484';
  const line = night ? '#2E221D' : '#5B443D';
  return (
    <>
      <At x={cx} y={cy} w={cw} h={ch} k={k}>
        <Image source={ceiling.image} contentFit="fill" accessible={false} style={StyleSheet.absoluteFill} />
      </At>
      <View style={{ position: 'absolute', left: x * k - r, top: y * k - r, width: r * 2, height: r * 2, transform: [{ scaleY: 0.31 }] }}>
        <Animated.View style={{ width: r * 2, height: r * 2, transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
          {[8, 98, 188, 278].map((a) => (
            <View key={a} style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${a}deg` }] }]}>
              <Svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200">
                <Path d="M18 -4 L38 -7 L38 7 L18 4Z" fill={night ? '#6B5846' : '#BCA58C'} stroke={line} strokeWidth={1.4} />
                <Path d="M36 -11 L90 -16 Q99 -16 99 -6 L99 8 Q98 15 90 15 L36 11Z" fill={wood} stroke={line} strokeWidth={1.6} strokeLinejoin="round" />
                <Path d="M42 -7 L88 -11" stroke={pale} strokeWidth={4} strokeLinecap="round" />
              </Svg>
            </View>
          ))}
        </Animated.View>
      </View>
    </>
  );
}

/** A lamp's light, swelling and fading a little */
export function LampGlow({ x, y, size, k, ms, strength }: { x: number; y: number; size: number; k: number; ms: number; strength: number }) {
  const id = `glow-${useId().replace(/:/g, '')}`;
  const v = useTurn(ms);
  return (
    <At x={x - size / 2} y={y - size / 2} w={size} h={size} k={k}>
      <Animated.View style={{ flex: 1, opacity: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [strength * 0.5, strength, strength * 0.5] }) }}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id={id} cx="50%" cy="50%" r="50%">
              <Stop offset={0} stopColor="#FFE9B0" stopOpacity={0.9} />
              <Stop offset={0.3} stopColor="#FFD98A" stopOpacity={0.36} />
              <Stop offset={1} stopColor="#FFC766" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill={`url(#${id})`} />
        </Svg>
      </Animated.View>
    </At>
  );
}

/** Dust, catching the sunlight as it drifts */
export function Dust({ x, y, w, h, k, count }: { x: number; y: number; w: number; h: number; k: number; count: number }) {
  return (
    <At x={x} y={y} w={w} h={h} k={k}>
      {Array.from({ length: count }, (_, i) => (
        <Mote key={i} left={`${(i * 37 + 8) % 96}%`} top={`${(i * 53 + 12) % 92}%`} ms={7000 + ((i * 1370) % 5200)} size={i % 3 ? 2.5 : 3.5} way={i % 2 ? 1 : -1} />
      ))}
    </At>
  );
}

function Mote({ left, top, ms, size, way }: { left: `${number}%`; top: `${number}%`; ms: number; size: number; way: number }) {
  const v = useTurn(ms);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: '#FFFBEA',
        opacity: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 1, 0.5, 1, 0] }),
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 20 * way] }) }, { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [6, -4, -16] }) }],
      }}
    />
  );
}
