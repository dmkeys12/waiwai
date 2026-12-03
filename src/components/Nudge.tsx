import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from '@/components/ui';
import { MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { NATIVE, useReducedMotion } from '@/features/world/components/anim';
import { makeStyles } from '@/state/theme';

export interface NudgeItem {
  /** Stable id: once closed, a nudge with this key never comes back (e.g. "mission:cafe-say-hello") */
  key: string;
  icon: string;
  heading: string;
  title: string;
  body?: string;
  action: string;
  onAction: () => void;
  /** A second, quieter choice beside the action (e.g. "Not yet"); it closes the card like ✕ does */
  later?: string;
}

const STORE_KEY = 'gonggong:v1:local:dismissedNudges';

/** Which nudges the learner has closed (kept on the device) */
export function useDismissedNudges(): [Set<string> | null, (key: string) => void] {
  const [dismissed, setDismissed] = useState<Set<string> | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then((raw) => setDismissed(new Set(raw ? (JSON.parse(raw) as string[]) : [])))
      .catch(() => setDismissed(new Set()));
  }, []);
  const dismiss = (key: string) => {
    setDismissed((prev) => {
      const next = new Set(prev ?? []);
      next.add(key);
      AsyncStorage.setItem(STORE_KEY, JSON.stringify([...next])).catch(() => {});
      return next;
    });
  };
  return [dismissed, dismiss];
}

/**
 * A small card that slides in from the right, just above the tab bar, with an action and a close button.
 * Used for "you're ready for…" moments, so they don't push the page's own content down.
 */
export function Nudge({ item, onClose }: { item: NudgeItem; onClose: () => void }) {
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [x] = useState(() => new Animated.Value(1));

  useEffect(() => {
    x.setValue(1);
    Animated.timing(x, {
      toValue: 0,
      duration: reduced ? 0 : 380,
      delay: reduced ? 0 : 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start();
  }, [item.key, reduced, x]);

  const slideOut = (then: () => void) => {
    Animated.timing(x, { toValue: 1, duration: reduced ? 0 : 220, easing: Easing.in(Easing.cubic), useNativeDriver: NATIVE }).start(then);
  };

  const cardWidth = Math.min(width, MAX_CONTENT_WIDTH) - 24;
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[styles.wrap, { transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, cardWidth + 40] }) }] }]}
    >
      <View style={[styles.card, { width: cardWidth }]}>
        <View style={styles.top}>
          <Text style={styles.icon}>{item.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>{item.heading}</Text>
            <Text style={styles.title}>{item.title}</Text>
            {!!item.body && <Text style={styles.body}>{item.body}</Text>}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={() => slideOut(onClose)} style={styles.close}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>
        {item.later ? (
          <View style={styles.buttons}>
            <Pressable accessibilityRole="button" onPress={() => slideOut(onClose)} style={({ pressed }) => [styles.later, pressed && { opacity: 0.6 }]}>
              <Text style={styles.laterText}>{item.later}</Text>
            </Pressable>
            <View style={{ flex: 1 }}>
              <Button label={item.action} onPress={() => slideOut(item.onAction)} />
            </View>
          </View>
        ) : (
          <Button label={item.action} onPress={() => slideOut(item.onAction)} />
        )}
      </View>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    wrap: { position: 'absolute', right: 12, bottom: 12, alignItems: 'flex-end' },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 2,
      borderColor: colors.primary,
      padding: 14,
      gap: 12,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    top: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
    icon: { fontSize: 30 },
    heading: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, color: colors.primaryText, textTransform: 'uppercase' },
    title: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 2 },
    body: { fontSize: 14, lineHeight: 20, color: colors.muted, marginTop: 2 },
    close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    buttons: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    later: { paddingHorizontal: 14, paddingVertical: 12 },
    laterText: { fontSize: 16, fontWeight: '700', color: colors.muted },
    closeText: { fontSize: 18, color: colors.muted, fontWeight: '700' },
  }),
);
