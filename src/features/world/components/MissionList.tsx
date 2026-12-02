import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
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
import { Medal, MEDAL_MODE, MedalPair, medalsOf, nextMedal, type MedalKind } from './Medal';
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

/**
 * The way of playing that wins a mission's next medal: Practice for silver, then Speak for gold; undefined
 * once it has both. The guided ways (Guided, Speak practice) earn no medal.
 */
export function nextMode(m: WorldMission, world: WorldProgress): MissionMode | undefined {
  const medal = nextMedal(missionModesDone(world.missions[m.id]));
  return medal && MEDAL_MODE[medal];
}

/**
 * How much help a conversation starts with: once you've played it, the way that wins its next medal (Speak
 * once it has both); before that, English on if its lesson isn't done yet.
 */
export const startMode = (m: WorldMission, progress: Progress, world: WorldProgress): HintMode => {
  if (world.missions[m.id]) return nextMode(m, world) ?? 'speak';
  return missionReadiness(m, progress).state === 'ready' ? 'practice' : 'guided';
};


/**
 * One conversation: tap it to start. Never more than one line about where you are with it: your best score, that it's
 * the one to do next, or (if most of its words would be new) the unit to do first, which opens that lesson.
 */
function MissionCard({ mission: m, next, sun, onStart, onLesson }: { mission: WorldMission; next: boolean; /** It's dark, and this one's set by day */ sun: boolean; onStart: (mode: MissionMode) => void; onLesson: (lessonId: string) => void }) {
  // tapped: it opens to show the four ways to play it, and you start by picking one
  const [open, setOpen] = useState(false);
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
  const medals = medalsOf(modes);
  const goFor = done ? nextMedal(modes) : undefined;
  const status = done
    ? goFor === 'silver'
      ? `Next: Practice for silver ›`
      : goFor === 'gold'
        ? `Silver ✓ · Next: Speak for gold ›`
        : `Gold ✓ · Best ${Math.round(done.bestAccuracy * 100)}%`
    : ready
      ? next
        ? 'Recommended for you · Ready to chat'
        : 'You’re ready · Chat now'
      : '';
  const medalLabel = `Silver medal ${medals.silver ? 'won' : 'not won yet'}, gold medal ${medals.gold ? 'won' : 'not won yet'}`;
  return (
    <View style={[styles.card, ready && { borderColor: colors.correct, borderWidth: 2 }]}>
      <Pressable accessibilityRole="button" aria-expanded={open} accessibilityLabel={`${m.title}. ${brief}.${sun ? ' Set by day.' : ''} ${status}. Choose how to play it`} onPress={() => setOpen((v) => !v)} style={({ pressed }) => [styles.cardTop, pressed && { opacity: 0.7 }]}>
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
              <Text style={[styles.status, { color: ready ? colors.correct : done && !goFor ? colors.gold : colors.primaryText }]}>{status}</Text>
            </View>
          )}
          {/* its line, below, isn't part of the button that starts it */}
          {lesson && <View style={{ height: 23 }} />}
        </View>
        {/* its two medals, faded until they're won */}
        <View accessible accessibilityLabel={medalLabel}>
          <MedalPair silver={medals.silver} gold={medals.gold} size={34} />
        </View>
      </Pressable>
      {open && <ModeChoices mission={m} medals={medals} onPick={onStart} />}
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

/** How each way of playing a conversation is described when you pick one */
const MODE_ABOUT: Record<MissionMode, string> = {
  guided: 'Tap your replies, English shown',
  practice: 'Tap your replies, English hidden',
  speakPractice: 'Say your replies, words shown',
  speak: 'Say your replies from the English',
};
const MODE_MEDAL: Partial<Record<MissionMode, MedalKind>> = { practice: 'silver', speak: 'gold' };

/**
 * The four ways to play a conversation, under its card once it's tapped: Practice wins silver and Speak
 * gold (if finished without help). The one to do next is marked. Picking one starts it, in that mode to the end.
 */
function ModeChoices({ mission: m, medals, onPick }: { mission: WorldMission; medals: Record<MedalKind, boolean>; onPick: (mode: MissionMode) => void }) {
  const styles = useStyles();
  const colors = useColors();
  const glass = glassFor(colors.scheme);
  const { progress, world } = useApp();
  const suggested = startMode(m, progress, world);
  return (
    <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel="How do you want to play it?">
      {MISSION_MODES.map((mode) => {
        const medal = MODE_MEDAL[mode];
        const on = mode === suggested;
        return (
          <Pressable
            key={mode}
            accessibilityRole="button"
            accessibilityLabel={`Start in ${MODE_NAMES[mode]}: ${MODE_ABOUT[mode]}.${medal ? ` Wins ${medal}${medals[medal] ? ', already won' : ''}.` : ''}${on ? ' Suggested.' : ''}`}
            onPress={() => onPick(mode)}
            style={({ pressed }) => [styles.choice, on && { backgroundColor: colors.primary, borderColor: colors.primary }, pressed && { opacity: 0.75 }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.choiceName, on && { color: '#FFFFFF' }]}>
                {mode.startsWith('speak') ? '🎤 ' : ''}
                {MODE_NAMES[mode]}
                {on ? '  ·  Next' : ''}
              </Text>
              <Text style={[styles.choiceAbout, { color: on ? '#E2FCF7' : glass.english }]}>{MODE_ABOUT[mode]}</Text>
            </View>
            {medal && <Medal kind={medal} won={medals[medal]} size={26} />}
          </Pressable>
        );
      })}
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
  const card = (m: WorldMission) => <MissionCard key={m.id} mission={m} next={m.id === next?.id} sun={night && !!m.daytime} onStart={(mode) => onStart(m, mode)} onLesson={onLesson} />;
  return (
    <View style={{ gap: 10 }}>
      {levels.map((st, i) => {
        const here = missions.filter((m) => levelIdOfMission(m) === st.level.id);
        if (!here.length) return null;
        // done: its gold medal won; a group folds away once they all are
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
    choices: { gap: 6, paddingHorizontal: 10, paddingBottom: 10 },
    choice: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 7, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: glassFor(colors.scheme).edge },
    choiceName: { fontSize: 15, fontWeight: '800', color: colors.text },
    choiceAbout: { fontSize: 12, marginTop: 1 },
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
