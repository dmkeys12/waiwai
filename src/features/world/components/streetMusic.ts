import { newPlayer } from '@/audio/speech';

/**
 * Soft lo-fi music under the streets: one player for all of World, so it carries on (rather than starting again) as
 * you walk from one street to the next and in through a door. Whatever wants it holds it (a street while its sounds
 * play, a place's page while you're on it, if it's already playing); when nothing does any more (you've started a
 * conversation, or turned the sounds off), it fades away and pauses. A seamless loop, cut on the beat from a longer piece.
 */
const MUSIC = require('../../../../assets/sounds/music-lofi.mp3');
const VOLUME = 0.22;
const FADE_MS = 900;
/** A moment's grace before fading, so going from one street (or page) to the next doesn't dip it */
const GRACE_MS = 300;

const m: {
  player: ReturnType<typeof newPlayer> | null;
  playing: boolean;
  holds: number;
  level: number;
  fading?: ReturnType<typeof setInterval>;
  waiting?: ReturnType<typeof setTimeout>;
} = { player: null, playing: false, holds: 0, level: 0 };

function fadeTo(target: number, then?: () => void) {
  clearInterval(m.fading);
  const step = (VOLUME * 50) / FADE_MS;
  m.fading = setInterval(() => {
    m.level = target > m.level ? Math.min(target, m.level + step) : Math.max(target, m.level - step);
    if (m.player) m.player.volume = m.level;
    if (m.level === target) {
      clearInterval(m.fading);
      then?.();
    }
  }, 50);
}

/** Start the music (or keep it going), until the returned function lets it go */
export function holdMusic(): () => void {
  m.holds += 1;
  clearTimeout(m.waiting);
  if (!m.player) {
    const p = newPlayer();
    (p as unknown as { loop: boolean }).loop = true;
    p.replace(MUSIC);
    m.player = p;
  }
  if (!m.playing) {
    m.level = 0;
    m.player.volume = 0;
    m.player.play();
    m.playing = true;
  }
  fadeTo(VOLUME);
  let let_go = false;
  return () => {
    if (let_go) return;
    let_go = true;
    m.holds = Math.max(0, m.holds - 1);
    if (m.holds) return;
    m.waiting = setTimeout(
      () =>
        fadeTo(0, () => {
          if (m.holds) return;
          m.player?.pause();
          m.playing = false;
        }),
      GRACE_MS,
    );
  };
}

/** Keep the music going if it's playing now (it never starts here) */
export const keepMusic = (): (() => void) | undefined => (m.playing ? holdMusic() : undefined);
