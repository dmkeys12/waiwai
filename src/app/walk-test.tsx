import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WalkStreet } from '@/features/world/components/WalkStreet';
import { lang } from '@/languages';
import { useGoBack } from '@/navigation';

/** A try-out of walking along the street, rather than scrolling it (not linked from the app: open /walk-test) */
export default function WalkTest() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, backgroundColor: '#AFB9EE' }}>
      {lang().id === 'yue' ? <WalkStreet onBack={goBack} /> : <Text style={{ margin: 24, fontSize: 16 }}>The walking try-out is on the Cantonese street for now: switch language to Cantonese to try it.</Text>}
    </View>
  );
}
