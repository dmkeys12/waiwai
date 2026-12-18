import * as Updates from 'expo-updates';
import { useEffect, useRef } from 'react';
import { AppState, Platform, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/state/theme';

// Phone app only: a new version published with `eas update` downloads quietly in the background
// (on launch, and whenever the app comes back to the front). When it's ready, a small bar offers to
// restart into it now; otherwise it's used the next time the app is opened. Offline, nothing happens.
function Banner() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isUpdatePending } = Updates.useUpdates();
  const busy = useRef(false);

  useEffect(() => {
    const look = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        const found = await Updates.checkForUpdateAsync();
        if (found.isAvailable) await Updates.fetchUpdateAsync();
      } catch {
        // no internet, or the server can't be reached: try again next time
      } finally {
        busy.current = false;
      }
    };
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') look();
    });
    return () => sub.remove();
  }, []);

  if (!isUpdatePending) return null;
  return (
    <Pressable
      onPress={() => Updates.reloadAsync()}
      accessibilityRole="button"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: insets.bottom + 72,
        backgroundColor: colors.primary,
        borderRadius: 14,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: colors.primaryText, fontWeight: '700' }}>A new version of WaiWai is ready · Tap to restart</Text>
    </Pressable>
  );
}

export function UpdateBanner() {
  if (Platform.OS === 'web' || !Updates.isEnabled) return null;
  return <Banner />;
}
