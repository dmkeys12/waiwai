import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { BreakdownButton, TappableCanto } from '@/components/WordBreakdown';
import type { VoiceGender } from '@/audio/speech';
import { radius } from '@/config/brand';
import { useLoop } from '@/features/world/components/anim';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import type { ChatLine, ChatReply } from '../types';

/** Which parts of a line are showing */
export interface Shown {
  jyutping: boolean;
  english: boolean;
}

/** Small round 🔊 button for one line */
function PlayButton({ text, gender, who, label }: { text: string; gender?: VoiceGender; who?: string; label: string }) {
  const styles = useStyles();
  const { speak } = useApp();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={() => speak(text, { gender, who })} style={styles.play}>
      <Text style={styles.playIcon}>🔊</Text>
    </Pressable>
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
  footnote,
}: {
  line: ChatLine;
  mine: boolean;
  shown: Shown;
  gender?: VoiceGender;
  /** The character's id, for their recorded voice (leave out for the learner's own lines) */
  who?: string;
  onReveal?: (part: keyof Shown) => void;
  footnote?: string;
}) {
  const styles = useStyles();
  return (
    <View style={[styles.bubbleRow, mine ? styles.rowMine : styles.rowTheirs]}>
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
        <View style={styles.bubbleTop}>
          <View style={{ flexShrink: 1 }}>
            <TappableCanto line={{ ...line, who, gender }}>
              <Text style={[styles.canto, mine && styles.onTeal]}>{line.cantonese}</Text>
            </TappableCanto>
          </View>
          <PlayButton text={line.cantonese} gender={gender} who={who} label={`Play: ${line.cantonese}`} />
        </View>
        {shown.jyutping && <Text style={[styles.jyutping, mine && styles.onTealSoft]}>{line.jyutping}</Text>}
        {shown.english && <Text style={[styles.english, mine && styles.onTealSoft]}>{line.english}</Text>}
        {onReveal && (!shown.jyutping || !shown.english) && (
          <View style={styles.chips}>
            {!shown.jyutping && <HintChip label="Jyutping" onPress={() => onReveal('jyutping')} />}
            {!shown.english && <HintChip label="English" onPress={() => onReveal('english')} />}
          </View>
        )}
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
}: {
  reply: ChatReply;
  shown: Shown;
  state: OptionState;
  disabled?: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const wrong = state === 'wrong';
  return (
    // the 🔊 sits beside the reply, not inside it (a button can't hold another button)
    <View style={[styles.option, wrong && styles.optionWrong]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: disabled || wrong }}
        accessibilityLabel={`${wrong ? 'Doesn’t fit: ' : 'Reply: '}${reply.cantonese}${shown.english ? `, ${reply.english}` : ''}`}
        disabled={disabled || wrong}
        onPress={onPress}
        style={({ pressed }) => [styles.optionMain, pressed && { opacity: 0.7 }]}
      >
        <Text style={[styles.optionCanto, wrong && { color: colors.muted }]}>{reply.cantonese}</Text>
        {shown.jyutping && <Text style={styles.jyutping}>{reply.jyutping}</Text>}
        {shown.english && <Text style={styles.english}>{reply.english}</Text>}
        {wrong && <Text style={styles.wrongTag}>✗ Doesn’t fit here</Text>}
      </Pressable>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <PlayButton text={reply.cantonese} label={`Hear: ${reply.cantonese}`} />
        <BreakdownButton line={reply} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    bubbleRow: { maxWidth: '86%', gap: 3 },
    rowTheirs: { alignSelf: 'flex-start' },
    rowMine: { alignSelf: 'flex-end' },
    bubble: { borderRadius: radius.md, paddingVertical: 9, paddingHorizontal: 12, gap: 3 },
    bubbleTheirs: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderTopLeftRadius: 4 },
    bubbleMine: { backgroundColor: colors.primary, borderTopRightRadius: 4 },
    bubbleTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    canto: { flexShrink: 1, fontSize: 21, lineHeight: 29, fontWeight: '600', color: colors.text },
    onTeal: { color: '#fff' },
    onTealSoft: { color: 'rgba(255,255,255,0.88)' },
    jyutping: { fontSize: 14, color: colors.muted },
    english: { fontSize: 14, color: colors.muted, fontStyle: 'italic' },
    footnote: { fontSize: 12, color: colors.muted, paddingHorizontal: 4 },
    play: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(127,127,127,0.18)',
    },
    playIcon: { fontSize: 14 },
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
    dots: { fontSize: 18, color: colors.muted, letterSpacing: 2 },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.card,
      borderWidth: 2,
      borderBottomWidth: 4,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingRight: 12,
      minHeight: 52,
    },
    optionMain: { flex: 1, gap: 2, paddingVertical: 10, paddingLeft: 12 },
    optionWrong: { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
    optionCanto: { fontSize: 19, lineHeight: 26, fontWeight: '600', color: colors.text },
    wrongTag: { fontSize: 13, fontWeight: '700', color: colors.wrong, marginTop: 2 },
  }),
);
