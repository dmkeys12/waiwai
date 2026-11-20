import { Image } from 'expo-image';
import { APP_NAME } from '@/config/brand';

/**
 * The illustrated cat on the home screen: sitting up and happy when the learner has been
 * practising, curled up asleep when they've been away for a couple of days.
 */
const AWAKE = require('../../assets/mascot/cat-awake.png');
const ASLEEP = require('../../assets/mascot/cat-sleeping.png');

/** Image proportions (width / height), from the files in assets/mascot */
const AWAKE_RATIO = 318 / 600;
const ASLEEP_RATIO = 600 / 340;

export function HomeCat({ asleep, height = 110 }: { asleep: boolean; height?: number }) {
  // the sleeping cat is wide and low, so it gets a bit less height to stay a similar size
  const h = asleep ? height * 0.72 : height;
  const w = h * (asleep ? ASLEEP_RATIO : AWAKE_RATIO);
  return (
    <Image
      source={asleep ? ASLEEP : AWAKE}
      style={{ width: w, height: h }}
      contentFit="contain"
      accessibilityLabel={asleep ? `${APP_NAME} the cat, asleep` : `${APP_NAME} the cat, happy to see you`}
    />
  );
}
