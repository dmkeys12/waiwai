import { Image, ImageStyle } from 'expo-image';
import { useId } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { hostArt } from '@/components/HostPicture';
import { asWidth, useGlide } from '@/components/motion';
import type { Unit } from '@/content/types';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { CHARACTERS } from '@/features/world/data/world';
import { makeStyles } from '@/state/theme';
import { mix, solid } from './colour';
import { SIGN_HEAD, SIGN_HEIGHT } from './pathLayout';

const GUIDE_WIDTH = 108;
const GLOW = 110;
/** How far a guide's arm may reach past the card's left edge */
const SPILL = 16;
/** The card's corner radius */
const CORNER = 20;
/** What a locked unit's card is greyed towards (dark enough for its white text) */
const LOCKED = '#5E6E75';
const GUIDE_HEIGHT = SIGN_HEIGHT + 20;

/** The sign where a unit starts on the path: its guide, its name, and how far through it you are */
export function UnitSign({ unit, number, done, locked, y, fade, tint }: { unit: Unit; number: number; done: number; locked: boolean; y: number; /** Its section's colour, which the card is filled with */ tint: string; /** The card's opacity, while the unit is further down the page */ fade: number | Animated.AnimatedInterpolation<number> }) {
  const styles = useStyles();
  const fillColor = locked ? mix(LOCKED, solid(tint), 0.35) : solid(tint);
  const total = unit.lessons.length;
  const complete = total > 0 && done >= total;
  // a lesson finished while Learn was underneath fills in once you're back, so you see it move
  const fill = useGlide(total ? done / total : 0, { focusGated: true, delay: 250, duration: 600 });
  const guide = unit.host ? CHARACTERS[unit.host.id]?.name : undefined;
  const art = unit.host ? hostArt(unit.host.id) : undefined;
  const state = unit.comingSoon ? 'coming soon' : complete ? 'complete' : `${done} of ${total} lessons done${locked ? ', locked' : ''}`;
  // head and shoulders down to about the elbows, standing behind the sign's bottom edge
  const scale = art ? ((GUIDE_HEIGHT - 2) / art.source.waist) * 1.22 : 1;
  // where the picture goes in a box that starts `inset` to the left of the card's edge
  const picture = (inset: number): ImageStyle => ({
    position: 'absolute',
    top: 2,
    left: inset + 8 + (GUIDE_WIDTH - (art?.source.w ?? 0) * scale) / 2,
    width: (art?.source.w ?? 0) * scale,
    height: (art?.source.h ?? 0) * scale,
  });
  return (
    <View accessible role="heading" accessibilityLabel={`Unit ${number}, ${unit.title}${guide ? `, with ${guide}` : ''}, ${state}`} style={[styles.wrap, { top: y }]}>
      <Animated.View style={[styles.card, { backgroundColor: fillColor, opacity: fade }]} />
      {unit.host && (
        <View style={styles.glow}>
          <View style={{ position: 'absolute', left: 2, top: 30 - GLOW / 2 }}>
            <Glow color={mix('#FFFFFF', tint, 0.6)} />
          </View>
        </View>
      )}
      <View style={styles.panel}>
        <View style={styles.row}>
          <Text style={styles.small} numberOfLines={1}>
            Unit {number}
            {guide ? ` · with ${guide}` : ''}
          </Text>
          <Text style={styles.count}>{unit.comingSoon ? 'Coming soon' : complete ? '✓' : locked ? '' : `${done}/${total}`}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {unit.title}
        </Text>
        {/* appears once you've finished a lesson */}
        {done > 0 && !unit.comingSoon && (
          <View style={styles.track}>
            <Animated.View style={[styles.fill, { width: asWidth(fill) }]} />
          </View>
        )}
      </View>
      {art ? (
        <>
          {/* arms and hands can reach past the card; only its rounded bottom corner trims them */}
          <View style={styles.guide}>
            <Image source={art.image} style={picture(SPILL)} contentFit="contain" accessible={false} />
          </View>
          <View style={styles.guideFoot}>
            <Image source={art.image} style={[picture(0), { top: 2 - (GUIDE_HEIGHT - CORNER) }]} contentFit="contain" accessible={false} />
          </View>
        </>
      ) : unit.host ? (
        <View style={styles.avatar}>
          <ChatAvatar characterId={unit.host.id} size={84} ring="#FFFFFF" />
        </View>
      ) : null}
    </View>
  );
}

/** Light behind the guide's head and shoulders, so their clothes never blend into the card: it fades out short of the text */
function Glow({ color }: { color: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={GLOW} height={GLOW} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={id} cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
          <Stop offset={0} stopColor={color} stopOpacity={0.6} />
          <Stop offset={0.5} stopColor={color} stopOpacity={0.34} />
          <Stop offset={1} stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} r={50} fill={`url(#${id})`} />
    </Svg>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: 16, right: 16, height: SIGN_HEIGHT },
    card: {
      position: 'absolute',
      top: SIGN_HEAD,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: 20,
      boxShadow: '0px 4px 12px rgba(4, 20, 28, 0.36)',
    },
    panel: { position: 'absolute', top: SIGN_HEAD, left: 0, right: 0, bottom: 0, paddingLeft: GUIDE_WIDTH + 22, paddingRight: 16, justifyContent: 'center' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    small: { flex: 1, fontSize: 13, lineHeight: 17, fontWeight: '700', color: 'rgba(255, 255, 255, 0.92)' },
    count: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
    title: { fontSize: 21, lineHeight: 25, fontWeight: '800', color: '#FFFFFF' },
    track: { height: 6, borderRadius: 3, overflow: 'hidden', marginTop: 6, backgroundColor: 'rgba(0, 0, 0, 0.3)' },
    fill: { height: '100%', borderRadius: 3, backgroundColor: '#FFFFFF' },
    glow: { position: 'absolute', top: SIGN_HEAD, left: 0, bottom: 0, width: GUIDE_WIDTH + 60, overflow: 'hidden', borderTopLeftRadius: 20, borderBottomLeftRadius: 20 },
    guide: { position: 'absolute', left: -SPILL, bottom: CORNER, width: GUIDE_WIDTH + SPILL + 30, height: GUIDE_HEIGHT - CORNER, overflow: 'hidden' },
    guideFoot: { position: 'absolute', left: 0, bottom: 0, width: GUIDE_WIDTH + 30, height: CORNER, overflow: 'hidden', borderBottomLeftRadius: CORNER },
    avatar: { position: 'absolute', left: 18, bottom: 14 },
  }),
);
