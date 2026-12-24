import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { ClipPath, Defs, Image as SvgImage, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { useGlide } from '@/components/motion';
import { MAX_CONTENT_WIDTH } from '@/config/brand';
import { SCENES } from '../data/scenes';
import { useColors } from '@/state/theme';
import { ALIVE } from '../data/alive';
import { Expression } from '../types';
import { glassFor } from './glass';
import { Blink, Dust, Fan, LampGlow, Mouth, Steam, useDepth, useManner } from './alive';
import { NATIVE, useLoop, useReducedMotion } from './anim';

/**
 * A place's scene: the painted background, the character (a painted cut-out) on top,
 * and then the counter or desk drawn again over them, cut to its outline, so they
 * look like they're standing behind it. Layout comes from data/scenes.ts.
 * Fills the available width.
 * - The character breathes gently while idle, hops when tapped, and pops when their expression changes.
 * - `reaction` shows a little speech pop by their head (e.g. 吓？).
 */
/** How each expression is described to screen readers */
const EXPRESSION_LABELS: Record<Expression, string> = {
  neutral: 'looking calm',
  happy: 'looking happy',
  confused: 'looking puzzled',
  waving: 'waving',
  pointing: 'pointing the way',
};

/** How much of the painting is drawn below the counter's top, so there's always some to glide down to */
const SPARE = 340;
/** How a character looks after dark */
const DIM = (Platform.OS === 'web' ? { filter: 'brightness(0.86) saturate(0.94)', transition: 'filter 0.6s' } : { filter: [{ brightness: 0.86 }] }) as object;
const UNDIM = (Platform.OS === 'web' ? { filter: 'brightness(1)', transition: 'filter 0.6s' } : {}) as object;

/** How far up the painting starts melting into the page */
const FADE = 120;

/** The most of the screen's height an edge-to-edge picture takes up */
const most = (height: number) => (height < 800 ? 0.35 : 0.36);

export function LocationScene({
  locationId,
  characterName,
  expression = 'neutral',
  reaction,
  onTapCharacter,
  night = false,
  cinematic = false,
  floor,
  speech,
  speechStart = 24,
  caption,
  listening = false,
  nod = false,
}: {
  locationId: string;
  /** For screen readers, e.g. "Ling the café owner" */
  characterName: string;
  expression?: Expression;
  reaction?: string | null;
  onTapCharacter?: () => void;
  /** After dark */
  night?: boolean;
  /** Edge to edge, with no rounded corners, and as much of the picture above as there is */
  cinematic?: boolean;
  /** How much to show below the counter's top, in screen points. Past the end of the painting, its bottom edge carries on, mirrored. */
  floor?: number;
  /** What's said, shown below them, starting this far under the counter's top */
  speech?: ReactNode;
  speechStart?: number;
  /** Shown over the picture for a couple of seconds as it opens */
  caption?: string;
  /** They're waiting for you to say something */
  listening?: boolean;
  /** You've just said something they're pleased with */
  nod?: boolean;
}) {
  const scene = SCENES[locationId];
  const reduced = useReducedMotion();
  const page = glassFor(useColors().scheme).page;
  const screen = useWindowDimensions();
  // edge to edge, we know how wide it'll be, so it's there from the first moment
  const [width, setWidth] = useState(cinematic ? Math.min(screen.width, MAX_CONTENT_WIDTH) : 0);
  const breathe = useLoop(3200, !reduced);
  const pop = useState(() => new Animated.Value(1))[0];
  const hop = useState(() => new Animated.Value(0))[0];
  const reactAnim = useState(() => new Animated.Value(0))[0];
  // from night to day (or the other way), one fades into the other once it has loaded
  const [drawn, setDrawn] = useState({ day: !night || !scene?.night, night: night && !!scene?.night });
  if (scene?.night && !(night ? drawn.night : drawn.day)) setDrawn({ day: drawn.day || !night, night: drawn.night || night });
  const [dayLoaded, setDayLoaded] = useState(false);
  const nightfall = useGlide(drawn.night && (night || !dayLoaded) ? 1 : 0, { duration: 600 });
  // the bottom of the picture glides to where it's going, rather than jump
  const glideFloor = useGlide(floor ?? 0, { duration: 260 });
  // some rooms are alive: only while you're looking, and not with reduced motion
  const focused = useIsFocused();
  const life = cinematic && !reduced && focused ? ALIVE[locationId] : undefined;
  const manner = useManner(!!life, listening, nod);
  const depth = useDepth(!!life);
  const clipId = `scene-front-${useId().replace(/:/g, '')}`;

  // pop whenever the expression changes (not on first show)
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    pop.setValue(0.96);
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 140, useNativeDriver: NATIVE }).start();
  }, [expression, pop, reduced]);

  useEffect(() => {
    reactAnim.setValue(0);
    if (reaction) Animated.spring(reactAnim, { toValue: 1, friction: 5, tension: 120, useNativeDriver: NATIVE }).start();
  }, [reaction, reactAnim]);

  if (!scene) return null;
  const { imageSize, counterTop, character: ch } = scene;
  // edge to edge, it shows as much more of the picture above as there is, but never takes up too much of the screen:
  // then it gives some of that back, and on a wide, short screen some of the counter's front too
  let above = cinematic ? Math.min(scene.crop.y, scene.crop.w * 0.2) : 0;
  let below = 0;
  if (cinematic && width) {
    let over = scene.crop.h + above - (screen.height * most(screen.height)) / (width / scene.crop.w);
    const give = Math.max(0, Math.min(above, over));
    above -= give;
    over -= give;
    below = Math.max(0, Math.min(over, scene.crop.y + scene.crop.h - (counterTop + scene.crop.h * 0.22)));
  }
  const top = scene.crop.y - above;
  // with room to spare under it, which is cut off at the floor
  const tall = floor === undefined || !width ? scene.crop.h + above - below : counterTop - top + (Math.max(floor, SPARE) * scene.crop.w) / width;
  const crop = { ...scene.crop, y: top, h: tall };
  // it never reaches far up the character
  const fade = Math.min(FADE, (floor ?? FADE) + 14);
  const pictures = [
    ...(drawn.day ? [{ key: 'day', source: scene.image, opacity: undefined }] : []),
    ...(drawn.night && scene.night ? [{ key: 'night', source: scene.night, opacity: drawn.day ? nightfall : undefined }] : []),
  ];
  const dim = night && (!!scene.night || locationId === 'taxi');

  const tap = () => {
    if (!reduced) {
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
        Animated.timing(hop, { toValue: 0, duration: 220, easing: Easing.bounce, useNativeDriver: NATIVE }),
      ]).start();
    }
    onTapCharacter?.();
  };

  // the character's box, in picture pixels: waist on the counter line
  const chScale = ch.width / ch.source.w;
  const chBox = {
    x: ch.centerX - ch.width / 2,
    y: counterTop - ch.source.waist * chScale,
    w: ch.width,
    h: ch.source.h * chScale,
  };

  // picture pixels → screen points
  const k = width / crop.w;
  const px = (x: number) => (x - crop.x) * k;
  const py = (y: number) => (y - crop.y) * k;

  // an expression without its own picture shows the happy one, and moves like it
  const pictured = ch.images[expression] ? expression : 'happy';
  const blink = life?.blink[pictured];
  const talk = life?.talk[pictured];
  // part way from night to day, the fan waits: its ceiling is one or the other
  const switching = drawn.day && drawn.night && !night && !dayLoaded;
  const shift = life && { transform: [{ translateX: depth.interpolate({ inputRange: [-1, 1], outputRange: [5, -5] }) }] };
  const leaning = [
    { translateX: depth.interpolate({ inputRange: [-1, 1], outputRange: [-2.5, 2.5] }) },
    { translateY: Animated.add(manner.lean.interpolate({ inputRange: [0, 1], outputRange: [0, 5 * k] }), manner.bow.interpolate({ inputRange: [0, 1], outputRange: [0, 11 * k] })) },
    { rotate: manner.lean.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '1.3deg'] }) },
    { scale: manner.lean.interpolate({ inputRange: [0, 1], outputRange: [1, 1.022] }) },
  ];

  return (
    <View style={[styles.wrap, cinematic && { borderRadius: 0, backgroundColor: page, overflow: 'visible' }]} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <>
        <Animated.View style={{ width, overflow: 'hidden', height: floor === undefined ? crop.h * k : Animated.add(py(counterTop), glideFloor) }}>
          {/* the room, which moves a little behind them */}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, shift]}>
          {pictures.map((p) => (
            <Animated.View key={p.key} pointerEvents="none" style={[StyleSheet.absoluteFill, p.opacity && { opacity: p.opacity }]}>
              <Image
                source={p.source}
                accessible={false}
                contentFit="fill"
                onLoad={p.key === 'day' ? () => setDayLoaded(true) : undefined}
                style={{ position: 'absolute', left: -crop.x * k, top: -crop.y * k, width: imageSize.w * k, height: imageSize.h * k }}
              />
              {top + tall > imageSize.h && (
                <Image
                  source={p.source}
                  accessible={false}
                  contentFit="fill"
                  style={{ position: 'absolute', left: -crop.x * k, top: py(imageSize.h) - 0.5, width: imageSize.w * k, height: imageSize.h * k, transform: [{ scaleY: -1 }] }}
                />
              )}
            </Animated.View>
          ))}
            {life && (
              <View style={{ position: 'absolute', left: -crop.x * k, top: -crop.y * k }}>
                {!switching && life.fan && <Fan {...life.fan} k={k} night={night} ceiling={night ? life.fan.night : life.fan.day} />}
                {life.lamps.map((l) => (
                  <LampGlow key={l.x} x={l.x} y={l.y} k={k} size={night ? 330 : 190} ms={5200 + l.x} strength={night ? 0.5 : 0.28} />
                ))}
                {life.steam.filter((s) => s.back).map((s) => (
                  <Steam key={s.x} {...s} k={k} />
                ))}
                {!night && life.dust && <Dust {...life.dust} k={k} count={14} />}
              </View>
            )}
          </Animated.View>

          <Animated.View
            accessible
            accessibilityLabel={`${characterName}, ${EXPRESSION_LABELS[expression]}`}
            style={{
              position: 'absolute',
              left: px(chBox.x),
              top: py(chBox.y),
              width: chBox.w * k,
              height: chBox.h * k,
              transform: [
                { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -22 * k] }) },
                { translateY: breathe.interpolate({ inputRange: [0, 1], outputRange: [0, -4 * k] }) },
                { scale: pop },
                ...(life ? leaning : []),
              ],
            }}
          >
            {/* a little less bright after dark, like the room */}
            <View style={[StyleSheet.absoluteFill, dim ? DIM : UNDIM]}>
              <Image source={ch.images[expression] ?? ch.images.happy} contentFit="contain" transition={180} style={StyleSheet.absoluteFill} />
              {life && talk && <Mouth key={`mouth-${pictured}`} talk={talk} who={life.who} source={ch.source} />}
              {life && blink && <Blink key={`blink-${pictured}`} piece={blink} source={ch.source} />}
            </View>
          </Animated.View>

          {/* the counter or desk, drawn again in front of the character and cut to its outline */}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, shift]}>
          {pictures.map((p) => (
          <Animated.View key={p.key} pointerEvents="none" style={[StyleSheet.absoluteFill, p.opacity && { opacity: p.opacity }]}>
          <Svg
            style={StyleSheet.absoluteFill}
            width={width}
            height={crop.h * k}
            viewBox={`${crop.x} ${crop.y} ${crop.w} ${crop.h}`}
          >
            <Defs>
              <ClipPath id={`${clipId}-${p.key}`}>
                {scene.front.map((pts, i) => (
                  <Polygon key={i} points={pts.map(([x, y]) => `${x},${y}`).join(' ')} />
                ))}
              </ClipPath>
            </Defs>
            <SvgImage
              href={p.source}
              x={0}
              y={0}
              width={imageSize.w}
              height={imageSize.h}
              preserveAspectRatio="none"
              clipPath={`url(#${clipId}-${p.key})`}
            />
          </Svg>
          </Animated.View>
          ))}
          {life && (
            <View style={{ position: 'absolute', left: -crop.x * k, top: -crop.y * k }}>
              {life.steam.filter((s) => !s.back).map((s) => (
                <Steam key={s.x} {...s} k={k} />
              ))}
            </View>
          )}
          </Animated.View>

          {/* edge to edge, its bottom melts into the page */}
          {cinematic && (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: fade }}>
              <Svg width={width + 1} height={fade}>
                <Defs>
                  <LinearGradient id={`${clipId}-fade`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset={0} stopColor={page} stopOpacity={0} />
                    <Stop offset={0.45} stopColor={page} stopOpacity={0.5} />
                    <Stop offset={0.88} stopColor={page} stopOpacity={1} />
                    <Stop offset={1} stopColor={page} stopOpacity={1} />
                  </LinearGradient>
                </Defs>
                <Rect width={width + 1} height={fade} fill={`url(#${clipId}-fade)`} />
              </Svg>
            </View>
          )}

          {/* tap area over the character (above the counter layer, so all of them that shows is tappable) */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={onTapCharacter ? `Talk to ${characterName}` : characterName}
            disabled={!onTapCharacter}
            onPress={tap}
            style={{
              position: 'absolute',
              left: px(chBox.x + chBox.w * 0.15),
              top: py(chBox.y),
              width: chBox.w * 0.7 * k,
              height: (counterTop - chBox.y) * k,
            }}
          />

          {reaction && (
            <Animated.View
              accessibilityLiveRegion="polite"
              style={[
                styles.reaction,
                {
                  left: px(scene.reactionAt.x),
                  top: py(scene.reactionAt.y),
                  opacity: reactAnim,
                  transform: [
                    { scale: reactAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
                    { rotate: reactAnim.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '0deg'] }) },
                  ],
                },
              ]}
            >
              <Text style={styles.reactionText}>{reaction}</Text>
            </Animated.View>
          )}
        </Animated.View>
        {/* covers the hairline the picture's edge leaves */}
        {cinematic && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 3, backgroundColor: page }} />}
        {caption && <Caption text={caption} top={py(chBox.y)} />}
        {speech && (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: py(counterTop) + speechStart }}>
            {speech}
          </View>
        )}
        </>
      )}
    </View>
  );
}

function Caption({ text, top }: { text: string; top: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 350, delay: 200, useNativeDriver: NATIVE }),
      Animated.delay(1900),
      Animated.timing(v, { toValue: 0, duration: 500, useNativeDriver: NATIVE }),
    ]);
    a.start();
    return () => a.stop();
  }, [v]);
  return (
    <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 0, right: 0, top: Math.max(62, top - 44), alignItems: 'center', opacity: v }}>
      <View style={styles.caption}>
        <Text style={styles.captionText}>{text}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  caption: { backgroundColor: 'rgba(16, 24, 28, 0.78)', borderRadius: 999, paddingVertical: 8, paddingHorizontal: 18 },
  captionText: { fontSize: 17, lineHeight: 22, fontWeight: '800', color: '#FFFFFF' },
  wrap: { width: '100%', borderRadius: 24, overflow: 'hidden', backgroundColor: '#E9D3B0' },
  reaction: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#2E2A28',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  reactionText: { fontSize: 20, lineHeight: 26, fontWeight: '800', color: '#2E2A28' },
});
