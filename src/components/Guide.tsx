import { createContext, ReactNode, useContext, useRef } from 'react';
import { Platform, StyleProp, StyleSheet, Text, View, ViewInstance, ViewStyle } from 'react-native';
import { radius } from '@/config/brand';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { CHARACTERS } from '@/features/world/data/world';
import { makeStyles, useColors } from '@/state/theme';
import { TintContext } from './ui';

/**
 * The unit's guide in lesson questions: their picture top-left with the question's instruction on the
 * right, and, when they say something, a speech bubble underneath with its tail pointing up at them.
 */

/** The lesson's guide (its unit's host), if it has one */
export const GuideContext = createContext<string | undefined>(undefined);

/**
 * Whether to show the instruction on simple questions ("Tap the right picture"). Shown in the first
 * section, while the question types are new; after that you know them.
 */
export const ShowPromptsContext = createContext(true);

/**
 * The "Meet your guide" picture flying into place: while `waiting`, the guide's spot stays empty, and the
 * first guide picture to be laid out calls `land` with itself so the flying copy can head there.
 */
export const GuideLandingContext = createContext<{ waiting: boolean; land: (spot: ViewInstance) => void } | null>(null);

/**
 * For views that get measured (the flying guide picture): Android may otherwise merge them away. On web
 * there's nothing to merge, and the prop would end up as a stray attribute on the page.
 */
export const KEEP_VIEW = Platform.OS === 'web' ? {} : { collapsable: false };

/** The guide's picture in the top row */
export const GUIDE_SIZE = 72;

function GuidePicture({ who, size = GUIDE_SIZE }: { who: string; size?: number }) {
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  const landing = useContext(GuideLandingContext);
  const ref = useRef<ViewInstance>(null);
  return (
    <View
      ref={ref}
      {...KEEP_VIEW}
      accessible
      accessibilityLabel={CHARACTERS[who]?.name ?? 'Your guide'}
      onLayout={() => {
        if (landing?.waiting && ref.current) landing.land(ref.current);
      }}
      style={{ opacity: landing?.waiting ? 0 : 1 }}
    >
      <ChatAvatar characterId={who} size={size} ring={tint} />
    </View>
  );
}

/**
 * A question's top row: the guide (or `who`, whoever is speaking) on the left and the instruction on the
 * right. Without a guide it's just the instruction. `optional`: a simple question's instruction, left out
 * after the first section. `badge` (NEW WORD) takes the instruction's place.
 */
export function GuideRow({ who, prompt, optional, badge, size }: { who?: string; prompt?: string; optional?: boolean; badge?: string; /** the guide's picture, smaller on a busy card */ size?: number }) {
  const styles = useStyles();
  const guide = useContext(GuideContext);
  const showPrompts = useContext(ShowPromptsContext);
  const person = who ?? guide;
  const instruction = prompt && (showPrompts || !optional) ? prompt : undefined;
  const label = badge ? <Text style={[styles.badge, person && { alignSelf: 'flex-end' }]}>{badge}</Text> : instruction ? <Text style={[styles.prompt, person && { textAlign: 'right' }]}>{instruction}</Text> : null;
  if (!person) return label;
  return (
    <View style={styles.row}>
      <GuidePicture who={person} size={size} />
      <View style={{ flex: 1, alignItems: 'flex-end' }}>{label}</View>
    </View>
  );
}

/**
 * What the guide says, in a bubble under the top row with its tail pointing up at them. `style` is the
 * card's own look (a question card, or a smaller speech card); `tailColor` matches the card's top edge.
 */
export function SpeechBubble({ children, style, edge = 2, guideSize = GUIDE_SIZE }: { children: ReactNode; style?: StyleProp<ViewStyle>; edge?: number; /** the picture the tail points up at */ guideSize?: number }) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  return (
    <View style={[styles.bubble, { borderColor: tint }, style, { marginTop: 12, overflow: 'visible' }]}>
      {/* the tail's edges are as thick as the card's top edge, so they join up */}
      <View style={[styles.tail, { borderColor: tint, borderLeftWidth: edge, borderTopWidth: edge, top: -9 - edge / 2, left: guideSize / 2 - 9 }]} />
      {children}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    prompt: { fontSize: 22, fontWeight: '700', color: colors.text },
    badge: {
      alignSelf: 'flex-start',
      backgroundColor: colors.accent,
      color: '#fff',
      fontWeight: '800',
      fontSize: 12,
      letterSpacing: 1,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      overflow: 'hidden',
    },
    bubble: { marginTop: 12, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, padding: 12, gap: 8 },
    tail: {
      position: 'absolute',
      left: GUIDE_SIZE / 2 - 9,
      width: 18,
      height: 18,
      backgroundColor: colors.card,
      transform: [{ rotate: '45deg' }],
    },
  }),
);
