import { Image } from 'expo-image';
import { useEffect, useId, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import type { AliveStreet } from '../data/alive';
import { LampGlow } from './alive';
import { NATIVE } from './anim';

/**
 * What makes a street move: windows going on and off, street lamps, petals, and something going past now and then
 * (a minibus, a double-decker, a taxi, a ferry). Everything's placed by the painting's own pixels, and only runs while you're looking.
 */

/**
 * Over the painting, behind the signs. The lights come and go with `nightfall`: they're already there as it gets dark.
 * `room` is how far down the street you can see, road below the painting included.
 */
export function StreetLife({ street, k, width, room, night, nightfall }: { street: AliveStreet; k: number; width: number; room: number; night: boolean; nightfall: Animated.Value }) {
  // once it's been night, they stay, and fade out with it
  const [lit, setLit] = useState(night);
  if (night && !lit) setLit(true);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
      {lit && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightfall }]}>
          {street.windows.map((w, i) => (
            <Pane key={i} box={w} k={k} />
          ))}
          {street.round?.map((r) => (
            <Pane key={r.x} box={[r.x - r.size / 2, r.y - r.size / 2, r.size, r.size]} k={k} round />
          ))}
          {street.lamps.map((l, i) => (
            <Lamp key={l.x} {...l} k={k} on={night} delay={700 + i * 320} />
          ))}
        </Animated.View>
      )}
      {street.petals && Array.from({ length: street.petals.count }, (_, i) => <Petal key={i} area={street.petals!} k={k} i={i} night={night} />)}
      <Vehicle v={street.vehicle} k={k} width={width} room={room} nightfall={nightfall} />
    </View>
  );
}

/** A window that's lit in the painting, dark for a while and then lit again */
function Pane({ box: [x, y, w, h], k, round }: { box: [number, number, number, number]; k: number; round?: boolean }) {
  const [v] = useState(() => new Animated.Value(Math.random() < 0.3 ? 1 : 0));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let dark = false;
    const next = () => {
      timer = setTimeout(
        () => {
          dark = !dark;
          Animated.timing(v, { toValue: dark ? 1 : 0, duration: 260, useNativeDriver: NATIVE }).start();
          next();
        },
        // out for a shorter time than it's on
        (dark ? 4000 : 9000) + Math.random() * 16000,
      );
    };
    next();
    return () => clearTimeout(timer);
  }, [v]);
  return <Animated.View style={{ position: 'absolute', left: x * k, top: y * k, width: w * k, height: h * k, borderRadius: round ? (w * k) / 2 : 0, backgroundColor: '#26365F', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.74] }) }} />;
}

/** A street lamp's glow. They come on one after another as it gets dark. */
function Lamp({ x, y, k, on, delay }: { x: number; y: number; k: number; on: boolean; delay: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!on) {
      const a = Animated.timing(v, { toValue: 0, duration: 1600, useNativeDriver: NATIVE });
      a.start();
      return () => a.stop();
    }
    const a = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 0.8, duration: 70, useNativeDriver: NATIVE }),
      Animated.timing(v, { toValue: 0.3, duration: 90, useNativeDriver: NATIVE }),
      Animated.timing(v, { toValue: 1, duration: 320, useNativeDriver: NATIVE }),
    ]);
    a.start();
    return () => a.stop();
  }, [v, on, delay]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: v }]}>
      <LampGlow x={x} y={y} k={k} size={210} ms={4800 + x} strength={0.375} />
    </Animated.View>
  );
}

function Petal({ area, k, i, night }: { area: NonNullable<AliveStreet['petals']>; k: number; i: number; night: boolean }) {
  const [v] = useState(() => new Animated.Value(0));
  const ms = 8200 + i * 1500;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: NATIVE }));
    const timer = setTimeout(() => a.start(), i * 2100);
    return () => {
      clearTimeout(timer);
      a.stop();
    };
  }, [v, ms, i]);
  const size = Math.max(4, 13 * k);
  const fall = area.fall * k;
  const sway = 34 * k * (i % 2 ? 1 : -1);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: (area.x + ((i * 61) % 100) * 0.01 * area.w) * k,
        top: (area.y + ((i * 37) % 100) * 0.01 * area.h) * k,
        width: size,
        height: size * 0.66,
        borderRadius: size,
        borderTopLeftRadius: size * 0.15,
        backgroundColor: night ? '#C98BC0' : '#F6B3C6',
        opacity: v.interpolate({ inputRange: [0, 0.06, 0.9, 1], outputRange: [0, 1, 0.9, 0] }),
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, sway, sway * 0.3, sway * 1.5, sway * 0.9] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, fall] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', i % 2 ? '560deg' : '-460deg'] }) },
        ],
      }}
    />
  );
}

/** Something that goes past now and then */
function Vehicle({ v, k, width, room, nightfall }: { v: AliveStreet['vehicle']; k: number; width: number; room: number; nightfall: Animated.Value }) {
  const w = v.w * k;
  const h = v.h * k;
  const [x] = useState(() => new Animated.Value(0));
  const [bump] = useState(() => new Animated.Value(0));
  const [out, setOut] = useState(false);
  const beam = `beam-${useId().replace(/:/g, '')}`;
  const { pace, afloat } = v;
  const [least, most] = v.gap;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let trip: Animated.CompositeAnimation | undefined;
    const go = () => {
      setOut(true);
      x.setValue(0);
      trip = Animated.timing(x, { toValue: 1, duration: ((width + w * 2) / Math.max(1, w)) * pace * 1000, easing: Easing.linear, useNativeDriver: NATIVE });
      trip.start(({ finished }) => {
        if (!finished) return;
        setOut(false);
        timer = setTimeout(go, (least + Math.random() * (most - least)) * 1000);
      });
    };
    timer = setTimeout(go, 3500);
    const part = (toValue: number, ms: number) => Animated.timing(bump, { toValue, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
    const b = Animated.loop(afloat ? Animated.sequence([part(1, 1500), part(0, 1700)]) : Animated.sequence([part(1, 260), part(0, 310)]));
    b.start();
    return () => {
      clearTimeout(timer);
      trip?.stop();
      b.stop();
    };
  }, [x, bump, width, w, pace, least, most, afloat]);
  if (!out) return null;
  // never off the bottom of what you can see
  const ground = Math.min(v.ground * k, room - 6);
  return (
    <Animated.View style={{ position: 'absolute', left: width, top: ground - h, width: w, height: h, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, -width - w] }) }, { scaleX: -1 }] }}>
      {afloat ? (
        // its reflection, and the foam along its side and behind it
        <>
          <View style={{ position: 'absolute', left: w * 0.02, right: w * 0.02, bottom: -h * 0.16, height: h * 0.2, borderRadius: h * 0.1, backgroundColor: 'rgba(14, 40, 58, 0.3)' }} />
          <View style={{ position: 'absolute', left: -w * 0.16, right: w * 0.03, bottom: -h * 0.035, height: h * 0.055, borderRadius: h, backgroundColor: 'rgba(220, 238, 250, 0.34)', zIndex: 1 }} />
          <View style={{ position: 'absolute', left: -w * 0.3, width: w * 0.36, bottom: -h * 0.08, height: h * 0.03, borderRadius: h, backgroundColor: 'rgba(220, 238, 250, 0.2)' }} />
        </>
      ) : (
        <View style={{ position: 'absolute', left: w * 0.03, right: w * 0.02, bottom: -h * 0.05, height: h * 0.12, borderRadius: h, backgroundColor: 'rgba(30, 28, 60, 0.3)' }} />
      )}
      {v.beam !== undefined && (
        <Animated.View style={{ position: 'absolute', left: w * 0.97, top: h * v.beam, width: w * 0.9, height: h * (1.12 - v.beam), opacity: nightfall }}>
          <Svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={beam} x1="0" y1="0" x2="1" y2="0">
                <Stop offset={0} stopColor="#FFF0B8" stopOpacity={0.5} />
                <Stop offset={1} stopColor="#FFE6A0" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path d="M0 10 L100 18 L100 60 L0 24Z" fill={`url(#${beam})`} />
          </Svg>
        </Animated.View>
      )}
      <Animated.View style={{ flex: 1, transform: afloat ? [{ translateY: bump.interpolate({ inputRange: [0, 1], outputRange: [0, 3 * k] }) }, { rotate: bump.interpolate({ inputRange: [0, 1], outputRange: ['-0.35deg', '0.35deg'] }) }] : [{ translateY: bump.interpolate({ inputRange: [0, 1], outputRange: [0, -1] }) }] }}>
        <Image source={v.day} contentFit="fill" accessible={false} style={StyleSheet.absoluteFill} />
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightfall }]}>
          <Image source={v.night} contentFit="fill" accessible={false} style={StyleSheet.absoluteFill} />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}
