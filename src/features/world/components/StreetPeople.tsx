import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { effectsEnabled, newPlayer } from '@/audio/speech';
import { LAMPLIGHT, NIGHT_BLUE, nightOver } from '@/features/world/art/nightLight';
import { NATIVE, useLoop } from './anim';

/**
 * The people out on the street, each by the door of their own place, breathing and shifting their weight now and
 * then. And the street's own sounds.
 */

/** Each person drawn standing, full length, 480 tall (assets/world/walk), and how wide */
const SPRITES: Record<string, { image: number; w: number }> = {
  ling: { image: require('../../../../assets/world/walk/ling.webp'), w: 91 },
  chanbaak: { image: require('../../../../assets/world/walk/chanbaak.webp'), w: 117 },
  ahching: { image: require('../../../../assets/world/walk/ahching.webp'), w: 121 },
  ahfung: { image: require('../../../../assets/world/walk/ahfung.webp'), w: 138 },
  ahkei: { image: require('../../../../assets/world/walk/ahkei.webp'), w: 100 },
  ahkeung: { image: require('../../../../assets/world/walk/ahkeung.webp'), w: 127 },
  ahman: { image: require('../../../../assets/world/walk/ahman.webp'), w: 100 },
  ahsi: { image: require('../../../../assets/world/walk/ahsi.webp'), w: 118 },
  ahyan: { image: require('../../../../assets/world/walk/ahyan.webp'), w: 107 },
  cheungsaang: { image: require('../../../../assets/world/walk/cheungsaang.webp'), w: 137 },
  fongje: { image: require('../../../../assets/world/walk/fongje.webp'), w: 107 },
  grandma: { image: require('../../../../assets/world/walk/grandma.webp'), w: 108 },
  hosaang: { image: require('../../../../assets/world/walk/hosaang.webp'), w: 121 },
  janje: { image: require('../../../../assets/world/walk/janje.webp'), w: 114 },
  kit: { image: require('../../../../assets/world/walk/kit.webp'), w: 118 },
  laisifu: { image: require('../../../../assets/world/walk/laisifu.webp'), w: 119 },
  leibaak: { image: require('../../../../assets/world/walk/leibaak.webp'), w: 129 },
  leungje: { image: require('../../../../assets/world/walk/leungje.webp'), w: 93 },
  meije: { image: require('../../../../assets/world/walk/meije.webp'), w: 126 },
  wongsaang: { image: require('../../../../assets/world/walk/wongsaang.webp'), w: 125 },
};
const SPRITE_H = 480;

/** Whether someone has been drawn for the street */
export const onStreet = (id: string | undefined): id is string => !!id && !!SPRITES[id];

/**
 * Someone standing outside their place, `x` along the street and their feet `feet` down it (its pixels), `person`
 * tall as you are. They just stand there, for now.
 */
export function Someone({ id, x, feet, person, k, reduced, dusk, lit = 0 }: { id: string; x: number; feet: number; person: number; k: number; reduced: boolean; dusk?: Animated.Value; /** how near a lamp they stand (0 to 1), for after dark */ lit?: number }) {
  const s = SPRITES[id];
  const h = person * k * (id === 'chanbaak' || id === 'grandma' ? 0.95 : 0.97);
  const w = (h * s.w) / SPRITE_H;
  // they stand facing the one way, and now and then shift their weight from one foot to the other,
  // leaning a touch about their feet: each in their own time, so they don't all move together
  const breathe = useLoop(3400, !reduced);
  const [night, setNight] = useState({ dusk, lit, over: dusk && nightOver(dusk, lit) });
  if (night.dusk !== dusk || night.lit !== lit) setNight({ dusk, lit, over: dusk && nightOver(dusk, lit) });
  const [shift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return;
    let stopped = false;
    let run: Animated.CompositeAnimation | null = null;
    let timer: ReturnType<typeof setTimeout>;
    let side = Math.random() < 0.5 ? -1 : 1;
    const next = () => {
      if (stopped) return;
      side = -side;
      run = Animated.timing(shift, { toValue: side, duration: 900 + Math.random() * 500, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
      run.start(() => {
        timer = setTimeout(next, 2200 + Math.random() * 3800);
      });
    };
    timer = setTimeout(next, Math.random() * 3000);
    return () => {
      stopped = true;
      clearTimeout(timer);
      run?.stop();
    };
  }, [reduced, shift]);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x * k - w / 2, top: feet * k - h, width: w, height: h }}>
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: w,
          height: h,
          transform: [
            { translateX: shift.interpolate({ inputRange: [-1, 1], outputRange: [-0.012 * w, 0.012 * w] }) },
            { translateY: h / 2 },
            { rotate: shift.interpolate({ inputRange: [-1, 1], outputRange: ['-0.9deg', '0.9deg'] }) },
            { scaleY: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.012] }) },
            { translateY: -h / 2 },
            // the way they've always stood
            { scaleX: -1 },
          ],
        }}
      >
        <View style={{ position: 'absolute', left: w * 0.08, right: w * 0.08, bottom: -w * 0.06, height: w * 0.14, borderRadius: w, backgroundColor: 'rgba(40,30,60,0.22)' }} />
        <Image source={s.image} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />
        {/* after dark, in the evening's blue, and warmer by a lamp */}
        {night.over && (
          <>
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: night.over.shade }]}>
              <Image source={s.image} tintColor={NIGHT_BLUE} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: night.over.warm }]}>
              <Image source={s.image} tintColor={LAMPLIGHT} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />
            </Animated.View>
          </>
        )}
      </Animated.View>
    </View>
  );
}

const sounds: { touched: boolean; on?: boolean } = { touched: false };
const touch = () => {
  sounds.touched = true;
};
const remember = (on: boolean) => {
  sounds.on = on;
};

/**
 * Soft lo-fi music under every street's own sounds: one player for them all, so it carries on (rather than starting
 * again) as you walk from one street to the next, and pauses while no street is playing (you've gone inside, or
 * turned the sounds off). A seamless loop, cut on the beat from a longer piece.
 */
const MUSIC = require('../../../../assets/sounds/music-lofi.mp3');
const MUSIC_VOLUME = 0.22;
const music: { player: ReturnType<typeof newPlayer> | null; playing: boolean; streets: number; pausing?: ReturnType<typeof setTimeout> } = { player: null, playing: false, streets: 0 };
const musicFor = (playing: boolean) => {
  music.streets = Math.max(0, music.streets + (playing ? 1 : -1));
  clearTimeout(music.pausing);
  if (music.streets > 0) {
    if (!music.player) {
      const p = newPlayer();
      (p as unknown as { loop: boolean }).loop = true;
      p.replace(MUSIC);
      p.volume = MUSIC_VOLUME;
      music.player = p;
    }
    // already playing (from the street you've just left): it carries on
    if (!music.playing) music.player.play();
    music.playing = true;
  } else {
    // a moment's grace, so walking on to the next street doesn't stop it
    music.pausing = setTimeout(() => {
      music.player?.pause();
      music.playing = false;
    }, 300);
  }
};

/**
 * A street's own sounds, looping quietly, with the music under them: they can only start once you've touched the page (a browser won't play
 * anything before), so `start` is called on your first tap. `on` turns them off and on again; they stop while
 * `active` is false (when you've gone inside somewhere).
 */
export function useStreetSound(source: number | undefined, active: boolean) {
  const [on, setOn] = useState(() => sounds.on ?? effectsEnabled());
  const player = useRef<ReturnType<typeof newPlayer> | null>(null);
  // once you've touched the page, every street plays (and on or off stays as you left it)
  const play = () => {
    if (!source || player.current) return;
    const p = newPlayer();
    (p as unknown as { loop: boolean }).loop = true;
    p.replace(source);
    p.volume = 0.35;
    p.play();
    player.current = p;
    musicFor(true);
  };
  const stop = () => {
    if (!player.current) return;
    player.current.pause();
    player.current = null;
    musicFor(false);
  };
  // going inside, or leaving the street, it stops; coming back out, it carries on
  useEffect(() => {
    if (!active) stop();
    else if (sounds.touched && on) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, source]);
  useEffect(() => stop, []);
  return {
    on,
    start: () => {
      touch();
      if (on && active) play();
    },
    toggle: () => {
      if (on) stop();
      else {
        touch();
        if (active) play();
      }
      remember(!on);
      setOn(!on);
    },
  };
}
