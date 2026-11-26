import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { playEffect } from './speech';

/**
 * Lesson sound effects: a chime for a right answer, a soft "bonk" for a wrong one, a brighter chime for a
 * streak, and a little fanfare for finishing. On phones each also gives a light tap of vibration.
 * All follow Settings › Sound effects (the vibration too). Made with scripts/make-lesson-sounds.js.
 */
const SOUNDS = {
  correct: require('../../assets/sounds/correct.mp3'),
  wrong: require('../../assets/sounds/wrong.mp3'),
  streak: require('../../assets/sounds/streak.mp3'),
  complete: require('../../assets/sounds/complete.mp3'),
};

export type LessonSound = keyof typeof SOUNDS;

let on = true;

/** Kept in step with Settings › Sound effects by the app */
export function setLessonSoundsEnabled(enabled: boolean) {
  on = enabled;
}

const VOLUME: Record<LessonSound, number> = { correct: 0.55, wrong: 0.5, streak: 0.6, complete: 0.6 };

export function lessonSound(sound: LessonSound) {
  if (!on) return;
  playEffect(SOUNDS[sound], VOLUME[sound]);
  if (Platform.OS === 'web') return;
  const buzz =
    sound === 'wrong'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      : sound === 'correct'
        ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  buzz.catch(() => {});
}
