import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { canRecordSelf, playSelf, startSelfRecording, stopSelf, type SelfRecorder } from '@/audio/selfRecording';
import { segmentLine } from '@/content/segment';
import { useApp } from '@/state/AppState';
import { markSpoken, type SpokenChar } from '@/audio/speechMatch';
import { lang } from '@/languages';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Where a spoken answer went wrong: the line, each character coloured by how it came across (heard, the right
 * sound in another tone, or not heard), its Jyutping under it, and a line saying what to work on. Japanese is
 * coloured word by word (all of it heard, part of it, or none), with no romaji under each character. Shown after a
 * go that didn't count, so the learner knows which part to practise instead of repeating the whole thing.
 * The recogniser gives back characters, not sounds, so a miss can also be it mishearing: the wording says "heard".
 * Tap a word to hear it on its own; "Hear yourself" records a go to compare with the native recording.
 */
export function SpokenFeedback({
  heard,
  target,
  roman,
  ink,
  passed,
  selfPlayback = true,
}: {
  heard: string;
  target: string;
  roman: string;
  ink?: { text: string; muted: string };
  /** It counted: the line in green, with anything not quite clear in orange (close, not wrong) */
  passed?: boolean;
  /** Offer "Hear yourself" on a miss (off where the screen has its own recording) */
  selfPlayback?: boolean;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { speak } = useApp();
  const marks = markSpoken(heard, target, roman);
  if (!marks || !heard) return null;
  // when it counted, anything not quite right is orange (close), not red
  const colour = passed ? { ok: colors.correct, tone: colors.gold, miss: colors.gold } : { ok: colors.correct, tone: colors.gold, miss: colors.wrong };
  const unclear = marks.filter((c) => c.mark !== 'ok');
  const advice = passed
    ? unclear.length
      ? `✓ Counted! Not quite clear: ${say(unclear)}`
      : '✓ That’s it!'
    : adviceFor(marks);
  // the characters grouped into words, so a tap plays the word it's in
  let k = 0;
  const words = segmentLine(target, roman)
    .filter((w) => !w.punct)
    .map((w) => {
      const chars: SpokenChar[] = [];
      for (const c of w.text) if (marks[k]?.char === c) chars.push(marks[k++]);
      return { text: w.text, chars };
    });
  const lined = k === marks.length;
  const cell = (c: SpokenChar, i: number) => (
    <View key={i} style={styles.cell}>
      <Text style={[styles.char, { color: colour[c.mark] }, c.mark === 'miss' && !passed && styles.missed]}>{c.char}</Text>
      {!!c.roman && <Text style={[styles.roman, { color: c.mark === 'ok' && !passed ? ink?.muted ?? colors.muted : colour[c.mark] }]}>{c.roman}</Text>}
    </View>
  );
  return (
    <View style={styles.wrap}>
      <View style={styles.line} accessible={!lined} accessibilityLabel={`${advice}. Heard: ${heard}`}>
        {lined
          ? words.map((w, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`Hear ${w.text}`}
                onPress={() => speak(w.text)}
                style={({ pressed }) => [styles.word, pressed && { backgroundColor: `${colors.primary}33` }]}
              >
                {w.chars.map(cell)}
              </Pressable>
            ))
          : marks.map(cell)}
      </View>
      <Text style={[styles.advice, { color: passed ? colors.correct : ink?.text ?? colors.text }]}>{advice}</Text>
      {!passed && (
        <View style={styles.row}>
          <Text style={[styles.heard, { color: ink?.muted ?? colors.muted }]}>
            Heard: {heard}
            {lined ? ' · tap a word to hear it' : ''}
          </Text>
          {selfPlayback && canRecordSelf() && <HearYourself target={target} ink={ink} />}
        </View>
      )}
    </View>
  );
}

/**
 * Hear yourself: record a go (on its own, not heard by the recogniser), then it plays yours and the native
 * recording one after the other, to compare by ear. Both can be played again.
 */
function HearYourself({ target, ink }: { target: string; ink?: { text: string; muted: string } }) {
  const { speak } = useApp();
  const [state, setState] = useState<'idle' | 'recording' | 'ready'>('idle');
  const rec = useRef<SelfRecorder | null>(null);
  const [take, setTake] = useState<AudioBuffer | null>(null);
  useEffect(
    () => () => {
      rec.current?.cancel();
      stopSelf();
    },
    [],
  );
  // yours, then a moment later theirs
  const compare = (buffer: AudioBuffer) => playSelf(buffer, () => setTimeout(() => speak(target), 350));
  const record = async () => {
    if (state === 'recording') {
      const r = rec.current;
      rec.current = null;
      const buffer = (await r?.stop()) ?? null;
      setTake(buffer);
      setState(buffer ? 'ready' : 'idle');
      if (buffer) compare(buffer);
      return;
    }
    try {
      rec.current = await startSelfRecording();
      setState('recording');
    } catch {
      setState('idle');
    }
  };
  return (
    <>
      <Pill
        label={state === 'recording' ? '■ Stop' : state === 'ready' ? '🎙 Again' : '🎙 Hear yourself'}
        onPress={record}
        hint="Record yourself saying it, then hear yours and the real one"
        on={state === 'recording'}
        ink={ink}
      />
      {state === 'ready' && <Pill label="▶ Yours" onPress={() => take && playSelf(take)} hint="Plays your recording" ink={ink} />}
      {state === 'ready' && <Pill label="▶ Theirs" onPress={() => speak(target)} hint="Plays the native recording" ink={ink} />}
    </>
  );
}

function Pill({ label, onPress, hint, on, ink }: { label: string; onPress: () => void; hint: string; on?: boolean; ink?: { text: string; muted: string } }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityHint={hint} onPress={onPress} hitSlop={6} style={[styles.pill, { borderColor: on ? colors.wrong : colors.primary }, on && { backgroundColor: colors.wrong }]}>
      <Text style={[styles.pillText, { color: on ? '#fff' : ink?.text ?? colors.text }]}>{label}</Text>
    </Pressable>
  );
}

/** Runs of the same mark, e.g. the two missed syllables of 我叫 together */
function runs(marks: SpokenChar[], mark: SpokenChar['mark']) {
  const out: SpokenChar[][] = [];
  marks.forEach((c, i) => {
    if (c.mark !== mark) return;
    if (i > 0 && marks[i - 1].mark === mark) out[out.length - 1].push(c);
    else out.push([c]);
  });
  return out;
}

const say = (r: SpokenChar[]) => {
  const chars = r.map((c) => c.char).join('');
  const roman = r.every((c) => c.roman) ? r.map((c) => c.roman).join(' ') : '';
  return roman ? `${roman} (${chars})` : chars;
};

function adviceFor(marks: SpokenChar[]): string {
  const missed = runs(marks, 'miss');
  const tones = runs(marks, 'tone');
  const parts: string[] = [];
  if (missed.length) parts.push(`Not heard: ${missed.map(say).join(', ')}`);
  // Japanese is marked word by word, by sound: orange there means part of the word came across, not a tone
  if (tones.length) parts.push(`${lang().matchByReading ? 'Not quite clear' : 'Check the tone'}: ${tones.map(say).join(', ')}`);
  if (!parts.length) return 'Every sound was there, but something extra was heard too. Try saying just the line.';
  return parts.join(' · ');
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { alignItems: 'center', gap: 4 },
    line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 8, rowGap: 2 },
    word: { flexDirection: 'row', gap: 2, borderRadius: 8, paddingHorizontal: 2 },
    cell: { alignItems: 'center', minWidth: 26 },
    row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6 },
    pill: { borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    pillText: { fontSize: 13, fontWeight: '700' },
    char: { fontSize: 22, fontWeight: '700' },
    missed: { textDecorationLine: 'underline' },
    roman: { fontSize: 11 },
    advice: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
    heard: { fontSize: 12, textAlign: 'center' },
  }),
);
