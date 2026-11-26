import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { Image } from 'expo-image';
import { APP_NAME } from '@/config/brand';
import { NATIVE, useReducedMotion } from '@/features/world/components/anim';

/**
 * The illustrated cat on the home screen: sitting up and happy when the learner has been
 * practising, curled up asleep when they've been away for a couple of days. Tapped, she meows
 * and waves for a moment; tapped a lot, she hides her face behind her paws (too many tickles!).
 */
const AWAKE = require('../../assets/mascot/cat-awake.png');
const ASLEEP = require('../../assets/mascot/cat-sleeping.png');
const MEOW = require('../../assets/mascot/cat-meow.png');
const TICKLED = require('../../assets/mascot/cat-tickled.png');

export type CatReaction = 'meow' | 'tickled' | null;

/** Image proportions (width / height), from the files in assets/mascot */
const AWAKE_RATIO = 318 / 600;
const ASLEEP_RATIO = 600 / 340;
const MEOW_RATIO = 358 / 600;
const TICKLED_RATIO = 352 / 600;

export function HomeCat({ asleep, reaction = null, height = 110 }: { asleep: boolean; reaction?: CatReaction; height?: number }) {
  const reduced = useReducedMotion();
  const [pop] = useState(() => new Animated.Value(1));

  // a little bounce each time she reacts
  useEffect(() => {
    if (!reaction || reduced) return;
    pop.setValue(0.92);
    Animated.spring(pop, { toValue: 1, friction: 3, tension: 160, useNativeDriver: NATIVE }).start();
  }, [reaction, reduced, pop]);

  // tapping her while she's asleep wakes her up for a reaction too
  if (!asleep || reaction) {
    // all the pictures stay loaded, so switching is instant. The reaction pictures are a little
    // wider than the awake cat, so they keep her box and spill over its sides slightly: nothing
    // around her moves.
    const w = height * AWAKE_RATIO;
    const layer = (source: number, ratio: number, shown: boolean) => (
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', left: (w - height * ratio) / 2, top: 0, opacity: shown ? 1 : 0, transform: [{ scale: pop }] }}
      >
        <Image source={source} style={{ width: height * ratio, height }} contentFit="contain" />
      </Animated.View>
    );
    const label =
      reaction === 'tickled'
        ? `${APP_NAME} the cat, hiding her face: too many tickles`
        : reaction === 'meow'
          ? `${APP_NAME} the cat, meowing`
          : `${APP_NAME} the cat, happy to see you`;
    return (
      <View style={{ width: w, height }} accessible accessibilityLabel={label}>
        <Image source={AWAKE} style={{ width: w, height, opacity: reaction ? 0 : 1 }} contentFit="contain" />
        {layer(MEOW, MEOW_RATIO, reaction === 'meow')}
        {layer(TICKLED, TICKLED_RATIO, reaction === 'tickled')}
      </View>
    );
  }

  // the sleeping cat is wide and low, so it gets a bit less height to stay a similar size
  const h = height * 0.72;
  const w = h * ASLEEP_RATIO;
  return <Image source={ASLEEP} style={{ width: w, height: h }} contentFit="contain" accessibilityLabel={`${APP_NAME} the cat, asleep`} />;
}
