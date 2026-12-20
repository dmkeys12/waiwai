import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { makeStyles } from '@/state/theme';
import { Screen } from '@/components/ui';
import { onSpeech } from '@/audio/speech';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';

/**
 * A try-out of Grandma talking (not linked from the app: open /talk-test). Her picture stays as it is; only her
 * mouth (four shapes, drawn by AI from her own face: art-test/talk) and her closed eyes are laid over it.
 * The mouth follows how loud her recording is, twenty times a second.
 */

const PORTRAIT = require('../../assets/world/grandma/grandma-calm.webp');
const SRC = { w: 1024, h: 1536 };
/** The part of the picture shown: her head and shoulders */
const VIEW = { x: 230, y: 160, w: 600, h: 640 };

type Shape = 'small' | 'aa' | 'oo' | 'ee';
const MOUTH_BOX = [442, 434, 176, 136] as const;
const EYES_BOX = [358, 296, 306, 128] as const;
const MOUTHS: Record<Shape, number> = {
  small: require('../../assets/world/alive/grandma-calm-small.webp'),
  aa: require('../../assets/world/alive/grandma-calm-aa.webp'),
  oo: require('../../assets/world/alive/grandma-calm-oo.webp'),
  ee: require('../../assets/world/alive/grandma-calm-ee.webp'),
};
const BLINK = require('../../assets/world/alive/grandma-calm-blink.webp');

/** Her lines, and how loud each recording is twenty times a second (0 to 9; measured with ffmpeg) */
const LINES: { text: string; english: string; levels: string }[] = [
  { text: '乖孫，你好！', english: 'Hello, my grandchild!', levels: '18961279985000000489756666350000' },
  { text: '你嚟咗喇！嚟睇呢啲，好舊㗎！', english: 'You’re here! Come and look at these, they’re very old!', levels: '08968994788999841100000025324544244332210000011224304332212322221111100000' },
  { text: '你得唔得閒呀？一齊打麻雀啦！', english: 'Are you free? Let’s play mahjong!', levels: '05957688555532234531000000423925638514656953100000' },
  { text: '咁夜都未食？要食飯呀！', english: 'So late and you haven’t eaten? You must eat!', levels: '16789999844238721444100000000450520176666553111000000' },
  { text: '呢個係你爸爸，佢好後生。', english: 'This is your dad, he’s very young here.', levels: '05649989556142213988642110000118615774874116666532210000' },
  { text: '你鍾意唔鍾意食月餅呀？', english: 'Do you like mooncakes?', levels: '059533114873343579851412301212332100000' },
  { text: '你爸爸媽媽好唔好呀？', english: 'How are your mum and dad?', levels: '0089175245485368887425879422335532200000' },
  { text: '你要好好休息呀！', english: 'You must rest well!', levels: '0389975125743465654215133322111000000' },
];

/** Which mouth for how loud she is: shut when quiet, a little open, then one of three open shapes, held a moment each */
function shapeFor(level: number, tick: number, four: boolean, last: Shape | null): Shape | null {
  if (level <= 1) return null;
  if (!four) return level <= 3 ? null : 'aa';
  if (level <= 4) return 'small';
  if (level >= 8) return 'aa';
  // keep an open shape for two ticks so it doesn't flicker; then change it now and then
  if (last && last !== 'small' && tick % 2 === 1) return last;
  const r = ((tick * 2654435761) >>> 0) % 100;
  return r < 65 ? 'aa' : r < 85 ? 'ee' : 'oo';
}

export default function TalkTest() {
  const styles = useStyles();
  const goBack = useGoBack();
  const { speak } = useApp();
  const { width } = useWindowDimensions();
  const [shape, setShape] = useState<Shape | null>(null);
  const [blink, setBlink] = useState(false);
  const [four, setFour] = useState(true);
  const [held, setHeld] = useState<Shape | 'blink' | null>(null);
  const [saying, setSaying] = useState<number | null>(null);
  const fourRef = useRef(four);
  useEffect(() => {
    fourRef.current = four;
  }, [four]);
  const levelsRef = useRef<string | null>(null);

  // she blinks every few seconds, sometimes twice
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(
        () => {
          setBlink(true);
          timer = setTimeout(() => {
            setBlink(false);
            if (Math.random() < 0.18) timer = setTimeout(() => (setBlink(true), (timer = setTimeout(() => (setBlink(false), next()), 110))), 160);
            else next();
          }, 120);
        },
        2200 + Math.random() * 3600,
      );
    };
    next();
    return () => clearTimeout(timer);
  }, []);

  // her mouth follows the recording while she's speaking
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const off = onSpeech((s) => {
      clearInterval(timer);
      if (!s || s.who !== 'grandma' || !levelsRef.current) return setShape(null);
      const levels = levelsRef.current;
      const from = Date.now();
      let last: Shape | null = null;
      timer = setInterval(() => {
        const i = Math.floor(((Date.now() - from) / 1000) * 20 * s.rate);
        last = shapeFor(Number(levels[i] ?? 0), i, fourRef.current, last);
        setShape(last);
      }, 50);
    });
    return () => {
      off();
      clearInterval(timer);
    };
  }, []);

  const say = (i: number) => {
    levelsRef.current = LINES[i].levels;
    setHeld(null);
    setSaying(i);
    speak(LINES[i].text, { who: 'grandma', onDone: () => setSaying(null) });
  };

  const w = Math.min(width - 32, 420);
  const k = w / VIEW.w;
  const at = (box: readonly [number, number, number, number]) => ({ position: 'absolute' as const, left: (box[0] - VIEW.x) * k, top: (box[1] - VIEW.y) * k, width: box[2] * k, height: box[3] * k });
  const mouthNow = held && held !== 'blink' ? held : shape;
  const eyesShut = held === 'blink' || (held === null && blink);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page}>
        <Pressable onPress={goBack} accessibilityRole="button">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Grandma talking (test)</Text>
        <Text style={styles.note}>Her picture never changes: only her mouth and eyes are laid over it. Tap a line to hear her say it.</Text>
        <View style={[styles.frame, { width: w, height: VIEW.h * k }]}>
          <Image source={PORTRAIT} style={{ position: 'absolute', left: -VIEW.x * k, top: -VIEW.y * k, width: SRC.w * k, height: SRC.h * k }} contentFit="fill" />
          {/* every piece is always there (so none has to load mid-word); only the one in use shows */}
          {(Object.keys(MOUTHS) as Shape[]).map((m) => (
            <Image key={m} source={MOUTHS[m]} style={[at(MOUTH_BOX), { opacity: mouthNow === m ? 1 : 0 }]} contentFit="fill" />
          ))}
          <Image source={BLINK} style={[at(EYES_BOX), { opacity: eyesShut ? 1 : 0 }]} contentFit="fill" />
        </View>
        <View style={styles.row}>
          {[true, false].map((f) => (
            <Pressable key={String(f)} onPress={() => setFour(f)} style={[styles.chip, four === f && styles.chipOn]}>
              <Text style={[styles.chipText, four === f && styles.chipTextOn]}>{f ? '4 mouth shapes' : '2 (open / shut)'}</Text>
            </Pressable>
          ))}
        </View>
        {LINES.map((l, i) => (
          <Pressable key={l.text} onPress={() => say(i)} style={[styles.line, saying === i && styles.lineOn]} accessibilityRole="button">
            <Text style={styles.lineText}>{l.text}</Text>
            <Text style={styles.lineEnglish}>{l.english}</Text>
          </Pressable>
        ))}
        <Text style={styles.sub}>Hold one frame to look at it</Text>
        <View style={styles.row}>
          {([null, 'small', 'aa', 'oo', 'ee', 'blink'] as const).map((h) => (
            <Pressable key={String(h)} onPress={() => setHeld(h)} style={[styles.chip, held === h && styles.chipOn]}>
              <Text style={[styles.chipText, held === h && styles.chipTextOn]}>{h ?? 'live'}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
  page: { padding: 16, gap: 10, alignItems: 'center' },
  back: { fontSize: 16, color: c.primaryText, alignSelf: 'flex-start' },
  title: { fontSize: 20, fontWeight: '700', color: c.text },
  note: { fontSize: 13, color: c.muted, textAlign: 'center', maxWidth: 420 },
  frame: { overflow: 'hidden', borderRadius: 16, backgroundColor: '#f4ead8' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderWidth: 1, borderColor: c.border },
  chipOn: { backgroundColor: c.primary, borderColor: c.primary },
  chipText: { fontSize: 13, color: c.primaryText },
  chipTextOn: { color: '#fff' },
  line: { width: '100%', maxWidth: 420, padding: 10, borderRadius: 12, backgroundColor: c.card, borderWidth: 1, borderColor: c.border },
  lineOn: { borderColor: c.gold, backgroundColor: c.noteBg },
  lineText: { fontSize: 17, color: c.text },
  lineEnglish: { fontSize: 12, color: c.muted },
  sub: { fontSize: 13, color: c.muted, marginTop: 6 },
  }),
);
