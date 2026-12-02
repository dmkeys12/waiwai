import { ReactNode } from 'react';
import { DARK, PaletteContext } from '@/state/theme';
import { SCENES } from '../data/scenes';
import { useNight } from './useNight';

/** After dark, a room that's painted dark has a dark page under it, even in the light theme */
export function NightPalette({ locationId, daytime, children }: { locationId: string; daytime?: boolean; children: ReactNode }) {
  const [night] = useNight();
  const dark = night && !daytime && !!SCENES[locationId]?.night;
  return <PaletteContext.Provider value={dark ? DARK : null}>{children}</PaletteContext.Provider>;
}
