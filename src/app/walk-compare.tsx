import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gait, Puppet, RigName, SheetName, SpriteWalker } from '@/features/world/components/Puppet';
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
  const [rig, setRig] = useState<RigName>('drawn');
  const [sheet, setSheet] = useState<SheetName>('paint');
  const [width, setWidth] = useState(0);
  // run & turn: run for a while, slow down, turn round, run back, again and again
  const [turning, setTurning] = useState(false);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [braking, setBraking] = useState(false);
  useEffect(() => {
    if (!turning) return;
    const s = slow ? 4 : 1;
    let timer: ReturnType<typeof setTimeout>;
    const lap = () => {
      timer = setTimeout(() => {
        setBraking(true);
        timer = setTimeout(() => {
          setFacing((f) => (f === 1 ? -1 : 1));
          timer = setTimeout(() => {
            setBraking(false);
            lap();
          }, 380 * s);
        }, 260 * s);
      }, 2200 * s);
    };
    lap();
    return () => clearTimeout(timer);
  }, [turning, slow]);
  const shown: Gait = turning ? 'run' : gait;
  // the puppets slow almost to a stop to turn; A has no way to, so it flips while running
  const puppetGait: Gait = turning && braking ? 'stand' : shown;
  const face = turning ? facing : 1;
  const half = width / 2 - 6;
  const tall = small ? 80 : Math.min(330, half * 1.75);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8, paddingBottom: insets.bottom }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width - 24)}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={styles.round}>
          <Text style={styles.roundText}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Walk test</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 12, gap: 12, paddingBottom: 24 }}>
        {width > 0 && (
          <View style={styles.stages}>
            <Stage
              key={sheet}
              width={half}
              tall={tall}
              label={sheet === 'blur' ? 'A3 + leg blur' : sheet === 'paint' ? 'A3 · 12 painted-over frames' : sheet === 'twelve' ? 'A2 · 12 AI-drawn frames' : 'A · First 8 frames'}
              note={sheet === 'blur' ? 'The same twelve, legs smeared along their movement' : sheet === 'paint' ? 'Each drawn over the puppet, so the legs move evenly' : sheet === 'twelve' ? 'Each drawn from a set pose; its own standing picture' : 'Drawn from a description of a walk'}>
              {(onMove) => <SpriteWalker sheet={sheet} gait={shown} facing={face} height={tall * (420 / 400)} slow={slow ? 4 : 1} onMove={onMove} />}
            </Stage>
            <Stage
              key={rig}
              width={half}
              tall={tall}
              label={rig === 'drawn' ? 'C · Puppet cut from A' : 'B · First puppet'}
              note={rig === 'drawn' ? 'Pieces cut from one of A’s pictures; joints turn' : 'Pieces drawn separately by AI'}>
              {(onMove) => <Puppet rig={rig} gait={puppetGait} facing={face} height={rig === 'drawn' ? tall * (420 / 400) : tall * (480 / 470)} slow={slow ? 4 : 1} onMove={onMove} />}
            </Stage>
          </View>
        )}
        <View style={styles.row}>
          {(['stand', 'walk', 'run'] as const).map((g) => (
            <Pressable
              key={g}
              accessibilityRole="button"
              onPress={() => {
                setGait(g);
                setTurning(false);
                setFacing(1);
              }}
              style={[styles.chip, !turning && gait === g && styles.chipOn]}>
              <Text style={[styles.chipText, !turning && gait === g && styles.chipTextOn]}>{g === 'stand' ? 'Stand' : g === 'walk' ? 'Walk' : 'Run'}</Text>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" onPress={() => setTurning(true)} style={[styles.chip, turning && styles.chipOn]}>
            <Text style={[styles.chipText, turning && styles.chipTextOn]}>Run & turn</Text>
          </Pressable>
        </View>
        <View style={styles.row}>
          {(['paint', 'blur', 'twelve', 'first'] as const).map((r) => (
            <Pressable key={r} accessibilityRole="button" onPress={() => setSheet(r)} style={[styles.chip, sheet === r && styles.chipOn]}>
              <Text style={[styles.chipText, sheet === r && styles.chipTextOn]}>{r === 'blur' ? 'A3 + blur' : r === 'paint' ? 'A3 · painted' : r === 'twelve' ? 'A2 · 12 frames' : 'A · first 8'}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          {(['drawn', 'paper'] as const).map((r) => (
            <Pressable key={r} accessibilityRole="button" onPress={() => setRig(r)} style={[styles.chip, rig === r && styles.chipOn]}>
              <Text style={[styles.chipText, rig === r && styles.chipTextOn]}>{r === 'drawn' ? 'C · cut from A' : 'B · first puppet'}</Text>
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
          A, A2 and A3 only have a walk: their &ldquo;run&rdquo; is the same pictures played faster. A2&rsquo;s twelve were each drawn from a pose worked out like the puppet&rsquo;s, so no moment of the stride is missing, and it stands still in a picture of its own. A3&rsquo;s twelve were each drawn over the puppet at that moment, so the legs move evenly and the planted foot stays put; its head is held to a steady path. &ldquo;A3 + blur&rdquo; smears the legs a little along the way they move, like a camera would. The puppets ease between standing, walking and running, and their
          feet stay put on the ground as they step. C is cut out of one of A&rsquo;s pictures, so it keeps that drawing&rsquo;s shape. In Run &amp; turn, A flips round on the spot
          (it has no pictures of turning); the puppets slow down and turn like a sheet of paper. A real turn, through facing you, would need a few more drawings.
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
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#DDD6F0' },
  chipOn: { backgroundColor: '#3a3355', borderColor: '#3a3355' },
  chipText: { fontSize: 14, fontWeight: '700', color: '#3a3355' },
  chipTextOn: { color: '#fff' },
  help: { fontSize: 13, color: '#6b6585', lineHeight: 19 },
});
