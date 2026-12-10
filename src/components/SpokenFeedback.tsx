import { StyleSheet, Text, View } from 'react-native';
import { markSpoken, type SpokenChar } from '@/audio/speechMatch';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Where a spoken answer went wrong: the line, each character coloured by how it came across (heard, the right
 * sound in another tone, or not heard), its Jyutping under it, and a line saying what to work on. Shown after a
 * go that didn't count, so the learner knows which part to practise instead of repeating the whole thing.
 * The recogniser gives back characters, not sounds, so a miss can also be it mishearing: the wording says "heard".
 */
export function SpokenFeedback({
  heard,
  target,
  roman,
  ink,
  passed,
}: {
  heard: string;
  target: string;
  roman: string;
  ink?: { text: string; muted: string };
  /** It counted: the line in green (anything it let you off shown quietly, not as a mistake) */
  passed?: boolean;
}) {
  const styles = useStyles();
  const colors = useColors();
  const marks = markSpoken(heard, target, roman);
  if (!marks || !heard) return null;
  const colour = passed ? { ok: colors.correct, tone: colors.correct, miss: ink?.muted ?? colors.muted } : { ok: colors.correct, tone: colors.gold, miss: colors.wrong };
  const advice = passed ? '✓ That’s it!' : adviceFor(marks);
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${advice}. Heard: ${heard}`}>
      <View style={styles.line}>
        {marks.map((c, i) => (
          <View key={i} style={styles.cell}>
            <Text style={[styles.char, { color: colour[c.mark] }, c.mark === 'miss' && !passed && styles.missed]}>{c.char}</Text>
            {!!c.roman && <Text style={[styles.roman, { color: c.mark === 'ok' && !passed ? ink?.muted ?? colors.muted : colour[c.mark] }]}>{c.roman}</Text>}
          </View>
        ))}
      </View>
      <Text style={[styles.advice, { color: passed ? colors.correct : ink?.text ?? colors.text }]}>{advice}</Text>
      {!passed && <Text style={[styles.heard, { color: ink?.muted ?? colors.muted }]}>Heard: {heard}</Text>}
    </View>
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
  if (tones.length) parts.push(`Check the tone: ${tones.map(say).join(', ')}`);
  if (!parts.length) return 'Every sound was there, but something extra was heard too. Try saying just the line.';
  return parts.join(' · ');
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { alignItems: 'center', gap: 4 },
    line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 6, rowGap: 2 },
    cell: { alignItems: 'center', minWidth: 26 },
    char: { fontSize: 22, fontWeight: '700' },
    missed: { textDecorationLine: 'underline' },
    roman: { fontSize: 11 },
    advice: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
    heard: { fontSize: 12, textAlign: 'center' },
  }),
);
