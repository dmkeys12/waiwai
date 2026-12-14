import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { effectsEnabled, newPlayer, onSpeech } from '@/audio/speech';
import { lang } from '@/languages';
import { CHARACTERS } from '../data/world';
import { NATIVE, useLoop } from './anim';

/**
 * The people out on the street, each by the door of their own place: a "!" over them until you've said hello, turning
 * to you as you come near, and bouncing a little as they speak. And the street's own sounds.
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

/** How close you need to be for someone to notice you, for someone `PERSON` tall */
const NEAR = 130;
const PERSON = 122;

/** Good morning till noon, then hello */
export const greeting = () => (new Date().getHours() < 12 ? lang().greetings.morning : lang().greetings.hello);

/** Who you've said hello to, while the app's open */
const met: Record<string, boolean> = {};
export const hasMet = (id: string) => !!met[id];
export const meet = (id: string) => {
  met[id] = true;
};

/**
 * Someone standing outside their place, `x` along the street and their feet `feet` down it (its pixels), `person`
 * tall as you are; `youAt` is where you are. Tap them to go and say hello.
 */
export function Someone({ id, x, feet, person, k, youAt, met: said, reduced, dusk, onPress }: { id: string; x: number; feet: number; person: number; k: number; youAt: number; met: boolean; reduced: boolean; dusk?: Animated.Value; onPress: () => void }) {
  const s = SPRITES[id];
  const size = person / PERSON;
  const h = person * k * (id === 'chanbaak' || id === 'grandma' ? 0.95 : 0.97);
  const w = (h * s.w) / SPRITE_H;
  const near = Math.abs(x - youAt) < NEAR * size;
  // they face down the street until you come near, then turn to you
  const face = near ? (youAt < x ? -1 : 1) : -1;
  const breathe = useLoop(3400, !reduced);
  const hop = useLoop(900, !reduced && !said);
  const [turn] = useState(() => new Animated.Value(face));
  useEffect(() => {
    // a quick paper turn: thin, then round
    Animated.timing(turn, { toValue: face, duration: 220, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }).start();
  }, [face, turn]);
  // a bounce while they're speaking
  const [talk] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    const off = onSpeech((say) => {
      loop?.stop();
      if (say?.who === id) {
        const to = (v: number, ms: number) => Animated.timing(talk, { toValue: v, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE });
        loop = Animated.loop(Animated.sequence([to(1, 140), to(0, 160)]));
        loop.start();
      } else Animated.timing(talk, { toValue: 0, duration: 120, useNativeDriver: NATIVE }).start();
    });
    return () => {
      off();
      loop?.stop();
    };
  }, [id, talk]);
  const bang = 34 * k * size;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Talk to ${CHARACTERS[id]?.name ?? id}`} onPress={onPress} style={{ position: 'absolute', left: x * k - w / 2 - 10, top: feet * k - h - bang, width: w + 20, height: h + bang }}>
      <Animated.View
        style={{
          position: 'absolute',
          left: 10,
          bottom: 0,
          width: w,
          height: h,
          transform: [
            { translateY: talk.interpolate({ inputRange: [0, 1], outputRange: [0, -4 * k * size] }) },
            { translateY: h / 2 },
            { scaleY: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.012] }) },
            { translateY: -h / 2 },
            { scaleX: turn },
          ],
        }}
      >
        <View style={{ position: 'absolute', left: w * 0.08, right: w * 0.08, bottom: -w * 0.06, height: w * 0.14, borderRadius: w, backgroundColor: 'rgba(40,30,60,0.22)' }} />
        <Image source={s.image} style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />
        {/* after dark, in the evening's blue */}
        {dusk && (
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: dusk.interpolate({ inputRange: [0, 1], outputRange: [0, 0.42] }) }]}>
            <Image source={s.image} tintColor="#1B2150" style={StyleSheet.absoluteFill} contentFit="contain" accessible={false} />
          </Animated.View>
        )}
      </Animated.View>
      {!said && (
        <Animated.View style={[styles.bang, { left: (w + 20) / 2 - 13, transform: [{ translateY: hop.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -6, 0] }) }] }]}>
          <Text style={styles.bangText}>!</Text>
        </Animated.View>
      )}
    </Pressable>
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
 * A street's own sounds, looping quietly: they can only start once you've touched the page (a browser won't play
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
  };
  const stop = () => {
    player.current?.pause();
    player.current = null;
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

const styles = StyleSheet.create({
  bang: { position: 'absolute', top: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: '#F6C343', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  bangText: { fontSize: 16, fontWeight: '900', color: '#3a3355' },
});
