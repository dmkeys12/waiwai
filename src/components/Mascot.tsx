import { Image } from 'expo-image';
import { View } from 'react-native';
import { APP_NAME } from '@/config/brand';

/**
 * The app mascot: the illustrated calico cat (assets/mascot), the same one as on the home screen.
 * - Big sizes show the whole cat sitting up; small ones (e.g. the answer feedback panel) show
 *   just her face, which stays readable when tiny.
 * - `mood` is kept for when more expressions are drawn (cheering, thinking…); for now every
 *   mood uses the happy cat, and it only changes the screen-reader description.
 */
export type MascotMood = 'wave' | 'happy' | 'cheer' | 'hmm';

const FULL = require('../../assets/mascot/cat-awake.png');
const FACE = require('../../assets/mascot/cat-face.png');

/** Below this width the face is used instead of the whole cat */
const FACE_BELOW = 100;

const MOOD_LABEL: Record<MascotMood, string> = {
  wave: 'waving',
  happy: 'happy',
  cheer: 'cheering',
  hmm: 'thinking',
};

/** Takes the same space as before: `size` wide, `size * 1.1` tall (the face is square) */
export function Mascot({ mood = 'happy', size = 120 }: { mood?: MascotMood; size?: number }) {
  const face = size < FACE_BELOW;
  return (
    <View style={{ width: size, height: face ? size : size * 1.1 }}>
      <Image
        source={face ? FACE : FULL}
        style={{ width: '100%', height: '100%' }}
        contentFit="contain"
        accessibilityLabel={`${APP_NAME} the cat, ${MOOD_LABEL[mood]}`}
      />
    </View>
  );
}
