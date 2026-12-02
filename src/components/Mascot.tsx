import { Image } from 'expo-image';
import { View } from 'react-native';
import { APP_NAME } from '@/config/brand';

/**
 * The app mascot: a close-up of the illustrated calico cat (assets/mascot), the same one as on Learn,
 * so her expression reads at any size.
 * - `happy` and `wave`: her happy face
 * - `cheer`: meowing with a paw up (a right answer, a finished lesson)
 * - `hmm`: hiding behind her paws, "oops" (a wrong answer)
 */
export type MascotMood = 'wave' | 'happy' | 'cheer' | 'hmm';

const FACES: Record<MascotMood, number> = {
  happy: require('../../assets/mascot/cat-face.png'),
  wave: require('../../assets/mascot/cat-face.png'),
  cheer: require('../../assets/mascot/cat-meow-face.png'),
  hmm: require('../../assets/mascot/cat-tickled-face.png'),
};

const MOOD_LABEL: Record<MascotMood, string> = {
  wave: 'waving',
  happy: 'happy',
  cheer: 'cheering',
  hmm: 'covering her eyes',
};

/** A square `size` wide and tall */
export function Mascot({ mood = 'happy', size = 120 }: { mood?: MascotMood; size?: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <Image source={FACES[mood]} style={{ width: '100%', height: '100%' }} contentFit="contain" accessibilityLabel={`${APP_NAME} the cat, ${MOOD_LABEL[mood]}`} />
    </View>
  );
}
