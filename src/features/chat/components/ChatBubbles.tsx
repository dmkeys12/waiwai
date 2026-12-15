import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { BreakdownButton, TappableTarget } from '@/components/WordBreakdown';
import { levelsForLine, type VoiceGender } from '@/audio/speech';
import { useApp } from '@/state/AppState';
import { RoleEnglish, RoleLine, SpeakerButton } from '@/components/ui';
import { radius } from '@/config/brand';
import { glassFor } from '@/features/world/components/glass';
import { PAPER } from '@/features/world/components/paper';
import { NATIVE, useLoop } from '@/features/world/components/anim';
import { makeStyles, useColors } from '@/state/theme';
import type { ChatLine, ChatReply } from '../types';


/** Parts of a line are coloured on the character's paper (always light), not on your teal */
const lineScheme = 'light' as const;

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
            <Text style={[styles.target, mine && styles.onTeal]}>{mine ? line.target : <RoleLine target={line.target} roman={line.roman} scheme={lineScheme} />}</Text>
          </TappableTarget>
          {shown.roman && (
            <Text style={[styles.roman, mine ? styles.romanOnTeal : styles.theirsRoman]}>
              {mine ? line.roman : <RoleLine target={line.target} roman={line.roman} part="roman" scheme={lineScheme} neutral={paper.text} />}
            </Text>
          )}
          {shown.english && (
            <Text style={[styles.english, mine ? styles.englishOnTeal : styles.theirsEnglish]}>
              {mine ? line.english : <RoleEnglish english={line.english} target={line.target} roman={line.roman} scheme={lineScheme} neutral={paper.text} />}
            </Text>
          )}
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

const BARS = 26;

/** A voice message's waveform: from how loud its recording is, or (without one) a shape that stays the same for the line */
function waveform(levels: string | null, text: string): number[] {
  if (levels && levels.length >= BARS) {
    const step = levels.length / BARS;
    return Array.from({ length: BARS }, (_, i) => {
      let peak = 0;
      for (let j = Math.floor(i * step); j < Math.floor((i + 1) * step); j++) peak = Math.max(peak, +levels[j] || 0);
      return peak / 9;
    });
  }
  let h = 7;
  return Array.from({ length: BARS }, (_, i) => {
    h = (h * 31 + (text.charCodeAt(i % Math.max(1, text.length)) || 1)) % 97;
    return 0.25 + (h % 60) / 100;
  });
}

/**
 * A voice message (Chat's speaking ways): a play button, its waveform and how long it is. Theirs plays when it
 * arrives (the thread does that); tap ▶ to hear it again. The words are under it once shown: in Speaking Practice
 * always, in the Speaking Test when you ask (help: `onReveal`). Yours shows what you said.
 */
export function VoiceNote({
  line,
  mine,
  shown,
  who,
  gender,
  onReveal,
}: {
  line: ChatLine;
  mine: boolean;
  /** roman: the words (characters and Jyutping); english: the English */
  shown: Shown;
  who?: string;
  gender?: VoiceGender;
  onReveal?: (part: keyof Shown) => void;
}) {
  const styles = useStyles();
  const paper = PAPER[useColors().scheme === 'dark' ? 'dark' : 'light'];
  const { speak } = useApp();
  const levels = levelsForLine(who, line.target);
  const bars = waveform(levels, line.target);
  const seconds = levels ? levels.length / 20 : Math.max(1, [...line.target].length * 0.28);
  const [playing, setPlaying] = useState(false);
  const [waveWidth, setWaveWidth] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));
  const play = () => {
    setPlaying(true);
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: seconds * 1000, easing: Easing.linear, useNativeDriver: false }).start();
    speak(line.target, {
      who,
      gender,
      onDone: () => {
        progress.stopAnimation();
        progress.setValue(1);
        setPlaying(false);
      },
    });
  };
  const ink = mine ? '#FFFFFF' : paper.accent;
  const faint = mine ? 'rgba(255,255,255,0.4)' : paper.muted;
  const row = (color: string) => (
    <View style={styles.wave}>
      {bars.map((b, i) => (
        <View key={i} style={[styles.bar, { height: 4 + b * 22, backgroundColor: color }]} />
      ))}
    </View>
  );
  return (
    <View style={[styles.bubbleRow, mine ? styles.rowMine : styles.rowTheirs, { minWidth: 250 }]}>
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs, { gap: 6 }]}>
        <View style={styles.noteRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Play the voice message${shown.roman ? `: ${line.target}` : ''}`} onPress={play} hitSlop={6} style={[styles.play, mine && styles.playMine, styles.notePlay]}>
            <Text style={{ fontSize: 15, color: ink }}>{playing ? '❚❚' : '▶'}</Text>
          </Pressable>
          {/* the played part in colour, over the rest */}
          <View style={{ flex: 1 }} onLayout={(e) => setWaveWidth(e.nativeEvent.layout.width)}>
            {row(faint)}
            <Animated.View style={[StyleSheet.absoluteFill, { overflow: 'hidden', width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}>
              <View style={{ width: waveWidth }}>{row(ink)}</View>
            </Animated.View>
          </View>
          <Text style={[styles.noteTime, { color: faint }]}>0:{String(Math.round(seconds)).padStart(2, '0')}</Text>
        </View>
        {shown.roman && (
          <View style={{ gap: 2 }}>
            <TappableTarget line={{ ...line, who, gender }}>
              <Text style={[styles.noteTarget, mine && styles.onTeal]}>{mine ? line.target : <RoleLine target={line.target} roman={line.roman} scheme={lineScheme} />}</Text>
            </TappableTarget>
            <Text style={[styles.roman, mine ? styles.romanOnTeal : styles.theirsRoman]}>
              {mine ? line.roman : <RoleLine target={line.target} roman={line.roman} part="roman" scheme={lineScheme} neutral={paper.text} />}
            </Text>
          </View>
        )}
        {shown.english && (
          <Text style={[styles.english, mine ? styles.englishOnTeal : styles.theirsEnglish]}>
            {mine ? line.english : <RoleEnglish english={line.english} target={line.target} roman={line.roman} scheme={lineScheme} neutral={paper.text} />}
          </Text>
        )}
        {onReveal && (!shown.roman || !shown.english) && (
          <View style={styles.chips}>
            {!shown.roman && <HintChip label="👂 Show the words" onPress={() => onReveal('roman')} />}
            {!shown.english && <HintChip label="EN" onPress={() => onReveal('english')} />}
          </View>
        )}
      </View>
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
        {/* a reply that doesn't fit goes grey, colours and all */}
        <Text style={[styles.optionTarget, wrong && { color: colors.muted }]}>{wrong ? reply.target : <RoleLine target={reply.target} roman={reply.roman} />}</Text>
        {shown.roman && <Text style={styles.roman}>{wrong ? reply.roman : <RoleLine target={reply.target} roman={reply.roman} part="roman" neutral={glass.text} />}</Text>}
        {shown.english && <Text style={styles.english}>{wrong ? reply.english : <RoleEnglish english={reply.english} target={reply.target} roman={reply.roman} neutral={glass.text} />}</Text>}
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
    bubble: { borderRadius: radius.md, paddingVertical: 5, paddingHorizontal: 12, gap: 3 },
    bubbleTheirs: { backgroundColor: paper.paper, borderWidth: 1, borderColor: paper.edge, borderTopLeftRadius: 4 },
    bubbleMine: { backgroundColor: colors.primary, borderTopRightRadius: 4 },
    target: { flexShrink: 1, fontSize: 21, lineHeight: 29, fontWeight: '600', color: paper.text },
    theirsRoman: { color: paper.muted },
    theirsEnglish: { color: paper.muted, fontStyle: 'italic' },
    // the 🔊 and 🔍 tucked into the right-hand edge
    bubbleSplit: { flexDirection: 'row', gap: 8, paddingRight: 5 },
    bubbleText: { flexShrink: 1, gap: 1 },
    tools: { justifyContent: 'space-between', gap: 2 },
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
    noteRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    notePlay: { alignItems: 'center', justifyContent: 'center' },
    wave: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 28, width: '100%' },
    bar: { width: 3, borderRadius: 2 },
    noteTime: { fontSize: 12, fontWeight: '700', minWidth: 30, textAlign: 'right' },
    noteTarget: { fontSize: 18, lineHeight: 25, fontWeight: '600', color: paper.text },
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
      minHeight: 46,
    },
    optionMain: { flex: 1, gap: 1, paddingVertical: 5, paddingLeft: 16 },
    optionTools: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    optionWrong: { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
    optionTarget: { fontSize: 19, lineHeight: 26, fontWeight: '600', color: glass.text },
    wrongTag: { fontSize: 13, fontWeight: '700', color: colors.wrong, marginTop: 2 },
  });
});
