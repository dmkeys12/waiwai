import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

/**
 * Glides after `value` instead of copying it: it sets off gently, and keeps drifting a little after the scrolling
 * stops. `seconds`: roughly how far behind it runs. It starts off already there whenever the page comes into view.
 */
export function useTrailing(value: Animated.Value, seconds: number, end: number, active: boolean): Animated.Value {
  const [out] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) return;
    const opened = Date.now();
    let target = 0;
    let now = 0;
    let speed = 0;
    let last = 0;
    let frame: number | null = null;
    const step = (t: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000));
      last = t;
      // a spring that never overshoots (critically damped), worked out exactly so any frame rate feels the same
      const w = 2 / seconds;
      const gap = now - target;
      const pull = (speed + w * gap) * dt;
      const decay = Math.exp(-w * dt);
      speed = (speed - w * pull) * decay;
      now = target + (gap + pull) * decay;
      if (Math.abs(target - now) < 0.1 && Math.abs(speed) < 1) {
        now = target;
        speed = 0;
        frame = null;
      } else {
        frame = requestAnimationFrame(step);
      }
      out.setValue(now);
    };
    const follow = (v: number) => {
      target = Math.max(0, Math.min(end, v));
      if (Date.now() - opened < 350) {
        now = target;
        speed = 0;
        out.setValue(now);
      } else if (frame === null && target !== now) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const id = value.addListener(({ value: v }) => follow(v));
    // where it is now, in case it doesn't move
    value.stopAnimation(follow);
    return () => {
      value.removeListener(id);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [value, out, seconds, end, active]);
  return out;
}
