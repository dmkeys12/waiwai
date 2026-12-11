import { StyleSheet, Text, View } from 'react-native';
import type { VoiceGender } from '@/audio/speech';
import type { WordState } from '@/engine/words';
import { STRONG_SESSIONS } from '@/engine/words';
import { makeStyles, Palette, useColors } from '@/state/theme';
import { SpeakerButton, TargetText } from './ui';

/**
 * The top of a word's card, the same wherever a word opens (My Words, and Word by word in World and
 * Chat): how well you know it and its unit, then the word, its reading and meaning, and a play button.
 */

export const STATE_LABEL: Record<WordState, string> = {
  strong: 'Strong',
  growing: 'Getting there',
  new: 'Introduced',
  review: 'Needs practice',
  unseen: 'Not met yet',
};

/** Fill and ink for each state, in the light and dark themes */
export function stateColors(c: Palette): Record<WordState, { bg: string; ink: string }> {
  const dark = c.scheme === 'dark';
  return {
    strong: { bg: c.correct, ink: '#fff' },
    growing: dark ? { bg: '#24533A', ink: '#CFF0DA' } : { bg: '#BFE5C9', ink: '#1F5B37' },
    new: dark ? { bg: '#4A3C12', ink: '#F6DE95' } : { bg: '#FCE9A8', ink: '#6B4E00' },
    // the words to act on: bright, so they stand out from the rest
    review: dark ? { bg: '#D9622A', ink: '#fff' } : { bg: '#D45A1E', ink: '#fff' },
    unseen: dark ? { bg: '#2C393E', ink: '#7D8D92' } : { bg: '#EEE8DF', ink: '#9A9187' },
  };
}

export interface Tag {
  text: string;
  bg: string;
  fg: string;
}

/** The unit pill: green once you've had the lesson that teaches it */
export function unitTag(c: Palette, unit: number, learned: boolean): Tag {
  return learned ? { text: `Unit ${unit}`, bg: c.correctBg, fg: c.correct } : { text: `New · Unit ${unit}`, bg: c.noteBg, fg: c.text };
}

export function WordHead({
  target,
  roman,
  english,
  state,
  tag,
  play,
  compact,
}: {
  target: string;
  roman: string;
  english: string;
  /** How well you know it (left out for words the course doesn't teach) */
  state?: WordState;
  /** Its unit, or what kind of word it is */
  tag?: Tag;
  play: { text: string; who?: string; gender?: VoiceGender };
  /** Smaller, where it shares the screen (Word by word) */
  compact?: boolean;
}) {
  const styles = useStyles();
  const colors = useColors();
  const palette = stateColors(colors);
  return (
    <View style={{ gap: compact ? 8 : 12 }}>
      {(state || tag) && (
        <View style={styles.tags}>
          {state ? (
            <View style={[styles.pill, { backgroundColor: palette[state].bg }]}>
              <Text style={[styles.pillText, { color: palette[state].ink }]}>{STATE_LABEL[state]}</Text>
            </View>
          ) : (
            <View />
          )}
          {tag && (
            <View style={[styles.pill, { backgroundColor: tag.bg }]}>
              <Text style={[styles.pillText, { color: tag.fg }]}>{tag.text}</Text>
            </View>
          )}
        </View>
      )}
      <View style={styles.row}>
        <View style={{ flex: 1, gap: 2 }}>
          <TargetText target={target} roman={roman} size={compact ? 'md' : 'lg'} align="left" tight />
          <Text style={[styles.english, compact && styles.englishCompact]}>{english}</Text>
        </View>
        <SpeakerButton
          text={play.text}
          who={play.who}
          gender={play.gender}
          label={`Play ${target}`}
          tint={colors.primaryText}
          style={compact ? styles.speakerCompact : styles.speaker}
        />
      </View>
    </View>
  );
}

/** Right in how many of the practice sessions a word needs to be strong */
export function StrengthBar({ sessions, thin }: { sessions: number; thin?: boolean }) {
  const styles = useStyles();
  const palette = stateColors(useColors());
  return (
    <View style={styles.bar}>
      {Array.from({ length: STRONG_SESSIONS }, (_, i) => (
        <View key={i} style={[styles.seg, thin && { height: 6 }, { backgroundColor: i < sessions ? palette.strong.bg : palette.unseen.bg }]} />
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    tags: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    pill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
    pillText: { fontSize: 13, fontWeight: '800' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    english: { fontSize: 20, fontWeight: '800', color: colors.text },
    englishCompact: { fontSize: 16 },
    speaker: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primarySoft },
    speakerCompact: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft },
    bar: { flexDirection: 'row', gap: 6 },
    seg: { flex: 1, height: 8, borderRadius: 4 },
  }),
);
