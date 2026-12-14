import { Image } from 'expo-image';
import { useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gait, Puppet, SpriteWalker } from '@/features/world/components/Puppet';
import { useGoBack } from '@/navigation';

/**
 * Two ways of making you walk, side by side (not linked from the app: open /walk-compare):
 * A, eight pictures drawn by AI and flicked through; B, a cut-out puppet whose joints turn, worked out every frame.
 */

const STREET = require('../../assets/world/street-neighbourhood-front.webp');
const STREET_W = 1870;
const STREET_H = 887;
/** Where people's feet are in the street picture, and how tall they stand there */
const FEET = 690;
const PERSON = 122;

export default function WalkCompare() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const [gait, setGait] = useState<Gait>('walk');
  const [slow, setSlow] = useState(false);
  const [small, setSmall] = useState(false);
  const [width, setWidth] = useState(0);
  const half = width / 2 - 6;
  const tall = small ? 80 : Math.min(330, half * 1.75);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8, paddingBottom: insets.bottom }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width - 24)}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={styles.round}>
          <Text style={styles.roundText}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Walk test: A or B?</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 12, gap: 12, paddingBottom: 24 }}>
        {width > 0 && (
          <View style={styles.stages}>
            <Stage width={half} tall={tall} label="A · 8 AI-drawn frames" note="A new sheet per action and per person">
              {(onMove) => <SpriteWalker gait={gait} height={tall * (420 / 400)} slow={slow ? 4 : 1} onMove={onMove} />}
            </Stage>
            <Stage width={half} tall={tall} label="B · Cut-out puppet" note="Joints turn; walk, run and stop from one set of pieces">
              {(onMove) => <Puppet gait={gait} height={tall * (480 / 470)} slow={slow ? 4 : 1} onMove={onMove} />}
            </Stage>
          </View>
        )}
        <View style={styles.row}>
          {(['stand', 'walk', 'run'] as const).map((g) => (
            <Pressable key={g} accessibilityRole="button" onPress={() => setGait(g)} style={[styles.chip, gait === g && styles.chipOn]}>
              <Text style={[styles.chipText, gait === g && styles.chipTextOn]}>{g === 'stand' ? 'Stand' : g === 'walk' ? 'Walk' : 'Run'}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" onPress={() => setSlow(!slow)} style={[styles.chip, slow && styles.chipOn]}>
            <Text style={[styles.chipText, slow && styles.chipTextOn]}>Slow motion</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setSmall(!small)} style={[styles.chip, small && styles.chipOn]}>
            <Text style={[styles.chipText, small && styles.chipTextOn]}>Street size</Text>
          </Pressable>
        </View>
        <Text style={styles.help}>
          A only has a walk: its &ldquo;run&rdquo; is the same eight pictures played faster. B eases between standing, walking and running, and its feet stay put on
          the ground as it steps. Both are rough first goes from the same drawing of you.
        </Text>
      </ScrollView>
    </View>
  );
}

/** A window onto the street, which slides along under whoever is walking in it */
function Stage({ width, tall, label, note, children }: { width: number; tall: number; label: string; note: string; children: (onMove: (dx: number) => void) => React.ReactNode }) {
  const k = tall / PERSON;
  const height = tall + 70;
  const streetW = STREET_W * k;
  const [x] = useState(() => new Animated.Value(0));
  // how far along the street is, kept in here rather than in React: it changes every frame
  const [slide] = useState(() => {
    let at = -600;
    return (dx: number, w: number) => {
      at = (((at + dx) % w) - w) % w;
      x.setValue(at);
    };
  });
  const onMove = (dx: number) => slide(dx, streetW);
  const ground = height - 26;
  return (
    <View style={{ width, gap: 4 }}>
      <View style={{ width, height, overflow: 'hidden', borderRadius: 14, backgroundColor: '#C9C3EC' }}>
        {[0, 1].map((i) => (
          <Animated.View key={i} style={{ position: 'absolute', left: i * streetW, top: ground - FEET * k, width: streetW, height: STREET_H * k, transform: [{ translateX: x }] }}>
            <Image source={STREET} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
          </Animated.View>
        ))}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 26, alignItems: 'center' }}>{children(onMove)}</View>
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F4F1FA' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingBottom: 10 },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 20, color: '#3a3355', fontWeight: '700' },
  title: { fontSize: 18, fontWeight: '700', color: '#3a3355' },
  stages: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 14, fontWeight: '700', color: '#3a3355' },
  note: { fontSize: 12, color: '#6b6585' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  chip: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#DDD6F0' },
  chipOn: { backgroundColor: '#3a3355', borderColor: '#3a3355' },
  chipText: { fontSize: 14, fontWeight: '700', color: '#3a3355' },
  chipTextOn: { color: '#fff' },
  help: { fontSize: 13, color: '#6b6585', lineHeight: 19 },
});
