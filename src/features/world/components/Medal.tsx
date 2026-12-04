import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { MissionMode, MissionModeProgress } from '@/data';

/**
 * A conversation's two medals. Silver: finished in Practice (messaging, English hidden). Gold: finished in
 * Speak (speaking from the English alone). The guided ways of playing (Guided, Speak practice) are
 * practice for these and earn nothing.
 */
export type MedalKind = 'silver' | 'gold';

/** The way of playing that earns each medal */
export const MEDAL_MODE: Record<MedalKind, MissionMode> = { silver: 'practice', gold: 'speak' };

export const MEDAL_NAMES: Record<MedalKind, string> = { silver: 'Silver', gold: 'Gold' };

/** Which medals the ways a mission's been finished have earned */
export function medalsOf(done: Partial<Record<MissionMode, MissionModeProgress>>): Record<MedalKind, boolean> {
  return { silver: !!done.practice, gold: !!done.speak };
}

/** The next medal to go for (silver first), or undefined once both are won */
export function nextMedal(done: Partial<Record<MissionMode, MissionModeProgress>>): MedalKind | undefined {
  const m = medalsOf(done);
  return !m.silver ? 'silver' : !m.gold ? 'gold' : undefined;
}

const LOOK: Record<MedalKind, { disc: string; rim: string; shine: string; ribbon: [string, string] }> = {
  silver: { disc: '#C9D2DA', rim: '#8F9BA6', shine: '#EEF2F5', ribbon: ['#3E6FB0', '#2F578C'] },
  gold: { disc: '#F2B33D', rim: '#C27E12', shine: '#FFE3A1', ribbon: ['#3E6FB0', '#2F578C'] },
};

/** A medal on a ribbon, with a star. Faded until it's won. */
export function Medal({ kind, won, size = 26, fade = 0.35, aim = false }: { kind: MedalKind; won: boolean; size?: number; /** How faded it is until won (lighter on a coloured background) */ fade?: number; /** Not won yet, but shown in its own colour (faded) as the one to aim for */ aim?: boolean }) {
  const l = LOOK[kind];
  const lit = won || aim;
  // drawn on a 24 × 32 grid: the ribbon's two straps at the top, the disc below
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 ? 2.4 : 5.2;
    return `${i ? 'L' : 'M'}${(12 + r * Math.cos(a)).toFixed(2)} ${(21 + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  return (
    <View style={{ opacity: won ? 1 : fade }}>
      <Svg width={(size * 24) / 32} height={size} viewBox="0 0 24 32">
        <Path d="M5 0h6l3 12H8Z" fill={lit ? l.ribbon[1] : '#7A8590'} />
        <Path d="M13 0h6l-3 12h-6Z" fill={lit ? l.ribbon[0] : '#9AA4AD'} />
        <Circle cx={12} cy={21} r={10} fill={lit ? l.disc : '#AEB6BD'} stroke={lit ? l.rim : '#7A8590'} strokeWidth={1.6} />
        <Circle cx={12} cy={21} r={7.4} fill="none" stroke={lit ? l.shine : '#C9CFD4'} strokeWidth={0.9} />
        <Path d={star} fill={lit ? '#FFFFFF' : '#E3E7EA'} />
      </Svg>
    </View>
  );
}

/** Both medals side by side, silver then gold */
export function MedalPair({ silver, gold, size = 26 }: { silver: boolean; gold: boolean; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      <Medal kind="silver" won={silver} size={size} />
      <Medal kind="gold" won={gold} size={size} />
    </View>
  );
}
