import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { LevelBadge } from '@/components/LevelBadge';
import { MISSION_MODES, missionModesDone, type MissionMode, type Progress, type WorldProgress } from '@/data';
import { COURSE, LEVELS, sectionOfUnit, unitOfLesson } from '@/content';
import { currentLevel, LevelStatus, levelStatuses } from '@/state/levels';
import { radius } from '@/config/brand';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { DISTRICTS } from '../art/districts';
import { BRIEFS } from '../data/briefs';
import { missionsNow } from '../data/evening';
import { missionReadiness } from '../engine/readiness';
import { WorldMission } from '../types';
import { glassFor } from './glass';
import { nextConversation } from './nextConversation';
import { useNight } from './useNight';

/**
 * guided: English shown; practice: English hidden;
 * speakPractice: say your answers out loud with English and Cantonese shown; speak: say them from the English alone
 */
export type HintMode = MissionMode;

/** The badge level (A1.1, A1.2…) whose units teach what a mission needs */
function levelIdOfMission(m: WorldMission): string | undefined {
  const unit = m.recommendedLessonId ? unitOfLesson(m.recommendedLessonId) : undefined;
  const section = unit ? sectionOfUnit(unit.id) : undefined;
  return section && LEVELS.find((l) => l.sectionIds.includes(section.id))?.id;
}

/** Where the unit that prepares you for a mission comes in the course (1, 2, 3…) */
function unitOf(m: WorldMission): number | undefined {
  const unit = m.recommendedLessonId ? unitOfLesson(m.recommendedLessonId) : undefined;
  return unit && COURSE.indexOf(unit) + 1;
}

/** What each way of playing is called on a card */
export const MODE_NAMES: Record<MissionMode, string> = { guided: 'Guided', practice: 'Practice', speakPractice: 'Speak practice', speak: 'Speak' };

/** The next way to play a mission: the first of the four (easiest first) not done yet, or undefined once all are */
export function nextMode(m: WorldMission, world: WorldProgress): MissionMode | undefined {
  const done = missionModesDone(world.missions[m.id]);
  return MISSION_MODES.find((mode) => !done[mode]);
}

/**
 * How much help a conversation starts with: once you've played it, the next way of playing it (Speak once
 * they're all done); before that, English on if its lesson isn't done yet.
 */
export const startMode = (m: WorldMission, progress: Progress, world: WorldProgress): HintMode => {
  if (world.missions[m.id]) return nextMode(m, world) ?? 'speak';
  return missionReadiness(m, progress).state === 'ready' ? 'practice' : 'guided';
};

/**
 * How many of the four ways of playing a mission you've done: a ring in four quarters, Guided at the top
 * right and on round clockwise to Speak, each lit once it's done. All four make it a gold medal.
 */
export function ModeRing({ done, size = 30 }: { done: Partial<Record<MissionMode, unknown>>; size?: number }) {
  const colors = useColors();
  const glass = glassFor(colors.scheme);
  const count = MISSION_MODES.filter((m) => done[m]).length;
  const c = size / 2;
  if (count === MISSION_MODES.length) {
    return (
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={c} cy={c} r={c - 1} fill={colors.gold} />
        <Circle cx={c} cy={c} r={c - 4.5} fill="none" stroke="#FFF3C9" strokeWidth={1.4} opacity={0.8} />
        {/* a star */}
        <Path
          d={Array.from({ length: 10 }, (_, i) => {
            const a = (Math.PI / 5) * i - Math.PI / 2;
            const r = i % 2 ? c * 0.26 : c * 0.56;
            return `${i ? 'L' : 'M'}${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
          }).join(' ') + 'Z'}
          fill="#FFFFFF"
        />
      </Svg>
    );
  }
  const r = c - 3;
  const gap = 14; // degrees between quarters
  const arc = (i: number) => {
    const at = (deg: number) => {
      const a = ((deg - 90) * Math.PI) / 180;
      return `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
    };
    return `M${at(i * 90 + gap / 2)} A${r} ${r} 0 0 1 ${at((i + 1) * 90 - gap / 2)}`;
  };
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {MISSION_MODES.map((m, i) => (
        <Path key={m} d={arc(i)} stroke={done[m] ? colors.correct : glass.icon} strokeOpacity={done[m] ? 1 : 0.3} strokeWidth={4.5} strokeLinecap="round" fill="none" />
      ))}
    </Svg>
  );
}

/**
 * One conversation: tap it to start. Never more than one line about where you are with it: your best score, that it's
 * the one to do next, or (if most of its words would be new) the unit to do first, which opens that lesson.
 */
function MissionCard({ mission: m, next, sun, onStart, onLesson }: { mission: WorldMission; next: boolean; /** It's dark, and this one's set by day */ sun: boolean; onStart: () => void; onLesson: (lessonId: string) => void }) {
  const styles = useStyles();
  const colors = useColors();
  const glass = glassFor(colors.scheme);
  const { progress, world } = useApp();
  const r = missionReadiness(m, progress);
  const done = world.missions[m.id];
  const lesson = !done && r.state === 'new' ? r.lesson : undefined;
  const brief = BRIEFS[m.id] ?? m.description;
  // ready for it (its unit's done) and not played yet: it stands out, so it catches the eye
  const ready = !done && r.state === 'ready';
  const modes = missionModesDone(done);
  const after = done ? nextMode(m, world) : undefined;
  const last = [...MISSION_MODES].reverse().find((mode) => modes[mode]);
  const status = done
    ? after
      ? `✓ ${MODE_NAMES[last!]} · Next: ${MODE_NAMES[after]} ›`
      : `All four done · Best ${Math.round(done.bestAccuracy * 100)}%`
    : ready
      ? next
        ? 'Recommended for you · Ready to chat'
        : 'You’re ready · Chat now'
      : '';
  const ringLabel = `${MISSION_MODES.filter((mode) => modes[mode]).length} of 4 ways done: ${MISSION_MODES.map((mode) => `${MODE_NAMES[mode]} ${modes[mode] ? 'done' : 'not yet'}`).join(', ')}`;
  return (
    <View style={[styles.card, ready && { borderColor: colors.correct, borderWidth: 2 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${done ? 'Replay' : 'Start'} ${m.title}. ${brief}.${sun ? ' Set by day.' : ''} ${status}`} onPress={onStart} style={({ pressed }) => [styles.cardTop, pressed && { opacity: 0.7 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {m.title}
            {sun && '  ☀️'}
          </Text>
          <Text style={styles.brief} numberOfLines={1}>
            {brief}
          </Text>
          {!!status && (
            <View style={styles.statusRow}>
              {!done && (
                <Svg width={16} height={16} viewBox="0 0 16 16">
                  <Path d="M2 14v-4M8 14V7M14 14V2" stroke={colors.correct} strokeWidth={3.4} />
                </Svg>
              )}
              <Text style={[styles.status, { color: ready ? colors.correct : !after && done ? colors.gold : colors.primaryText }]}>{status}</Text>
            </View>
          )}
          {/* its line, below, isn't part of the button that starts it */}
          {lesson && <View style={{ height: 23 }} />}
        </View>
        {done ? (
          <View accessible accessibilityLabel={ringLabel}>
            <ModeRing done={modes} />
          </View>
        ) : (
          <Chevron color={glass.icon} turn={0} />
        )}
      </Pressable>
      {lesson && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Unit ${unitOf(m)} first: ${r.lessonLabel}`} onPress={() => onLesson(lesson.id)} hitSlop={{ top: 4, bottom: 10, left: 10, right: 14 }} style={styles.lesson}>
          <Svg width={18} height={18} viewBox="0 0 24 24">
            <Path d="M12 6.500C10 5 7 4.500 3.500 4.500v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500Zm0 0v13" stroke={glass.gold} strokeWidth={2} strokeLinejoin="round" fill="none" />
          </Svg>
          <Text style={[styles.status, { color: glass.gold }]}>Unit {unitOf(m)} first ›</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Points right, or turned down or up */
function Chevron({ color, turn }: { color: string; turn: 0 | 90 | 270 }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" style={{ transform: [{ rotate: `${turn}deg` }] }}>
      <Path d="M9 5.500 15.500 12 9 18.500" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** The conversations at one level. With more than one, it folds: away to begin with if they're all done, or well beyond you. */
function LevelGroup({ st, count, done, folded, children }: { st: LevelStatus; count: number; done: number; folded: boolean; children: ReactNode }) {
  const styles = useStyles();
  const glass = glassFor(useColors().scheme);
  const [open, setOpen] = useState(!folded);
  const folds = count > 1;
  const head = (
    <>
      <LevelBadge label={st.level.label} color={st.level.color} progress={st.progress} earned={st.earned} size="xs" />
      <Text style={styles.levelTitle} numberOfLines={1}>
        {st.level.name}
      </Text>
      {folds && (
        <>
          <Text style={styles.levelCount}>
            {done}/{count}
          </Text>
          <Chevron color={glass.icon} turn={open ? 270 : 90} />
        </>
      )}
    </>
  );
  return (
    <View style={[{ gap: 8 }, folds && !open && styles.foldedAway]}>
      {folds ? (
        <Pressable accessibilityRole="button" aria-expanded={open} accessibilityLabel={`${st.level.label} ${st.level.name}, ${done} of ${count} done`} onPress={() => setOpen((v) => !v)} style={({ pressed }) => [styles.levelHead, pressed && { opacity: 0.7 }]}>
          {head}
        </Pressable>
      ) : (
        <View style={styles.levelHead}>{head}</View>
      )}
      {open && children}
    </View>
  );
}

/** A place's conversations, grouped under the badge level they belong to, easiest first */
export function MissionList({ locationId, onStart, onLesson }: { locationId: string; onStart: (m: WorldMission, mode: HintMode) => void; onLesson: (lessonId: string) => void }) {
  const { progress, world, chat } = useApp();
  const [night] = useNight();
  const missions = [...missionsNow(locationId, night)].sort((a, b) => (unitOf(a) ?? 99) - (unitOf(b) ?? 99));
  const levels = levelStatuses(progress, world, chat);
  const now = levels.indexOf(currentLevel(levels));
  // the one the street suggests too
  const district = DISTRICTS.find((d) => d.places.some((p) => p.id === locationId));
  const next = nextConversation(progress, world, district?.places.map((p) => p.id));
  const card = (m: WorldMission) => <MissionCard key={m.id} mission={m} next={m.id === next?.id} sun={night && !!m.daytime} onStart={() => onStart(m, startMode(m, progress, world))} onLesson={onLesson} />;
  return (
    <View style={{ gap: 10 }}>
      {levels.map((st, i) => {
        const here = missions.filter((m) => levelIdOfMission(m) === st.level.id);
        if (!here.length) return null;
        // done: all four ways of playing it (the gold medal); a group folds away once they all are
        const done = here.filter((m) => !nextMode(m, world)).length;
        const beyond = i > now + 1 && !here.some((m) => missionReadiness(m, progress).state === 'ready');
        return (
          <LevelGroup key={st.level.id} st={st} count={here.length} done={done} folded={here.length > 1 && (done === here.length || beyond)}>
            {here.map(card)}
          </LevelGroup>
        );
      })}
      {missions.filter((m) => !levelIdOfMission(m)).map(card)}
    </View>
  );
}

const useStyles = makeStyles((colors) => {
  const glass = glassFor(colors.scheme);
  return StyleSheet.create({
    card: { backgroundColor: glass.card, borderRadius: radius.lg, borderWidth: 1, borderColor: glass.edge },
    cardTop: { flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 60, paddingVertical: 9, paddingLeft: 18, paddingRight: 14 },
    cardTitle: { fontSize: 17, lineHeight: 22, fontWeight: '800', color: glass.text },
    brief: { fontSize: 15, lineHeight: 20, color: glass.english },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 23 },
    status: { fontSize: 14, lineHeight: 19, fontWeight: '700' },
    lesson: { position: 'absolute', left: 18, bottom: 9, height: 22, flexDirection: 'row', alignItems: 'center', gap: 7 },
    tick: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    levelHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 36, paddingHorizontal: 4 },
    levelTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: glass.text },
    levelCount: { fontSize: 15, color: glass.english },
    foldedAway: { borderBottomWidth: 1, borderColor: glass.line, paddingBottom: 6 },
  });
});
