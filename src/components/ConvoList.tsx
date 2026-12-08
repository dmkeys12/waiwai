import { ReactNode, useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewInstance } from 'react-native';
import { LevelBadge } from '@/components/LevelBadge';
import { radius } from '@/config/brand';
import { MedalPair } from '@/features/world/components/Medal';
import type { LevelStatus } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

/**
 * The conversation list shared by Chat and World's places: a heading per badge level, a card per
 * conversation (picture, title, one line about it, its unit as a faint watermark and its two medals), and
 * a line between the ones you're ready for and the ones still to unlock.
 */

/** Where a card stands: ready to play (green), the next to unlock (orange), or later (grey) */
export type ConvoTone = 'ready' | 'next' | 'later';

/** Orange, for things that want your attention */
export const todoColour = (scheme: string) => (scheme === 'dark' ? '#F2A93B' : '#B05F0C');

/** A card's edge colour for where it stands */
export function toneColour(tone: ConvoTone, colors: ReturnType<typeof useColors>): string {
  return tone === 'ready' ? colors.correct : tone === 'next' ? todoColour(colors.scheme) : colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.22)' : colors.locked;
}

/** A badge level's heading: its badge, its name and how many medals you've won there */
export function ConvoLevelHead({ st, tally, onPicture = true }: { st: LevelStatus; tally: string; /** Over a picture (white with a shadow), or on a plain panel */ onPicture?: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  const plain = !onPicture && { color: colors.text, textShadowColor: 'transparent' };
  return (
    <View style={styles.levelHead}>
      <LevelBadge label={st.level.label} color={st.level.color} progress={st.progress} earned={st.earned} size="xs" />
      <Text style={[styles.levelTitle, plain]} numberOfLines={1}>
        {st.level.label} · {st.level.name}
      </Text>
      <Text style={[styles.levelCount, plain]}>{tally}</Text>
    </View>
  );
}

/** How many of a list's medals (a silver and a gold each) you've won */
export const medalTally = (medals: { silver: boolean; gold: boolean }[]) => `${medals.reduce((n, m) => n + (m.silver ? 1 : 0) + (m.gold ? 1 : 0), 0)}/${medals.length * 2} medals`;

/** The line above the first conversation still to unlock: "Ready to practise", and the unit to do next */
export function ReadyLine({ unitNumber, unitTitle, onUnit }: { unitNumber?: number; unitTitle?: string; onUnit?: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const todo = todoColour(colors.scheme);
  return (
    <View style={styles.readyLine}>
      <View style={[styles.readyRule, { backgroundColor: colors.correct }]} />
      <Text style={[styles.status, { color: colors.correct }]} accessibilityRole="header">
        ↑ Ready to practise
      </Text>
      {unitNumber !== undefined && (
        <>
          <Text style={[styles.status, { color: colors.correct }]}>·</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Unit ${unitNumber} next${unitTitle ? `: ${unitTitle}` : ''}. Open the lesson`} onPress={onUnit} hitSlop={{ top: 10, bottom: 10, left: 6, right: 10 }}>
            <Text style={[styles.status, { color: todo }]}>Unit {unitNumber} next ›</Text>
          </Pressable>
        </>
      )}
      <View style={[styles.readyRule, { backgroundColor: todo }]} />
    </View>
  );
}

/**
 * One conversation's card, kept to two lines. Its edge says where it stands; tapping it calls onOpen with
 * where it is on screen (for the pop-up of ways to play). An extra line (a refresh that's due) sits under
 * the description, outside the button.
 */
export function ConvoCard({
  tone,
  picture,
  title,
  description,
  unitNumber,
  medals,
  label,
  onOpen,
  extra,
  children,
}: {
  tone: ConvoTone;
  picture: ReactNode;
  title: string;
  description: string;
  /** The unit that unlocks it (1, 2, 3…), shown as a watermark */
  unitNumber?: number;
  medals: { silver: boolean; gold: boolean };
  /** What a screen reader says for it */
  label: string;
  onOpen: (at: { x: number; y: number; w: number; h: number }) => void;
  extra?: { text: string; color: string; label: string; onPress: () => void };
  /** The pop-up, when it's open */
  children?: ReactNode;
}) {
  const styles = useStyles();
  const colors = useColors();
  const cardRef = useRef<ViewInstance>(null);
  return (
    <View ref={cardRef} style={[styles.card, { borderLeftColor: toneColour(tone, colors) }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${description}${unitNumber ? ` Unit ${unitNumber}.` : ''} ${label}. Silver medal ${medals.silver ? 'won' : 'not won yet'}, gold medal ${medals.gold ? 'won' : 'not won yet'}. Choose how to play it`}
        onPress={() => cardRef.current?.measureInWindow((x, y, w, h) => onOpen({ x, y, w, h }))}
        style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
      >
        {/* the unit that unlocks it, as a faint watermark just left of the medals, centred on the row */}
        {unitNumber !== undefined && (
          <View pointerEvents="none" style={styles.unitMarkBox}>
            <Text style={styles.unitMark}>{unitNumber}</Text>
            <Text style={styles.unitMarkLabel}>UNIT</Text>
          </View>
        )}
        {picture}
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.cardDesc} numberOfLines={1}>
            {description}
          </Text>
          {/* the extra line below isn't part of the button that opens it */}
          {extra && <View style={{ height: 21 }} />}
        </View>
        <MedalPair silver={medals.silver} gold={medals.gold} size={32} />
      </Pressable>
      {extra && (
        <Pressable accessibilityRole="button" accessibilityLabel={extra.label} onPress={extra.onPress} hitSlop={{ top: 4, bottom: 8, left: 8, right: 12 }} style={styles.link}>
          <Text style={[styles.status, { color: extra.color }]}>{extra.text}</Text>
        </Pressable>
      )}
      {children}
    </View>
  );
}

/** A colour, a little see-through */
const glass = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

const shadow = { textShadowColor: 'rgba(0, 0, 0, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 };

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    card: {
      // frosted: a little see-through, with a fine light edge and a soft shadow
      // dark: a cool charcoal blue, so a sunset doesn't turn the cards brown
      backgroundColor: colors.scheme === 'dark' ? 'rgba(20, 32, 42, 0.78)' : glass(colors.card, 0.78),
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.6)',
      // a slightly brighter top edge, like light catching glass
      borderTopColor: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.85)',
      shadowColor: '#000',
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
      ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : null),
      borderLeftWidth: 6,
      paddingVertical: 8,
      paddingHorizontal: 10,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
    cardDesc: { fontSize: 13, lineHeight: 18, color: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.88)' : colors.muted },
    levelHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 4, paddingHorizontal: 2 },
    levelTitle: { flex: 1, fontSize: 14, fontWeight: '900', letterSpacing: 0.3, color: '#FFFFFF', ...shadow },
    levelCount: { fontSize: 12, fontWeight: '800', color: '#FFFFFF', ...shadow },
    unitMarkBox: { position: 'absolute', right: 66, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
    unitMarkLabel: { position: 'absolute', top: -7, alignSelf: 'center', fontSize: 8, lineHeight: 10, fontWeight: '900', letterSpacing: 1.5, color: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.14)' },
    unitMark: { fontSize: 44, lineHeight: 44, fontWeight: '900', color: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)', fontVariant: ['tabular-nums'] },
    readyLine: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2, paddingHorizontal: 2 },
    readyRule: { flex: 1, height: 2, borderRadius: 1, opacity: 0.8 },
    status: { fontSize: 13, fontWeight: '700' },
    link: { position: 'absolute', left: 66, bottom: 7, height: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
  }),
);
