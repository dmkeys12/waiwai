import { useIsFocused } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { NATIVE, useReducedMotion } from '@/features/world/components/anim';

/**
 * Small shared animations. Everything is short (under half a second), and jumps straight to the end
 * when the device asks for reduced motion.
 */

/** Easing curves, made once (a new curve on every render would restart the animation) */
export const EASE_OUT = Easing.out(Easing.cubic);
/** Overshoots a little, then settles: for things that pop in */
export const EASE_POP = Easing.out(Easing.back(2.2));

/**
 * A number that glides to `target` instead of jumping (for progress bars and ticks).
 * `focusGated`: a change made while the screen is hidden (e.g. Learn, under a lesson) waits until
 * you're back, so you see it happen.
 */
export function useGlide(
  target: number,
  { focusGated = false, duration = 400, delay = 0, easing = EASE_OUT }: { focusGated?: boolean; duration?: number; delay?: number; easing?: (t: number) => number } = {},
) {
  const reduced = useReducedMotion();
  const focused = useIsFocused();
  const [v] = useState(() => new Animated.Value(target));
  useEffect(() => {
    if (focusGated && !focused) return;
    if (reduced) {
      v.setValue(target);
      return;
    }
    const a = Animated.timing(v, { toValue: target, duration, delay, easing, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [target, focused, focusGated, reduced, v, duration, delay, easing]);
  return v;
}

/** A 0..1 glide as a CSS-style width ("0%".."100%") */
export const asWidth = (v: Animated.Value) => v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

/**
 * On the web, screens rise in from just below as they open (phones get the same feel from the
 * navigator's slide-from-bottom transition instead)
 */
export function RiseIn({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const web = Platform.OS === 'web';
  const [v] = useState(() => new Animated.Value(web ? 0 : 1));
  useEffect(() => {
    if (!web) return;
    if (reduced) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, { toValue: 1, duration: 260, easing: EASE_OUT, useNativeDriver: NATIVE }).start();
  }, [web, reduced, v]);
  return (
    <Animated.View style={{ flex: 1, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [36, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}
