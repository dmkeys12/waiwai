import { Image } from 'expo-image';
import { memo, useState } from 'react';
import { Animated, Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { useBreath, useDrift } from './SkyLife';
import { sceneKey } from './sceneKey';

/**
 * The parts of a painting that move: water, and the harbour's boats.
 *
 * The water is the painting itself, rippled a little differently in each of three pictures that melt into one
 * another in turn. The boats are cut out of it, so they can bob, over a picture with the water filled in behind
 * them. They all come from art-test/learn-path/motion.py; boxes are in the painting's own pixels (1024 × 1536).
 */

type Box = [left: number, top: number, right: number, bottom: number];

interface Moving {
  /** The painting without its boats, for each time of day */
  clear?: number[];
  water: { box: Box; frames: number[][] };
  boats?: { box: Box; image: number[]; ms: number; /** how far it rises and falls, and how far it rocks in degrees */ rise: number; rock: number }[];
}

const MOVING: Record<string, Moving> = {
  s1: {
    clear: [
      require('../../../assets/learn/motion/harbour-morning.webp'),
      require('../../../assets/learn/motion/harbour-afternoon.webp'),
      require('../../../assets/learn/motion/harbour-sunset.webp'),
      require('../../../assets/learn/motion/harbour-night.webp'),
    ],
    water: {
      box: [0, 1268, 1024, 1536],
      frames: [
      [require('../../../assets/learn/motion/harbour-water-morning-1.webp'), require('../../../assets/learn/motion/harbour-water-morning-2.webp'), require('../../../assets/learn/motion/harbour-water-morning-3.webp')],
      [require('../../../assets/learn/motion/harbour-water-afternoon-1.webp'), require('../../../assets/learn/motion/harbour-water-afternoon-2.webp'), require('../../../assets/learn/motion/harbour-water-afternoon-3.webp')],
      [require('../../../assets/learn/motion/harbour-water-sunset-1.webp'), require('../../../assets/learn/motion/harbour-water-sunset-2.webp'), require('../../../assets/learn/motion/harbour-water-sunset-3.webp')],
      [require('../../../assets/learn/motion/harbour-water-night-1.webp'), require('../../../assets/learn/motion/harbour-water-night-2.webp'), require('../../../assets/learn/motion/harbour-water-night-3.webp')],
      ],
    },
    boats: [
      {
        box: [34, 1196, 258, 1362],
        ms: 5200,
        rise: 4,
        rock: 0.5,
        image: [
      require('../../../assets/learn/motion/ferry-morning.webp'),
      require('../../../assets/learn/motion/ferry-afternoon.webp'),
      require('../../../assets/learn/motion/ferry-sunset.webp'),
      require('../../../assets/learn/motion/ferry-night.webp'),
        ],
      },
      {
        box: [796, 1172, 988, 1336],
        ms: 4100,
        rise: 4.5,
        rock: 1.3,
        image: [
      require('../../../assets/learn/motion/junk-morning.webp'),
      require('../../../assets/learn/motion/junk-afternoon.webp'),
      require('../../../assets/learn/motion/junk-sunset.webp'),
      require('../../../assets/learn/motion/junk-night.webp'),
        ],
      },
    ],
  },
  s5: {
    water: {
      box: [268, 1152, 778, 1244],
      frames: [
      [require('../../../assets/learn/motion/beach-water-morning-1.webp'), require('../../../assets/learn/motion/beach-water-morning-2.webp'), require('../../../assets/learn/motion/beach-water-morning-3.webp')],
      [require('../../../assets/learn/motion/beach-water-afternoon-1.webp'), require('../../../assets/learn/motion/beach-water-afternoon-2.webp'), require('../../../assets/learn/motion/beach-water-afternoon-3.webp')],
      [require('../../../assets/learn/motion/beach-water-sunset-1.webp'), require('../../../assets/learn/motion/beach-water-sunset-2.webp'), require('../../../assets/learn/motion/beach-water-sunset-3.webp')],
      [require('../../../assets/learn/motion/beach-water-night-1.webp'), require('../../../assets/learn/motion/beach-water-night-2.webp'), require('../../../assets/learn/motion/beach-water-night-3.webp')],
      ],
    },
  },
};

const place = ([l, t, r, b]: Box, k: number) => ({ position: 'absolute' as const, left: l * k, top: t * k, width: (r - l) * k, height: (b - t) * k });

/** Drawn over one time of day's painting, once every piece of it has loaded: until then you see the still painting */
export const MovingScene = memo(function MovingScene({ sectionId, time, width, active }: { sectionId: string; time: number; width: number; active: boolean }) {
  const [loaded, setLoaded] = useState(0);
  const scene = MOVING[sceneKey(sectionId)];
  if (!scene) return null;
  const onLoad = () => setLoaded((n) => n + 1);
  const ready = loaded >= scene.water.frames[time].length + (scene.boats?.length ?? 0) + (scene.clear ? 1 : 0);
  const k = width / 1024;
  return (
    <View style={{ position: 'absolute', left: 0, bottom: 0, width, height: width * 1.5, opacity: ready ? 1 : 0 }}>
      {scene.clear && <Image source={scene.clear[time]} style={{ position: 'absolute', left: 0, top: 0, width, height: width * 1.5 }} contentFit="fill" accessible={false} onLoad={onLoad} />}
      <Water box={scene.water.box} frames={scene.water.frames[time]} k={k} active={active} onLoad={onLoad} />
      {scene.boats?.map((b) => (
        <Boat key={b.ms} box={b.box} image={b.image[time]} ms={b.ms} rise={b.rise * k} rock={b.rock} k={k} active={active} onLoad={onLoad} />
      ))}
    </View>
  );
});

/**
 * In a browser the water and boats move with CSS animations, which the graphics card runs on its own: they stay
 * smooth whatever else the page is doing, and can move by less than a pixel. Phones get the same from the native
 * driver. Either way they run at every time of day together, so a boat is in the same spot in the painting that's
 * fading out as in the one fading in.
 */
const WEB = Platform.OS === 'web';

const FRAME = { position: 'absolute' as const, left: 0, top: 0, right: 0, bottom: 0 };
const WATER_MS = 4200;

// Animated would turn the stylesheet's CSS animations into inline styles, which can't have them
const Layer = (WEB ? View : Animated.View) as typeof Animated.View;

function Water({ box, frames, k, active, onLoad }: { box: Box; frames: number[]; k: number; active: boolean; onLoad: () => void }) {
  const turn = useDrift(active && !WEB, WATER_MS, 0);
  // each melts in over the one before, and the last melts away to show the first again
  const opacity = [
    1,
    turn.interpolate({ inputRange: [0, 1 / 3, 2 / 3, 0.667, 1], outputRange: [0, 1, 1, 0, 0] }),
    turn.interpolate({ inputRange: [0, 1 / 3, 2 / 3, 1], outputRange: [0, 0, 1, 0] }),
  ];
  const css = [null, web.second, web.third];
  return (
    <View style={place(box, k)}>
      {frames.map((image, i) => (
        <Layer key={i} style={[FRAME, WEB ? [css[i], i > 0 && playing(active)] : { opacity: opacity[i] }]}>
          <Image source={image} style={{ flex: 1 }} contentFit="fill" accessible={false} onLoad={onLoad} />
        </Layer>
      ))}
    </View>
  );
}

function Boat({ box, image, ms, rise, rock, k, active, onLoad }: { box: Box; image: number; ms: number; rise: number; rock: number; k: number; active: boolean; onLoad: () => void }) {
  const up = useBreath(active && !WEB, ms, 0.5);
  // rocking out of step with rising
  const tiltMs = ms * 1.37;
  const tilt = useBreath(active && !WEB, tiltMs, 0.5);
  return (
    <Layer style={[place(box, k), WEB ? [web.bob, time(ms / 2), playing(active)] : { transform: [{ translateY: up.interpolate({ inputRange: [0, 1], outputRange: [rise / 2, -rise / 2] }) }] }]}>
      <Layer style={[{ flex: 1 }, WEB ? [rock < 1 ? web.rockGently : web.rock, time(tiltMs / 2), playing(active)] : { transform: [{ rotate: tilt.interpolate({ inputRange: [0, 1], outputRange: [`${-rock}deg`, `${rock}deg`] }) }] }]}>
        <Image source={image} style={{ flex: 1 }} contentFit="fill" accessible={false} onLoad={onLoad} />
      </Layer>
    </Layer>
  );
}

// CSS that only the web knows about
const only = (style: object) => style as ViewStyle;
const time = (ms: number) => only({ animationDuration: `${Math.round(ms)}ms`, animationDelay: `${-Math.round(ms / 3)}ms` });
const playing = (active: boolean) => only({ animationPlayState: active ? 'running' : 'paused' });
const SWING = { animationTimingFunction: 'cubic-bezier(0.37, 0, 0.63, 1)', animationDirection: 'alternate', animationIterationCount: 'infinite', willChange: 'transform' };
const MELT = { animationDuration: `${WATER_MS}ms`, animationTimingFunction: 'linear', animationIterationCount: 'infinite', willChange: 'opacity' };
const web = StyleSheet.create(
  WEB
    ? {
        bob: only({ ...SWING, animationKeyframes: { '0%': { transform: 'translate3d(0, 1.25%, 0)' }, '100%': { transform: 'translate3d(0, -1.25%, 0)' } } }),
        rock: only({ ...SWING, animationKeyframes: { '0%': { transform: 'rotate(-1.3deg)' }, '100%': { transform: 'rotate(1.3deg)' } } }),
        rockGently: only({ ...SWING, animationKeyframes: { '0%': { transform: 'rotate(-0.5deg)' }, '100%': { transform: 'rotate(0.5deg)' } } }),
        second: only({ ...MELT, animationKeyframes: { '0%': { opacity: 0 }, '33.33%': { opacity: 1 }, '66.66%': { opacity: 1 }, '66.7%': { opacity: 0 }, '100%': { opacity: 0 } } }),
        third: only({ ...MELT, animationKeyframes: { '0%': { opacity: 0 }, '33.33%': { opacity: 0 }, '66.66%': { opacity: 1 }, '100%': { opacity: 0 } } }),
      }
    : { bob: {}, rock: {}, rockGently: {}, second: {}, third: {} },
);
