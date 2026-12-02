import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_CONTENT_WIDTH } from '@/config/brand';
import { makeStyles } from '@/state/theme';
import { asWidth, useGlide } from '@/components/motion';
import { useEntrance, useReducedMotion } from './anim';
import { glassFor } from './glass';

/**
 * A page with a place's picture edge to edge at the top, melting into the rest of the page below it.
 * A place and its conversations share it, so the picture stays exactly where it is as you go from one to the other.
 * On a laptop it's a column, as wide as World's.
 */
export function ScenePage({ scene, floating, children, gap = 8, top, enter = false }: { /** Fades in as it opens */ enter?: boolean; /** When this changes, the page goes back to the top */ top?: string;  scene: ReactNode; /** Buttons over the picture. They stay put as the page scrolls. */ floating?: ReactNode; children: ReactNode; gap?: number }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const shown = useEntrance(320, 0, reduced || !enter);
  const scroller = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: true });
  }, [top]);
  const wide = useWindowDimensions().width > MAX_CONTENT_WIDTH;
  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <Animated.View style={{ flex: 1, opacity: shown }}>
      <ScrollView ref={scroller} contentContainerStyle={{ paddingBottom: insets.bottom + 12 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.column, wide && styles.columnWide]}>
          {/* above the page, so a speech bubble can hang down over it */}
          <View style={{ zIndex: 1 }}>{scene}</View>
          <View style={[styles.sheet, { gap }]}>{children}</View>
        </View>
      </ScrollView>
      {floating && (
        <View pointerEvents="box-none" style={[styles.floating, { top: insets.top + (wide ? 24 : 12) }]}>
          {floating}
        </View>
      )}
      </Animated.View>
    </SafeAreaView>
  );
}

/** A dark see-through button, for over a picture */
export function ScenePill({ label, text, sub, lead, progress, onPress, shrink }: { /** 0 to 1: a thin line along the bottom */ progress?: number; label: string; text: string; /** A smaller line under it */ sub?: string; /** A symbol before it */ lead?: string; /** Leave out for a label that isn't a button */ onPress?: () => void; shrink?: boolean }) {
  const styles = useStyles();
  const along = useGlide(progress ?? 0, { duration: 450 });
  return (
    <Pressable onPress={onPress} disabled={!onPress} hitSlop={8} accessibilityRole={onPress ? 'button' : 'text'} accessibilityLabel={label} style={({ pressed }) => [styles.pill, shrink && { flexShrink: 1 }, pressed && { opacity: 0.75 }]}>
      {lead && <Text style={styles.pillText}>{lead}</Text>}
      <View style={{ flexShrink: 1 }}>
        <Text style={[styles.pillText, !!sub && { fontSize: 15, lineHeight: 18 }]} numberOfLines={1}>
          {text}
        </Text>
        {sub && (
          <Text style={styles.pillSub} numberOfLines={1}>
            {sub}
          </Text>
        )}
      </View>
      {progress !== undefined && (
        <View style={styles.track}>
          <Animated.View style={[styles.along, { width: asWidth(along) }]} />
        </View>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: glassFor(colors.scheme).page },
    column: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', overflow: 'hidden' },
    columnWide: { marginTop: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    sheet: { marginTop: -2, backgroundColor: glassFor(colors.scheme).page, paddingTop: 7, paddingHorizontal: 16 },
    floating: { position: 'absolute', width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
    pill: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40, paddingVertical: 4, paddingHorizontal: 16, borderRadius: 20, backgroundColor: 'rgba(16, 24, 28, 0.66)' },
    track: { position: 'absolute', left: 20, right: 20, bottom: 0, height: 3, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(255, 255, 255, 0.22)' },
    along: { height: 3, borderRadius: 2, backgroundColor: '#6ADCC6' },
    pillSub: { fontSize: 13, lineHeight: 16, fontWeight: '700', color: '#A9E5DC' },
    pillText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  }),
);
