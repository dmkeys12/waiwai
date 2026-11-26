import { ComponentProps, createContext, ReactNode, useContext, useEffect, useState } from 'react';
import type { VoiceGender } from '@/audio/speech';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/** Full-screen page with a centred, width-capped column (good on folded, unfolded and desktop). */
export function Screen({
  children,
  style,
  withBottomInset = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** false on tab screens, where the tab bar already handles the bottom safe area */
  withBottomInset?: boolean;
}) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.safe} edges={withBottomInset ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}>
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
  const side = Math.max(0, (width - MAX_CONTENT_WIDTH) / 2) + COLUMN_PADDING;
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

/** Shows Cantonese according to settings: characters and/or Jyutping. */
export function CantoText({
  hanzi,
  jyutping,
  size = 'md',
  hideJyutping,
  align = 'center',
}: {
  hanzi: string;
  jyutping: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  hideJyutping?: boolean;
  align?: 'center' | 'left';
}) {
  const colors = useColors();
  const { settings } = useApp();
  const showHanzi = settings.showCharacters;
  const showJyut = settings.showJyutping && !hideJyutping;
  const hanziSize = { sm: 20, md: 26, lg: 36, xl: 56 }[size];
  const jyutSize = { sm: 13, md: 15, lg: 18, xl: 22 }[size];
  // If characters are off and Jyutping is hidden for this exercise, still show something.
  const fallbackToHanzi = !showHanzi && !showJyut;
  return (
    <View style={{ alignItems: align === 'center' ? 'center' : 'flex-start' }}>
      {(showHanzi || fallbackToHanzi) && (
        <Text style={{ fontSize: hanziSize, color: colors.text, fontWeight: '600', textAlign: align }}>{hanzi}</Text>
      )}
      {showJyut && (
        <Text
          style={{
            fontSize: showHanzi ? jyutSize : hanziSize * 0.8,
            color: showHanzi ? colors.muted : colors.text,
            fontWeight: showHanzi ? '400' : '600',
            textAlign: align,
          }}
        >
          {jyutping}
        </Text>
      )}
    </View>
  );
}

export function SpeakerButton({
  text,
  big,
  gender,
  who,
  label = 'Play audio',
  onPlay,
}: {
  text: string;
  big?: boolean;
  gender?: VoiceGender;
  /** A World character id, for their recorded voice */
  who?: string;
  label?: string;
  /** Called each time it's pressed (e.g. to count a hint) */
  onPlay?: () => void;
}) {
  const styles = useStyles();
  const { speak } = useApp();
  const size = big ? 96 : 44;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        speak(text, { gender, who });
        onPlay?.();
      }}
      style={({ pressed }) => [
        styles.speaker,
        { width: size, height: size, borderRadius: size / 2, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={{ fontSize: big ? 40 : 20 }}>🔊</Text>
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

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(1, value)) * 100}%` }, color ? { backgroundColor: color } : null]} />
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
