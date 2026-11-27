import { CanDoCheck, CHECKPOINT_PASS, checkpointId, COURSE, Level, LEVELS, SECTIONS, Skill, SKILL_PASS, skillChallengeId, SKILLS } from '@/content';
import type { ChatProgress, Progress, WorldProgress } from '@/data/types';

/** Where a learner is with a level: its lessons, its can-do goals, its checkpoint and badge */
export interface LevelStatus {
  level: Level;
  /** Has lessons yet (later levels are "coming soon") */
  available: boolean;
  lessonsDone: number;
  lessonsTotal: number;
  /** 0..1, lessons done in this level */
  progress: number;
  canDo: { text: string; done: boolean }[];
  /** All its lessons are done, so the checkpoint is open */
  checkpointOpen: boolean;
  /** Best checkpoint score so far (0..1), or null if not tried */
  bestScore: number | null;
  /** Checkpoint passed: the badge is earned */
  earned: boolean;
}

function checkDone(check: CanDoCheck, progress: Progress, world: WorldProgress, chat: ChatProgress): boolean {
  if ('mission' in check) return !!world.missions[check.mission];
  if ('chat' in check) return !!chat.conversations[check.chat];
  if ('chatChallenge' in check) return Object.values(chat.conversations).some((c) => !!c.best.challenge);
  const unit = COURSE.find((u) => u.id === check.unit);
  return !!unit && unit.lessons.every((l) => progress.lessons[l.id]);
}

export function levelStatuses(progress: Progress, world: WorldProgress, chat: ChatProgress): LevelStatus[] {
  return LEVELS.map((level) => {
    const unitIds = SECTIONS.filter((s) => level.sectionIds.includes(s.id)).flatMap((s) => s.unitIds);
    const lessons = COURSE.filter((u) => unitIds.includes(u.id) && !u.comingSoon).flatMap((u) => u.lessons);
    const lessonsDone = lessons.filter((l) => progress.lessons[l.id]).length;
    const best = progress.lessons[checkpointId(level.id)]?.bestAccuracy ?? null;
    return {
      level,
      available: lessons.length > 0,
      lessonsDone,
      lessonsTotal: lessons.length,
      progress: lessons.length ? lessonsDone / lessons.length : 0,
      canDo: level.canDo.map((c) => ({ text: c.text, done: checkDone(c.check, progress, world, chat) })),
      checkpointOpen: lessons.length > 0 && lessonsDone === lessons.length,
      bestScore: best,
      earned: best !== null && best >= CHECKPOINT_PASS,
    };
  });
}

/** The level you're working towards: the first one with lessons whose badge isn't earned yet (or the last earned) */
export function currentLevel(statuses: LevelStatus[]): LevelStatus {
  const available = statuses.filter((s) => s.available);
  return available.find((s) => !s.earned) ?? available[available.length - 1] ?? statuses[0];
}

/** A section's skill challenges: best score per skill (null if not tried), what's passed, and mastery */
export function sectionSkills(progress: Progress, sectionId: string) {
  const best = Object.fromEntries(
    SKILLS.map((k) => [k, progress.lessons[skillChallengeId(sectionId, k)]?.bestAccuracy ?? null]),
  ) as Record<Skill, number | null>;
  const passed = (k: Skill) => (best[k] ?? 0) >= SKILL_PASS;
  return { best, passed, mastered: passed('listening') && passed('speaking'), all: SKILLS.every(passed) };
}
