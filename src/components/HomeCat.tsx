import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { Image } from 'expo-image';
import { APP_NAME } from '@/config/brand';
import { NATIVE, useReducedMotion } from '@/features/world/components/anim';

/**
 * The illustrated cat on the You page, as a close-up of her face so her expression reads at a small size.
 * Tapped, she meows and waves for a moment; tapped a lot, she hides her face behind her paws (too many tickles!).
 */
const AWAKE = require('../../assets/mascot/cat-face.png');
// cropped from cat-meow.png and cat-tickled.png to match cat-face.png's framing
const MEOW = require('../../assets/mascot/cat-meow-face.png');
const TICKLED = require('../../assets/mascot/cat-tickled-face.png');

export type CatReaction = 'meow' | 'tickled' | null;

/** The close-ups are square, so they're drawn a little smaller than `height` to keep the row compact */
const FACE_SCALE = 0.86;

export function HomeCat({ reaction = null, height = 110 }: { reaction?: CatReaction; height?: number }) {
  const reduced = useReducedMotion();
  const [pop] = useState(() => new Animated.Value(1));

  // a little bounce each time she reacts
  useEffect(() => {
    if (!reaction || reduced) return;
    pop.setValue(0.92);
    Animated.spring(pop, { toValue: 1, friction: 3, tension: 160, useNativeDriver: NATIVE }).start();
  }, [reaction, reduced, pop]);

  // all three close-ups stay loaded and are stacked, so switching is instant and nothing moves
  const d = Math.round(height * FACE_SCALE);
  const layer = (source: number, shown: boolean) => (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, opacity: shown ? 1 : 0, transform: [{ scale: pop }] }}>
      <Image source={source} style={{ width: d, height: d }} contentFit="contain" />
    </Animated.View>
  );
  const label =
    reaction === 'tickled'
      ? `${APP_NAME} the cat, hiding her face: too many tickles`
      : reaction === 'meow'
        ? `${APP_NAME} the cat, meowing`
        : `${APP_NAME} the cat, happy to see you`;
  return (
    <View style={{ width: d, height: d }} accessible accessibilityLabel={label}>
      {layer(AWAKE, !reaction)}
      {layer(MEOW, reaction === 'meow')}
      {layer(TICKLED, reaction === 'tickled')}
    </View>
  );
}
