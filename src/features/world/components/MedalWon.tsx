import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { Medal, MEDAL_NAMES, type MedalKind } from './Medal';
import { NATIVE } from './anim';
import { playMedalSound, stopMedalSound } from '@/audio/medalSound';

const SIZE = 132;
const GLOW = 260;
const RAYS = 12;
const SPARKS = 14;

const COLOURS: Record<MedalKind, { rays: string; glow: string; text: string; sparks: string[] }> = {
  gold: { rays: '#FFD36B', glow: '#FFC94A', text: '#F2B33D', sparks: ['#FFE39A', '#FFC94A', '#FFFFFF', '#F2B33D'] },
  silver: { rays: '#E3EAF0', glow: '#CFE0EE', text: '#D5DEE6', sparks: ['#FFFFFF', '#DCE5EC', '#A9C4DB', '#EEF2F5'] },
};

// the rays behind it: wedges from the middle, every other one
const rays = Array.from({ length: RAYS }, (_, i) => {
  const a = (Math.PI * 2 * i) / RAYS;
  const w = Math.PI / RAYS / 1.4;
  const p = (r: number, t: number) => `${(GLOW / 2 + r * Math.cos(t)).toFixed(1)} ${(GLOW / 2 + r * Math.sin(t)).toFixed(1)}`;
  return `M${p(0, a)} L${p(GLOW / 2, a - w)} L${p(GLOW / 2, a + w)} Z`;
}).join(' ');

/**
 * The medal you've just won, at the end of a World or Chat conversation: big, popping in with a little wobble,
 * with rays turning slowly behind it, a glow, and sparks flying out, to a trumpet fanfare and a cheering crowd. Still, without the movement, for anyone
 * who's asked for less motion.
 */
export function MedalWon({ kind, reduced }: { kind: MedalKind; reduced: boolean }) {
  const c = COLOURS[kind];
  const [a] = useState(() => ({ pop: new Animated.Value(reduced ? 1 : 0), spin: new Animated.Value(0), burst: new Animated.Value(reduced ? 1 : 0), wobble: new Animated.Value(0) }));
  // the fanfare and the crowd, the crowd carrying on quietly until you move on
  useEffect(() => {
    playMedalSound(kind);
    return stopMedalSound;
  }, [kind]);
  useEffect(() => {
    if (reduced) return;
    Animated.sequence([
      Animated.delay(250),
      Animated.parallel([
        Animated.spring(a.pop, { toValue: 1, friction: 4, tension: 70, useNativeDriver: NATIVE }),
        Animated.timing(a.burst, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }),
        Animated.sequence([
          Animated.timing(a.wobble, { toValue: 1, duration: 160, useNativeDriver: NATIVE }),
          Animated.timing(a.wobble, { toValue: -1, duration: 220, useNativeDriver: NATIVE }),
          Animated.timing(a.wobble, { toValue: 0, duration: 200, useNativeDriver: NATIVE }),
        ]),
      ]),
    ]).start();
    const turn = Animated.loop(Animated.timing(a.spin, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: NATIVE }));
    turn.start();
    return () => turn.stop();
  }, [a, reduced]);

  const rotate = a.spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const tilt = a.wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] });
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${MEDAL_NAMES[kind]} medal won!`}>
      <View style={styles.stage}>
        {/* the glow and the rays */}
        <Animated.View pointerEvents="none" style={[styles.layer, { opacity: a.pop.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ rotate }] }]}>
          <Svg width={GLOW} height={GLOW}>
            <Defs>
              <RadialGradient id={`rays-${kind}`} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={c.rays} stopOpacity={0.55} />
                <Stop offset="1" stopColor={c.rays} stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id={`glow-${kind}`} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={c.glow} stopOpacity={0.5} />
                <Stop offset="0.45" stopColor={c.glow} stopOpacity={0.18} />
                <Stop offset="1" stopColor={c.glow} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Path d={`M0 0H${GLOW}V${GLOW}H0Z`} fill={`url(#glow-${kind})`} />
            <Path d={rays} fill={`url(#rays-${kind})`} />
          </Svg>
        </Animated.View>
        {/* sparks flying out */}
        {Array.from({ length: SPARKS }, (_, i) => {
          const angle = (Math.PI * 2 * i) / SPARKS + (i % 2 ? 0.2 : -0.1);
          const far = i % 3 === 0 ? 118 : i % 3 === 1 ? 96 : 76;
          const size = i % 2 ? 16 : 22;
          return (
            <Animated.Text
              key={i}
              style={[
                styles.spark,
                {
                  color: c.sparks[i % c.sparks.length],
                  fontSize: size,
                  opacity: reduced ? 0 : a.burst.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateX: a.burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * far] }) },
                    { translateY: a.burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * far] }) },
                    { scale: a.burst.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.2, 0.6] }) },
                  ],
                },
              ]}
            >
              {i % 2 ? '✦' : '★'}
            </Animated.Text>
          );
        })}
        <Animated.View style={{ transform: [{ scale: a.pop }, { rotate: tilt }] }}>
          <Medal kind={kind} won size={SIZE} />
        </Animated.View>
      </View>
      <Animated.Text style={[styles.title, { color: c.text, opacity: a.pop.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
        {MEDAL_NAMES[kind]} medal won!
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: -20, marginBottom: -10 },
  stage: { width: GLOW, height: SIZE + 60, alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', width: GLOW, height: GLOW, top: (SIZE + 60 - GLOW) / 2, left: 0 },
  spark: { position: 'absolute', fontWeight: '900' },
  title: { fontSize: 26, fontWeight: '900', marginTop: -6 },
});
