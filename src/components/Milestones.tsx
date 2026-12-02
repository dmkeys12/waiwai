import { usePathname, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { lessonSound } from '@/audio/sfx';
import { radius } from '@/config/brand';
import { useApp } from '@/state/AppState';
import { Milestone, milestones } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';
import { SectionBadge } from './SectionBadge';
import { Button } from './ui';

/** Celebrations wait until you're back on a main screen, so they never land on top of a result screen */
const MAIN_SCREENS = ['/', '/world', '/chat', '/you', '/journey'];
const TOAST_MS = 3600;

/**
 * Celebrates each milestone once, the first time you reach it: a card for a first (first lesson,
 * mission, chat) or a new section badge, and a toast for each can-do goal ticked. What's been celebrated
 * is kept in settings; on a save from before this existed, everything reached so far counts as done.
 */
export function Milestones() {
  const { ready, progress, world, chat, settings, updateSettings } = useApp();
  const pathname = usePathname();
  const reached = useMemo(() => milestones(progress, world, chat), [progress, world, chat]);
  const celebrated = settings.celebrated;

  useEffect(() => {
    if (ready && celebrated === undefined) updateSettings({ celebrated: reached.map((m) => m.id) });
  }, [ready, celebrated, reached, updateSettings]);

  if (!ready || !celebrated || !MAIN_SCREENS.includes(pathname)) return null;
  const next = reached.find((m) => !celebrated.includes(m.id));
  if (!next) return null;
  const done = () => updateSettings({ celebrated: [...celebrated, next.id] });
  return next.big ? <MilestoneCard key={next.id} milestone={next} onDone={done} /> : <MilestoneToast key={next.id} milestone={next} onDone={done} />;
}

function MilestoneCard({ milestone, onDone }: { milestone: Milestone; onDone: () => void }) {
  const styles = useStyles();
  const router = useRouter();
  const [pop] = useState(() => new Animated.Value(0.6));
  useEffect(() => {
    lessonSound('complete');
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [pop]);
  const section = milestone.kind === 'section';
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDone}>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal accessibilityLiveRegion="polite">
          <Text style={styles.kicker}>{section ? 'Section badge earned' : 'Badge earned'}</Text>
          <Animated.View style={{ transform: [{ scale: pop }] }}>
            {section ? (
              <SectionBadge icon={milestone.icon} artId={milestone.id.replace(/^section-/, '')} color={milestone.color} complete size="lg" />
            ) : (
              <View style={[styles.first, { backgroundColor: milestone.color }]}>
                <Text style={styles.firstIcon}>{milestone.icon}</Text>
              </View>
            )}
          </Animated.View>
          <Text style={styles.title}>{milestone.title}</Text>
          <Text style={styles.body}>{milestone.body}</Text>
          <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 6 }}>
            <Button label="Nice!" onPress={onDone} />
            <Button
              label="See your badges"
              variant="secondary"
              onPress={() => {
                onDone();
                router.push('/journey');
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function MilestoneToast({ milestone, onDone }: { milestone: Milestone; onDone: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [show] = useState(() => new Animated.Value(0));
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);
  useEffect(() => {
    lessonSound('correct');
    Animated.timing(show, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    let alive = true;
    const t = setTimeout(
      () => Animated.timing(show, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => alive && doneRef.current()),
      TOAST_MS,
    );
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [show]);
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.toastWrap, { top: insets.top + 8, opacity: show, transform: [{ translateY: show.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${milestone.title}: ${milestone.body}. Tap to close`}
        onPress={onDone}
        style={[styles.toast, { borderColor: milestone.color }]}
      >
        <View style={[styles.tick, { backgroundColor: milestone.color }]}>
          <Text style={styles.tickText}>✓</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.toastTitle, { color: milestone.color }]}>{milestone.title}</Text>
          <Text style={[styles.toastBody, { color: colors.text }]}>{milestone.body}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.55)' },
    card: { width: '100%', maxWidth: 380, alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.lg, padding: 22 },
    kicker: { fontSize: 12, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted },
    first: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: colors.gold },
    firstIcon: { fontSize: 46 },
    title: { fontSize: 22, fontWeight: '900', color: colors.text, textAlign: 'center', marginTop: 4 },
    body: { fontSize: 15, lineHeight: 21, color: colors.muted, textAlign: 'center' },
    toastWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
    toast: {
      width: '100%',
      maxWidth: 480,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      paddingVertical: 10,
      paddingHorizontal: 12,
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    tick: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    tickText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
    toastTitle: { fontSize: 12, fontWeight: '900', letterSpacing: 0.5, textTransform: 'uppercase' },
    toastBody: { fontSize: 15, fontWeight: '700' },
  }),
);
