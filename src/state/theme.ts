import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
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
  roles: { doing: string; who: string; count: string; thing: string };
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
  roles: { doing: '#DD5B0C', who: '#4A72AD', count: '#8A63AE', thing: '#8C6A45' },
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
  roles: { doing: '#FF9A4D', who: '#8FB2E6', count: '#C3A6E3', thing: '#CDAE86' },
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
 * The colour for a part of a sentence (see roles), or undefined where it stays plain: colouring is off in Settings,
 * or that part is switched off. `on`: whether any colouring is on at all.
 */
export function usePartColor(): { on: boolean; color: (role?: 'doing' | 'who' | 'count' | 'thing') => string | undefined } {
  const { settings } = useApp();
  const colors = useColors();
  const on = settings.colourParts !== false;
  const plain = settings.plainParts ?? [];
  return { on, color: (role) => (on && role && !plain.includes(role) ? colors.roles[role] : undefined) };
}
