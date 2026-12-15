import type { VoiceGender } from '@/audio/speech';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { RoleEnglish, TargetText, SpeakerButton } from '@/components/ui';
import { BreakdownButton, TappableTarget } from '@/components/WordBreakdown';
import { radius } from '@/config/brand';
import { makeStyles, useColors } from '@/state/theme';
import { DialogueChoice, Line } from '../types';
import { glassFor } from './glass';
import { PAPER } from './paper';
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

/** Grows out of its tail, as if they'd just said it */
export function PopIn({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
  const [v] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return;
    Animated.spring(v, { toValue: 1, friction: 7, tension: 110, useNativeDriver: NATIVE }).start();
  }, [v, reduced]);
  return (
    <Animated.View style={{ maxWidth: '100%', transformOrigin: '50% 0%', opacity: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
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
  const ink = PAPER[useColors().scheme === 'dark' ? 'dark' : 'light'];
  if (narration) {
    return (
      <View style={styles.narration}>
        <Text style={styles.narrationText}>📍 {narration}</Text>
      </View>
    );
  }
  if (!line) return null;
  return (
    <View style={styles.bubble} accessibilityLabel={speakerName && `${speakerName} says`}>
      {/* cut off where it meets the bubble: see-through, they'd show where they overlap */}
      <View pointerEvents="none" style={styles.tailBox}>
        <View style={styles.bubbleTail} />
      </View>
      <View style={styles.bubbleRow}>
        <View style={{ flexShrink: 1, gap: 2 }}>
          {showText ? (
            <TappableTarget line={{ ...line, who, gender: voice }}>
              <TargetText target={line.target} roman={line.roman} size="md" align="left" tight ink={{ ...ink, roles: 'light' }} />
            </TappableTarget>
          ) : (
            <Pressable accessibilityRole="button" onPress={onRevealText} style={styles.revealBox}>
              <Text style={styles.revealText}>👂 Tap to show the words</Text>
            </Pressable>
          )}
          {showEnglish && (
            <Text style={styles.english}>
              <RoleEnglish english={line.english} target={line.target} roman={line.roman} scheme="light" neutral={ink.text} />
            </Text>
          )}
        </View>
        {!showEnglish && (
          <Pressable accessibilityRole="button" accessibilityLabel="Show English" onPress={onRevealEnglish} hitSlop={4} style={({ pressed }) => [styles.bubbleEnglish, pressed && { opacity: 0.7 }]}>
            <Text style={styles.revealLink}>EN</Text>
          </Pressable>
        )}
        {/* play at the top right, word by word under it: one column, so they take little width */}
        <View style={styles.bubbleTools}>
          <SpeakerButton text={line.target} gender={voice} who={who} style={styles.bubbleSpeaker} tint={ink.accent} />
          {showText && <BreakdownButton line={{ ...line, who, gender: voice }} tint={ink.accent} style={styles.bubbleLook} />}
        </View>
      </View>
    </View>
  );
}

/** The learner's own line, shown after a good choice */
export function PlayerBubble({ choice }: { choice: DialogueChoice }) {
  const styles = useStyles();
  return (
    <View style={styles.playerBubble}>
      <Text style={styles.playerLabel}>You</Text>
      <TargetText target={choice.target} roman={choice.roman} size="md" align="left" />
    </View>
  );
}

/** 'said': the one you chose. 'aside': the others, once you have. */
export type ChoiceState = 'idle' | 'wrong' | 'said' | 'aside';

export function ChoiceButton({
  choice,
  state,
  showEnglish,
  disabled,
  onPress,
  allowLook,
}: {
  choice: DialogueChoice;
  state: ChoiceState;
  showEnglish: boolean;
  disabled: boolean;
  onPress: () => void;
  /** Asked before its 🔍 opens (it can give the answer away, so in a test it costs the medal) */
  allowLook?: () => boolean;
}) {
  const styles = useStyles();
  const colors = useColors();
  const glass = glassFor(colors.scheme);
  const shake = useState(() => new Animated.Value(0))[0];
  const press = useState(() => new Animated.Value(1))[0];

  const [aside] = useState(() => new Animated.Value(1));
  useEffect(() => {
    Animated.timing(aside, { toValue: state === 'aside' ? 0.22 : 1, duration: 220, useNativeDriver: NATIVE }).start();
  }, [state, aside]);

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
      : state === 'said'
        ? { borderColor: colors.primary, backgroundColor: colors.primarySoft }
        : { borderColor: glass.edge, backgroundColor: glass.card };

  return (
    <Animated.View style={{ opacity: aside, transform: [{ translateX: shake }, { scale: press }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Say ${choice.target}${showEnglish ? `, ${choice.english}` : ''}${
          state === 'wrong' ? ', already tried' : ''
        }`}
        disabled={disabled || state !== 'idle'}
        onPress={onPress}
        onPressIn={() => Animated.spring(press, { toValue: 0.97, useNativeDriver: NATIVE, friction: 6, tension: 220 }).start()}
        onPressOut={() => Animated.spring(press, { toValue: 1, useNativeDriver: NATIVE, friction: 5, tension: 220 }).start()}
        style={[styles.choice, look]}
      >
        <View style={{ flex: 1 }}>
          <TargetText target={choice.target} roman={choice.roman} size="sm" align="left" tight ink={{ text: glass.text, muted: glass.roman, roles: glass.scheme }} plain={state === 'wrong'} />
          {showEnglish && (
            <Text style={[styles.choiceEnglish, { color: glass.english }]}>
              {state === 'wrong' ? choice.english : <RoleEnglish english={choice.english} target={choice.target} roman={choice.roman} neutral={glass.text} />}
            </Text>
          )}
        </View>
        {state === 'wrong' && <Text style={[styles.mark, { color: colors.wrong }]}>✗</Text>}
      </Pressable>
      <View pointerEvents="box-none" style={styles.lookUp}>
        <BreakdownButton line={choice} tint={glass.icon} allow={allowLook} />
      </View>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) => {
  const SPEECH = PAPER[colors.scheme === 'dark' ? 'dark' : 'light'];
  return StyleSheet.create({
    narration: {
      backgroundColor: 'rgba(16, 24, 28, 0.82)',
      borderRadius: radius.md,
      paddingVertical: 10,
      paddingHorizontal: 14,
      maxWidth: 560,
    },
    narrationText: { fontSize: 15, color: '#FFFFFF', fontStyle: 'italic', lineHeight: 21 },
    bubble: {
      minWidth: 190,
      maxWidth: '100%',
      backgroundColor: SPEECH.paper,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: SPEECH.edge,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 3 },
      paddingVertical: 10,
      paddingHorizontal: 18,
    },
    tailBox: { position: 'absolute', top: -15, left: 0, right: 0, height: 15, alignItems: 'center', overflow: 'hidden' },
    bubbleTail: {
      marginTop: 4.5,
      width: 20,
      height: 20,
      backgroundColor: SPEECH.paper,
      borderLeftWidth: 1,
      borderTopWidth: 1,
      borderColor: SPEECH.edge,
      borderTopLeftRadius: 4,
      transform: [{ rotate: '45deg' }],
    },
    bubbleEnglish: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: SPEECH.button },
    bubbleSpeaker: { backgroundColor: SPEECH.button, borderWidth: 0 },
    bubbleLook: { width: 40, height: 40, borderRadius: 20, backgroundColor: SPEECH.button },
    bubbleTools: { alignSelf: 'stretch', justifyContent: 'space-between', gap: 6 },
    bubbleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    english: { fontSize: 15, lineHeight: 19, color: SPEECH.muted },
    revealBox: {
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: SPEECH.edge,
      borderRadius: radius.sm,
      paddingVertical: 8,
      paddingHorizontal: 10,
      alignItems: 'center',
    },
    revealText: { color: SPEECH.muted, fontSize: 14, fontWeight: '600' },
    revealLink: { color: SPEECH.accent, fontSize: 14, fontWeight: '700' },
    playerBubble: {
      alignSelf: 'flex-end',
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
      borderWidth: 2,
      borderRadius: radius.lg,
      borderBottomRightRadius: 6,
      paddingVertical: 8,
      paddingHorizontal: 14,
      maxWidth: '80%',
      gap: 2,
    },
    playerLabel: { fontSize: 12, fontWeight: '800', color: colors.primaryText },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1.2,
      borderRadius: radius.lg,
      paddingVertical: 7,
      paddingLeft: 18,
      paddingRight: 50,
      gap: 10,
    },
    choiceEnglish: { fontSize: 14, lineHeight: 18, color: colors.muted },
    mark: { fontSize: 22, fontWeight: '800', alignSelf: 'flex-start' },
    // 🔍 at the right of a choice, beside (not inside) the button that picks it
    lookUp: { position: 'absolute', right: 10, top: 0, bottom: 0, justifyContent: 'center' },
  });
});
