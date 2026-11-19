/**
 * App name and look in one place. To rename the app, change APP_NAME here
 * and "name" in app.json (the name under the icon on the phone).
 */
export const APP_NAME = 'GongGong';
export const TAGLINE = 'Cantonese, one small bite at a time';

export const colors = {
  bg: '#FFF8F0',
  card: '#FFFFFF',
  text: '#1F2A2E',
  muted: '#6B7A80',
  border: '#E8DFD3',
  primary: '#0E8C7F',
  primaryDark: '#0A6B61',
  primarySoft: '#DDF2EF',
  accent: '#D9483B',
  gold: '#E9A21B',
  correct: '#1E8E5A',
  correctBg: '#DFF5EA',
  wrong: '#C0392B',
  wrongBg: '#FDE6E3',
  locked: '#CFC7BC',
} as const;

export const radius = { sm: 10, md: 16, lg: 24 } as const;

/** Content never stretches wider than this, so it looks good on an unfolded Fold, tablets and desktop */
export const MAX_CONTENT_WIDTH = 640;
