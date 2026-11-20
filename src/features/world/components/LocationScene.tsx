import { Image } from 'expo-image';
import { useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Image as SvgImage, Polygon } from 'react-native-svg';
import { SCENES } from '../data/scenes';
import { Expression } from '../types';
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

export function LocationScene({
  locationId,
  characterName,
  expression = 'neutral',
  reaction,
  onTapCharacter,
  tapHint,
}: {
  locationId: string;
  /** For screen readers, e.g. "Ling the café owner" */
  characterName: string;
  expression?: Expression;
  reaction?: string | null;
  onTapCharacter?: () => void;
  /** Small floating label above the character, e.g. "Tap to talk" */
  tapHint?: string;
}) {
  const scene = SCENES[locationId];
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const breathe = useLoop(3200, !reduced);
  const hintFloat = useLoop(1800, !reduced && !!tapHint);
  const pop = useRef(new Animated.Value(1)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const reactAnim = useRef(new Animated.Value(0)).current;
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
  const { crop, imageSize, counterTop, character: ch } = scene;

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

  return (
    <View style={styles.wrap} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <View style={{ width, height: crop.h * k }}>
          <Image
            source={scene.image}
            accessible={false}
            contentFit="fill"
            style={{ position: 'absolute', left: -crop.x * k, top: -crop.y * k, width: imageSize.w * k, height: imageSize.h * k }}
          />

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
              ],
            }}
          >
            <Image
              source={ch.images[expression] ?? ch.images.happy}
              contentFit="contain"
              transition={180}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>

          {/* the counter or desk, drawn again in front of the character and cut to its outline */}
          <Svg
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            width={width}
            height={crop.h * k}
            viewBox={`${crop.x} ${crop.y} ${crop.w} ${crop.h}`}
          >
            <Defs>
              <ClipPath id={clipId}>
                {scene.front.map((pts, i) => (
                  <Polygon key={i} points={pts.map(([x, y]) => `${x},${y}`).join(' ')} />
                ))}
              </ClipPath>
            </Defs>
            <SvgImage
              href={scene.image}
              x={0}
              y={0}
              width={imageSize.w}
              height={imageSize.h}
              preserveAspectRatio="none"
              clipPath={`url(#${clipId})`}
            />
          </Svg>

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

          {tapHint && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.hint,
                {
                  left: px(ch.centerX) - 50,
                  top: py(chBox.y + 8) - 28,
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
