import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui';
import { radius } from '@/config/brand';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { missionsAt, upcomingAt } from '../data/missions';
import { CHARACTERS, LOCATIONS } from '../data/world';
import { missionReadiness, Readiness, READINESS_TEXT } from '../engine/readiness';
import { WorldMission } from '../types';
import { NATIVE } from './anim';

/**
 * guided: English shown; practice: English hidden;
 * speakPractice: say your answers out loud with English and Cantonese shown; speak: say them from the English alone
 */
export type HintMode = 'guided' | 'practice' | 'speakPractice' | 'speak';

const BADGE_ICON = { ready: '✓', some: '◐', new: '✦' } as const;

function ReadinessBadge({ r }: { r: Readiness }) {
  const colors = useColors();
  const styles = useStyles();
  const tint = r.state === 'ready' ? colors.correct : r.state === 'some' ? colors.gold : colors.accent;
  return (
    <View style={[styles.badge, { borderColor: tint }]}>
      <Text style={[styles.badgeText, { color: tint }]}>
        {BADGE_ICON[r.state]} {READINESS_TEXT[r.state].badge}
      </Text>
    </View>
  );
}

/**
 * Bottom sheet listing a location's missions. Never locks a mission:
 * if the learner isn't prepared it recommends a lesson, with "Try anyway".
 */
export function MissionSheet({
  locationId,
  visible,
  onClose,
  onStart,
  onGoToLesson,
}: {
  locationId: string;
  visible: boolean;
  onClose: () => void;
  onStart: (m: WorldMission, mode: HintMode) => void;
  onGoToLesson: (lessonId: string) => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { progress, world } = useApp();
  const anim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  const [notice, setNotice] = useState<{ mission: WorldMission; r: Readiness } | null>(null);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setNotice(null);
      Animated.timing(anim, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    } else if (mounted) {
      Animated.timing(anim, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: NATIVE }).start(() =>
        setMounted(false),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!mounted) return null;
  const missions = missionsAt(locationId);
  const location = LOCATIONS.find((l) => l.id === locationId);
  const character = location?.characterId ? CHARACTERS[location.characterId] : undefined;

  const start = (m: WorldMission) => {
    const r = missionReadiness(m, progress);
    if (r.state === 'ready') onStart(m, 'practice');
    else setNotice({ mission: m, r });
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close mission list" />
      </Animated.View>
      <Animated.View
        style={[
          styles.sheet,
          { transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [500, 0] }) }] },
        ]}
      >
        <View style={styles.grabber} />
        {notice ? (
          <View style={{ gap: 12 }}>
            <Text style={styles.title}>{notice.mission.title}</Text>
            <ReadinessBadge r={notice.r} />
            <Text style={styles.body}>
              {notice.r.lesson
                ? notice.r.state === 'some'
                  ? `Recommended: complete “${notice.r.lessonLabel}” before trying this mission.`
                  : READINESS_TEXT.new.message
                : 'The lesson that prepares you for this is coming soon.'}
            </Text>
            <Text style={styles.muted}>English hints will be switched on to help you along.</Text>
            {notice.r.lesson && (
              <Button
                label={notice.r.state === 'new' ? 'Start recommended lesson' : 'Go to lesson'}
                onPress={() => onGoToLesson(notice.r.lesson!.id)}
              />
            )}
            <Button
              label={notice.r.state === 'new' ? 'Explore anyway' : 'Try anyway'}
              variant="secondary"
              onPress={() => onStart(notice.mission, 'guided')}
            />
            <Pressable onPress={() => setNotice(null)} accessibilityRole="button" style={{ alignSelf: 'center', padding: 6 }}>
              <Text style={styles.link}>‹ Back to missions</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={styles.title}>{location?.welcome ?? 'Welcome! 歡迎！'}</Text>
            <Text style={styles.muted}>Choose what you’d like to practise{character ? ` with ${character.name}` : ''}.</Text>
            <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 12, paddingTop: 12, paddingBottom: 4 }}>
              {missions.map((m, i) => {
                const r = missionReadiness(m, progress);
                const done = world.missions[m.id];
                return (
                  <View key={m.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <View style={[styles.num, done && { backgroundColor: colors.gold }]}>
                        <Text style={styles.numText}>{done ? '✓' : i + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{m.title}</Text>
                        <Text style={styles.muted}>{m.description}</Text>
                      </View>
                    </View>
                    <Text style={styles.meta}>
                      {m.difficulty}
                      {r.lessonLabel ? ` · Recommended after ${r.lessonLabel}` : ''}
                    </Text>
                    <View style={styles.cardBottom}>
                      {done ? (
                        <Text style={[styles.meta, { color: colors.correct, fontWeight: '700' }]}>
                          ✓ Completed · best {Math.round(done.bestAccuracy * 100)}%
                        </Text>
                      ) : (
                        <ReadinessBadge r={r} />
                      )}
                      <Button label={done ? 'Replay' : 'Start'} onPress={() => start(m)} style={styles.startBtn} />
                    </View>
                  </View>
                );
              })}
              {upcomingAt(locationId).map((u, i) => (
                <View key={u.title} style={[styles.card, { opacity: 0.55 }]}>
                  <View style={styles.cardTop}>
                    <View style={[styles.num, { backgroundColor: colors.locked }]}>
                      <Text style={styles.numText}>{missions.length + i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{u.title}</Text>
                      <Text style={styles.muted}>{u.description}</Text>
                    </View>
                  </View>
                  <Text style={styles.meta}>🔒 Coming soon · Recommended after {u.recommended}</Text>
                </View>
              ))}
            </ScrollView>
          </>
        )}
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    backdrop: { backgroundColor: '#00000066' },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: colors.bg,
      borderTopLeftRadius: radius.lg,
      borderTopRightRadius: radius.lg,
      padding: 16,
      paddingBottom: 24,
      gap: 4,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 16,
    },
    grabber: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: 8 },
    title: { fontSize: 21, fontWeight: '800', color: colors.text },
    body: { fontSize: 16, color: colors.text, lineHeight: 22 },
    muted: { fontSize: 14, color: colors.muted },
    meta: { fontSize: 13, color: colors.muted },
    link: { fontSize: 15, color: colors.primaryText, fontWeight: '700' },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 14,
      gap: 8,
    },
    cardTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    num: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    numText: { color: '#fff', fontWeight: '800', fontSize: 16 },
    cardTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    startBtn: { paddingVertical: 10, paddingHorizontal: 22 },
    badge: { borderWidth: 1.5, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10, alignSelf: 'flex-start', flexShrink: 1 },
    badgeText: { fontSize: 12, fontWeight: '800' },
  }),
);
