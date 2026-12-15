import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import type { Role } from '@/content/roles';
import { useApp } from './AppState';

export interface Palette {
  scheme: 'light' | 'dark';
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  /** Filled buttons, active nodes */
  primary: string;
  /** Teal used for text and outlines (readable on bg) */
  primaryText: string;
  /** Selected tiles, speaker buttons */
  primarySoft: string;
  accent: string;
  gold: string;
  correct: string;
  correctBg: string;
  wrong: string;
  wrongBg: string;
  locked: string;
  /** Tip / warning boxes */
  noteBg: string;
  /** Parts of a sentence (see roles in the language pack): the doing word stands out, the others are quieter */
  roles: Record<Role, string>;
}

export const LIGHT: Palette = {
  scheme: 'light',
  bg: '#FFF8F0',
  card: '#FFFFFF',
  text: '#1F2A2E',
  muted: '#6B7A80',
  border: '#E8DFD3',
  primary: '#0E8C7F',
  primaryText: '#0A6B61',
  primarySoft: '#DDF2EF',
  accent: '#D9483B',
  gold: '#E9A21B',
  correct: '#1E8E5A',
  correctBg: '#DFF5EA',
  wrong: '#C0392B',
  wrongBg: '#FDE6E3',
  locked: '#CFC7BC',
  noteBg: '#FFF1D6',
  roles: { doing: '#DD5B0C', who: '#4A72AD', count: '#8A63AE', thing: '#8C6A45', time: '#16877C', not: '#C2417A' },
};

export const DARK: Palette = {
  scheme: 'dark',
  bg: '#11181B',
  card: '#1B2428',
  text: '#EAF0F1',
  muted: '#93A3A8',
  border: '#2C3A3F',
  primary: '#13A08F',
  primaryText: '#5ED3C3',
  primarySoft: '#173F3A',
  accent: '#EF6A5D',
  gold: '#E9A21B',
  correct: '#3CC47F',
  correctBg: '#163A29',
  wrong: '#F0675A',
  wrongBg: '#45201C',
  locked: '#3A474B',
  noteBg: '#3A3020',
  roles: { doing: '#FF9A4D', who: '#8FB2E6', count: '#C3A6E3', thing: '#CDAE86', time: '#5FD0BF', not: '#F28DB9' },
};

/** Keeps one palette whatever the theme setting, for parts of the app drawn over a picture (Learn's lesson path) */
export const PaletteContext = createContext<Palette | null>(null);

/** The palette for the user's theme setting ('system' follows the phone/browser). */
export function useColors(): Palette {
  const { settings } = useApp();
  const device = useColorScheme();
  const fixed = useContext(PaletteContext);
  if (fixed) return fixed;
  const mode = settings.theme === 'system' ? (device === 'light' ? 'light' : 'dark') : settings.theme;
  return mode === 'light' ? LIGHT : DARK;
}

/**
 * Themed StyleSheets: `const useStyles = makeStyles((colors) => StyleSheet.create({...}))`,
 * then `const styles = useStyles()` inside the component. Built once per palette.
 */
export function makeStyles<T>(factory: (colors: Palette) => T): () => T {
  const cache = new Map<Palette, T>();
  return function useStyles() {
    const colors = useColors();
    let styles = cache.get(colors);
    if (!styles) {
      styles = factory(colors);
      cache.set(colors, styles);
    }
    return styles;
  };
}

/**
 * How much of a sentence is coloured here: 'all' its parts, only the 'focus' parts (the part being practised), or
 * 'none' (a test: colours are help). Set by a screen for what's inside it; Settings can still turn colours off.
 */
export type ColourLevel = { level: 'all' } | { level: 'focus'; focus: Role[] } | { level: 'none' };
const ColourLevelContext = createContext<ColourLevel>({ level: 'all' });
export const ColourLevelProvider = ColourLevelContext.Provider;
export const COLOURS_ALL: ColourLevel = { level: 'all' };
export const COLOURS_NONE: ColourLevel = { level: 'none' };

/**
 * The colour for a part of a sentence (see roles), or undefined where it stays plain: colouring is off in Settings,
 * that part is switched off, or the screen colours less (ColourLevel). `on`: whether any colouring is on at all.
 * `scheme`: the colours for a background that is always light (or dark), whatever the app's.
 */
export function usePartColor(scheme?: 'light' | 'dark'): {
  on: boolean;
  color: (role?: Role) => string | undefined;
  /** For the words of a coloured line that play no part: the same in the characters, romanisation and English */
  neutral: string;
} {
  const { settings } = useApp();
  const colors = useColors();
  // practice colours only the part being practised if you've chosen colours that fade (Settings); otherwise all of them
  const set = useContext(ColourLevelContext);
  const level = set.level === 'focus' && !settings.fadeColours ? COLOURS_ALL : set;
  const on = settings.colourParts !== false && level.level !== 'none';
  const plain = settings.plainParts ?? [];
  const palette = scheme ? (scheme === 'dark' ? DARK : LIGHT) : colors;
  const roles = palette.roles;
  return {
    on,
    neutral: palette.text,
    color: (role) => (on && role && !plain.includes(role) && (level.level !== 'focus' || level.focus.includes(role)) ? roles[role] : undefined),
  };
}
