import type { VoiceGender } from '@/audio/speech';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { CantoText, SpeakerButton } from '@/components/ui';
import { BreakdownButton, TappableCanto } from '@/components/WordBreakdown';
import { radius } from '@/config/brand';
import { makeStyles, useColors } from '@/state/theme';
import { DialogueChoice, Line } from '../types';
import { NATIVE, useEntrance } from './anim';

/** Fades and slides children up when they mount */
export function SlideIn({
  children,
  delay = 0,
  reduced,
  from = 14,
}: {
  children: React.ReactNode;
  delay?: number;
  reduced: boolean;
  from?: number;
}) {
  const v = useEntrance(300, delay, reduced);
  return (
    <Animated.View
      style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }}
    >
      {children}
    </Animated.View>
  );
}

/** What a character says, or a line of scene narration */
export function SpeechBubble({
  speakerName,
  voice,
  who,
  line,
  narration,
  showText,
  showEnglish,
  onRevealText,
  onRevealEnglish,
}: {
  speakerName?: string;
  /** The speaker's kind of voice, for the play button */
  voice?: VoiceGender;
  /** The character's id, for their recorded voice */
  who?: string;
  line?: Line;
  narration?: string;
  showText: boolean;
  showEnglish: boolean;
  onRevealText: () => void;
  onRevealEnglish: () => void;
}) {
  const styles = useStyles();
  if (narration) {
    return (
      <View style={styles.narration}>
        <Text style={styles.narrationText}>📍 {narration}</Text>
      </View>
    );
  }
  if (!line) return null;
  return (
    <View style={styles.bubble}>
      <View style={styles.bubbleTail} />
      <View style={styles.bubbleHeader}>
        <Text style={styles.speaker}>{speakerName}</Text>
        <SpeakerButton text={line.cantonese} gender={voice} who={who} />
      </View>
      {showText ? (
        <TappableCanto line={{ ...line, who, gender: voice }}>
          <CantoText hanzi={line.cantonese} jyutping={line.jyutping} size="md" align="left" />
        </TappableCanto>
      ) : (
        <Pressable accessibilityRole="button" onPress={onRevealText} style={styles.revealBox}>
          <Text style={styles.revealText}>👂 Listen first, then tap to show the words</Text>
        </Pressable>
      )}
      {showEnglish ? (
        <Text style={styles.english}>{line.english}</Text>
      ) : (
        <Pressable accessibilityRole="button" onPress={onRevealEnglish} hitSlop={8}>
          <Text style={styles.revealLink}>Show English</Text>
        </Pressable>
      )}
    </View>
  );
}

/** The learner's own line, shown after a good choice */
export function PlayerBubble({ choice }: { choice: DialogueChoice }) {
  const styles = useStyles();
  return (
    <View style={styles.playerBubble}>
      <Text style={styles.playerLabel}>You</Text>
      <CantoText hanzi={choice.cantonese} jyutping={choice.jyutping} size="md" align="left" />
    </View>
  );
}

export type ChoiceState = 'idle' | 'wrong' | 'correct';

export function ChoiceButton({
  choice,
  state,
  showEnglish,
  disabled,
  onPress,
}: {
  choice: DialogueChoice;
  state: ChoiceState;
  showEnglish: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const shake = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (state !== 'wrong') return;
    shake.setValue(0);
    Animated.sequence(
      [8, -8, 6, -6, 3, 0].map((x) =>
        Animated.timing(shake, { toValue: x, duration: 55, easing: Easing.linear, useNativeDriver: NATIVE }),
      ),
    ).start();
  }, [state, shake]);

  const look =
    state === 'wrong'
      ? { borderColor: colors.wrong, backgroundColor: colors.wrongBg, opacity: 0.75 }
      : state === 'correct'
        ? { borderColor: colors.correct, backgroundColor: colors.correctBg }
        : { borderColor: colors.border, backgroundColor: colors.card };

  return (
    <Animated.View style={{ transform: [{ translateX: shake }, { scale: press }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Say ${choice.cantonese}${showEnglish ? `, ${choice.english}` : ''}${
          state === 'wrong' ? ', already tried' : ''
        }`}
        disabled={disabled || state !== 'idle'}
        onPress={onPress}
        onPressIn={() => Animated.spring(press, { toValue: 0.97, useNativeDriver: NATIVE, friction: 6, tension: 220 }).start()}
        onPressOut={() => Animated.spring(press, { toValue: 1, useNativeDriver: NATIVE, friction: 5, tension: 220 }).start()}
        style={[styles.choice, look]}
      >
        <View style={{ flex: 1 }}>
          <CantoText hanzi={choice.cantonese} jyutping={choice.jyutping} size="sm" align="left" />
          {showEnglish && <Text style={styles.choiceEnglish}>{choice.english}</Text>}
        </View>
        {state === 'wrong' && <Text style={[styles.mark, { color: colors.wrong }]}>✗</Text>}
        {state === 'correct' && <Text style={[styles.mark, { color: colors.correct }]}>✓</Text>}
      </Pressable>
      <BreakdownButton line={choice} style={styles.lookUp} />
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    narration: {
      backgroundColor: colors.noteBg,
      borderRadius: radius.md,
      padding: 14,
    },
    narrationText: { fontSize: 15, color: colors.text, fontStyle: 'italic', lineHeight: 21 },
    bubble: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 12,
      gap: 4,
    },
    bubbleTail: {
      position: 'absolute',
      top: -9,
      left: '50%',
      marginLeft: -8,
      width: 16,
      height: 16,
      backgroundColor: colors.card,
      borderLeftWidth: 2,
      borderTopWidth: 2,
      borderColor: colors.border,
      transform: [{ rotate: '45deg' }],
    },
    bubbleHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    speaker: { fontSize: 13, fontWeight: '800', color: colors.primaryText, letterSpacing: 0.5 },
    english: { fontSize: 16, color: colors.muted },
    revealBox: {
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: colors.border,
      borderRadius: radius.sm,
      padding: 12,
      alignItems: 'center',
    },
    revealText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
    revealLink: { color: colors.primaryText, fontSize: 14, fontWeight: '700' },
    playerBubble: {
      alignSelf: 'flex-end',
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
      borderWidth: 2,
      borderRadius: radius.lg,
      borderBottomRightRadius: 6,
      paddingVertical: 10,
      paddingHorizontal: 14,
      maxWidth: '80%',
      gap: 2,
    },
    playerLabel: { fontSize: 12, fontWeight: '800', color: colors.primaryText },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 2,
      borderBottomWidth: 4,
      borderRadius: radius.md,
      paddingVertical: 9,
      paddingLeft: 14,
      paddingRight: 40,
      gap: 10,
    },
    choiceEnglish: { fontSize: 14, color: colors.muted, marginTop: 2 },
    mark: { fontSize: 22, fontWeight: '800', alignSelf: 'flex-start' },
    // 🔍 in the bottom-right corner of a choice, beside (not inside) the button that picks it
    lookUp: { position: 'absolute', right: 6, bottom: 4 },
  }),
);
