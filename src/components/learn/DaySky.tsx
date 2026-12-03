import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { memo, ReactNode, useEffect, useId, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { MovingScene } from './MovingScene';
import { SceneLights } from './SceneLights';
import { sceneKey } from './sceneKey';
import { MoonCloud, SkyLife, Stars, useBreath, useTimeOfSky } from './SkyLife';
import { NATIVE } from '@/features/world/components/anim';
import { MAX_CONTENT_WIDTH } from '@/config/brand';

/**
 * The scene behind a section's lesson path. It stays still while the path scrolls over it, and the day goes
 * by as you scroll: morning at the top, then afternoon, sunset, and night by the time the last unit's sign
 * reaches the top of the screen (`nightAt`).
 *
 * The four paintings line up exactly, so each one simply fades in over the one before. Their top edge is one
 * flat colour (`sky`), which carries on up the rest of a tall screen.
 */

interface Scene {
  /** How far up the picture the tallest building reaches (0..1) */
  skyline: number;
  /** Morning, afternoon, sunset, night. `sky`: the top edge's colour; `haze`: the colour of the sky just above the buildings */
  times: { sky: string; haze: string; image: number }[];
}

const HARBOUR: Scene = {
  skyline: 0.41,
  times: [
    { sky: '#A5C2F1', haze: '#FCD6C9', image: require('../../../assets/learn/harbour-morning.webp') },
    { sky: '#53A5F9', haze: '#A1D3FD', image: require('../../../assets/learn/harbour-afternoon.webp') },
    { sky: '#796DB8', haze: '#FA958A', image: require('../../../assets/learn/harbour-sunset.webp') },
    { sky: '#001B36', haze: '#053D5B', image: require('../../../assets/learn/harbour-night.webp') },
  ],
};

/** An old neighbourhood street, with a tram and a snack stall */
const STREET: Scene = {
  skyline: 0.455,
  times: [
    { sky: '#A6C4FC', haze: '#FCD8D1', image: require('../../../assets/learn/street-morning.webp') },
    { sky: '#63B3F8', haze: '#A9D7FC', image: require('../../../assets/learn/street-afternoon.webp') },
    { sky: '#9778AB', haze: '#FDAD7C', image: require('../../../assets/learn/street-sunset.webp') },
    { sky: '#002136', haze: '#084157', image: require('../../../assets/learn/street-night.webp') },
  ],
};

/** The Tsim Sha Tsui Clock Tower and shopping arcade, with a taxi and a bus */
const CLOCK_TOWER: Scene = {
  skyline: 0.495,
  times: [
    { sky: '#AECAFC', haze: '#F7DADE', image: require('../../../assets/learn/clocktower-morning.webp') },
    { sky: '#64B3FD', haze: '#A2D5FD', image: require('../../../assets/learn/clocktower-afternoon.webp') },
    { sky: '#9572B2', haze: '#F89B93', image: require('../../../assets/learn/clocktower-sunset.webp') },
    { sky: '#021E37', haze: '#01334C', image: require('../../../assets/learn/clocktower-night.webp') },
  ],
};

/** A housing estate and its park, under Lion Rock */
const ESTATE: Scene = {
  skyline: 0.443,
  times: [
    { sky: '#A7C5FB', haze: '#FDD8D0', image: require('../../../assets/learn/estate-morning.webp') },
    { sky: '#57ACFD', haze: '#99D3FD', image: require('../../../assets/learn/estate-afternoon.webp') },
    { sky: '#A787C4', haze: '#FDAE96', image: require('../../../assets/learn/estate-sunset.webp') },
    { sky: '#022036', haze: '#0B4356', image: require('../../../assets/learn/estate-night.webp') },
  ],
};

/** A beach promenade, with a kiosk and a lifeguard tower */
const BEACH: Scene = {
  skyline: 0.378,
  times: [
    { sky: '#ABC7FD', haze: '#FCD6CF', image: require('../../../assets/learn/beach-morning.webp') },
    { sky: '#69B9FE', haze: '#A7D8FC', image: require('../../../assets/learn/beach-afternoon.webp') },
    { sky: '#8164A9', haze: '#FA958A', image: require('../../../assets/learn/beach-sunset.webp') },
    { sky: '#011E32', haze: '#01384E', image: require('../../../assets/learn/beach-night.webp') },
  ],
};

/** A New Territories village lane, under a green hill */
const VILLAGE: Scene = {
  skyline: 0.338,
  times: [
    { sky: '#A8C7FA', haze: '#FCE1DF', image: require('../../../assets/learn/village-morning.webp') },
    { sky: '#5FB0FD', haze: '#B4D6FA', image: require('../../../assets/learn/village-afternoon.webp') },
    { sky: '#8C6DAE', haze: '#F8A082', image: require('../../../assets/learn/village-sunset.webp') },
    { sky: '#021E37', haze: '#274F6F', image: require('../../../assets/learn/village-night.webp') },
  ],
};

/** A town square, with a post office, a market hall and a bank */
const TOWN_SQUARE: Scene = {
  skyline: 0.25,
  times: [
    { sky: '#ABC7FB', haze: '#F5D9DC', image: require('../../../assets/learn/square-morning.webp') },
    { sky: '#5FB0FB', haze: '#A0CFFC', image: require('../../../assets/learn/square-afternoon.webp') },
    { sky: '#8F6DAF', haze: '#F6A582', image: require('../../../assets/learn/square-sunset.webp') },
    { sky: '#021E37', haze: '#10485B', image: require('../../../assets/learn/square-night.webp') },
  ],
};

/** A seafront hotel, with a bridge across the bay */
const HOTEL: Scene = {
  skyline: 0.45,
  times: [
    { sky: '#A8C7FA', haze: '#FCD3CD', image: require('../../../assets/learn/hotel-morning.webp') },
    { sky: '#5FB0FD', haze: '#B4D6FA', image: require('../../../assets/learn/hotel-afternoon.webp') },
    { sky: '#8D6EAF', haze: '#DC98A0', image: require('../../../assets/learn/hotel-sunset.webp') },
    { sky: '#021E37', haze: '#29435A', image: require('../../../assets/learn/hotel-night.webp') },
  ],
};

/** A tea house and its garden, with red lanterns */
const TEA_HOUSE: Scene = {
  skyline: 0.287,
  times: [
    { sky: '#ABC7FB', haze: '#F4D9DE', image: require('../../../assets/learn/teahouse-morning.webp') },
    { sky: '#60B2FD', haze: '#9ECEFB', image: require('../../../assets/learn/teahouse-afternoon.webp') },
    { sky: '#8F6DAF', haze: '#F5A483', image: require('../../../assets/learn/teahouse-sunset.webp') },
    { sky: '#021E37', haze: '#0E465A', image: require('../../../assets/learn/teahouse-night.webp') },
  ],
};

/** Tokyo Bay, with Tokyo Tower, the Rainbow Bridge and Mount Fuji behind (Japanese, section 1; no moving boats yet) */
const TOKYO_BAY: Scene = {
  skyline: 0.4,
  times: [
    { sky: '#94B6F2', haze: '#FDD3B7', image: require('../../../assets/learn/tokyobay-morning.webp') },
    { sky: '#3691F8', haze: '#A5D9FC', image: require('../../../assets/learn/tokyobay-afternoon.webp') },
    { sky: '#7553B2', haze: '#FD906E', image: require('../../../assets/learn/tokyobay-sunset.webp') },
    { sky: '#00142B', haze: '#012C48', image: require('../../../assets/learn/tokyobay-night.webp') },
  ],
};

/** An old Tokyo shopping street with a tram (Japanese, section 2; no moving tram yet) */
const TOKYO_STREET: Scene = {
  skyline: 0.455,
  times: [
    { sky: '#9DBCFC', haze: '#FDD4D0', image: require('../../../assets/learn/tokyostreet-morning.webp') },
    { sky: '#4BA7FB', haze: '#9AD4FD', image: require('../../../assets/learn/tokyostreet-afternoon.webp') },
    { sky: '#8F669E', haze: '#FEA673', image: require('../../../assets/learn/tokyostreet-sunset.webp') },
    { sky: '#001D33', haze: '#073350', image: require('../../../assets/learn/tokyostreet-night.webp') },
  ],
};

/** Each section's own place. Until a section's is painted it borrows its language's first one. */
/** Tokyo Station's red-brick front, with a train on the viaduct (Japanese, section 3) */
const TOKYO_STATION: Scene = {
  skyline: 0.54,
  times: [
    { sky: '#A9C5FD', haze: '#FAD8DB', image: require('../../../assets/learn/tokyostation-morning.webp') },
    { sky: '#3E9BFA', haze: '#91D0FC', image: require('../../../assets/learn/tokyostation-afternoon.webp') },
    { sky: '#9463A7', haze: '#FC8C86', image: require('../../../assets/learn/tokyostation-sunset.webp') },
    { sky: '#001730', haze: '#012946', image: require('../../../assets/learn/tokyostation-night.webp') },
  ],
};

/** A quiet Tokyo neighbourhood of flats and houses, with cherry trees and a little shrine (Japanese, section 4) */
const TOKYO_HOMES: Scene = {
  skyline: 0.533,
  times: [
    { sky: '#A0C0FD', haze: '#FDD5CC', image: require('../../../assets/learn/tokyohomes-morning.webp') },
    { sky: '#3397FC', haze: '#85D0FD', image: require('../../../assets/learn/tokyohomes-afternoon.webp') },
    { sky: '#A570B9', haze: '#FD9C87', image: require('../../../assets/learn/tokyohomes-sunset.webp') },
    { sky: '#001B30', haze: '#022E48', image: require('../../../assets/learn/tokyohomes-night.webp') },
  ],
};

/** Enoshima from the beach, with the bridge, the lighthouse and Mount Fuji behind (Japanese, section 5) */
const TOKYO_SEASIDE: Scene = {
  skyline: 0.6,
  times: [
    { sky: '#7198F4', haze: '#F9CBB5', image: require('../../../assets/learn/tokyoseaside-morning.webp') },
    { sky: '#3491FB', haze: '#92D3FD', image: require('../../../assets/learn/tokyoseaside-afternoon.webp') },
    { sky: '#7A5AB8', haze: '#FE9B44', image: require('../../../assets/learn/tokyoseaside-sunset.webp') },
    { sky: '#000C34', haze: '#04286E', image: require('../../../assets/learn/tokyoseaside-night.webp') },
  ],
};

/** An everyday Tokyo riverside walk, with flats, a little bridge and a train going by (Japanese, section 6) */
const TOKYO_RIVER: Scene = {
  skyline: 0.545,
  times: [
    { sky: '#6A94F2', haze: '#F2CDC7', image: require('../../../assets/learn/tokyoriver-morning.webp') },
    { sky: '#3693FB', haze: '#80CAFD', image: require('../../../assets/learn/tokyoriver-afternoon.webp') },
    { sky: '#7358B7', haze: '#FD9D48', image: require('../../../assets/learn/tokyoriver-sunset.webp') },
    { sky: '#001138', haze: '#042464', image: require('../../../assets/learn/tokyoriver-night.webp') },
  ],
};

/** A Tokyo station square for errands: the station clock, a post office, an electronics shop, a bus (Japanese, section 7) */
const TOKYO_ERRANDS: Scene = {
  skyline: 0.545,
  times: [
    { sky: '#6E96F2', haze: '#ECCCD1', image: require('../../../assets/learn/tokyoerrands-morning.webp') },
    { sky: '#3890F9', haze: '#78C2FC', image: require('../../../assets/learn/tokyoerrands-afternoon.webp') },
    { sky: '#7D5BB3', haze: '#FC9549', image: require('../../../assets/learn/tokyoerrands-sunset.webp') },
    { sky: '#000E3A', haze: '#022263', image: require('../../../assets/learn/tokyoerrands-night.webp') },
  ],
};

/** A hot-spring town in the hills: wooden inns, a red bridge, steam rising and a mountain train (Japanese, section 8) */
const TOKYO_ONSEN: Scene = {
  skyline: 0.58,
  times: [
    { sky: '#6B96F4', haze: '#F3C3B9', image: require('../../../assets/learn/tokyoonsen-morning.webp') },
    { sky: '#388EFA', haze: '#6DBBFC', image: require('../../../assets/learn/tokyoonsen-afternoon.webp') },
    { sky: '#7353B2', haze: '#FD8F50', image: require('../../../assets/learn/tokyoonsen-sunset.webp') },
    { sky: '#000E36', haze: '#062973', image: require('../../../assets/learn/tokyoonsen-night.webp') },
  ],
};

/** A neighbourhood shrine and park at cherry-blossom time, with festival stalls and lanterns (Japanese, section 9) */
const TOKYO_HANAMI: Scene = {
  skyline: 0.58,
  times: [
    { sky: '#6F94F2', haze: '#DAC2DB', image: require('../../../assets/learn/tokyohanami-morning.webp') },
    { sky: '#368EF9', haze: '#67B6FD', image: require('../../../assets/learn/tokyohanami-afternoon.webp') },
    { sky: '#7B5CBC', haze: '#FB8963', image: require('../../../assets/learn/tokyohanami-sunset.webp') },
    { sky: '#000E37', haze: '#001C59', image: require('../../../assets/learn/tokyohanami-night.webp') },
  ],
};

const SCENES: Record<string, Scene> = { 'ja:s1': TOKYO_BAY, 'ja:s2': TOKYO_STREET, 'ja:s3': TOKYO_STATION, 'ja:s4': TOKYO_HOMES, 'ja:s5': TOKYO_SEASIDE, 'ja:s6': TOKYO_RIVER, 'ja:s7': TOKYO_ERRANDS, 'ja:s8': TOKYO_ONSEN, 'ja:s9': TOKYO_HANAMI, s1: HARBOUR, s2: STREET, s3: CLOCK_TOWER, s4: ESTATE, s5: BEACH, s6: VILLAGE, s7: TOWN_SQUARE, s8: HOTEL, s9: TEA_HOUSE };

/**
 * A haze over the buildings, in their own sky's colour, so they stay behind the lessons: how strong it is over
 * the buildings and at the very bottom. Lighter at night, to keep the windows glowing.
 */
const HAZE = { day: [0.3, 0.15], night: [0.2, 0.1] };

export const sceneOf = (sectionId: string): Scene => SCENES[sceneKey(sectionId)] ?? SCENES[sceneKey('s1')] ?? HARBOUR;

/** The paintings are 2:3 */
const TALL = 1.5;

/** On wide screens the scene stays a column down the middle, as wide as the app's other pages */
const MAX_WIDTH = MAX_CONTENT_WIDTH;

const SUN = 150;
/** Between the first unit's sign and its first lesson */
const SUN_START = 175;
const MOON = 130;
/** The furthest the view rises at the end of the path */
const MAX_LIFT = 110;

interface Props {
  sectionId: string;
  /** How far the path has scrolled */
  scroll: Animated.Value;
  /** Where it's scrolled to when night has fallen */
  nightAt: number;
  /** As far as it scrolls, and how tall the cards at the end of the path are */
  bottom: number;
  endHeight: number;
  width: number;
  height: number;
  /** Reduced motion: the sky changes in steps, and the sun and moon stay put */
  reduced: boolean;
}

export const DaySky = memo(function DaySky({ sectionId, scroll: scrolled, nightAt, bottom, endHeight, height, reduced, ...area }: Props) {
  const scroll = useEasedDay(scrolled, nightAt, sectionId, reduced);
  const width = Math.min(area.width, MAX_WIDTH);
  // as a column on a wide screen, its top corners are rounded
  const corner = area.width > width ? 24 : 0;
  const scene = sceneOf(sectionId);
  const at = (v: number) => (nightAt * v) / 3;
  const between = (from: number, to: number, a: number, b: number) =>
    scroll.interpolate({ inputRange: reduced ? [at((from + to) / 2), at((from + to) / 2) + 1] : [at(from), at(to)], outputRange: [a, b], extrapolate: 'clamp' });
  // what's moving runs only while you can see it
  const time = useTimeOfSky(scroll, nightAt);
  const pictureHeight = width * TALL;
  // the cards at the end of the path would cover the buildings, so as you get there the view rises until they're
  // standing above them
  const lift = Math.round(Math.max(0, Math.min(MAX_LIFT, endHeight - pictureHeight * 0.09)));
  const raised = useRaised(scrolled, bottom, sectionId, reduced);
  const rise = raised.interpolate({ inputRange: [0, 1], outputRange: [0, -lift] });
  // where the buildings start, from the top
  const skyline = height - pictureHeight * scene.skyline;
  // a screen that's wide and short crops the picture down to the buildings: no room for a sun or moon
  const roomy = skyline > 150;
  const night = between(2.1, 2.7, 0, 1);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: (area.width - width) / 2, width, overflow: 'hidden', borderTopLeftRadius: corner, borderTopRightRadius: corner }} aria-hidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: rise }] }]}>
      {scene.times.map((part, i) => (
        <Animated.View key={part.sky} style={[StyleSheet.absoluteFill, { backgroundColor: part.sky, opacity: i ? between(i - 1, i, 0, 1) : 1 }]}>
          <Image source={part.image} style={{ position: 'absolute', left: 0, bottom: 0, width, height: pictureHeight }} contentFit="fill" accessible={false} />
          {!reduced && <MovingScene key={sectionId} sectionId={sectionId} time={i} width={width} active={time !== null} />}
          <View style={{ position: 'absolute', left: 0, bottom: 0 }}>
            <Haze width={width} height={pictureHeight} color={part.haze} skyline={scene.skyline} strength={i === 3 ? HAZE.night : HAZE.day} />
          </View>
          {/* what comes up from below: the ground carrying on, as the painting's bottom edge mirrored */}
          <View style={{ position: 'absolute', left: 0, bottom: -lift, width, height: lift, overflow: 'hidden' }}>
            <Image source={part.image} style={{ position: 'absolute', left: 0, top: 0, width, height: pictureHeight * 2.2, transform: [{ scaleY: -1 }] }} contentFit="fill" accessible={false} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: part.haze, opacity: (i === 3 ? HAZE.night : HAZE.day)[1] }]} />
          </View>
        </Animated.View>
      ))}
      {!reduced && <SceneLights sectionId={sectionId} scroll={scroll} nightAt={nightAt} width={width} fade={between} />}
      {/* birds, clouds and twinkling stars; with reduced motion, just the stars, still */}
      {roomy &&
        (reduced ? (
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: night }]}>
            <Stars active={false} width={width} height={skyline * 0.95} />
          </Animated.View>
        ) : (
          <SkyLife scroll={scroll} nightAt={nightAt} width={width} skyline={skyline} fade={between} />
        ))}
      {/* the sun sinks and is gone before it reaches the buildings */}
      {roomy && <Animated.View
        style={{
          position: 'absolute',
          left: width * 0.82 - SUN / 2,
          top: -SUN / 2,
          opacity: between(1.6, 2, 1, 0),
          transform: [{ translateY: reduced ? SUN_START : between(0, 2, SUN_START, Math.max(SUN_START, skyline * 0.75)) }],
        }}
      >
        <Breathing scroll={scroll} nightAt={nightAt} reduced={reduced}>
          <Glow size={SUN} core="#FFFAE1" halo="#FFE8A0" disc={0.4} />
        </Breathing>
      </Animated.View>}
      {/* a crescent moon comes up on the other side from the sun, from just above the buildings to halfway up the sky */}
      {roomy && <Animated.View
        style={{
          position: 'absolute',
          left: width * 0.085 - MOON / 2,
          top: -MOON / 2,
          opacity: night,
          transform: [{ translateY: reduced ? skyline / 2 : between(2, 3, skyline - 35, skyline / 2) }],
        }}
      >
        <Crescent size={MOON} />
        {!reduced && <MoonCloud active={time !== null && time >= 2.1} moon={MOON} width={width} />}
      </Animated.View>}
      </Animated.View>
    </View>
  );
});

/** However fast you scroll, each part of the day takes at least this long to turn into the next */
const PART_MS = 1300;
/** How long it takes to catch up when that isn't a limit (about a third of this behind your finger) */
const EASE_S = 0.16;

/**
 * Follows how far the path has scrolled, but never faster than the day should go by, and easing in and out: so
 * the sky never jumps, even flicking from one end to the other. Opening a section, or coming back to the page,
 * it starts off already there.
 */
function useEasedDay(scroll: Animated.Value, nightAt: number, sectionId: string, reduced: boolean): Animated.Value {
  const focused = useIsFocused();
  const [day] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!focused || reduced) return;
    const top = nightAt / 3 / (PART_MS / 1000);
    const opened = Date.now();
    let target = 0;
    let now = 0;
    let speed = 0;
    let last = 0;
    let frame: number | null = null;
    const step = (t: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000));
      last = t;
      // a spring that never overshoots (critically damped), held to its top speed
      const w = 2 / EASE_S;
      const x = w * dt;
      const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const gap = Math.max(-top * EASE_S, Math.min(top * EASE_S, now - target));
      const aim = now - gap;
      const pull = (speed + w * gap) * dt;
      speed = (speed - w * pull) * decay;
      let next = aim + (gap + pull) * decay;
      if (now < target === next > target) {
        next = target;
        speed = 0;
      }
      now = next;
      if (Math.abs(target - now) < 0.2 && Math.abs(speed) < 4) {
        now = target;
        speed = 0;
        frame = null;
      } else {
        frame = requestAnimationFrame(step);
      }
      day.setValue(now);
    };
    const follow = (y: number) => {
      // past the ends nothing changes, so don't spend time going there
      target = Math.max(0, Math.min(nightAt, y));
      if (Date.now() - opened < 350) {
        now = target;
        speed = 0;
        day.setValue(now);
      } else if (frame === null && target !== now) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const id = scroll.addListener(({ value }) => follow(value));
    // where it is now, in case it doesn't move
    scroll.stopAnimation(follow);
    return () => {
      scroll.removeListener(id);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [scroll, day, nightAt, sectionId, focused, reduced]);
  return reduced ? scroll : day;
}

/** How near the bottom you get before the view rises, and how far back up you go before it comes down again */
const RAISE_WITHIN = 160;
const LOWER_BEYOND = 420;

/**
 * 1 when the view is up and 0 when it's down, gliding between the two on its own rather than with your finger.
 * Scrolling back up a little leaves it where it is. Opening a section, or coming back to the page, it starts off
 * already there.
 */
function useRaised(scroll: Animated.Value, bottom: number, sectionId: string, reduced: boolean): Animated.Value {
  const focused = useIsFocused();
  const [raised] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!focused || bottom <= 0) return;
    const opened = Date.now();
    let up: boolean | null = null;
    const look = (y: number) => {
      const left = bottom - y;
      const now = left < Math.min(RAISE_WITHIN, bottom * 0.3) ? true : left > Math.min(LOWER_BEYOND, bottom * 0.7) ? false : up;
      const settling = Date.now() - opened < 350;
      if (now === null || (now === up && !settling)) return;
      up = now;
      // a spring that never overshoots, so turning round half way is smooth too
      if (reduced || settling) raised.setValue(now ? 1 : 0);
      else Animated.spring(raised, { toValue: now ? 1 : 0, stiffness: 26, damping: 10.2, mass: 1, overshootClamping: true, useNativeDriver: NATIVE }).start();
    };
    const id = scroll.addListener(({ value }) => look(value));
    // where it is now, in case it doesn't move
    scroll.stopAnimation(look);
    return () => scroll.removeListener(id);
  }, [scroll, raised, bottom, sectionId, focused, reduced]);
  return raised;
}

/** The sun's glow, slowly swelling and easing */
function Breathing({ scroll, nightAt, reduced, children }: { scroll: Animated.Value; nightAt: number; reduced: boolean; children: ReactNode }) {
  const time = useTimeOfSky(scroll, nightAt);
  const breath = useBreath(!reduced && time !== null && time < 2, 5200);
  return <Animated.View style={{ transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] }}>{children}</Animated.View>;
}

/** Fades in softly from just above the tallest building, so there's no line where it starts */
function Haze({ width, height, color, skyline, strength }: { width: number; height: number; color: string; skyline: number; strength: number[] }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const top = 1 - skyline;
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={top - 0.06} stopColor={color} stopOpacity={0} />
          <Stop offset={top + 0.08} stopColor={color} stopOpacity={strength[0]} />
          <Stop offset={0.82} stopColor={color} stopOpacity={strength[0]} />
          <Stop offset={1} stopColor={color} stopOpacity={strength[1]} />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${id})`} />
    </Svg>
  );
}

/** A soft disc with light around it. `disc`: how much of it is the disc itself */
function Glow({ size, core, halo, disc }: { size: number; core: string; halo: string; disc: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={id} cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
          <Stop offset={0} stopColor={core} stopOpacity={0.95} />
          <Stop offset={disc * 0.85} stopColor={core} stopOpacity={0.95} />
          <Stop offset={disc * 1.15} stopColor={halo} stopOpacity={0.4} />
          <Stop offset={disc * 1.8} stopColor={halo} stopOpacity={0.14} />
          <Stop offset={1} stopColor={halo} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} r={50} fill={`url(#${id})`} />
    </Svg>
  );
}

/** A crescent moon, lit from the lower right, in a faint glow: never mistaken for the sun */
export function Crescent({ size }: { size: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={id} cx="54" cy="54" r="46" gradientUnits="userSpaceOnUse">
          <Stop offset={0} stopColor="#F4EFD2" stopOpacity={0.3} />
          <Stop offset={0.5} stopColor="#E1E8E1" stopOpacity={0.12} />
          <Stop offset={1} stopColor="#E1E8E1" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={54} cy={54} r={46} fill={`url(#${id})`} />
      <Path d="M42.700 33.600 A18 18 0 1 1 42.700 66.400 A17.500 17.500 0 0 0 42.700 33.600 Z" fill="#FAF3D3" transform="rotate(32 50 50)" />
    </Svg>
  );
}
