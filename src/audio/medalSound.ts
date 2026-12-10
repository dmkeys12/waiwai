import type { AudioPlayer } from 'expo-audio';
import { effectsEnabled, newPlayer } from './speech';

/**
 * The sound of winning a medal: a trumpet fanfare (a bigger one for gold), with a crowd cheering underneath from
 * the same moment. The fanfare plays once; the cheering carries on quietly, looping, for as long as the medal is
 * on screen, and fades away when you move on. Follows Settings › Sound effects.
 */
const FANFARE = {
  gold: require('../../assets/sounds/medal-gold.mp3'),
  silver: require('../../assets/sounds/medal-silver.mp3'),
};
const CROWD = require('../../assets/sounds/medal-crowd.mp3');

const FANFARE_VOLUME = 0.8;
const CROWD_VOLUME = 0.3;
const FADE_MS = 800;

let fanfare: AudioPlayer | null = null;
let crowd: AudioPlayer | null = null;
let fading: ReturnType<typeof setInterval> | undefined;

export function playMedalSound(kind: 'gold' | 'silver') {
  if (!effectsEnabled()) return;
  clearInterval(fading);
  try {
    fanfare ??= newPlayer();
    crowd ??= newPlayer();
    fanfare.loop = false;
    fanfare.replace(FANFARE[kind]);
    fanfare.volume = FANFARE_VOLUME;
    void fanfare.seekTo(0);
    crowd.replace(CROWD);
    crowd.loop = true;
    crowd.volume = CROWD_VOLUME;
    void crowd.seekTo(0);
    fanfare.play();
    crowd.play();
  } catch {}
}

/** Moving on: both fade out and stop */
export function stopMedalSound() {
  const players = [fanfare, crowd].filter((p): p is AudioPlayer => !!p);
  if (!players.length) return;
  clearInterval(fading);
  const from = [FANFARE_VOLUME, CROWD_VOLUME];
  const started = Date.now();
  fading = setInterval(() => {
    const left = Math.max(0, 1 - (Date.now() - started) / FADE_MS);
    players.forEach((p, i) => {
      try {
        p.volume = from[i] * left;
      } catch {}
    });
    if (left > 0) return;
    clearInterval(fading);
    players.forEach((p) => {
      try {
        p.pause();
      } catch {}
    });
  }, 50);
}
