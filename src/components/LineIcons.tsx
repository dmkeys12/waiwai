import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

/** Small rounded line icons for inline labels (same style as the tab bar icons) */

/** A map pin: a place in World */
export function PinIcon({ color, size = 15 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21.5s7-6.4 7-11.7a7 7 0 0 0-14 0c0 5.3 7 11.7 7 11.7z" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
      <Path d="M12 12.3a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" fill={color} />
    </Svg>
  );
}

/** A speech bubble: a conversation in Chat */
export function BubbleIcon({ color, size = 15 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-8L7 21v-4.500H4A1.5 1.5 0 0 1 2.500 15V6A1.5 1.5 0 0 1 4 4.500z" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />
    </Svg>
  );
}

/** A down chevron: "tap to open the list" */
export function ChevronDownIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 9.5l6 6 6-6" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** The day-streak flame: orange outside, a warm yellow heart */
export function FlameIcon({ size = 18, dim = false }: { size?: number; /** no streak yet: greyed out */ dim?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id="flameOuter" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={dim ? '#7A8A92' : '#FF9A3C'} />
          <Stop offset="1" stopColor={dim ? '#56656C' : '#E8562A'} />
        </LinearGradient>
      </Defs>
      <Path
        d="M12 2.5c.6 3-1.2 4.6-2.7 6.2C7.6 10.5 6 12.4 6 15.2 6 18.9 8.7 21.5 12 21.5s6-2.6 6-6.3c0-2.6-1.3-4.3-2.4-5.6-.4 1.4-1.2 2.3-2.2 2.6.6-3.5-.2-6.6-1.4-8z"
        fill="url(#flameOuter)"
      />
      <Path
        d="M12 21.5c-1.9 0-3.3-1.4-3.3-3.3 0-1.7 1.1-2.8 2.1-3.8.4 1 1 1.6 1.7 1.8-.2-1.3.2-2.5.9-3.4 1 1.3 1.9 2.9 1.9 4.9 0 2.1-1.4 3.8-3.3 3.8z"
        fill={dim ? '#9AA7AD' : '#FFD45C'}
      />
    </Svg>
  );
}

/** The mistakes review: two arrows going round */
export function ReviewIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M19.5 12a7.5 7.5 0 0 1-13.1 5" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M6 20.5v-3.8h3.8" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M4.5 12a7.5 7.5 0 0 1 13.1-5" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M18 3.5v3.8h-3.8" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Settings: a simple cog */
export function GearIcon({ color, size = 21 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10.3 3.2h3.4l.5 2.3 1.6.9 2.2-.8 1.7 2.9-1.8 1.6v1.8l1.8 1.6-1.7 2.9-2.2-.8-1.6.9-.5 2.3h-3.4l-.5-2.3-1.6-.9-2.2.8-1.7-2.9 1.8-1.6v-1.8L4.3 8.5 6 5.6l2.2.8 1.6-.9z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path d="M12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

/** Play: a speaker with sound waves (the same as SpeakerButton's) */
export function SpeakerIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5Z" fill={color} stroke={color} strokeWidth={1.4} strokeLinejoin="round" />
      <Path d="M15.3 9.2a4 4 0 0 1 0 5.6M17.8 6.7a7.5 7.5 0 0 1 0 10.6" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

/** Play slowly: a tortoise (shell, head, feet) */
export function TurtleIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 15.5a7.5 7 0 0 1 15 0Z" stroke={color} strokeWidth={1.9} strokeLinejoin="round" />
      <Path d="M7.5 9.6 10.5 12.5 13.5 9.6M10.5 12.5v3" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18 15.5h1.5a2.5 2.5 0 0 0 0-5h-.3" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M6 15.5v2.5M15 15.5v2.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}
