import { Image } from 'expo-image';
import { useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Image as SvgImage, Polygon } from 'react-native-svg';
import { Expression } from '../types';
import { NATIVE, useLoop, useReducedMotion } from './anim';

/**
 * The café picture (assets/world/cafe.webp, 1536 × 1024) is an empty cha chaan teng.
 * Ling (a painted cut-out) stands on top of it, and then the counter is drawn again
 * over her, cut to an outline traced from the picture, so she disappears exactly
 * along the counter's edge and looks like she's standing behind it.
 *
 * All positions are in the café picture's own pixels. If the picture is replaced,
 * only the numbers in this block need changing.
 */
const CAFE_IMAGE = require('../../../../assets/world/cafe.webp');
const IMG = { w: 1536, h: 1024 };
/** The part of the picture the scene shows (3:2, zoomed in on the counter) */
const CROP = { x: 300, y: 170, w: 1000, h: 667 };
/** The back edge of the counter top: Ling is cut off here */
const COUNTER_TOP = 602;
/** Outlines of the things in front of Ling, as [x, y] points */
const FRONT: [number, number][][] = [
  // the counter: its top and front, down to the floor, plus the booths in front of it
  [[0, COUNTER_TOP], [IMG.w, COUNTER_TOP], [IMG.w, IMG.h], [0, IMG.h]],
];

/** Ling's cut-outs (assets/world/ling/, 1086 × 1448 each, all framed the same), made with scripts/cutout-character.py */
const LING_IMAGES: Record<Expression, number> = {
  neutral: require('../../../../assets/world/ling/ling-calm.webp'),
  happy: require('../../../../assets/world/ling/ling-happy.webp'),
  confused: require('../../../../assets/world/ling/ling-puzzled.webp'),
  waving: require('../../../../assets/world/ling/ling-wave.webp'),
};
const LING_SRC = { w: 1086, h: 1448, waist: 1215 }; // waist = the apron tie, in the cut-out's pixels
/** Ling's size and spot: centred in the gap between the tea urn and the plates, waist at the counter */
const LING_W = 300;
const LING_SCALE = LING_W / LING_SRC.w;
const LING = { x: 800 - LING_W / 2, y: COUNTER_TOP - LING_SRC.waist * LING_SCALE, w: LING_W, h: LING_SRC.h * LING_SCALE };
/** Reaction bubble ("吓？"): up and to the right of her head */
const REACTION_AT = { x: 905, y: 300 };
/** "Tap to talk": above her head */
const HINT_AT = { x: 800, y: LING.y + 8 };

/**
 * The café with Ling behind the counter. Fills the available width.
 * - Ling breathes gently while idle, hops when tapped, and pops when her expression changes.
 * - `reaction` shows a little speech pop by her head (e.g. 吓？).
 */
export function CafeScene({
  expression = 'neutral',
  reaction,
  onTapLing,
  tapHint,
}: {
  expression?: Expression;
  reaction?: string | null;
  onTapLing?: () => void;
  /** Small floating label above Ling, e.g. "Tap to talk" */
  tapHint?: string;
}) {
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const breathe = useLoop(3200, !reduced);
  const hintFloat = useLoop(1800, !reduced && !!tapHint);
  const pop = useRef(new Animated.Value(1)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const reactAnim = useRef(new Animated.Value(0)).current;
  const clipId = `cafe-front-${useId().replace(/:/g, '')}`;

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

  const tap = () => {
    if (!reduced) {
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
        Animated.timing(hop, { toValue: 0, duration: 220, easing: Easing.bounce, useNativeDriver: NATIVE }),
      ]).start();
    }
    onTapLing?.();
  };

  // picture pixels → screen points
  const k = width / CROP.w;
  const px = (x: number) => (x - CROP.x) * k;
  const py = (y: number) => (y - CROP.y) * k;

  return (
    <View style={styles.wrap} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <View style={{ width, height: CROP.h * k }}>
          <Image
            source={CAFE_IMAGE}
            accessible={false}
            contentFit="fill"
            style={{ position: 'absolute', left: -CROP.x * k, top: -CROP.y * k, width: IMG.w * k, height: IMG.h * k }}
          />

          <Animated.View
            accessible
            accessibilityLabel={`Ling the café owner, looking ${expression}`}
            style={{
              position: 'absolute',
              left: px(LING.x),
              top: py(LING.y),
              width: LING.w * k,
              height: LING.h * k,
              transform: [
                { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -22 * k] }) },
                { translateY: breathe.interpolate({ inputRange: [0, 1], outputRange: [0, -4 * k] }) },
                { scale: pop },
              ],
            }}
          >
            <Image source={LING_IMAGES[expression]} contentFit="contain" transition={180} style={StyleSheet.absoluteFill} />
          </Animated.View>

          {/* the counter, drawn again in front of Ling and cut to its outline */}
          <Svg
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            width={width}
            height={CROP.h * k}
            viewBox={`${CROP.x} ${CROP.y} ${CROP.w} ${CROP.h}`}
          >
            <Defs>
              <ClipPath id={clipId}>
                {FRONT.map((pts, i) => (
                  <Polygon key={i} points={pts.map(([x, y]) => `${x},${y}`).join(' ')} />
                ))}
              </ClipPath>
            </Defs>
            <SvgImage
              href={CAFE_IMAGE}
              x={0}
              y={0}
              width={IMG.w}
              height={IMG.h}
              preserveAspectRatio="none"
              clipPath={`url(#${clipId})`}
            />
          </Svg>

          {/* tap area over Ling (above the counter layer, so all of her that shows is tappable) */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={onTapLing ? 'Talk to Ling' : 'Ling'}
            disabled={!onTapLing}
            onPress={tap}
            style={{
              position: 'absolute',
              left: px(LING.x + LING.w * 0.15),
              top: py(LING.y),
              width: LING.w * 0.7 * k,
              height: (COUNTER_TOP - LING.y) * k,
            }}
          />

          {tapHint && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.hint,
                {
                  left: px(HINT_AT.x) - 50,
                  top: py(HINT_AT.y) - 28,
                  transform: [{ translateY: hintFloat.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }],
                },
              ]}
            >
              <Text style={styles.hintText}>{tapHint}</Text>
              <View style={styles.hintTail} />
            </Animated.View>
          )}

          {reaction && (
            <Animated.View
              accessibilityLiveRegion="polite"
              style={[
                styles.reaction,
                {
                  left: px(REACTION_AT.x),
                  top: py(REACTION_AT.y),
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
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', borderRadius: 24, overflow: 'hidden', backgroundColor: '#E9D3B0' },
  hint: {
    position: 'absolute',
    width: 100,
    alignItems: 'center',
    backgroundColor: '#D9483B',
    borderRadius: 12,
    paddingVertical: 5,
  },
  hintText: { color: '#fff', fontWeight: '800', fontSize: 12, lineHeight: 16 },
  hintTail: {
    position: 'absolute',
    bottom: -5,
    width: 10,
    height: 10,
    backgroundColor: '#D9483B',
    transform: [{ rotate: '45deg' }],
  },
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
