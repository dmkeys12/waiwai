import { Redirect, Tabs } from 'expo-router';
import { ComponentProps, ReactNode, useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { BookIcon, ChatIcon, MapIcon, YouIcon } from '@/components/TabIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR } from '@/features/chat/components/ChatScenery';
import { EASE_OUT, EASE_POP } from '@/components/motion';
import { NATIVE, useReducedMotion } from '@/features/world/components/anim';
import { reviewWordIds } from '@/engine/review';
import { CONVERSATIONS } from '@/features/chat/data';
import { localDate, refreshQueue } from '@/features/chat/engine/refresh';
import { useApp } from '@/state/AppState';
import { useColors } from '@/state/theme';

type TabOptions = Exclude<ComponentProps<typeof Tabs>['screenOptions'], undefined | ((...args: never[]) => unknown)>;

/**
 * Switching tabs: the page you're going to slides in from the side it's on in the tab bar, as the one
 * you're leaving slips away to the other, so it's clear which way you've moved.
 */
const SLIDE: TabOptions = {
  animation: 'shift',
  transitionSpec: { animation: 'timing', config: { duration: 260, easing: EASE_OUT } },
  sceneStyleInterpolator: ({ current }) => ({
    sceneStyle: {
      opacity: current.progress.interpolate({ inputRange: [-1, -0.6, 0, 0.6, 1], outputRange: [0, 0, 1, 0, 0] }),
      transform: [{ translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-90, 0, 90] }) }],
    },
  }),
};

export default function TabsLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { settings, progress, world, chat, chatLockedBy } = useApp();
  // a brand-new learner meets WaiWai first; anyone who's already started skips the welcome
  const started = Object.keys(progress.lessons).length > 0 || Object.keys(world.missions).length > 0 || Object.keys(chat.conversations).length > 0;
  if (!settings.onboarded && !started) return <Redirect href="/welcome" />;
  const due = reviewWordIds(progress).length + refreshQueue(chat.conversations, CONVERSATIONS.filter((c) => !chatLockedBy(c)).map((c) => c.id), localDate()).ready.length;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        ...(reduced ? { animation: 'none' as const } : SLIDE),
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.muted,
        // Taller than the default so the labels aren't clipped (the default bar is 49pt)
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: TAB_BAR + insets.bottom,
          paddingTop: 4,
          paddingBottom: 4 + insets.bottom,
        },
        // always under its icon (wide screens would put it beside, spilling out of the highlight)
        tabBarLabelPosition: 'below-icon',
        tabBarItemStyle: { height: 56, paddingTop: 0, paddingBottom: 0 },
        tabBarLabelStyle: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Learn',
          tabBarAccessibilityLabel: 'Learn: structured lessons',
          tabBarIcon: ({ color, focused }) => <TabPill focused={focused}><BookIcon color={String(color)} /></TabPill>,
        }}
      />
      <Tabs.Screen
        name="world"
        options={{
          title: 'World',
          tabBarAccessibilityLabel: 'World: practise real-life conversations',
          tabBarIcon: ({ color, focused }) => <TabPill focused={focused}><MapIcon color={String(color)} /></TabPill>,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarAccessibilityLabel: 'Chat: longer conversations',
          tabBarIcon: ({ color, focused }) => <TabPill focused={focused}><ChatIcon color={String(color)} /></TabPill>,
        }}
      />
      <Tabs.Screen
        name="you"
        options={{
          title: 'You',
          tabBarAccessibilityLabel: `You: your progress and reviews${due ? `, ${due} to review` : ''}`,
          tabBarIcon: ({ color, focused }) => <TabPill focused={focused}><YouIcon color={String(color)} /></TabPill>,
          // words and chats due for review, so they're not forgotten now the app opens on Learn
          tabBarBadge: due ? (due > 99 ? '99+' : due) : undefined,
          tabBarBadgeStyle: { backgroundColor: '#D9661F', color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
        }}
      />
    </Tabs>
  );
}

/**
 * The selected tab's icon sits on a soft teal pill, so where you are doesn't rely on colour alone. The pill
 * grows out from the middle when you pick a tab, and the icon gives a small bounce.
 */
function TabPill({ focused, children }: { focused: boolean; children: ReactNode }) {
  const colors = useColors();
  const reduced = useReducedMotion();
  const [on] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    if (reduced) {
      on.setValue(focused ? 1 : 0);
      return;
    }
    const a = Animated.timing(on, { toValue: focused ? 1 : 0, duration: focused ? 320 : 160, easing: focused ? EASE_POP : EASE_OUT, useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [focused, reduced, on]);
  return (
    <View style={{ paddingHorizontal: 18, paddingVertical: 3 }}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          borderRadius: 14,
          backgroundColor: `${colors.primary}33`,
          opacity: on.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [{ scaleX: on.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
        }}
      />
      <Animated.View style={{ transform: [{ scale: on.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>{children}</Animated.View>
    </View>
  );
}
