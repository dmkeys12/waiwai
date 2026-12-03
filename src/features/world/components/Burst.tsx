import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { NATIVE } from './anim';

const COLORS = ['#E9A21B', '#D9483B', '#13A08F', '#F0A04B', '#9ED3E6'];

/** A one-off ring of sparkles that flies outward and fades (success effect). */
export function Burst({ reduced, count = 12, radius = 110, colors = COLORS }: { reduced: boolean; count?: number; radius?: number; colors?: string[] }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (reduced) return;
    Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [v, reduced]);
  if (reduced) return null;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = radius * (0.75 + (i % 3) * 0.12);
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: i % 2 ? 10 : 7,
              height: i % 2 ? 10 : 7,
              borderRadius: 2,
              backgroundColor: colors[i % colors.length],
              opacity: v.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * dist] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * dist] }) },
                { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i % 2 ? 180 : -180}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
