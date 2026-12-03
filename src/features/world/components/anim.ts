import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

/** Native-driver animations aren't available on web */
export const NATIVE = Platform.OS !== 'web';

/** True when the user has asked their device to reduce motion */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => alive && setReduced(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/** A value that drifts 0 → 1 → 0 forever (gentle floating / breathing). */
export function useLoop(durationMs: number, enabled = true, delayMs = 0): Animated.Value {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (!enabled) {
      v.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delayMs),
        Animated.timing(v, { toValue: 1, duration: durationMs / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(v, { toValue: 0, duration: durationMs / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, durationMs, enabled, delayMs]);
  return v;
}

/** Animates 0 → 1 once on mount (for entrances). */
export function useEntrance(durationMs = 320, delayMs = 0, reduced = false): Animated.Value {
  const v = useState(() => new Animated.Value(reduced ? 1 : 0))[0];
  useEffect(() => {
    if (reduced) return;
    Animated.timing(v, {
      toValue: 1,
      duration: durationMs,
      delay: delayMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start();
  }, [v, durationMs, delayMs, reduced]);
  return v;
}

/** A quick springy "pop" you can trigger (returns value + trigger fn). */
export function usePop(): [Animated.Value, () => void] {
  const v = useState(() => new Animated.Value(1))[0];
  const pop = () => {
    v.setValue(0.92);
    Animated.spring(v, { toValue: 1, friction: 4, tension: 160, useNativeDriver: NATIVE }).start();
  };
  return [v, pop];
}
