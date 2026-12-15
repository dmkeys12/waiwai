import { ComponentProps, createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import type { VoiceGender } from '@/audio/speech';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { furigana } from '@/content/furigana';
import { englishSpans, Role, roleByChar, romanSpans, roleSpans } from '@/content/roles';

import { segmentLine } from '@/content/segment';
import { lang } from '@/languages';
import { MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors, usePartColor } from '@/state/theme';
import { asWidth, useGlide } from './motion';

/** Full-screen page with a centred, width-capped column (good on folded, unfolded and desktop). */
/** On inside a chat's glass (see ChatGlass): screens there sit straight in it, with no page or safe area of their own */
export const FramedContext = createContext(false);
/** The space either side of a screen's content inside the glass, which is already in from the edges */
const FRAMED_PADDING = 8;

export function Screen({
  children,
  style,
  withBottomInset = true,
  page,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** false on tab screens, where the tab bar already handles the bottom safe area */
  withBottomInset?: boolean;
  /** A page colour of its own */
  page?: string;
}) {
  const styles = useStyles();
  const framed = useContext(FramedContext);
  if (framed) return <View style={[styles.column, { paddingHorizontal: FRAMED_PADDING }, style]}>{children}</View>;
  return (
    <SafeAreaView style={[styles.safe, !!page && { backgroundColor: page }]} edges={withBottomInset ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}>
      <View style={[styles.column, style]}>{children}</View>
    </SafeAreaView>
  );
}

const COLUMN_PADDING = 16;

/**
 * ScrollView for use inside <Screen>. It stretches out to the window edges so the mouse wheel and touch
 * scrolling work in the side margins on wide screens, while the content stays in the centred column.
 */
export function ScrollArea({ style, contentContainerStyle, ...rest }: ComponentProps<typeof ScrollView>) {
  const { width } = useWindowDimensions();
  const framed = useContext(FramedContext);
  const side = framed ? FRAMED_PADDING : Math.max(0, (width - MAX_CONTENT_WIDTH) / 2) + COLUMN_PADDING;
  return (
    <ScrollView
      {...rest}
      style={[{ marginHorizontal: -side }, style]}
      contentContainerStyle={[{ paddingHorizontal: side }, contentContainerStyle]}
    />
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'correct' | 'wrong';

export function Button({
  label,
  onPress,
  disabled,
  variant = 'primary',
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();
  const styles = useStyles();
  const bg = {
    primary: colors.primary,
    secondary: colors.card,
    correct: colors.correct,
    wrong: colors.wrong,
  }[variant];
  const fg = variant === 'secondary' ? colors.primaryText : '#fff';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: disabled ? colors.locked : bg, opacity: pressed ? 0.85 : 1 },
        variant === 'secondary' && styles.buttonSecondary,
        style,
      ]}
    >
      <Text style={[styles.buttonText, { color: disabled ? '#fff' : fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Cuts spans of text where `marked` (by character) changes, so a part can be tinted */
function cutMarked<T extends { text: string }>(spans: T[], marked?: boolean[]): (T & { marked?: boolean })[] {
  if (!marked) return spans;
  const out: (T & { marked?: boolean })[] = [];
  let i = 0;
  for (const sp of spans) {
    const start = out.length;
    for (const ch of [...sp.text]) {
      const m = !!marked[i++];
      const last = out.length > start ? out[out.length - 1] : undefined;
      if (last && last.marked === m) last.text += ch;
      else out.push({ ...sp, text: ch, marked: m });
    }
  }
  return out;
}

/** Shows Cantonese according to settings: characters and/or Jyutping. */
export function TargetText({
  target,
  roman,
  size = 'md',
  hideRoman,
  align = 'center',
  tight,
  ink,
  plain,
  marked,
}: {
  target: string;
  roman: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Characters to tint (by position), e.g. the part of a sentence that changed */
  marked?: boolean[];
  hideRoman?: boolean;
  align?: 'center' | 'left';
  /** Lines closer together */
  tight?: boolean;
  /** Its own colours, for the characters and the Jyutping, where it isn't on the page's background */
  ink?: { text: string; muted: string; roles?: 'light' | 'dark' };
  /** Leave the parts of the sentence uncoloured (see roles) */
  plain?: boolean;
}) {
  const colors = useColors();
  const { settings } = useApp();
  // the doing word in its own colour, who and how many more quietly (not on a coloured bubble, which has its own ink)
  // on a background of its own (ink), parts are coloured only if it says which colours read on it
  const part = usePartColor(ink?.roles);
  const colourParts = !plain && (!ink || !!ink.roles) && part.on;
  const spans = useMemo(() => (colourParts && !lang().script.furigana ? roleSpans(target, roman) : null), [colourParts, target, roman]);
  const romanParts = useMemo(() => (colourParts ? romanSpans(target, roman) : null), [colourParts, target, roman]);
  const showTarget = settings.showCharacters;
  const showJyut = settings.showRoman && !hideRoman;
  const targetSize = { sm: 20, md: 26, lg: 36, xl: 56 }[size];
  const jyutSize = { sm: 13, md: 15, lg: 18, xl: 22 }[size];
  // If characters are off and Jyutping is hidden for this exercise, still show something.
  const fallbackToTarget = !showTarget && !showJyut;
  return (
    <View style={{ alignItems: align === 'center' ? 'center' : 'flex-start', ...(lang().script.furigana && { alignSelf: 'stretch' }) }}>
      {(showTarget || fallbackToTarget) &&
        (lang().script.furigana ? (
          <Furigana target={target} roman={roman} size={targetSize} color={ink?.text ?? colors.text} rubyColor={ink?.muted ?? colors.muted} align={align} colourParts={colourParts} marked={marked} scheme={ink?.roles} />
        ) : (
          <Text style={{ fontSize: targetSize, color: ink?.text ?? colors.text, fontWeight: '600', textAlign: align, ...(tight && { lineHeight: targetSize * 1.22 }) }}>
            {spans || marked
              ? cutMarked<{ text: string; role?: Role }>(spans ?? [{ text: target }], marked).map((sp, i) =>
                  sp.role || sp.marked ? (
                    <Text key={i} style={[sp.role && { color: part.color(sp.role) }, sp.marked && { backgroundColor: `${(sp.role && part.color(sp.role)) || colors.muted}33`, borderRadius: 4 }]}>
                      {sp.text}
                    </Text>
                  ) : (
                    sp.text
                  ),
                )
              : target}
          </Text>
        ))}
      {showJyut && (
        <Text
          style={{
            fontSize: showTarget ? jyutSize : targetSize * 0.8,
            color: showTarget ? (ink?.muted ?? colors.muted) : (ink?.text ?? colors.text),
            fontWeight: showTarget ? '400' : '600',
            textAlign: align,
            ...(tight && { lineHeight: (showTarget ? jyutSize : targetSize * 0.8) * 1.25 }),
          }}
        >
          {/* in a coloured line, a word with no part is the same colour as in the characters above it */}
          {romanParts
            ? romanParts.map((sp, i) => (
                <Text key={i} style={{ color: part.color(sp.role) ?? ink?.text ?? colors.text }}>
                  {sp.text}
                </Text>
              ))
            : roman}
        </Text>
      )}
    </View>
  );
}

/**
 * A sentence's English, coloured to match the sentence (the doing word, who, how many), for inside a Text.
 * Plain when the parts can't be found in the English, or colours are off.
 */
export function RoleEnglish({
  english,
  target,
  roman,
  scheme,
  neutral,
}: {
  english: string;
  target: string;
  roman: string;
  scheme?: 'light' | 'dark';
  /** The colour of the words with no part (as in the characters); the line's own when it isn't coloured */
  neutral?: string;
}) {
  const part = usePartColor(scheme);
  const on = part.on;
  const spans = useMemo(() => {
    if (!on || !roleSpans(target, roman)) return null;
    const ids = segmentLine(target, roman).flatMap((s) => (s.info?.wordId ? [s.info.wordId] : []));
    return englishSpans(english, ids);
  }, [on, english, target, roman]);
  if (!spans) return <>{english}</>;
  return (
    <>
      {spans.map((sp, i) =>
        <Text key={i} style={{ color: part.color(sp.role) ?? neutral ?? part.neutral, fontWeight: sp.role === 'doing' && part.color(sp.role) ? '700' : undefined }}>
          {sp.text}
        </Text>
      )}
    </>
  );
}

/**
 * A line's characters, or its romanisation (`part`), coloured by part, for inside a Text with its own style (chat
 * bubbles). Plain when colours are off or the line has no parts.
 */
export function RoleLine({
  target,
  roman,
  part: which = 'target',
  scheme,
  neutral,
}: {
  target: string;
  roman: string;
  part?: 'target' | 'roman';
  scheme?: 'light' | 'dark';
  /** The colour of the words with no part (as in the characters) */
  neutral?: string;
}) {
  const part = usePartColor(scheme);
  const spans = useMemo(() => (part.on ? (which === 'target' ? roleSpans(target, roman) : romanSpans(target, roman)) : null), [part.on, which, target, roman]);
  if (!spans) return <>{which === 'target' ? target : roman}</>;
  return (
    <>
      {spans.map((sp, i) =>
        <Text key={i} style={{ color: part.color(sp.role) ?? (which === 'target' ? undefined : (neutral ?? part.neutral)) }}>
          {sp.text}
        </Text>
      )}
    </>
  );
}

/**
 * A line with its kanji's readings above them (furigana), for languages that use them. Each piece sits in a column,
 * reading over text; pieces without a reading keep the same space above, so the line stays level.
 */
export function Furigana({
  target,
  roman,
  size: fullSize,
  color,
  rubyColor,
  align,
  colourParts,
  marked,
  scheme,
}: {
  target: string;
  roman: string;
  size: number;
  color: string;
  rubyColor: string;
  align: 'center' | 'left';
  /** The doing word in its own colour, who and how many more quietly (see roles) */
  colourParts?: boolean;
  /** Characters to tint (by position) */
  marked?: boolean[];
  /** See usePartColor */
  scheme?: 'light' | 'dark';
}) {
  const part = usePartColor(scheme);
  const parts = useMemo(() => {
    const plain = furigana(target, roman);
    const roles = colourParts || marked ? (colourParts ? roleByChar(target, roman) : [...target].map(() => undefined)) : null;
    return roles ? withRoles(plain, roles, marked) : plain;
  }, [target, roman, colourParts, marked]);
  // The width it has, measured while drawn at full size: once a line shrinks, a box that hugs its words shrinks too,
  // and measuring that would shrink the line again and again.
  const [room, setRoom] = useState({ key: '', width: 0 });
  const key = `${fullSize}|${target}`;
  const fit = fitLine(parts, fullSize, room.key === key ? room.width : 0);
  const ruby = Math.max(9, Math.round(fit.size * 0.42));
  return (
    <View
      accessible
      accessibilityLabel={target}
      onLayout={(e) => {
        const width = e.nativeEvent.layout.width;
        if (room.key !== key || (fit.size === fullSize && !fit.wrap) || width > room.width) setRoom({ key, width });
      }}
      style={{ alignSelf: 'stretch', minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: align === 'center' ? 'center' : 'flex-start' }}
    >
      {fit.parts.map((p, i) => (
        <View key={i} style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: ruby, lineHeight: ruby * 1.25, color: rubyColor }}>{p.reading ?? ' '}</Text>
          <Text
            style={[
              { fontSize: fit.size, lineHeight: fit.size * 1.22, color: part.color(p.role) ?? color, fontWeight: '600' },
              p.marked && { backgroundColor: `${part.color(p.role) ?? rubyColor}33`, borderRadius: 4 },
            ]}
          >
            {p.text}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Furigana text is never drawn smaller than this */
const MIN_FURIGANA_SIZE = 16;

type RubyPiece = { text: string; reading?: string; role?: Role; marked?: boolean };

/** Furigana pieces cut where the part of the sentence changes, each with its part (by character, from roleByChar) */
function withRoles(parts: RubyPiece[], roles: (Role | undefined)[], marked?: boolean[]): RubyPiece[] {
  const out: RubyPiece[] = [];
  let i = 0;
  for (const p of parts) {
    const chars = [...p.text];
    if (p.reading) {
      out.push({ ...p, role: roles[i], marked: !!marked?.[i] || undefined });
    } else {
      chars.forEach((ch, k) => {
        const role = roles[i + k];
        const m = !!marked?.[i + k] || undefined;
        const last = out[out.length - 1];
        if (k > 0 && last && last.role === role && last.marked === m) last.text += ch;
        else out.push({ text: ch, role, marked: m });
      });
    }
    i += chars.length;
  }
  return out;
}

/** How wide a piece of text is, in ems: kana and kanji are a full em, Latin letters and digits about half */
function ems(text: string): number {
  let n = 0;
  for (const ch of text) n += /[\u0000-\u024F\uFF61-\uFF9F]/.test(ch) ? 0.58 : 1;
  return n;
}

const pieceEms = (p: RubyPiece) => Math.max(ems(p.text), p.reading ? ems(p.reading) * 0.42 : 0);

/**
 * How to draw a furigana line in a width. Kana run together are one piece, which can't wrap, so a long word would run
 * off its card. A line that doesn't fit shrinks to sit on one line, a word down to half its size and a sentence to
 * 80% (never below MIN_FURIGANA_SIZE); past that it keeps its size and wraps between characters,
 * as Japanese does.
 */
function fitLine(parts: RubyPiece[], size: number, width: number): { size: number; parts: RubyPiece[]; wrap?: boolean } {
  if (!width) return { size, parts };
  const whole = parts.reduce((n, p) => n + pieceEms(p), 0);
  if (whole * size <= width * 1.03) return { size, parts };
  // a single word stays whole if it can; a sentence only gets a little smaller to fit, then wraps
  const oneLine = Math.floor(width / whole);
  const isWord = !parts.some((p) => /[\s。、！？!?.,]/.test(p.text));
  if (oneLine >= Math.max(size * (isWord ? 0.5 : 0.8), MIN_FURIGANA_SIZE)) return { size: oneLine, parts };
  const pieces = splitKana(parts);
  const longest = Math.max(...pieces.map(pieceEms));
  return { size: Math.max(MIN_FURIGANA_SIZE, Math.min(size, Math.floor(width / longest))), parts: pieces, wrap: true };
}

/** Pieces without readings split into characters, so the line can wrap anywhere; punctuation and small kana stay with the character before */
function splitKana(parts: RubyPiece[]): RubyPiece[] {
  const out: RubyPiece[] = [];
  for (const p of parts) {
    if (p.reading) out.push(p);
    else
      for (const ch of p.text) {
        const last = out[out.length - 1];
        if (last && !last.reading && /[。、！？!?.,」』）ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/.test(ch)) last.text += ch;
        else out.push({ text: ch, role: p.role, marked: p.marked });
      }
  }
  return out;
}

/**
 * In lessons: who says a piece of Cantonese when nobody is named (its unit host, see teacherOf).
 * Not set outside lessons, where the lesson voice is used.
 */
export const VoiceContext = createContext<((text: string) => string | undefined) | null>(null);

/** speak(), with the lesson's teacher as the speaker when none is given */
export function useSpeak() {
  const { speak } = useApp();
  const teacher = useContext(VoiceContext);
  return (text: string, opts: Parameters<typeof speak>[1] = {}) => speak(text, { ...opts, who: opts?.who ?? teacher?.(text) });
}

export function SpeakerButton({
  text,
  big,
  gender,
  who,
  label = 'Play audio',
  onPlay,
  allow,
  style,
  tint,
}: {
  text: string;
  /** Asked first on each press: it only plays if this says yes (e.g. help that costs a medal asks twice) */
  allow?: () => boolean;
  big?: boolean;
  gender?: VoiceGender;
  /** A World character id, for their recorded voice */
  who?: string;
  label?: string;
  /** Called each time it's pressed (e.g. to count a hint) */
  onPlay?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Draws a plain icon in this colour */
  tint?: string;
}) {
  const styles = useStyles();
  const speak = useSpeak();
  const size = big ? 96 : 44;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        if (allow && !allow()) return;
        speak(text, { gender, who });
        onPlay?.();
      }}
      style={({ pressed }) => [
        styles.speaker,
        { width: size, height: size, borderRadius: size / 2, opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      {tint ? (
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5Z" fill={tint} stroke={tint} strokeWidth={1.4} strokeLinejoin="round" />
          <Path d="M15.3 9.2a4 4 0 0 1 0 5.6M17.8 6.7a7.5 7.5 0 0 1 0 10.6" stroke={tint} strokeWidth={1.9} strokeLinecap="round" fill="none" />
        </Svg>
      ) : (
        <Text style={{ fontSize: big ? 40 : 20 }}>🔊</Text>
      )}
    </Pressable>
  );
}

export type TileState = 'idle' | 'selected' | 'correct' | 'wrong' | 'done';

/** A colour for chosen answers and the progress bar (a lesson uses its unit's colour); the app's teal if not set */
export const TintContext = createContext<string | null>(null);

export function Tile({
  children,
  onPress,
  state = 'idle',
  disabled,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  state?: TileState;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();
  const styles = useStyles();
  const tint = useContext(TintContext);
  const look = {
    idle: { borderColor: colors.border, backgroundColor: colors.card },
    selected: { borderColor: tint ?? colors.primary, backgroundColor: tint ? `${tint}33` : colors.primarySoft },
    correct: { borderColor: colors.correct, backgroundColor: colors.correctBg },
    wrong: { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
    done: { borderColor: colors.border, backgroundColor: colors.bg, opacity: 0.4 },
  }[state];
  // a little life: a pop when chosen, a bounce when right, a shake when wrong
  const [scale] = useState(() => new Animated.Value(1));
  const [shake] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (state === 'selected') {
      scale.setValue(0.94);
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 220, useNativeDriver: NATIVE_ANIM }).start();
    } else if (state === 'correct') {
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.07, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_ANIM }),
        Animated.spring(scale, { toValue: 1, friction: 3, tension: 160, useNativeDriver: NATIVE_ANIM }),
      ]).start();
    } else if (state === 'wrong') {
      shake.setValue(0);
      Animated.sequence(
        [8, -8, 6, -6, 3, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 55, easing: Easing.linear, useNativeDriver: NATIVE_ANIM })),
      ).start();
    }
  }, [state, scale, shake]);
  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={() => Animated.timing(scale, { toValue: 0.97, duration: 80, useNativeDriver: NATIVE_ANIM }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, friction: 5, tension: 220, useNativeDriver: NATIVE_ANIM }).start()}
      disabled={disabled || state === 'done'}
      style={[styles.tile, look, style, { transform: [{ scale }, { translateX: shake }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

const NATIVE_ANIM = Platform.OS !== 'web';
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A rounded bar that glides forward as `value` (0..1) grows */
/**
 * `ends`: which ends are rounded. A bar split into stretches (a lesson's parts) rounds only its outer
 * ends, so the stretches read as one bar with square joins.
 */
export function ProgressBar({ value, color, ends = 'both', thin }: { value: number; color?: string; ends?: 'both' | 'left' | 'right' | 'none'; thin?: boolean }) {
  const styles = useStyles();
  const fill = useGlide(Math.max(0, Math.min(1, value)), { duration: 350 });
  const square = ends !== 'both';
  const r = 7;
  const corners = square
    ? {
        borderTopLeftRadius: ends === 'left' ? r : 0,
        borderBottomLeftRadius: ends === 'left' ? r : 0,
        borderTopRightRadius: ends === 'right' ? r : 0,
        borderBottomRightRadius: ends === 'right' ? r : 0,
      }
    : null;
  return (
    <View style={[styles.progressTrack, corners, thin && { height: 6 }]}>
      {/* in a split bar the fill is square too: the track's corners clip it */}
      <Animated.View style={[styles.progressFill, square && { borderRadius: 0 }, { width: asWidth(fill) }, color ? { backgroundColor: color } : null]} />
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  column: { flex: 1, width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', paddingHorizontal: COLUMN_PADDING },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: { borderWidth: 2, borderColor: colors.border },
  buttonText: { fontSize: 17, lineHeight: 22, fontWeight: '700', letterSpacing: 0.3 },
  speaker: {
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  tile: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: { flex: 1, height: 14, borderRadius: 7, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 7 },
  }),
);
