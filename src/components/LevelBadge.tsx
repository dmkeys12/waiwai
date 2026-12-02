import { useId } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/**
 * A level badge (A1.1, A1.2…): a shield with a rim in the level's colour (stone, wood, amethyst,
 * sapphire, gold, jade), a dark face with the label, and a plant that grows from level to level: a
 * seed, a sprout, a sapling, a bud, a flower, and the bauhinia, Hong Kong's flower. While you work towards it the face fills
 * up softly from the bottom; once you pass the checkpoint the face turns the level's colour and it's
 * yours. Coming later: faded.
 */

/** The shield outline (100 × 112) and its face, inset inside the rim */
const SHIELD = 'M50 3 L92 15 Q95 16 95 19.5 L95 52 Q95 86 50 109 Q5 86 5 52 L5 19.5 Q5 16 8 15 Z';
const FACE = 'M50 11.5 L86 21.8 L86 52 Q86 80 50 99.5 Q14 80 14 52 L14 21.8 Z';
/** The plant under the label, by level: it grows as you go up */
type Stage = 'seed' | 'sprout' | 'sapling' | 'bud' | 'flower' | 'bauhinia';
const STAGES: Record<string, Stage> = { 'A1.1': 'seed', 'A1.2': 'sprout', 'A2.1': 'sapling', 'A2.2': 'bud', B1: 'flower', B2: 'bauhinia' };

/** Drawn in the shield's 100 × 112 space, in the area under the label (about y 62–92) */
function Emblem({ stage, ink }: { stage: Stage; ink: string }) {
  const line = { fill: 'none', stroke: ink, strokeWidth: 3.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (stage) {
    case 'seed':
      return <Path d="M50 75 C57 77 58 87 50 91 C42 87 43 77 50 75 Z" fill={ink} />;
    case 'sprout':
      return <Path {...line} d="M50 90 L50 78 M50 81 Q42 81 40 73 Q48 73 50 81 M50 78 Q58 78 60 70 Q52 70 50 78" />;
    case 'sapling':
      return (
        <Path
          {...line}
          d="M50 91 L50 66 M50 85 Q41 85 39 78 Q47 78 50 85 M50 79 Q59 79 61 72 Q53 72 50 79 M50 72 Q42 71 41 65 Q48 65 50 72 M50 66 Q47 61 50 57 Q53 61 50 66"
        />
      );
    case 'bud':
      return (
        <G>
          <Path {...line} d="M50 91 L50 76 M50 86 Q42 86 40 79 Q48 79 50 86 M50 82 Q58 82 60 75 Q52 75 50 82" />
          <Path d="M50 61 C57 65 57 73 50 76 C43 73 43 65 50 61 Z" fill={ink} />
        </G>
      );
    case 'flower':
      return (
        <G>
          <Path {...line} d="M50 91 L50 80" />
          {[0, 72, 144, 216, 288].map((a) => (
            <Ellipse key={a} cx="50" cy="64" rx="4.5" ry="7" fill={ink} transform={`rotate(${a} 50 71)`} />
          ))}
          <Circle cx="50" cy="71" r="3.5" fill="#1E2A30" />
        </G>
      );
    case 'bauhinia':
      // five broad petals in a pinwheel, like Hong Kong's flower, with little stamens
      return (
        <G>
          {[0, 72, 144, 216, 288].map((a) => (
            <Path key={a} d="M50 73 C44 68 45 59 52 57 C57 60 56 68 50 73 Z" fill={ink} transform={`rotate(${a} 50 73)`} />
          ))}
          {[36, 108, 180, 252, 324].map((a) => (
            <Path key={a} d="M50 73 L50 66" stroke="#1E2A30" strokeWidth={1.4} strokeLinecap="round" transform={`rotate(${a} 50 73)`} />
          ))}
        </G>
      );
  }
}

const DIMS = {
  xs: { w: 30, h: 34, font: 9.5 },
  sm: { w: 44, h: 50, font: 13 },
  md: { w: 54, h: 60, font: 15 },
  lg: { w: 116, h: 130, font: 32 },
} as const;

export function LevelBadge({
  label,
  color,
  progress = 0,
  earned = false,
  locked = false,
  size = 'sm',
}: {
  label: string;
  color: string;
  /** 0..1 of the way to the badge */
  progress?: number;
  earned?: boolean;
  /** Coming later: faded, in its own colour */
  locked?: boolean;
  size?: keyof typeof DIMS;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const d = DIMS[size];
  const fill = earned ? 1 : Math.max(0, Math.min(1, progress));
  const light = shade(color, 0.45);
  const dark = shade(color, -0.35);
  const faceTop = 11.5;
  const faceH = 99.5 - faceTop;
  // the plant needs room: shown from the small size up
  const emblem = size !== 'xs';
  return (
    <View
      accessible
      accessibilityLabel={`${label} badge, ${locked ? 'still to come' : earned ? 'earned' : `${Math.round(fill * 100)}% of the way`}`}
      style={{ width: d.w, height: d.h, opacity: locked ? 0.45 : 1 }}
    >
      <Svg width={d.w} height={d.h} viewBox="0 0 100 112">
        <Defs>
          <LinearGradient id={`rim${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={light} />
            <Stop offset="0.5" stopColor={color} />
            <Stop offset="1" stopColor={dark} />
          </LinearGradient>
          <LinearGradient id={`face${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={earned ? shade(color, 0.15) : '#1E2A30'} />
            <Stop offset="1" stopColor={earned ? dark : '#121B20'} />
          </LinearGradient>
          <ClipPath id={`clip${id}`}>
            <Path d={FACE} />
          </ClipPath>
        </Defs>
        <Path d={SHIELD} fill={`url(#rim${id})`} />
        <Path d={FACE} fill={`url(#face${id})`} />
        {/* on the way: the face fills up softly from the bottom */}
        {!earned && fill > 0 && (
          <G clipPath={`url(#clip${id})`}>
            <Rect x="0" y={faceTop + faceH * (1 - fill)} width="100" height={faceH * fill} fill={color} opacity={0.35} />
          </G>
        )}
        {/* a thin highlight inside the rim, for the metal look */}
        <Path d={FACE} fill="none" stroke={light} strokeOpacity={0.5} strokeWidth={1.5} />
        {emblem && <Emblem stage={STAGES[label] ?? 'sprout'} ink={earned ? '#FFFFFF' : light} />}
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: emblem ? d.h * 0.32 : d.h * 0.06, alignItems: 'center', justifyContent: 'center' }}>
        <Text
          style={{ fontSize: d.font, fontWeight: '900', letterSpacing: 0.2, color: earned ? '#FFFFFF' : light }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

/** Lighter (amount > 0, towards white) or darker (amount < 0, towards black) */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount)));
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
