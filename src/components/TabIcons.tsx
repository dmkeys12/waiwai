import Svg, { Circle, Path } from 'react-native-svg';

/** Simple rounded line icons for the bottom tab bar. */

export function YouIcon({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={2} />
      <Path d="M4.5 20c.6-3.9 3.6-6 7.500-6s6.900 2.100 7.500 6" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function BookIcon({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 19.7 4 20.5V5.5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M20 5.5C20 4.7 19.3 4 18.5 4H13v15h5.5c.8 0 1.5.7 1.5 1.5V5.5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path d="M11 19.5h2" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function MapIcon({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20V6.5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path d="M9 4v13.5M15 6.5V20" stroke={color} strokeWidth={2} />
      <Circle cx={17.8} cy={9.2} r={1.6} fill={color} />
    </Svg>
  );
}

export function ChatIcon({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 6.5C4 5.1 5.1 4 6.5 4h7C14.9 4 16 5.1 16 6.5v4c0 1.4-1.1 2.5-2.5 2.5H9l-3.5 3v-3C4.7 13 4 12.3 4 11.5v-5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M18.5 9c.8.3 1.5 1.1 1.5 2v4.5c0 .8-.7 1.5-1.5 1.5v3L15 17h-3.5c-.9 0-1.7-.5-2.1-1.2"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
