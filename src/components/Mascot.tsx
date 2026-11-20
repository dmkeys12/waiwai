import { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { APP_NAME } from '@/config/brand';

/**
 * The app mascot: a calico (tricoloured: white, orange and black) cat named
 * after the app, drawn in SVG so it stays sharp at any size and needs no image files.
 */
export type MascotMood = 'wave' | 'happy' | 'cheer' | 'hmm';

const FUR = '#FFFDF8';
const FUR_LINE = '#DDD3C6';
const ORANGE = '#F0A04B';
const BLACK = '#3B3433';
const PINK = '#F6B8B0';
const NOSE = '#EE8A8A';
const INK = '#2E2A28';
const WHISKER = '#B9AFA3';
const TEAL = '#0E8C7F';
const GOLD = '#E9A21B';

const BODY = 'M50 220 Q46 150 100 140 Q154 150 150 220 Z';
const HEAD = 'M44 92 A56 50 0 1 1 156 92 A56 50 0 1 1 44 92 Z';

/** A front leg / paw: white fur with a soft outline */
function Paw({ from, to, bend }: { from: [number, number]; to: [number, number]; bend: [number, number] }) {
  const d = `M${from[0]} ${from[1]} Q${bend[0]} ${bend[1]} ${to[0]} ${to[1]}`;
  return (
    <G>
      <Path d={d} stroke={FUR_LINE} strokeWidth={19} strokeLinecap="round" fill="none" />
      <Path d={d} stroke={FUR} strokeWidth={15} strokeLinecap="round" fill="none" />
      <Circle cx={to[0]} cy={to[1]} r={10.5} fill={FUR} stroke={FUR_LINE} strokeWidth={2} />
      <Line x1={to[0] - 3.5} y1={to[1] + 3} x2={to[0] - 3.5} y2={to[1] + 9} stroke={FUR_LINE} strokeWidth={1.5} />
      <Line x1={to[0] + 3.5} y1={to[1] + 3} x2={to[0] + 3.5} y2={to[1] + 9} stroke={FUR_LINE} strokeWidth={1.5} />
    </G>
  );
}

export function Mascot({ mood = 'happy', size = 120 }: { mood?: MascotMood; size?: number }) {
  // unique clip ids so several mascots on one page don't share clip paths
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bodyClip = `body${uid}`;
  const headClip = `head${uid}`;

  const leftUp = mood === 'cheer';
  const rightUp = mood === 'wave' || mood === 'cheer';
  const chin = mood === 'hmm';

  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 200 220" accessibilityLabel={`${APP_NAME} the cat, ${mood}`}>
      <Defs>
        <ClipPath id={bodyClip}>
          <Path d={BODY} />
        </ClipPath>
        <ClipPath id={headClip}>
          <Path d={HEAD} />
        </ClipPath>
      </Defs>

      {/* tail (behind the body) */}
      <Path d="M140 206 Q192 204 184 160 Q180 142 166 150" stroke={ORANGE} strokeWidth={13} strokeLinecap="round" fill="none" />
      <Path d="M172 151 Q178 146 170 147" stroke={BLACK} strokeWidth={13} strokeLinecap="round" fill="none" />

      {/* body with calico patches */}
      <Path d={BODY} fill={FUR} />
      <G clipPath={`url(#${bodyClip})`}>
        <Path d="M40 175 Q62 158 82 176 Q86 205 60 222 L40 222 Z" fill={ORANGE} />
        <Path d="M128 150 Q156 152 162 186 Q140 196 124 178 Q118 160 128 150 Z" fill={BLACK} />
      </G>
      <Path d={BODY} fill="none" stroke={FUR_LINE} strokeWidth={2} />

      {/* collar + bell */}
      <Path d="M64 140 Q100 156 136 140" stroke={TEAL} strokeWidth={9} strokeLinecap="round" fill="none" />
      <Circle cx={100} cy={153} r={7} fill={GOLD} stroke="#C4851A" strokeWidth={1.5} />
      <Line x1={95} y1={154} x2={105} y2={154} stroke="#C4851A" strokeWidth={1.5} />

      {/* legs / paws */}
      {!leftUp && <Paw from={[72, 168]} bend={[70, 186]} to={[72, 204]} />}
      {leftUp && <Paw from={[64, 160]} bend={[36, 150]} to={[30, 108]} />}
      {rightUp && <Paw from={[136, 160]} bend={[164, 150]} to={[170, 108]} />}
      {!rightUp && !chin && <Paw from={[128, 168]} bend={[130, 186]} to={[128, 204]} />}

      {/* ears: orange left, black right */}
      <Path d="M50 74 L56 20 L94 50 Z" fill={ORANGE} stroke={FUR_LINE} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M150 74 L144 20 L106 50 Z" fill={BLACK} stroke={BLACK} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M60 62 L62 34 L82 50 Z" fill={PINK} />
      <Path d="M140 62 L138 34 L118 50 Z" fill={PINK} />

      {/* head with calico patches */}
      <Path d={HEAD} fill={FUR} />
      <G clipPath={`url(#${headClip})`}>
        <Path d="M36 40 Q72 30 94 58 Q86 92 40 100 Z" fill={ORANGE} />
        <Path d="M164 40 Q132 28 112 54 Q116 82 160 88 Z" fill={BLACK} />
      </G>
      <Path d={HEAD} fill="none" stroke={FUR_LINE} strokeWidth={2} />

      {/* eyes */}
      {mood === 'hmm' ? (
        <>
          <Ellipse cx={78} cy={95} rx={6} ry={7.5} fill={INK} />
          <Ellipse cx={122} cy={93} rx={6} ry={7.5} fill={INK} />
          <Circle cx={80} cy={92} r={2} fill="#FFFFFF" />
          <Circle cx={124} cy={90} r={2} fill="#FFFFFF" />
        </>
      ) : (
        <>
          <Path d="M70 97 Q78 88 86 97" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
          <Path d="M114 97 Q122 88 130 97" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
        </>
      )}

      {/* blush */}
      <Circle cx={66} cy={110} r={7} fill={NOSE} opacity={0.3} />
      <Circle cx={134} cy={110} r={7} fill={NOSE} opacity={0.3} />

      {/* whiskers */}
      <G stroke={WHISKER} strokeWidth={2} strokeLinecap="round">
        <Line x1={68} y1={112} x2={36} y2={106} />
        <Line x1={68} y1={118} x2={36} y2={121} />
        <Line x1={132} y1={112} x2={164} y2={106} />
        <Line x1={132} y1={118} x2={164} y2={121} />
      </G>

      {/* nose + mouth */}
      <Path d="M94 106 L106 106 L100 113 Z" fill={NOSE} strokeLinejoin="round" />
      {mood === 'cheer' && <Path d="M89 116 Q100 136 111 116 Z" fill="#8A3530" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />}
      {(mood === 'happy' || mood === 'wave' || mood === 'cheer') && (
        <Path d="M100 113 Q95 121 88 116 M100 113 Q105 121 112 116" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
      )}
      {mood === 'hmm' && <Path d="M92 121 Q96 118 100 121 Q104 124 108 121" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />}

      {/* paw on chin when thinking */}
      {chin && <Paw from={[134, 168]} bend={[146, 146]} to={[118, 132]} />}

      {/* extras */}
      {mood === 'wave' && (
        <G stroke={GOLD} strokeWidth={3} strokeLinecap="round">
          <Line x1={182} y1={92} x2={190} y2={86} />
          <Line x1={186} y1={106} x2={195} y2={106} />
          <Line x1={156} y1={92} x2={150} y2={86} />
        </G>
      )}
      {mood === 'cheer' && (
        <G fill={GOLD}>
          <Path d="M16 66 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 Z" />
          <Path d="M184 60 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" />
          <Path d="M100 4 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5 Z" />
        </G>
      )}
      {mood === 'hmm' && (
        <SvgText x={166} y={44} fontSize={34} fontWeight="bold" fill={GOLD}>
          ?
        </SvgText>
      )}
    </Svg>
  );
}
