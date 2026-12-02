import { ComponentProps, Ref } from 'react';
import { Animated } from 'react-native';
import { Path } from 'react-native-svg';
import { useGlide } from '@/components/motion';
import { curve, Stop } from './pathLayout';

/** A path that can be animated. Animated adds a `collapsable` prop, which would end up as a stray attribute on the page on web. */
function PlainPath({ collapsable: _, ...props }: ComponentProps<typeof Path> & { collapsable?: boolean; ref?: Ref<Path> }) {
  return <Path {...props} />;
}
const AnimatedPath = Animated.createAnimatedComponent(PlainPath);

/** Roughly how long the curve between two lessons is */
function lengthOf(a: Stop, b: Stop): number {
  const mid = (a.y + b.y) / 2;
  let total = 0;
  let px = a.x;
  let py = a.y;
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    const x = u * u * u * a.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * b.x;
    const y = u * u * u * a.y + 3 * u * u * t * (mid + 18) + 3 * u * t * t * (mid - 18) + t * t * t * b.y;
    total += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return total;
}

/**
 * The line from one lesson to the next: dotted while it's ahead of you, and solid once you've finished the first.
 * Coming back from finishing it, you see the solid line draw itself on to the next lesson.
 */
export function PathLine({ from, to, done }: { from: Stop; to: Stop; done: boolean }) {
  const line = curve(from, to);
  const length = Math.ceil(lengthOf(from, to)) + 2;
  // after the lesson's ✓ has popped in
  const drawn = useGlide(done ? 1 : 0, { focusGated: true, delay: 850, duration: 900 });
  const dash = { strokeDasharray: `${length} ${length}`, strokeDashoffset: drawn.interpolate({ inputRange: [0, 1], outputRange: [length, 0] }) };
  return (
    <>
      <Path d={line} fill="none" stroke="#08202A" strokeOpacity={0.16} strokeWidth={12} strokeLinecap="round" />
      <Path d={line} fill="none" stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 14" />
      {done && (
        <>
          <AnimatedPath d={line} fill="none" stroke="#08202A" strokeOpacity={0.24} strokeWidth={12} {...dash} />
          <AnimatedPath d={line} fill="none" stroke="#19B8A2" strokeWidth={6} {...dash} />
        </>
      )}
    </>
  );
}
