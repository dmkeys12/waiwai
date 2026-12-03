import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { radius } from '@/config/brand';
import { makeStyles, useColors } from '@/state/theme';
import { ExerciseResult } from './exercises';
import { Mascot } from './Mascot';
import { Button } from './ui';

const NATIVE = Platform.OS !== 'web';

/** Short Cantonese cheers shown under "Well done!" */
const CHEERS = [
  { target: '好叻！', roman: 'hou2 lek1', english: 'so clever!' },
  { target: '好嘢！', roman: 'hou2 je5', english: 'great!' },
  { target: '犀利！', roman: 'sai1 lei6', english: 'awesome!' },
];

/**
 * Answer feedback that slides up from the bottom. When the answer is right it
 * moves on by itself after `autoAdvanceMs`, with a thin bar showing the countdown.
 * Wrong answers wait for Continue so there's time to read the correct answer.
 */
export function FeedbackSheet({
  result,
  extraNote,
  streak = 0,
  onContinue,
  autoAdvanceMs = 2000,
}: {
  result: ExerciseResult;
  /** Right answers in a row (shown from 3) */
  streak?: number;
  /** Extra line shown even when correct (e.g. match-pairs mistakes) */
  extraNote?: string;
  onContinue: () => void;
  autoAdvanceMs?: number;
}) {
  const colors = useColors();
  const styles = useStyles();
  const slide = useState(() => new Animated.Value(0))[0]; // 0 hidden → 1 shown
  const countdown = useState(() => new Animated.Value(0))[0]; // 0 → 1 over autoAdvanceMs
  const [cheer] = useState(() => CHEERS[Math.floor(Math.random() * CHEERS.length)]);

  // always call the latest onContinue, and only once
  const continueRef = useRef(onContinue);
  useEffect(() => {
    continueRef.current = onContinue;
  });
  const done = useRef(false);
  const go = () => {
    if (done.current) return;
    done.current = true;
    continueRef.current();
  };

  useEffect(() => {
    Animated.timing(slide, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE,
    }).start();
    if (!result.correct) return;
    Animated.timing(countdown, {
      toValue: 1,
      duration: autoAdvanceMs,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
    const t = setTimeout(go, autoAdvanceMs);
    return () => clearTimeout(t);
    // run once when the sheet appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tint = result.correct ? colors.correct : colors.wrong;

  return (
    <Animated.View
      style={[
        styles.sheet,
        { backgroundColor: result.correct ? colors.correctBg : colors.wrongBg },
        {
          opacity: slide,
          transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [220, 0] }) }],
        },
      ]}
    >
      {result.correct && (
        <View style={styles.timerTrack}>
          <Animated.View
            style={[
              styles.timerFill,
              { backgroundColor: tint, width: countdown.interpolate({ inputRange: [0, 1], outputRange: ['100%', '0%'] }) },
            ]}
          />
        </View>
      )}
      <View style={styles.row}>
        <Mascot mood={result.correct ? 'cheer' : 'hmm'} size={58} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.title, { color: tint }]}>
            {result.correct ? 'Well done!' : 'Not quite'}
            {result.correct && streak >= 3 ? <Text style={styles.streak}>{`  🔥 ${streak} in a row!`}</Text> : null}
          </Text>
          {result.correct ? (
            <Text style={styles.body}>
              {cheer.target} <Text style={styles.muted}>{cheer.roman} · {cheer.english}</Text>
            </Text>
          ) : (
            result.solution && <Text style={styles.body}>Answer: {result.solution}</Text>
          )}
          {extraNote && <Text style={styles.muted}>{extraNote}</Text>}
        </View>
      </View>
      <Button label="Continue" variant={result.correct ? 'correct' : 'wrong'} onPress={go} />
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    sheet: {
      position: 'absolute',
      // absolute offsets are measured from the screen column's outer edge (padding ignored)
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 16,
      gap: 10,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: -2 },
      elevation: 12,
    },
    timerTrack: { position: 'absolute', top: 0, left: 0, right: 0, height: 4 },
    timerFill: { height: '100%' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    title: { fontSize: 22, fontWeight: '800' },
    streak: { fontSize: 15, fontWeight: '800', color: colors.gold },
    body: { fontSize: 16, color: colors.text },
    muted: { fontSize: 14, color: colors.muted },
  }),
);
