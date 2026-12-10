import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';
import { Screen } from '@/components/ui';
import { clipsFor } from '@/audio/speech';
import { middlePitch, pitchTrack, slicePitch, toneLine, TONE_SHAPES, type PitchTrack } from '@/audio/pitch';
import { canRecordSelf, decodeSound, playSelf, startSelfRecording, type SelfRecorder } from '@/audio/selfRecording';
import { Recognition, useRecognitionEvent } from '@/audio/recognition';
import { listenLangs } from '@/audio/listenLangs';
import { learnReadings, matchSpoken, targetChars } from '@/audio/speechMatch';
import { SpokenFeedback } from '@/components/SpokenFeedback';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Trying out tone lines (not linked from the app: open /tone-test). Pick a word or phrase, then record yourself:
 * your pitch is drawn as a line over the native speaker's, with the shape each tone should take behind them.
 * Each line is measured against that speaker's own middle pitch (over everything they've said here), so a low
 * voice and a high one can be compared. Web only.
 */

const PHRASES: [string, string, string][] = [
  ['一', 'jat1', 'one'],
  ['二', 'ji6', 'two'],
  ['三', 'saam1', 'three'],
  ['四', 'sei3', 'four'],
  ['五', 'ng5', 'five'],
  ['九', 'gau2', 'nine'],
  ['早晨', 'zou2 san4', 'good morning'],
  ['拜拜！', 'baai1 baai3!', 'bye!'],
  ['你好嗎？', 'nei5 hou2 maa3?', 'how are you?'],
  ['多謝你！', 'do1 ze6 nei5!', 'thank you!'],
  ['唔該晒！', 'm4 goi1 saai3!', 'thanks a lot!'],
  ['冇問題！', 'mou5 man6 tai4!', 'no problem!'],
  ['我叫阿明。', 'ngo5 giu3 aa3 ming4.', 'I’m Ah Ming.'],
  ['我要奶茶。', 'ngo5 jiu3 naai5 caa4.', 'I’d like milk tea.'],
];

const syllablesOf = (roman: string) => roman.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);

/** Seconds from the first voiced moment to the last */
const voicedSpan = (t: PitchTrack) => {
  const on = t.times.filter((_, i) => t.hz[i] !== null);
  return on.length > 1 ? on[on.length - 1] - on[0] : 0;
};

const mid = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];

/** While you speak: each slice's pitch, steadied against the last few and put back if it slips an octave */
interface LiveState {
  raw: (number | null)[];
  loud: number;
  start: number | null;
  lastVoiced: number;
}

/** Quiet for this long after speaking ends the recording */
const AUTO_STOP_S = 1.5;

/**
 * The recogniser listens alongside the recording, to show which words it caught. Not on Android: there only one
 * thing can use the microphone at a time, and the recording would leave the recogniser deaf.
 */
const wordsToo = () => typeof navigator !== 'undefined' && !/Android/i.test(navigator.userAgent);

const trackOf = (b: AudioBuffer): PitchTrack => pitchTrack(b.getChannelData(0), b.sampleRate);

/** Semitones shown, above and below the speaker's middle */
const RANGE = 10;
const H = 240;
const PAD_BOTTOM = 26;

export default function ToneTest() {
  const styles = useStyles();
  const colors = useColors();
  const { settings, speak } = useApp();
  const [pick, setPick] = useState(0);
  const [native, setNative] = useState<Record<string, PitchTrack>>({});
  const [mine, setMine] = useState<Record<string, { buffer: AudioBuffer; track: PitchTrack }>>({});
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const [width, setWidth] = useState(320);
  const [guide, setGuide] = useState(true);
  const rec = useRef<SelfRecorder | null>(null);
  /** Drawn as you speak: seconds since your voice started, and its pitch */
  const [live, setLive] = useState<{ sec: number; hz: number | null }[]>([]);
  /** What the recogniser heard: as it goes, then its last word when it's done */
  const [words, setWords] = useState<{ text: string; done: boolean; target: string } | null>(null);
  const listening = useRef(false);
  const liveState = useRef<LiveState>({ raw: [], loud: 0, start: null, lastVoiced: 0 });

  // measure every native recording once, so the speaker's middle pitch is over all of them
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let live = true;
    (async () => {
      const out: Record<string, PitchTrack> = {};
      for (const [t] of PHRASES) {
        const clip = clipsFor(undefined, t)?.[0];
        if (!clip) continue;
        try {
          out[t] = trackOf(await decodeSound(clip));
        } catch {}
      }
      if (live) setNative(out);
    })();
    for (const [t, r] of PHRASES) learnReadings(t, r);
    return () => {
      live = false;
      rec.current?.cancel();
      if (listening.current) Recognition.abort();
    };
  }, []);

  useRecognitionEvent('result', (e) => {
    if (!listening.current) return;
    const text = e.results[0]?.transcript ?? '';
    if (text) setWords((w) => (w ? { ...w, text } : w));
  });
  const heardAll = () => {
    listening.current = false;
    setWords((w) => (w ? { ...w, done: true } : w));
  };
  useRecognitionEvent('end', heardAll);
  useRecognitionEvent('error', heardAll);

  if (Platform.OS !== 'web') {
    return (
      <Screen>
        <Text style={styles.text}>The tone test is for the web version.</Text>
      </Screen>
    );
  }

  const [target, roman, english] = PHRASES[pick];
  const nativeRef = middlePitch(Object.values(native));
  const mineRef = middlePitch(Object.values(mine).map((m) => m.track));
  const theirs = native[target] ? toneLine(native[target], nativeRef) : [];
  const yours = mine[target] ? toneLine(mine[target].track, mineRef) : [];
  // as you speak, everything is drawn in seconds: the native line over its real length, yours growing from the left
  const drawing = recording && live.length > 0;
  const span = native[target] ? voicedSpan(native[target]) || 1 : 1;
  // sized to the last moment of voice, so the quiet after you finish doesn't squash the graph
  const lastSec = live.reduce((m, p) => (p.hz !== null ? p.sec : m), 0);
  const windowSec = Math.max(span * 1.2, lastSec + 0.2);
  const scale = drawing ? span / windowSec : 1;
  const liveRef = mineRef || mid(live.map((p) => p.hz).filter((h): h is number => h !== null)) || 1;
  const liveLine = drawing ? live.map((p) => ({ t: p.sec / windowSec, st: p.hz === null ? null : 12 * Math.log2(p.hz / liveRef) })) : [];
  const sylls = syllablesOf(roman);

  const finish = async () => {
    const r = rec.current;
    if (!r) return;
    rec.current = null;
    setRecording(false);
    // let the recogniser finish its last word
    if (listening.current) Recognition.stop();
    const buffer = await r.stop();
    if (!buffer) return setError('Couldn’t hear the recording. Try again.');
    const track = trackOf(buffer);
    if (!track.hz.some((h) => h !== null)) return setError('No voice found in that. Try again, a little louder.');
    setMine((m) => ({ ...m, [target]: { buffer, track } }));
    setLive([]);
  };

  const record = async () => {
    setError('');
    if (recording) return finish();
    try {
      liveState.current = { raw: [], loud: 0, start: null, lastVoiced: 0 };
      setLive([]);
      rec.current = await startSelfRecording((samples, rate, sec) => {
        const L = liveState.current;
        const { hz, rms } = slicePitch(samples, rate);
        L.loud = Math.max(L.loud, rms);
        const voiced = hz !== null && rms > Math.max(0.01, L.loud * 0.12);
        if (!voiced && L.start === null) return;
        L.start ??= sec;
        if (voiced) L.lastVoiced = sec;
        // stops by itself once you've been quiet for a moment after speaking
        else if (sec - L.lastVoiced > AUTO_STOP_S) {
          void finish();
          return;
        }
        L.raw.push(voiced ? hz : null);
        const heard = L.raw.filter((h): h is number => h !== null);
        const middle = mid(heard);
        const fix = (h: number | null) => (h === null ? null : h > middle * 1.75 ? h / 2 : h < middle * 0.57 ? h * 2 : h);
        const near = L.raw.slice(-3).map(fix).filter((h): h is number => h !== null);
        const point = { sec: sec - L.start, hz: voiced && near.length >= 2 ? mid(near) : null };
        setLive((p) => [...p, point]);
      });
      setRecording(true);
      setWords(null);
      if (wordsToo()) {
        setWords({ text: '', done: false, target });
        listening.current = true;
        Recognition.start({ lang: listenLangs()[0], interimResults: true, maxAlternatives: 5, continuous: false, contextualStrings: [targetChars(target).join('')] });
      }
    } catch (e) {
      setError(`Couldn’t use the microphone (${String(e)})`);
    }
  };

  // drawing: time across, pitch up; lines break where there's no voice
  const plotH = H - PAD_BOTTOM;
  const X = (t: number) => 8 + t * (width - 16);
  const Y = (st: number) => plotH / 2 - (Math.max(-RANGE, Math.min(RANGE, st)) / RANGE) * (plotH / 2 - 8);
  const path = (line: { t: number; st: number | null }[]) => {
    let d = '';
    let pen = false;
    for (const p of line) {
      // no voice, or off the chart (more likely a mistake than a real jump): leave a gap
      if (p.st === null || Math.abs(p.st) > RANGE) {
        pen = false;
        continue;
      }
      d += `${pen ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p.st).toFixed(1)} `;
      pen = true;
    }
    return d;
  };
  // the tone shapes: each syllable's share of the time, levels 1 to 5 as -6 to +6 semitones
  const level = (l: number) => (l - 3) * 3;
  const shapes = sylls.map((s, i) => {
    const tone = s.match(/[1-6]$/)?.[0] ?? '3';
    const [a, b] = TONE_SHAPES[tone];
    const x0 = X((i / sylls.length) * scale) + 6 * scale;
    const x1 = X(((i + 1) / sylls.length) * scale) - 6 * scale;
    return { s, tone, d: `M${x0} ${Y(level(a))} L${x1} ${Y(level(b))}`, mid: (x0 + x1) / 2 };
  });

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 12, paddingVertical: 12 }}>
        <Text style={styles.title}>Tone lines</Text>
        <Text style={styles.text}>
          Pick a word, hear it, then record yourself. Your voice’s pitch is drawn over the native speaker’s: higher on the screen is a higher voice. The grey bands show what each tone should do.
        </Text>
        <View style={styles.row}>
          {PHRASES.map(([t, r], i) => (
            <Pressable
              key={t}
              accessibilityRole="button"
              onPress={() => {
                setPick(i);
                speak(t);
              }}
              style={[styles.chip, i === pick && { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.chipText, i === pick && { color: '#fff' }]}>{t}</Text>
              <Text style={[styles.small, i === pick && { color: '#fff' }]}>{r}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.card} onLayout={(e) => setWidth(e.nativeEvent.layout.width - 24)}>
          <Text style={styles.big}>
            {target} <Text style={styles.muted}>{roman} · {english}</Text>
          </Text>
          <Svg width={width} height={H}>
            {[-5, 0, 5].map((st) => (
              <Line key={st} x1={0} x2={width} y1={Y(st)} y2={Y(st)} stroke={colors.border} strokeWidth={st ? 1 : 1.5} />
            ))}
            {guide &&
              shapes.map((s, i) => <Path key={`g${i}`} d={s.d} stroke={colors.muted} strokeWidth={10} strokeOpacity={0.22} strokeLinecap="round" fill="none" />)}
            {shapes.map((s, i) => (
              <SvgText key={`s${i}`} x={s.mid} y={H - 8} fontSize={12} fill={colors.muted} textAnchor="middle">
                {s.s}
              </SvgText>
            ))}
            {!!theirs.length && <Path d={path(theirs.map((p) => ({ ...p, t: p.t * scale })))} stroke={colors.primary} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {drawing && <Path d={path(liveLine)} stroke={colors.gold} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {!drawing && !!yours.length && <Path d={path(yours)} stroke={colors.gold} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </Svg>
          <View style={styles.legend}>
            <View style={[styles.swatch, { backgroundColor: colors.primary }]} />
            <Text style={styles.small}>Native speaker</Text>
            <View style={[styles.swatch, { backgroundColor: colors.gold }]} />
            <Text style={styles.small}>You</Text>
            <Pressable accessibilityRole="switch" accessibilityState={{ checked: guide }} onPress={() => setGuide(!guide)} hitSlop={8}>
              <Text style={[styles.small, { color: colors.primary, fontWeight: '800' }]}>{guide ? 'Hide tone shapes' : 'Show tone shapes'}</Text>
            </Pressable>
          </View>
          {!Object.keys(native).length && <Text style={styles.muted}>Measuring the recordings…</Text>}
          {recording && !live.length && <Text style={styles.muted}>Listening… start speaking and your line will draw.</Text>}
        </View>

        <View style={[styles.row, { justifyContent: 'center' }]}>
          <Pressable accessibilityRole="button" onPress={() => speak(target)} style={styles.btn}>
            <Text style={styles.btnText}>▶ Theirs</Text>
          </Pressable>
          {canRecordSelf() && (
            <Pressable accessibilityRole="button" onPress={record} style={[styles.btn, recording && { backgroundColor: colors.wrong, borderColor: colors.wrong }]}>
              <Text style={[styles.btnText, recording && { color: '#fff' }]}>{recording ? '■ Stop' : mine[target] ? '🎙 Again' : '🎙 Record yourself'}</Text>
            </Pressable>
          )}
          {!!mine[target] && (
            <Pressable accessibilityRole="button" onPress={() => playSelf(mine[target].buffer)} style={styles.btn}>
              <Text style={styles.btnText}>▶ Yours</Text>
            </Pressable>
          )}
        </View>
        {!!words && words.target === target && (
          <View style={[styles.card, { minHeight: 112 }]}>
            {!words.done ? (
              <Text style={styles.muted}>Hearing: {words.text || '…'}</Text>
            ) : words.text ? (
              <SpokenFeedback
                heard={words.text}
                target={target}
                roman={roman}
                passed={!!matchSpoken([words.text], [{ target }], () => true, settings.speakingLevel).option}
                selfPlayback={false}
              />
            ) : (
              <Text style={styles.muted}>The recogniser didn’t catch any words that time.</Text>
            )}
          </View>
        )}
        {recording || wordsToo() ? null : <Text style={styles.muted}>On Android phones the words the recogniser hears can’t be shown here: only one thing can use the microphone at a time.</Text>}
        {!!error && <Text style={[styles.text, { color: colors.wrong, textAlign: 'center' }]}>{error}</Text>}
        <Text style={styles.muted}>
          Tones: 1 high and level · 2 rises high · 3 mid and level · 4 low and falling · 5 rises a little · 6 low and level. The shapes are spread evenly over the syllables, so they won’t line up exactly with real speech. Your line draws as you speak, and the recording stops by itself when you go quiet, then the line tidies up. It gets steadier after a few recordings, as it learns where the middle of your voice is.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    title: { fontSize: 24, fontWeight: '900', color: colors.text },
    text: { fontSize: 15, lineHeight: 21, color: colors.text },
    muted: { fontSize: 13, lineHeight: 19, color: colors.muted, fontWeight: '400' },
    small: { fontSize: 12, color: colors.muted },
    big: { fontSize: 26, fontWeight: '800', color: colors.text },
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
    chip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, borderWidth: 2, borderColor: colors.primary, alignItems: 'center' },
    chipText: { fontSize: 18, fontWeight: '800', color: colors.text },
    card: { backgroundColor: colors.card, borderRadius: 16, padding: 12, gap: 8, borderWidth: 1, borderColor: colors.border },
    legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
    swatch: { width: 18, height: 4, borderRadius: 2 },
    btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 999, borderWidth: 2, borderColor: colors.primary },
    btnText: { fontSize: 15, fontWeight: '800', color: colors.text },
  }),
);
