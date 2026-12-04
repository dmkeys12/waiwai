import { lang } from '@/languages';
import { CanDoCheck, CHECKPOINT_PASS, checkpointId, COURSE, Level, LEVELS, Section, SECTIONS, Skill, SKILL_PASS, skillChallengeId, SKILLS } from '@/content';
import type { ChatProgress, Progress, WorldProgress } from '@/data/types';

/** Where a learner is with a level: its lessons, its can-do goals, its checkpoint and badge */
export interface LevelStatus {
  level: Level;
  /** Has lessons yet (later levels are "coming soon") */
  available: boolean;
  lessonsDone: number;
  lessonsTotal: number;
  /** 0..1 of the way to the badge: lessons and can-do goals together, so a finished mission moves it too */
  progress: number;
  /** Its sections, each with its own badge */
  sections: SectionStatus[];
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
  if ('chatChallenge' in check) return Object.values(chat.conversations).some((c) => !!(c.best.challenge || c.best.practice || c.best.speak));
  const unit = COURSE.find((u) => u.id === check.unit);
  return !!unit && unit.lessons.every((l) => progress.lessons[l.id]);
}

export function levelStatuses(progress: Progress, world: WorldProgress, chat: ChatProgress): LevelStatus[] {
  return LEVELS.map((level) => {
    const unitIds = SECTIONS.filter((s) => level.sectionIds.includes(s.id)).flatMap((s) => s.unitIds);
    const lessons = COURSE.filter((u) => unitIds.includes(u.id) && !u.comingSoon).flatMap((u) => u.lessons);
    const lessonsDone = lessons.filter((l) => progress.lessons[l.id]).length;
    const canDo = level.canDo.map((c) => ({ text: c.text, done: checkDone(c.check, progress, world, chat) }));
    const canDoDone = canDo.filter((c) => c.done).length;
    const steps = lessons.length + canDo.length;
    const best = progress.lessons[checkpointId(level.id)]?.bestAccuracy ?? null;
    return {
      level,
      available: lessons.length > 0,
      lessonsDone,
      lessonsTotal: lessons.length,
      progress: lessons.length ? (lessonsDone + canDoDone) / steps : 0,
      sections: sectionStatuses(progress).filter((st) => level.sectionIds.includes(st.section.id)),
      canDo,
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

/**
 * Medals: one for each section challenge passed (Listening, Speaking and Reading in every section).
 * `total` is how many there are to win of each, so it grows with the course.
 */
export function medalCounts(progress: Progress) {
  const sections = SECTIONS.filter((s) => COURSE.some((u) => s.unitIds.includes(u.id) && !u.comingSoon && u.lessons.length > 0));
  const bySkill = Object.fromEntries(SKILLS.map((k) => [k, sections.filter((s) => sectionSkills(progress, s.id).passed(k)).length])) as Record<Skill, number>;
  return { bySkill, perSkill: sections.length, won: SKILLS.reduce((n, k) => n + bySkill[k], 0), total: sections.length * SKILLS.length };
}

/** A section's badge: earned by finishing its lessons, upgraded to 🏅 by passing its Listening and Speaking challenges */
export interface SectionStatus {
  section: Section;
  /** 1-based, as on Learn */
  number: number;
  done: number;
  total: number;
  /** Every lesson done: the section badge is earned */
  complete: boolean;
  mastered: boolean;
  /** Reading passed too */
  all: boolean;
}

export function sectionStatuses(progress: Progress): SectionStatus[] {
  return SECTIONS.map((section, i) => {
    const lessons = COURSE.filter((u) => section.unitIds.includes(u.id) && !u.comingSoon).flatMap((u) => u.lessons);
    const done = lessons.filter((l) => progress.lessons[l.id]).length;
    const skills = sectionSkills(progress, section.id);
    return { section, number: i + 1, done, total: lessons.length, complete: lessons.length > 0 && done === lessons.length, mastered: skills.mastered, all: skills.all };
  });
}

/**
 * Something worth a celebration, the first time it happens: a first (first lesson, mission, chat), a
 * section badge, or a can-do goal ticked. Level badges and 🏅 mastery have their own result screens.
 * `big` ones get a card; the rest a toast.
 */
export interface Milestone {
  id: string;
  kind: 'first' | 'section' | 'canDo';
  big: boolean;
  icon: string;
  color: string;
  title: string;
  body: string;
}

/** The "firsts": quick wins for a new learner's first sitting */
export const FIRSTS = [
  { id: 'first-lesson', icon: '🌟', short: '1st lesson', title: 'First lesson', get body() {
      return `Your first ${lang().name} lesson, done. ${lang().praise}`;
    },
  },
  { id: 'first-mission', icon: '🗺️', short: '1st mission', title: 'First mission', body: 'You got through your first real-life scene in World.' },
  { id: 'first-chat', icon: '💬', short: '1st chat', title: 'First chat', get body() {
      return `Your first conversation in ${lang().name}.`;
    },
  },
] as const;

export function earnedFirsts(progress: Progress, world: WorldProgress, chat: ChatProgress): Set<string> {
  const out = new Set<string>();
  // real lessons only: not reviews, checkpoints or challenges
  if (COURSE.some((u) => u.lessons.some((l) => progress.lessons[l.id]))) out.add('first-lesson');
  if (Object.keys(world.missions).length) out.add('first-mission');
  if (Object.keys(chat.conversations).length) out.add('first-chat');
  return out;
}

/** Every milestone reached so far (the app celebrates the ones it hasn't yet) */
export function milestones(progress: Progress, world: WorldProgress, chat: ChatProgress): Milestone[] {
  const out: Milestone[] = [];
  const firsts = earnedFirsts(progress, world, chat);
  for (const f of FIRSTS) {
    if (firsts.has(f.id)) out.push({ id: f.id, kind: 'first', big: true, icon: f.icon, color: '#E0A526', title: f.title, body: f.body });
  }
  for (const st of sectionStatuses(progress)) {
    if (!st.complete) continue;
    out.push({
      id: `section-${st.section.id}`,
      kind: 'section',
      big: true,
      icon: st.section.icon,
      color: st.section.color,
      title: `${st.section.title} badge`,
      body: `You finished Section ${st.number}. Pass its Listening and Speaking challenges to make it 🏅.`,
    });
  }
  for (const level of LEVELS) {
    for (const c of level.canDo) {
      if (!checkDone(c.check, progress, world, chat)) continue;
      out.push({ id: `cando:${c.text}`, kind: 'canDo', big: false, icon: '✓', color: level.color, title: 'New: you can', body: c.text });
    }
  }
  return out;
}
