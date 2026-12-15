import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

/** How close you see World's streets, chosen with its + and − buttons, and kept on this phone */
const KEY = 'gonggong:v1:local:worldZoom';
/** From furthest out to closest in: 1 is as it was first drawn */
export const ZOOMS = [0.75, 0.85, 1, 1.15, 1.3, 1.5];

let saved: number | null = null;
const loading = AsyncStorage.getItem(KEY)
  .then((v) => {
    const n = Number(v);
    if (v != null && ZOOMS.includes(n)) saved = n;
  })
  .catch(() => {});

/** The zoom, and steps closer (+1) or further out (−1) */
export function useWorldZoom(): [number, (by: 1 | -1) => void] {
  const [zoom, setZoom] = useState(() => saved ?? 1);
  useEffect(() => {
    let on = true;
    void loading.then(() => on && saved != null && setZoom(saved));
    return () => {
      on = false;
    };
  }, []);
  return [
    zoom,
    (by) => {
      const i = ZOOMS.indexOf(zoom);
      const next = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, (i < 0 ? ZOOMS.indexOf(1) : i) + by))];
      saved = next;
      setZoom(next);
      AsyncStorage.setItem(KEY, String(next)).catch(() => {});
    },
  ];
}
