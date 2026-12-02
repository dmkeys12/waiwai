import { Image } from 'expo-image';
import { useId, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { NATIVE } from './anim';
import { GAP, SERIF, widthOf } from './SignBoard';

/** The iron of the lamp posts */
const IRON = '#2B2E3A';
const CHAIN = require('../../../../assets/world/signs/chain.webp') as number;
/** It's nearer to you than the shop signs, so a little bigger */
const NEAR = 1.15;

/**
 * The way to the next district: a green board shaped like an arrow, like Hong Kong's own direction signs, hanging over
 * the road on chains from an iron arm. The arm comes in from a post just past the end of the street, nearer to you than
 * the road, so the traffic goes by behind it. It hangs at whichever end of the street the district is that way, and
 * points that way. Tapping it walks you there.
 * `edge` is where the street ends on the right and `middle` the height of the board's middle, both on the screen.
 */
export function SignPost({ english, chinese, to: where, side, font: shopFont, edge, middle, nightfall, onPress }: { english: string; chinese: string; /** the district's full name */ to: string; side: 'left' | 'right'; font: number; edge: number; middle: number; nightfall: Animated.Value; onPress: () => void }) {
  const id = `post-${useId().replace(/:/g, '')}`;
  const [press] = useState(() => new Animated.Value(0));
  const to = (v: number) => Animated.timing(press, { toValue: v, duration: 110, useNativeDriver: NATIVE }).start();
  const right = side === 'right';
  const font = shopFont * NEAR;
  const h = Math.round(font * 1.8);
  const tip = h * 0.46;
  const pad = font * 0.6;
  // as wide as its lettering turns out, once that's laid out (a guess until then)
  const [words, setWords] = useState(0);
  const w = Math.ceil((words || font * (widthOf(english) + GAP + chinese.length * 0.94 + 0.6)) + pad * 2 + tip * 0.7);
  // it hangs a little way in from the end of the street, its arm running off past the edge
  const inset = font * 1.1;
  const boardX = right ? edge - w - inset : inset;
  const from = right ? boardX - 8 : 0;
  const width = right ? edge - from : boardX + w + 8;
  const x = boardX - from;
  const chainH = font * 1.4;
  const bar = Math.max(3, font * 0.26);
  const boardTop = middle - h / 2;
  const top = boardTop - chainH * 0.92 - bar;
  const r = h * 0.16;
  // drawn pointing right, and turned round to point left
  const shape = `M${r} 0H${w - tip}L${w} ${h / 2}L${w - tip} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`;
  const i = 2.2;
  const rim = `M${r} ${i}H${w - tip - 0.6}L${w - i * 1.5} ${h / 2}L${w - tip - 0.6} ${h - i}H${r}Q${i} ${h - i} ${i} ${h - r}V${r}Q${i} ${i} ${r} ${i}Z`;
  const turn = right ? undefined : `translate(${w} 0) scale(-1 1)`;
  // the end of the arm, over the board's far end
  const armEnd = right ? x + w * 0.1 : x + w * 0.9;
  const chains = right ? [0.22, 0.72] : [0.28, 0.78];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Walk to ${where}`} onPress={onPress} onPressIn={() => to(1)} onPressOut={() => to(0)} style={{ position: 'absolute', left: from, top, width, height: boardTop + h + 4 - top }}>
      {/* the arm, from the post just off the street's end, with a curl of iron under it */}
      <View pointerEvents="none" style={[{ position: 'absolute', top: bar * 0.5, height: bar, borderRadius: bar, backgroundColor: IRON, borderTopWidth: 1, borderTopColor: 'rgba(255, 236, 200, 0.6)' }, right ? { left: armEnd, right: 0 } : { left: 0, width: armEnd }]} />
      <View pointerEvents="none" style={{ position: 'absolute', left: armEnd - bar, top: 0, width: bar * 2, height: bar * 2, borderRadius: bar, backgroundColor: IRON }} />
      <View pointerEvents="none" style={[{ position: 'absolute', top: bar }, right ? { right: 0 } : { left: 0, transform: [{ scaleX: -1 }] }]}>
        <Svg width={font * 2.6} height={font * 1.4} viewBox="0 0 26 14">
          <Path d="M26 1.5C16 1.5 9 4 7 10" stroke={IRON} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </Svg>
      </View>
      {/* the board on its chains, pressed in a little when you tap it */}
      <Animated.View style={{ position: 'absolute', left: x, top: bar, width: w, height: boardTop + h - top - bar, transform: [{ scale: press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] }) }] }}>
        {chains.map((at) => (
          <Image key={at} source={CHAIN} contentFit="fill" accessible={false} style={{ position: 'absolute', left: w * at - chainH * 0.17, top: 0, width: chainH * 0.336, height: chainH }} />
        ))}
        <View style={{ position: 'absolute', left: 0, top: boardTop - top - bar, width: w, height: h }}>
          <Svg width={w} height={h + 3}>
            <Defs>
              <LinearGradient id={`${id}-paint`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset={0} stopColor="#2F8A5E" />
                <Stop offset={0.55} stopColor="#1F6E4A" />
                <Stop offset={1} stopColor="#175A3C" />
              </LinearGradient>
            </Defs>
            <Path d={shape} transform={`translate(0 2.5)${turn ? ` ${turn}` : ''}`} fill="rgba(20, 16, 24, 0.32)" />
            <Path d={shape} transform={turn} fill={`url(#${id}-paint)`} />
            <Path d={rim} transform={turn} fill="none" stroke="#F4EBD6" strokeWidth={1.5} strokeOpacity={0.92} />
            {/* where the chains hold it */}
            {chains.map((at) => (
              <Circle key={at} cx={w * at} cy={h * 0.17} r={Math.max(1.3, font * 0.08)} fill="#C9B98F" />
            ))}
            <Rect x={right ? r : tip} y={2.6} width={w - tip - r} height={h * 0.16} fill="#FFFFFF" opacity={0.08} />
          </Svg>
          {/* dimmer at night */}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: nightfall.interpolate({ inputRange: [0, 1], outputRange: [0, 0.32] }) }]}>
            <Svg width={w} height={h}>
              <Path d={shape} transform={turn} fill="#0B1430" />
            </Svg>
          </Animated.View>
          <View onLayout={(e) => setWords(Math.ceil(e.nativeEvent.layout.width))} style={{ position: 'absolute', left: right ? pad : pad + tip * 0.7, top: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: font * GAP, paddingBottom: h * 0.02 }}>
            <Text numberOfLines={1} maxFontSizeMultiplier={1.05} style={[styles.words, { fontSize: font, lineHeight: font * 1.16 }]}>
              {english}
            </Text>
            <Text numberOfLines={1} maxFontSizeMultiplier={1.05} style={[styles.words, { fontSize: font * 0.94, lineHeight: font * 1.1 }]}>
              {chinese}
            </Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  words: { fontFamily: SERIF, fontWeight: '700', color: '#FFFFFF', textShadowColor: 'rgba(6, 30, 18, 0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1.5 },
});
