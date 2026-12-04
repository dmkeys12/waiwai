import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { Skill } from '@/content';

/**
 * A skill badge (Listening, Speaking or Reading), won on Learn by passing a section's skill challenge. A pin-on
 * ribbon bar, the kind worn on the chest: each skill in its own colours, with its picture on a disc in the middle
 * and a thin gold edge. (The medals that hang round your neck are the World's, in features/world/components/Medal.tsx.)
 * Without a skill it shows a star: skill badges in general. Faded until one is won.
 */
const RIBBONS: Record<Skill | 'any', { band: string; side: string; stripe: string }> = {
  listening: { band: '#2FA39A', side: '#1C6F68', stripe: '#BFEDE7' },
  speaking: { band: '#E57A4E', side: '#A84F2C', stripe: '#FFE0CF' },
  reading: { band: '#4E7CC8', side: '#2F538F', stripe: '#D6E3FA' },
  any: { band: '#2FA39A', side: '#3E6FB0', stripe: '#F4E7C2' },
};
const GREY = { band: '#AEB6BD', side: '#7A8590', stripe: '#D8DDE1' };
const GOLD = '#C9982F';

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

/** `size` is the badge's width; it's two-thirds as tall */
export function SkillBadge({ skill, won, size = 44, fade = 0.35 }: { skill?: Skill; won: boolean; size?: number; fade?: number }) {
  const c = won ? RIBBONS[skill ?? 'any'] : GREY;
  const ink = won ? c.side : '#8B949C';
  return (
    <View style={{ opacity: won ? 1 : fade }}>
      <Svg width={size} height={(size * 2) / 3} viewBox="0 0 36 24">
        {/* the ribbon: dark sides, the skill's colour in the middle, a pale pinstripe either side */}
        <Rect x={0.7} y={0.7} width={34.6} height={22.6} rx={3} fill={c.side} />
        <Rect x={9} y={0.7} width={18} height={22.6} fill={c.band} />
        <Rect x={10.2} y={0.7} width={1.3} height={22.6} fill={c.stripe} />
        <Rect x={24.5} y={0.7} width={1.3} height={22.6} fill={c.stripe} />
        {/* a little shine across the top */}
        <Rect x={1.5} y={1.5} width={33} height={7} rx={2.4} fill="#FFFFFF" opacity={0.16} />
        <Rect x={0.7} y={0.7} width={34.6} height={22.6} rx={3} fill="none" stroke={won ? GOLD : '#8B949C'} strokeWidth={1.4} />
        {/* the picture on a disc in the middle */}
        <Circle cx={18} cy={12} r={7.6} fill="#FFFDF6" stroke={won ? GOLD : '#8B949C'} strokeWidth={1} />
        {skill ? (
          <G transform="translate(13.2 7.2) scale(0.4)">
            <SkillIcon skill={skill} color={ink} />
          </G>
        ) : (
          <Path d="M18 7.3l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4Z" fill={won ? GOLD : ink} />
        )}
      </Svg>
    </View>
  );
}
