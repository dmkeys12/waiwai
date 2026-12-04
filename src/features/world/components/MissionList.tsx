import { ReactNode, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View, ViewInstance } from 'react-native';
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
export const MODE_NAMES: Record<MissionMode, string> = { guided: 'Reading Practice', practice: 'Reading Test', speakPractice: 'Speaking Practice', speak: 'Speaking Test' };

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
  // tapped: the four ways to play it pop up over the list, by the card, and you start by picking one
  const [open, setOpen] = useState<null | { x: number; y: number; w: number; h: number }>(null);
  const cardRef = useRef<ViewInstance>(null);
  const pop = () => cardRef.current?.measureInWindow((x, y, w, h) => setOpen({ x, y, w, h }));
  const styles = useStyles();
  const colors = useColors();
  const { progress, world } = useApp();
  const r = missionReadiness(m, progress);
  const done = world.missions[m.id];
  const modes = missionModesDone(done);
  const medals = medalsOf(modes);
  const goFor = done ? nextMedal(modes) : undefined;
  // not ready for it yet (having played it with help doesn't count): the unit that teaches it, to do first.
  // Both medals won shows you know it all the same.
  const lesson = r.state !== 'ready' && !(done && !goFor) ? r.lesson : undefined;
  const unit = unitOf(m);
  const brief = BRIEFS[m.id] ?? m.description;
  // ready for it (its unit's done) and not played yet: it stands out, so it catches the eye
  const ready = !done && r.state === 'ready';
  // the unit it goes with stays on the card once you're ready for it, with a tick
  const said = lesson
    ? ''
    : done
    ? goFor === 'silver'
      ? `Next: ${MODE_NAMES.practice} ›`
      : goFor === 'gold'
        ? `Next: ${MODE_NAMES.speak} ›`
        : 'Completed'
    : ready
      ? next
        ? 'Recommended · Ready to chat'
        : 'Ready to chat'
      : '';
  const status = said && unit ? `Unit ${unit} · ${said}` : said;
  // not ready for it yet: orange, like things that want your attention
  const todo = colors.scheme === 'dark' ? '#F2A93B' : '#B05F0C';
  const medalLabel = `Silver medal ${medals.silver ? 'won' : 'not won yet'}, gold medal ${medals.gold ? 'won' : 'not won yet'}`;
  return (
    <View ref={cardRef} style={[styles.card, ready && { borderColor: colors.correct, borderWidth: 2 }]}>
      <Pressable accessibilityRole="button" aria-expanded={!!open} accessibilityLabel={`${m.title}. ${brief}.${sun ? ' Set by day.' : ''} ${status}. Choose how to play it`} onPress={pop} style={({ pressed }) => [styles.cardTop, pressed && { opacity: 0.7 }]}>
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
              <Svg width={16} height={16} viewBox="0 0 16 16">
                <Circle cx={8} cy={8} r={6.6} stroke={colors.correct} strokeWidth={1.6} fill="none" />
                <Path d="M5 8.2l2.1 2.1L11.2 6" stroke={colors.correct} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </Svg>
              <Text numberOfLines={1} style={[styles.status, { color: colors.correct }]}>{status}</Text>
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
      <Modal visible={!!open} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
        {open && (
          <ModeChoices
            suggested={startMode(m, progress, world)}
            medals={medals}
            at={open}
            onClose={() => setOpen(null)}
            onPick={(mode) => {
              setOpen(null);
              onStart(mode);
            }}
          />
        )}
      </Modal>
      {lesson && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Not ready yet. Unit ${unit} first: ${r.lessonLabel}`} onPress={() => onLesson(lesson.id)} hitSlop={{ top: 4, bottom: 10, left: 10, right: 14 }} style={styles.lesson}>
          <Svg width={18} height={18} viewBox="0 0 24 24">
            <Path d="M12 6.500C10 5 7 4.500 3.500 4.500v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500Zm0 0v13" stroke={todo} strokeWidth={2} strokeLinejoin="round" fill="none" />
          </Svg>
          <Text style={[styles.status, { color: todo }]}>{r.state === 'some' ? `Unit ${unit} recommended ›` : `Unit ${unit} first ›`}</Text>
        </Pressable>
      )}
    </View>
  );
}

const MODE_MEDAL: Partial<Record<MissionMode, MedalKind>> = { practice: 'silver', speak: 'gold' };

/** Room the pop-up needs: four rows */
const POP_HEIGHT = 186;

/**
 * The four ways to play a conversation, popping up over the list by its card (below it, or above it near
 * the bottom of the screen). The tests win medals (silver, gold) if finished without help; the one to do
 * next is marked. Picking one starts it, and it stays that way to the end. Tapping anywhere else closes it.
 */
export function ModeChoices({
  suggested,
  medals,
  at,
  onPick,
  onClose,
}: {
  /** The way to play to highlight */
  suggested: MissionMode;
  medals: Record<MedalKind, boolean>;
  /** The card, on screen */
  at: { x: number; y: number; w: number; h: number };
  onPick: (mode: MissionMode) => void;
  onClose: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { width, height } = useWindowDimensions();
  const below = at.y + at.h + 6 + POP_HEIGHT < height - 8;
  const top = below ? at.y + at.h + 6 : Math.max(8, at.y - 6 - POP_HEIGHT);
  // from the middle of the card to the right of the screen on a phone; on a wide screen, no further than
  // just past the card
  const left = at.x + at.w / 2;
  const right = Math.max(6, width - (at.x + at.w) - 10);
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={[StyleSheet.absoluteFill, styles.popBack]} accessibilityLabel="Close" onPress={onClose} />
      <View style={[styles.pop, { top, left, right }]} accessibilityRole="radiogroup" accessibilityViewIsModal>
        {MISSION_MODES.map((mode) => {
          const medal = MODE_MEDAL[mode];
          const on = mode === suggested;
          return (
            <Pressable
              key={mode}
              accessibilityRole="button"
              accessibilityLabel={`Start the ${MODE_NAMES[mode]}.${medal ? ` Wins ${medal}${medals[medal] ? ', already won' : ''}.` : ''}${on ? ' Suggested.' : ''}`}
              onPress={() => onPick(mode)}
              style={({ pressed }) => [styles.choice, on && { backgroundColor: colors.primary, borderColor: colors.primary }, pressed && { opacity: 0.75 }]}
            >
              <Text style={[styles.choiceName, on && { color: '#FFFFFF' }]}>
                {MODE_NAMES[mode]}
              </Text>
              {/* the medal each way wins, in its colour so you can see what you're going for: faded until it's won */}
              {medal && <Medal kind={medal} won={medals[medal]} aim size={22} fade={on ? 0.85 : 0.6} />}
            </Pressable>
          );
        })}
      </View>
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
    popBack: { backgroundColor: 'rgba(0,0,0,0.35)' },
    pop: {
      position: 'absolute',
      gap: 5,
      padding: 7,
      borderRadius: radius.lg,
      backgroundColor: colors.card,
      borderWidth: 1.5,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOpacity: 0.35,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
      elevation: 10,
    },
    choice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, minHeight: 40, paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.md, borderWidth: 1, borderColor: glassFor(colors.scheme).edge },
    choiceName: { flexShrink: 1, fontSize: 14, fontWeight: '800', color: colors.text },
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
