import { Image } from 'expo-image';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { sceneOf } from './DaySky';

/** Morning, afternoon, sunset or night (0–3), by the clock */
export function timeOfDay(now = new Date()): number {
  const h = now.getHours() + now.getMinutes() / 60;
  if (h >= 5 && h < 10.5) return 0;
  if (h >= 10.5 && h < 16.5) return 1;
  if (h >= 16.5 && h < 19) return 2;
  return 3;
}

/** The interesting end of a section's painting: its buildings and street, with some sky above */
export function SceneBanner({ sectionId, time, width, height, children }: { sectionId: string; time: number; width: number; height: number; children?: ReactNode }) {
  const part = sceneOf(sectionId).times[time];
  return (
    <View style={{ width, height, backgroundColor: part.sky, overflow: 'hidden' }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden importantForAccessibility="no-hide-descendants">
        <Image source={part.image} style={{ position: 'absolute', left: 0, bottom: 0, width, height: width * 1.5 }} contentFit="fill" accessible={false} />
      </View>
      {children}
    </View>
  );
}
