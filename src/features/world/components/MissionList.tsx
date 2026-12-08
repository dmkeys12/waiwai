import { Fragment, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ConvoCard, ConvoLevelHead, type ConvoTone, medalTally, ReadyLine } from '@/components/ConvoList';
import { MISSION_MODES, missionModesDone, type MissionMode, type Progress, type WorldProgress } from '@/data';
import { COURSE, LEVELS, sectionOfUnit, unitOfLesson } from '@/content';
import { levelStatuses } from '@/state/levels';
import { radius } from '@/config/brand';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { BRIEFS } from '../data/briefs';
import { missionsNow } from '../data/evening';
import { LOCATIONS } from '../data/world';
import { missionReadiness } from '../engine/readiness';
import { WorldMission } from '../types';
import { glassFor } from './glass';
import { Medal, MEDAL_MODE, medalsOf, nextMedal, type MedalKind } from './Medal';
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
 * One conversation, on the same card as Chat's: the place's character, its title and one line about it,
 * its unit as a faint watermark and its two medals. Its edge says where it stands (green ready, orange
 * next to unlock, grey later). Tapping it pops up the four ways to play.
 */
function MissionCard({ mission: m, tone, characterId, sun, onStart }: { mission: WorldMission; tone: ConvoTone; characterId?: string; /** It's dark, and this one's set by day */ sun: boolean; onStart: (mode: MissionMode) => void }) {
  const [open, setOpen] = useState<null | { x: number; y: number; w: number; h: number }>(null);
  const colors = useColors();
  const { progress, world } = useApp();
  const r = missionReadiness(m, progress);
  const medals = medalsOf(missionModesDone(world.missions[m.id]));
  const unit = unitOf(m);
  const lessonUnit = m.recommendedLessonId ? unitOfLesson(m.recommendedLessonId) : undefined;
  const ring = (lessonUnit && sectionOfUnit(lessonUnit.id)?.color) || colors.primary;
  const ready = tone === 'ready';
  const status = ready ? 'Ready to chat' : unit ? `Unlocks after Unit ${unit}${lessonUnit ? `, ${lessonUnit.title}` : ''}` : '';
  return (
    <ConvoCard
      tone={tone}
      picture={<ChatAvatar characterId={characterId} size={44} ring={ring} />}
      title={`${m.title}${sun ? '  ☀️' : ''}`}
      description={BRIEFS[m.id] ?? m.description}
      unitNumber={unit}
      medals={medals}
      label={`${sun ? 'Set by day. ' : ''}${status}${r.state === 'some' && !ready ? '. You know some of its words already' : ''}`}
      onOpen={setOpen}
    >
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
    </ConvoCard>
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

/** Whether you're ready for a mission: its lesson's done, or you've won both its medals */
function isReady(m: WorldMission, progress: Progress, world: WorldProgress): boolean {
  return missionReadiness(m, progress).state === 'ready' || !nextMode(m, world);
}

/**
 * A place's conversations, laid out like the Chat tab: grouped under the badge level they belong to,
 * easiest first, with a line above the first one you're not ready for yet.
 */
export function MissionList({ locationId, onStart, onLesson }: { locationId: string; onStart: (m: WorldMission, mode: HintMode) => void; onLesson: (lessonId: string) => void }) {
  const { progress, world, chat } = useApp();
  const [night] = useNight();
  const missions = [...missionsNow(locationId, night)].sort((a, b) => (unitOf(a) ?? 99) - (unitOf(b) ?? 99));
  const levels = levelStatuses(progress, world, chat);
  const characterId = LOCATIONS.find((l) => l.id === locationId)?.characterId;
  const firstLocked = missions.find((m) => !isReady(m, progress, world));
  const toneOf = (m: WorldMission): ConvoTone => (m === firstLocked ? 'next' : isReady(m, progress, world) ? 'ready' : 'later');
  const card = (m: WorldMission) => {
    const lesson = m === firstLocked ? missionReadiness(m, progress).lesson : undefined;
    return (
      <Fragment key={m.id}>
        {m === firstLocked && <ReadyLine unitNumber={unitOf(m)} unitTitle={lesson ? unitOfLesson(lesson.id)?.title : undefined} onUnit={() => lesson && onLesson(lesson.id)} />}
        <MissionCard mission={m} tone={toneOf(m)} characterId={characterId} sun={night && !!m.daytime} onStart={(mode) => onStart(m, mode)} />
      </Fragment>
    );
  };
  const tally = (list: WorldMission[]) => medalTally(list.map((m) => medalsOf(missionModesDone(world.missions[m.id]))));
  return (
    <View style={{ gap: 10 }}>
      {levels.map((st) => {
        const here = missions.filter((m) => levelIdOfMission(m) === st.level.id);
        if (!here.length) return null;
        return (
          <View key={st.level.id} style={{ gap: 8 }}>
            <ConvoLevelHead st={st} tally={tally(here)} onPicture={false} />
            {here.map(card)}
          </View>
        );
      })}
      {missions.filter((m) => !levelIdOfMission(m)).map(card)}
    </View>
  );
}

const useStyles = makeStyles((colors) => {
  return StyleSheet.create({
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
  });
});
