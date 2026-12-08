import { AudioPlayer, createAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { playEffect } from './speech';
import { WebPlayer } from './webPlayer';

/**
 * Lesson sound effects: a chime for a right answer, a soft "bonk" for a wrong one, the chime twice for a
 * streak, and a little fanfare for finishing. On phones each also gives a light tap of vibration.
 * All follow Settings › Sound effects (the vibration too). Made with scripts/make-lesson-sounds.js.
 */
const SOUNDS = {
  correct: require('../../assets/sounds/correct.mp3'),
  wrong: require('../../assets/sounds/wrong.mp3'),
  complete: require('../../assets/sounds/complete.mp3'),
};

export type LessonSound = keyof typeof SOUNDS | 'streak';

let on = true;

/** Kept in step with Settings › Sound effects by the app */
export function setLessonSoundsEnabled(enabled: boolean) {
  on = enabled;
}

const VOLUME = { correct: 0.55, wrong: 0.5, complete: 0.6 };

/** The streak's second chime plays on its own player, so it rings over the first instead of cutting it off */
const ECHO_AFTER_MS = 180;
let echo: AudioPlayer | null = null;
function chimeAgain() {
  try {
    if (!echo) {
      // on the web, Web Audio like every other sound (an <audio> element can stop an iPhone's mic hearing you)
      echo = Platform.OS === 'web' ? (new WebPlayer() as unknown as AudioPlayer) : createAudioPlayer(null);
    }
    echo.replace(SOUNDS.correct);
    echo.volume = VOLUME.correct;
    void echo.seekTo(0);
    echo.play();
  } catch {}
}

export function lessonSound(sound: LessonSound) {
  if (!on) return;
  if (sound === 'streak') {
    // a double chime: the right-answer chime, then again just after
    playEffect(SOUNDS.correct, VOLUME.correct);
    setTimeout(chimeAgain, ECHO_AFTER_MS);
  } else {
    playEffect(SOUNDS[sound], VOLUME[sound]);
  }
  if (Platform.OS === 'web') return;
  const buzz =
    sound === 'wrong'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      : sound === 'correct'
        ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  buzz.catch(() => {});
}
