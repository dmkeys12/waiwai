import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { Skill } from '@/content';

/**
 * A skill badge (Listening, Speaking or Reading), won on Learn by passing a section's skill challenge. Drawn
 * like the World's medals (see features/world/components/Medal.tsx): a disc on a ribbon, with the skill's
 * picture in place of the star. Faded until one is won.
 */
const LOOK = { disc: '#2FA39A', rim: '#1C7A72', shine: '#9FE0D8', ribbon: ['#3E6FB0', '#2F578C'] as const };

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

export function SkillBadge({ skill, won, size = 44, fade = 0.35 }: { skill: Skill; won: boolean; size?: number; fade?: number }) {
  return (
    <View style={{ opacity: won ? 1 : fade }}>
      <Svg width={(size * 24) / 32} height={size} viewBox="0 0 24 32">
        <Path d="M5 0h6l3 12H8Z" fill={won ? LOOK.ribbon[1] : '#7A8590'} />
        <Path d="M13 0h6l-3 12h-6Z" fill={won ? LOOK.ribbon[0] : '#9AA4AD'} />
        <Circle cx={12} cy={21} r={10} fill={won ? LOOK.disc : '#AEB6BD'} stroke={won ? LOOK.rim : '#7A8590'} strokeWidth={1.6} />
        <Circle cx={12} cy={21} r={7.4} fill="none" stroke={won ? LOOK.shine : '#C9CFD4'} strokeWidth={0.9} />
        {/* the picture, 11 units across, in the middle of the disc */}
        <G transform="translate(6.5 15.5) scale(0.46)">
          <SkillIcon skill={skill} color={won ? '#FFFFFF' : '#E3E7EA'} />
        </G>
      </Svg>
    </View>
  );
}
