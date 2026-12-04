import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { BreakdownButton, TappableTarget } from '@/components/WordBreakdown';
import type { VoiceGender } from '@/audio/speech';
import { SpeakerButton } from '@/components/ui';
import { radius } from '@/config/brand';
import { glassFor } from '@/features/world/components/glass';
import { PAPER } from '@/features/world/components/paper';
import { NATIVE, useLoop } from '@/features/world/components/anim';
import { makeStyles, useColors } from '@/state/theme';
import type { ChatLine, ChatReply } from '../types';

/** Which parts of a line are showing */
export interface Shown {
  roman: boolean;
  english: boolean;
}

/** A line's Jyutping and English, each in its own colour as in World. Goes inside a Text. */
export function Meaning({ roman, english }: { roman: string; english: string }) {
  const glass = glassFor(useColors().scheme);
  return (
    <>
      <Text style={{ color: glass.roman }}>{roman}</Text>
      <Text style={{ color: glass.english }}>{'\n'}{english}</Text>
    </>
  );
}

/** A tap-to-reveal hint chip (Challenge) or show/hide toggle */
export function HintChip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      accessibilityLabel={`${on ? 'Hide' : 'Show'} ${label}`}
      onPress={onPress}
      hitSlop={6}
      style={[styles.chip, on && styles.chipOn]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

/**
 * One chat bubble. The character's are on the left in a dark bubble, the learner's on the right in teal.
 * `onReveal` (Challenge) shows hint chips for whatever is still hidden.
 */
export function ChatBubble({
  line,
  mine,
  shown,
  gender,
  who,
  onReveal,
  allowLook,
  footnote,
}: {
  line: ChatLine;
  mine: boolean;
  shown: Shown;
  gender?: VoiceGender;
  /** The character's id, for their recorded voice (leave out for the learner's own lines) */
  who?: string;
  onReveal?: (part: keyof Shown) => void;
  /** Asked before the 🔍 opens (a look in a test is help) */
  allowLook?: () => boolean;
  footnote?: string;
}) {
  const styles = useStyles();
  const paper = PAPER[useColors().scheme === 'dark' ? 'dark' : 'light'];
  return (
    <View style={[styles.bubbleRow, mine ? styles.rowMine : styles.rowTheirs]}>
      <View style={[styles.bubble, styles.bubbleSplit, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
        <View style={styles.bubbleText}>
          <TappableTarget line={{ ...line, who, gender }}>
            <Text style={[styles.target, mine && styles.onTeal]}>{line.target}</Text>
          </TappableTarget>
          {shown.roman && <Text style={[styles.roman, mine ? styles.romanOnTeal : styles.theirsRoman]}>{line.roman}</Text>}
          {shown.english && <Text style={[styles.english, mine ? styles.englishOnTeal : styles.theirsEnglish]}>{line.english}</Text>}
          {onReveal && (!shown.roman || !shown.english) && (
            <View style={styles.chips}>
              {!shown.roman && <HintChip label={lang().romanName} onPress={() => onReveal('roman')} />}
              {!shown.english && <HintChip label="English" onPress={() => onReveal('english')} />}
            </View>
          )}
        </View>
        {/* play at the top right, word by word at the bottom right: one column, so they take little width */}
        <View style={styles.tools}>
          <SpeakerButton text={line.target} gender={gender} who={who} label={`Play: ${line.target}`} tint={mine ? '#FFFFFF' : paper.accent} style={[styles.play, mine && styles.playMine]} />
          <BreakdownButton line={{ ...line, who, gender }} tint={mine ? '#FFFFFF' : paper.accent} style={[styles.play, mine && styles.playMine]} allow={allowLook} />
        </View>
      </View>
      {!!footnote && <Text style={[styles.footnote, mine && { textAlign: 'right' }]}>{footnote}</Text>}
    </View>
  );
}

/** "Kit is typing…" dots */
export function TypingBubble({ name, reduced }: { name: string; reduced: boolean }) {
  const styles = useStyles();
  const pulse = useLoop(900, !reduced);
  return (
    <View style={[styles.bubbleRow, styles.rowTheirs]} accessibilityLiveRegion="polite" accessibilityLabel={`${name} is typing`}>
      <View style={[styles.bubble, styles.bubbleTheirs, { paddingVertical: 12 }]}>
        <Animated.Text
          style={[styles.dots, !reduced && { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) }]}
        >
          • • •
        </Animated.Text>
      </View>
    </View>
  );
}

export type OptionState = 'idle' | 'wrong';

/** A reply the learner can send */
export function ReplyOption({
  reply,
  shown,
  state,
  disabled,
  onPress,
  allowHelp,
}: {
  /** Asked before hearing (🔊) or looking up (🔍) the reply: it goes ahead only if this says yes */
  allowHelp?: (kind: 'listen' | 'look') => boolean;
  reply: ChatReply;
  shown: Shown;
  state: OptionState;
  disabled?: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const glass = glassFor(colors.scheme);
  const wrong = state === 'wrong';
  const [press] = useState(() => new Animated.Value(1));
  const [shake] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!wrong) return;
    Animated.sequence([8, -8, 6, -6, 3, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 55, easing: Easing.linear, useNativeDriver: NATIVE }))).start();
  }, [wrong, shake]);
  const to = (toValue: number) => Animated.spring(press, { toValue, useNativeDriver: NATIVE, friction: 6, tension: 220 }).start();
  return (
    // the 🔊 sits beside the reply, not inside it (a button can't hold another button)
    <Animated.View style={[styles.option, wrong && styles.optionWrong, { transform: [{ translateX: shake }, { scale: press }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: disabled || wrong }}
        accessibilityLabel={`${wrong ? 'Doesn’t fit: ' : 'Reply: '}${reply.target}${shown.english ? `, ${reply.english}` : ''}`}
        disabled={disabled || wrong}
        onPress={onPress}
        onPressIn={() => to(0.97)}
        onPressOut={() => to(1)}
        style={styles.optionMain}
      >
        <Text style={[styles.optionTarget, wrong && { color: colors.muted }]}>{reply.target}</Text>
        {shown.roman && <Text style={styles.roman}>{reply.roman}</Text>}
        {shown.english && <Text style={styles.english}>{reply.english}</Text>}
        {wrong && <Text style={styles.wrongTag}>✗ Doesn’t fit here</Text>}
      </Pressable>
      <View style={styles.optionTools}>
        <SpeakerButton text={reply.target} label={`Hear: ${reply.target}`} tint={glass.icon} style={styles.optionPlay} allow={allowHelp && (() => allowHelp('listen'))} />
        <BreakdownButton line={reply} tint={glass.icon} allow={allowHelp && (() => allowHelp('look'))} />
      </View>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) => {
  const glass = glassFor(colors.scheme);
  // the character's bubbles are paper, like their speech bubbles in World
  const paper = PAPER[colors.scheme === 'dark' ? 'dark' : 'light'];
  return StyleSheet.create({
    bubbleRow: { maxWidth: '86%', gap: 3 },
    rowTheirs: { alignSelf: 'flex-start' },
    rowMine: { alignSelf: 'flex-end' },
    bubble: { borderRadius: radius.md, paddingVertical: 9, paddingHorizontal: 12, gap: 3 },
    bubbleTheirs: { backgroundColor: paper.paper, borderWidth: 1, borderColor: paper.edge, borderTopLeftRadius: 4 },
    bubbleMine: { backgroundColor: colors.primary, borderTopRightRadius: 4 },
    target: { flexShrink: 1, fontSize: 21, lineHeight: 29, fontWeight: '600', color: paper.text },
    theirsRoman: { color: paper.muted },
    theirsEnglish: { color: paper.muted, fontStyle: 'italic' },
    bubbleSplit: { flexDirection: 'row', gap: 8 },
    bubbleText: { flexShrink: 1, gap: 3 },
    tools: { justifyContent: 'space-between', gap: 6 },
    onTeal: { color: '#fff' },
    romanOnTeal: { color: '#E2FCF7' },
    englishOnTeal: { color: '#FFF1D4' },
    roman: { fontSize: 14, color: glass.roman },
    english: { fontSize: 14, color: glass.english },
    footnote: { fontSize: 12, color: colors.muted, paddingHorizontal: 4 },
    play: { width: 34, height: 34, borderRadius: 17, borderWidth: 0, backgroundColor: paper.button },
    playMine: { backgroundColor: 'rgba(255,255,255,0.2)' },
    optionPlay: { width: 34, height: 34, borderRadius: 17, borderWidth: 0, backgroundColor: glass.button },
    chips: { flexDirection: 'row', gap: 6, marginTop: 4 },
    chip: {
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
      minHeight: 28,
      justifyContent: 'center',
    },
    chipOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
    chipText: { fontSize: 12, fontWeight: '700', color: colors.muted },
    chipTextOn: { color: colors.primaryText },
    dots: { fontSize: 18, color: paper.muted, letterSpacing: 2 },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: glass.card,
      borderWidth: 1.2,
      borderColor: glass.edge,
      borderRadius: radius.lg,
      paddingRight: 8,
      minHeight: 52,
    },
    optionMain: { flex: 1, gap: 2, paddingVertical: 10, paddingLeft: 16 },
    optionTools: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    optionWrong: { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
    optionTarget: { fontSize: 19, lineHeight: 26, fontWeight: '600', color: glass.text },
    wrongTag: { fontSize: 13, fontWeight: '700', color: colors.wrong, marginTop: 2 },
  });
});
