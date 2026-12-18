import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { validateContent } from '@/content';
import { CONVERSATIONS } from '@/features/chat/data';
import { EXAMPLE_SLOTS, personalise } from '@/features/chat/engine/personalise';
import { validateConversation } from '@/features/chat/engine/validateConversation';
import { MISSIONS } from '@/features/world/data/missions';
import { validateMission } from '@/features/world/engine/validateMission';
import { AccountProvider } from '@/state/Account';
import { afterSwitch, AppStateProvider, useApp } from '@/state/AppState';
import { BreakdownProvider } from '@/components/WordBreakdown';
import { Milestones } from '@/components/Milestones';
import { UpdateBanner } from '@/components/UpdateBanner';
import { useColors } from '@/state/theme';

function Gate() {
  const colors = useColors();
  const { ready } = useApp();
  // back to where a language switch was made, once the new language's screens are up
  useEffect(() => {
    if (!ready || !afterSwitch.path) return;
    const path = afterSwitch.path;
    afterSwitch.path = null;
    const t = setTimeout(() => router.replace(path as never), 0);
    return () => clearTimeout(t);
  }, [ready]);
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={colors.scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        {/* a lesson rises up like a sheet and drops back down when you close it: a focus mode you step into */}
        <Stack.Screen name="lesson/[id]" options={{ animation: 'slide_from_bottom', gestureDirection: 'vertical' }} />
        {/* going inside a place, and from there into a conversation, the picture stays put: only what's under it changes */}
        <Stack.Screen name="place/[id]" options={{ animation: 'fade' }} />
        <Stack.Screen name="mission/[id]" options={{ animation: 'fade' }} />
        {/* the Chat tab's glass rises to hold it (see ChatGlass), so no slide; and the Chat tab stays behind it, so
            nothing blinks while its copy of the painting comes up */}
        <Stack.Screen
          name="chat/[id]"
          options={Platform.OS === 'web' ? { animation: 'none', presentation: 'transparentModal', contentStyle: { backgroundColor: 'transparent' } } : { animation: 'none' }}
        />
        <Stack.Screen name="account" options={{ animation: 'slide_from_bottom', gestureDirection: 'vertical' }} />
        <Stack.Screen name="leaderboard" />
        <Stack.Screen name="player/[name]" />
      </Stack>
      {/* first lesson, new section badges and can-do goals, celebrated once */}
      <Milestones />
      {/* phone app: a downloaded new version offers a restart */}
      <UpdateBanner />
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    if (__DEV__) {
      const problems = [...validateContent(), ...MISSIONS.flatMap(validateMission), ...CONVERSATIONS.flatMap((c) => validateConversation(personalise(c, EXAMPLE_SLOTS)))];
      if (problems.length) console.warn('Content problems:\n' + problems.join('\n'));
    }
  }, []);

  return (
    <SafeAreaProvider>
      <AppStateProvider>
        {/* tap a line of Cantonese anywhere for its word-by-word breakdown */}
        {/* signed in: progress is kept saved to the account */}
        <AccountProvider>
          <BreakdownProvider>
            <Gate />
          </BreakdownProvider>
        </AccountProvider>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
