import { Tabs } from 'expo-router';
import { BookIcon, ChatIcon, MapIcon } from '@/components/TabIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/state/theme';

export default function TabsLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.muted,
        // Taller than the default so the labels aren't clipped (the default bar is 49pt)
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingTop: 4,
          paddingBottom: 4 + insets.bottom,
        },
        tabBarItemStyle: { height: 56, paddingTop: 0, paddingBottom: 0 },
        tabBarLabelStyle: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Learn',
          tabBarAccessibilityLabel: 'Learn: structured lessons',
          tabBarIcon: ({ color }) => <BookIcon color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="world"
        options={{
          title: 'World',
          tabBarAccessibilityLabel: 'World: practise real-life conversations',
          tabBarIcon: ({ color }) => <MapIcon color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarAccessibilityLabel: 'Chat: longer conversations',
          tabBarIcon: ({ color }) => <ChatIcon color={String(color)} />,
        }}
      />
    </Tabs>
  );
}
