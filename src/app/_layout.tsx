import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/config/brand';
import { validateContent } from '@/content';
import { AppStateProvider, useApp } from '@/state/AppState';

function Gate() {
  const { ready } = useApp();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}

export default function RootLayout() {
  useEffect(() => {
    if (__DEV__) {
      const problems = validateContent();
      if (problems.length) console.warn('Content problems:\n' + problems.join('\n'));
    }
  }, []);

  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar style="dark" />
        <Gate />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
