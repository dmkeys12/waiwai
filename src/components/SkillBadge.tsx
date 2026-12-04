import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { Skill } from '@/content';

/**
 * A skill badge (Listening, Speaking or Reading), won on Learn by passing a section's skill challenge. A bronze
 * disc pinned on under a short, wide ribbon bar: each skill's ribbon in its own colour, the skill's picture on the
 * disc. Bronze, to go with the World's silver and gold medals (features/world/components/Medal.tsx), which hang
 * on a ribbon round your neck. Without a skill it shows a star: skill badges in general. Faded until one is won.
 */
const RIBBONS: Record<Skill | 'any', { band: string; side: string }> = {
  listening: { band: '#2FA39A', side: '#1C6F68' },
  speaking: { band: '#E57A4E', side: '#A84F2C' },
  reading: { band: '#4E7CC8', side: '#2F538F' },
  any: { band: '#2FA39A', side: '#2F538F' },
};
const BRONZE = { disc: '#C98A4E', rim: '#8A5527', shine: '#EDC394', ink: '#FFF4E6' };
const GREY = { disc: '#AEB6BD', rim: '#7A8590', shine: '#C9CFD4', ink: '#E3E7EA', band: '#9AA4AD', side: '#7A8590' };

/** The skill's picture, drawn on a 24 × 24 grid */
function SkillIcon({ skill, color }: { skill: Skill; color: string }) {
  const line = { stroke: color, strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  if (skill === 'listening')
    return (
      <>
        <Path d="M4.5 15.5V12a7.5 7.5 0 0 1 15 0v3.5" {...line} />
        <Rect x={3.5} y={14} width={4.5} height={6.5} rx={1.6} fill={color} />
        <Rect x={16} y={14} width={4.5} height={6.5} rx={1.6} fill={color} />
      </>
    );
  if (skill === 'speaking')
    return (
      <>
        <Rect x={8.5} y={2.5} width={7} height={12} rx={3.5} fill={color} />
        <Path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5M8.5 21h7" {...line} />
      </>
    );
  // an open book: two curved pages
  return (
    <>
      <Path d="M11.2 6.2C9 4.6 6 4.2 2.5 4.8v13.8c3.5-.5 6.5-.1 8.7 1.4V6.2Z" fill={color} />
      <Path d="M12.8 6.2c2.2-1.6 5.2-2 8.7-1.4v13.8c-3.5-.5-6.5-.1-8.7 1.4V6.2Z" fill={color} />
    </>
  );
}

/** `size` is the badge's height; it's three-quarters as wide */
export function SkillBadge({ skill, won, size = 44, fade = 0.35 }: { skill?: Skill; won: boolean; size?: number; fade?: number }) {
  const r = won ? RIBBONS[skill ?? 'any'] : GREY;
  const d = won ? BRONZE : GREY;
  return (
    <View style={{ opacity: won ? 1 : fade }}>
      <Svg width={(size * 24) / 32} height={size} viewBox="0 0 24 32">
        {/* the ribbon bar it's pinned on by: darker at the ends */}
        <Rect x={4} y={0.6} width={16} height={8.4} rx={1.6} fill={r.side} />
        <Rect x={7} y={0.6} width={10} height={8.4} fill={won ? r.band : GREY.band} />
        <Rect x={4.6} y={1.2} width={14.8} height={2.6} rx={1} fill="#FFFFFF" opacity={0.16} />
        {/* the bronze disc */}
        <Circle cx={12} cy={20.5} r={10.4} fill={d.disc} stroke={d.rim} strokeWidth={1.6} />
        <Circle cx={12} cy={20.5} r={7.8} fill="none" stroke={d.shine} strokeWidth={0.9} />
        {skill ? (
          <G transform="translate(6.5 15) scale(0.46)">
            <SkillIcon skill={skill} color={d.ink} />
          </G>
        ) : (
          <Path d="M12 14.8l1.75 3.6 3.95.55-2.86 2.77.68 3.93L12 23.8l-3.52 1.85.68-3.93-2.86-2.77 3.95-.55Z" fill={d.ink} />
        )}
      </Svg>
    </View>
  );
}
