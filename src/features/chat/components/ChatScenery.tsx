import { useIsFocused } from 'expo-router';
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { timeOfDay } from '@/components/learn/SceneBanner';
import { FramedContext } from '@/components/ui';
import { MAX_CONTENT_WIDTH } from '@/config/brand';
import { useReducedMotion } from '@/features/world/components/anim';
import { lang } from '@/languages';
import { useGoBack } from '@/navigation';
import { makeStyles, useColors } from '@/state/theme';

/** The tab bar's height above the phone's own bottom edge (the tabs layout uses it too) */
export const TAB_BAR = 64;

/**
 * Chat's scene, by language: a tall painting of the harbour, skyline at the top and water below, at the time of
 * day it is (morning, afternoon, sunset, night, as Learn's pictures). The four are the same picture in different
 * light, so the layout below fits them all.
 */
const SCENES: Record<string, { pictures: number[]; aspect: number; peak: number; middle: number }> = {
  // middle: what's kept in the middle when the sides are cut off (Hong Kong: between the Bank of China and the IFC)
  // peak: how far down the painting the top of its tallest building is (the IFC; Tokyo Tower's tip)
  yue: {
    pictures: [
      require('../../../../assets/chat/hongkong-morning.webp'),
      require('../../../../assets/chat/hongkong-afternoon.webp'),
      require('../../../../assets/chat/hongkong-sunset.webp'),
      require('../../../../assets/chat/hongkong-night.webp'),
    ],
    aspect: 1536 / 1024,
    peak: 0.15,
    middle: 0.6,
  },
  ja: {
    pictures: [
      require('../../../../assets/chat/tokyo-morning.webp'),
      require('../../../../assets/chat/tokyo-afternoon.webp'),
      require('../../../../assets/chat/tokyo-sunset.webp'),
      require('../../../../assets/chat/tokyo-night.webp'),
    ],
    aspect: 1386 / 1024,
    peak: 0.115,
    middle: 0.5,
  },
};

/**
 * How dark the glass is over each painting (morning, afternoon, sunset, night), so the white headings read.
 * Chosen the same for all four; light mode's a touch lighter.
 */
const GLASS = { dark: [0.55, 0.55, 0.55, 0.55], light: [0.45, 0.45, 0.45, 0.45] };

/** The glass over the painting at this time of day */
export const glassTint = (scheme: 'light' | 'dark', time: number) => `rgba(18, 28, 38, ${GLASS[scheme][time]})`;

/** How far down the paintings their water starts (both about the same), plus a strip of it to show */
const SHORE = 0.42;

/** The time of day, looked at again every minute while the screen's showing */
export function useChatTime() {
  const [time, setTime] = useState(() => timeOfDay());
  const focused = useIsFocused();
  useEffect(() => {
    if (!focused) return;
    // catch up at once on coming back to it
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTime(timeOfDay());
    const timer = setInterval(() => setTime(timeOfDay()), 60000);
    return () => clearInterval(timer);
  }, [focused]);
  return time;
}

/**
 * Where the painting goes, and where the glass starts under the city. Worked out from the window (less the tab
 * bar), not from what's laid out, so the Chat tab and an open chat put it in exactly the same place.
 */
export function useSceneLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scene = SCENES[lang().id] ?? SCENES.yue;
  const column = Math.min(width, MAX_CONTENT_WIDTH);
  const view = height - TAB_BAR - insets.bottom;
  // the glass starts under the city: the painting's drawn big enough, and lifted, that the city and a strip
  // of water fill the space above it and the rest of the harbour reaches the bottom of the screen
  const first = Math.round(Math.min(height * 0.3, 280));
  const paintH = Math.max((view - first) / (1 - SHORE), column * scene.aspect);
  // and the glass starts low enough that the tops of the tallest buildings stay on the screen
  const skyline = Math.round(Math.max(first, 16 + (SHORE - scene.peak) * paintH));
  const paintW = paintH / scene.aspect;
  const painting = {
    position: 'absolute' as const,
    top: skyline - SHORE * paintH,
    left: Math.min(0, Math.max(column - paintW, column / 2 - scene.middle * paintW)),
    width: paintW,
    height: paintH,
  };
  return { scene, column, wide: width > MAX_CONTENT_WIDTH, skyline, painting };
}

/**
 * The painting behind Chat: fixed behind the page, the skyline at the top and the harbour below. On a laptop
 * it's a column down the middle, with a blurred copy either side. What's on it goes in the column.
 */
export function ChatScenery({ time, clear, hidden, children }: { time: number; clear?: boolean; hidden?: boolean; children: ReactNode }) {
  const styles = useStyles();
  const { scene, column, wide, painting } = useSceneLayout();
  const picture = scene.pictures[time];
  return (
    <View style={[styles.page, clear && { backgroundColor: 'transparent' }]} aria-hidden={hidden}>
      {wide && (
        <>
          {/* the blur's edges are soft: something solid behind them */}
          <View style={[StyleSheet.absoluteFill, styles.under]} />
          <Image source={picture} style={styles.blur} resizeMode="cover" blurRadius={30} accessible={false} />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.sides]} />
        </>
      )}
      <View style={[styles.column, { width: column }]}>
        {/* React Native's Image, not expo-image: on the web it shows one it's already loaded at once, so a chat's
            painting is there from its first frame, just as it was behind the list */}
        <Image source={picture} style={painting} resizeMode="cover" accessible={false} />
        {/* the painting's sized to the space above the tab bar; with no tab bar (in a chat) the water carries on
            down, mirrored, to the bottom of the screen */}
        {clear && <Image source={picture} style={[painting, { top: painting.top + painting.height, transform: [{ scaleY: -1 }] }]} resizeMode="cover" accessible={false} />}
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.tint]} />
        {children}
      </View>
    </View>
  );
}

/**
 * Between the Chat tab and a chat: the Chat tab says where its glass was when you picked one (so the chat's
 * glass can rise from there), and the chat says when it's dropping back (so the list fades in again).
 */
export const glassTrip: { from: number | null; animate: boolean; returning: boolean } = { from: null, animate: false, returning: false };

/** How long the list fades, and how long the glass takes to rise */
export const FADE_MS = 150;
const RISE_MS = 300;
/** The gap above the glass once it's risen: bigger than the sides, so a sliver of sky shows */
const TOP_GAP = 32;
const SIDE_GAP = 8;

/** Leaving a chat: the glass drops back to the list first, if that's where it came from */
const LeaveContext = createContext<() => void>(() => {});
export const useLeaveChat = () => useContext(LeaveContext);

/**
 * An open chat or call, inside the Chat tab's glass: the painting stays where it was, and the glass, risen to
 * near the top of the screen and darkened so the chat reads, holds the chat. Opened from the list, it rises
 * from where the list's glass was and the chat fades in; leaving drops it back. Opened any other way (a link,
 * a refresh), it's just there.
 */
export function ChatGlass({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const colors = useColors();
  const time = useChatTime();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const goBack = useGoBack();
  const scheme = colors.scheme === 'dark' ? 'dark' : 'light';
  // where the list's glass was, and whether to rise from there (read once: a "next chat" keeps the place but doesn't rise)
  const [entry] = useState(() => {
    const e = { from: glassTrip.from, animate: glassTrip.animate };
    glassTrip.animate = false;
    return e;
  });
  const rising = entry.animate && entry.from !== null;
  const top = insets.top + TOP_GAP;
  const bottom = insets.bottom + SIDE_GAP;
  // 0: where the list's glass was (down to the tab bar), 1: risen
  const rise = useState(() => new Animated.Value(rising && !reduced ? 0 : 1))[0];
  const shown = useState(() => new Animated.Value(rising ? 0 : 1))[0];
  const leaving = useRef(false);

  useEffect(() => {
    if (!rising) return;
    const fadeIn = Animated.timing(shown, { toValue: 1, duration: FADE_MS, easing: Easing.out(Easing.quad), useNativeDriver: false });
    const anim = reduced
      ? fadeIn
      : Animated.sequence([Animated.timing(rise, { toValue: 1, duration: RISE_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }), fadeIn]);
    anim.start();
    return () => anim.stop();
    // once, as it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leave = useCallback(() => {
    if (leaving.current) return;
    const toList = entry.from !== null;
    glassTrip.from = null;
    if (!toList) return goBack();
    leaving.current = true;
    const fadeOut = Animated.timing(shown, { toValue: 0, duration: FADE_MS, easing: Easing.in(Easing.quad), useNativeDriver: false });
    const anim = reduced
      ? fadeOut
      : Animated.sequence([fadeOut, Animated.timing(rise, { toValue: 0, duration: RISE_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: false })]);
    anim.start(() => {
      glassTrip.returning = true;
      goBack();
    });
  }, [entry.from, goBack, reduced, rise, shown]);

  // the glass's edges, from where the list's was to risen
  const from = entry.from ?? top;
  const glassTop = rise.interpolate({ inputRange: [0, 1], outputRange: [from, top] });
  const glassBottom = rise.interpolate({ inputRange: [0, 1], outputRange: [TAB_BAR + insets.bottom, bottom] });

  return (
    <ChatScenery time={time} clear>
      <Animated.View pointerEvents="none" style={[styles.glass, { top: glassTop, bottom: glassBottom, backgroundColor: glassTint(scheme, time) }]}>
        {/* darkened (in light mode, frosted) further as it rises, so the chat reads */}
        <Animated.View style={[StyleSheet.absoluteFill, styles.deeper, { opacity: rise }]} />
      </Animated.View>
      <Animated.View style={[styles.inside, { top, bottom, opacity: shown }]}>
        <LeaveContext.Provider value={leave}>
          <FramedContext.Provider value>{children}</FramedContext.Provider>
        </LeaveContext.Provider>
      </Animated.View>
    </ChatScenery>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.bg },
    // the whole window (sized, or on the web it takes the picture's own size)
    under: { backgroundColor: colors.bg },
    blur: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
    // a laptop's sides: the blurred painting, dimmed
    sides: { backgroundColor: colors.bg, opacity: colors.scheme === 'dark' ? 0.55 : 0.45 },
    column: { flex: 1, alignSelf: 'center', overflow: 'hidden' },
    // only a light tint over the painting, so it stays bright
    tint: { backgroundColor: colors.scheme === 'dark' ? '#000' : '#FFF', opacity: colors.scheme === 'dark' ? 0.12 : 0.08 },
    glass: {
      position: 'absolute',
      left: SIDE_GAP,
      right: SIDE_GAP,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.5)',
      overflow: 'hidden',
      ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(3px)' } as object) : null),
    },
    // dark: from 55% to about 72%; light: frosted to the chat's cream, as its text is dark
    deeper: { backgroundColor: colors.scheme === 'dark' ? 'rgba(18, 28, 38, 0.38)' : 'rgba(251, 241, 228, 0.88)' },
    inside: { position: 'absolute', left: SIDE_GAP, right: SIDE_GAP, borderRadius: 24, overflow: 'hidden' },
  }),
);
