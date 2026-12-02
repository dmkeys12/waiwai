import { Image } from 'expo-image';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import type { SignArt } from '../art/signs';

/** Painted lettering. (Phones have a serif of their own; the Chinese falls back to the closest they have.) */
export const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Noto Serif TC", "Source Han Serif TC", "Songti TC", PMingLiU, serif' });

/** How far from the middle of its post a board on an arm starts, in letters */
export const ARM = 0.95;

/** About how wide a word is in bold serif lettering, in letters */
export const widthOf = (word: string) => [...word].reduce((n, l) => n + (/[ijlI’]/.test(l) ? 0.35 : /[ftr ]/.test(l) ? 0.42 : /[mwM]/.test(l) ? 0.92 : /[A-Z]/.test(l) ? 0.74 : 0.59), 0);
/** Between the English and the Chinese */
export const GAP = 0.36;

/** How big a sign comes out: just wide enough for its one line */
export function signSize(art: SignArt, english: string, chinese: string, font: number) {
  return { w: Math.ceil(font * (widthOf(english) + GAP + chinese.length * 0.94 + art.pad * 2)), h: font * art.tall };
}

/**
 * A painted board with a name on it. Its ends keep their shape and only the middle stretches, so a short name and a
 * long one both look right. At night it fades to the same board lit from above.
 */
export function SignBoard({ art, english, chinese, font, w, h, nightfall, next }: { art: SignArt; english: string; chinese: string; font: number; w: number; h: number; nightfall: Animated.Value; next: boolean }) {
  const chainH = font * 1.15;
  const size = { fontFamily: SERIF, color: '#FFF6E2', textShadowColor: 'rgba(20, 12, 8, 0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1.5 };
  return (
    <View style={{ width: w, height: h }}>
      {/* a lamp post's iron arm */}
      {art.arm && (
        <>
          <View style={{ position: 'absolute', left: -ARM * font, right: w * 0.14, top: -chainH * 0.86, height: Math.max(2, font * 0.17), borderRadius: 2, backgroundColor: '#2B2E3A' }} />
          <View style={{ position: 'absolute', right: w * 0.14 - font * 0.18, top: -chainH * 0.86 - font * 0.1, width: font * 0.36, height: font * 0.36, borderRadius: font, backgroundColor: '#2B2E3A' }} />
        </>
      )}
      {art.chains &&
        [0.2, 0.8].map((at) => <Image key={at} source={art.chains} contentFit="fill" accessible={false} style={{ position: 'absolute', left: w * at - chainH * 0.17, top: -chainH * 0.8, width: chainH * 0.336, height: chainH }} />)}
      {/* the one to go to next has a light round it */}
      {next && <View style={[styles.halo, { borderRadius: h * 0.3 }]} />}
      <Strip source={art.day} art={art} w={w} h={h} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightfall }]}>
        <Strip source={art.night} art={art} w={w} h={h} />
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: font * GAP, paddingBottom: h * 0.02 }]}>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.05} style={[size, { fontSize: font, lineHeight: font * 1.16, fontWeight: '700' }]}>
          {english}
        </Text>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.05} style={[size, { fontSize: font * 0.94, lineHeight: font * 1.1, fontWeight: '700' }]}>
          {chinese}
        </Text>
      </View>
    </View>
  );
}

/** One picture in three pieces: its two ends as they are, and its middle stretched between them */
function Strip({ source, art, w, h }: { source: number; art: SignArt; w: number; h: number }) {
  const full = h * art.aspect;
  const cap = Math.round(full * art.cap);
  const middle = Math.max(0, w - cap * 2);
  // how wide the whole picture would be, for its middle to be this wide
  const stretched = middle / (1 - art.cap * 2);
  const piece = (left: number, width: number, at: number, wide: number) => (
    <View style={{ position: 'absolute', left, top: 0, width, height: h, overflow: 'hidden' }}>
      <Image source={source} contentFit="fill" accessible={false} style={{ position: 'absolute', left: at, top: 0, width: wide, height: h }} />
    </View>
  );
  return (
    <>
      {/* a hair over each join */}
      {piece(cap - 0.5, middle + 1, -stretched * art.cap, stretched)}
      {piece(0, cap, 0, full)}
      {piece(w - cap, cap, cap - full, full)}
    </>
  );
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', left: 4, right: 4, top: 3, bottom: 3, backgroundColor: '#FFD66E', shadowColor: '#FFC23D', shadowOpacity: 1, shadowRadius: 9, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
});
