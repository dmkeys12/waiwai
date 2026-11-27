import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { validateContent } from '@/content';
import { CONVERSATIONS } from '@/features/chat/data';
import { EXAMPLE_SLOTS, personalise } from '@/features/chat/engine/personalise';
import { validateConversation } from '@/features/chat/engine/validateConversation';
import { MISSIONS } from '@/features/world/data/missions';
import { validateMission } from '@/features/world/engine/validateMission';
import { AppStateProvider, useApp } from '@/state/AppState';
import { BreakdownProvider } from '@/components/WordBreakdown';
import { Milestones } from '@/components/Milestones';
import { useColors } from '@/state/theme';

function Gate() {
  const colors = useColors();
  const { ready } = useApp();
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
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
      {/* first lesson, new section badges and can-do goals, celebrated once */}
      <Milestones />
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
        <BreakdownProvider>
          <Gate />
        </BreakdownProvider>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
