import { lang } from '@/languages';
import { ALL_LESSONS, levelOfCheckpoint, parseSkillChallenge } from '@/content';
import { localDate, LearningGoal, LessonAttempt, Progress } from '@/data';
import { REVIEW_LESSON_ID } from '@/engine/buildLesson';

/**
 * What WaiWai says in her speech bubble on the You page: one short line, under her greeting.
 *
 * 1. praise: you just finished something (said once, the first time you're back there)
 * 2. your streak is about to end (late in the day, nothing done yet today)
 * 3. otherwise something friendly
 *
 * What to do next and what's due for review have their own cards, so she doesn't nag about them.
 * Kept free of React so the rules are easy to read and change.
 */
export type CatMessage = { kind: 'praise'; text: string; praiseId: string } | { kind: 'streak'; text: string } | { kind: 'hello'; text: string };

/** The streak reminder only shows from this hour (local time), so it isn't a nag first thing */
export const STREAK_REMIND_FROM_HOUR = 16;
/** Praise is only for something finished in the last few hours */
const PRAISE_FOR_MS = 12 * 60 * 60 * 1000;

/** What she says on day one about why you're learning (from the welcome) */
const GOAL_LINES: Record<LearningGoal, string> = {
  get travel() {
    return `Let’s get you ready for ${lang().place}!`;
  },
  family: 'Your family is going to love this!',
  get living() {
    return `Let’s make ${lang().place} feel like home.`;
  },
  work: 'Your colleagues will be impressed!',
  fun: 'This is going to be fun!',
};

/** Her everyday hellos: one a day, so it doesn't change on every visit */
const HELLOS = ['Good to see you again!', 'Ready when you are!', 'A little every day adds up.', 'Let’s learn something new!'];

export interface CatInputs {
  progress: Progress;
  /** The last attempt already praised (its finishedAt) */
  praised: string | undefined;
  goal?: LearningGoal;
  name?: string;
  now?: Date;
}

export function pickCatMessage({ progress, praised, goal, name, now = new Date() }: CatInputs): CatMessage {
  const last = progress.recentAttempts[0];
  if (last && last.finishedAt !== praised && now.getTime() - Date.parse(last.finishedAt) < PRAISE_FOR_MS) {
    const text = praiseFor(last);
    if (text) return { kind: 'praise', text, praiseId: last.finishedAt };
  }

  const streak = progress.streak;
  if (streak.current > 0 && streak.lastActiveDate && streak.lastActiveDate !== localDate(now) && now.getHours() >= STREAK_REMIND_FROM_HOUR) {
    return { kind: 'streak', text: `Keep your 🔥 ${streak.current} going!` };
  }

  // day one: a hello using what you told her in the welcome (your name, why you're learning)
  if (!Object.keys(progress.lessons).length) return { kind: 'hello', text: `${name ? `Hi ${name}! ` : ''}${goal ? GOAL_LINES[goal] : 'Ready for your first lesson?'}` };
  return { kind: 'hello', text: HELLOS[now.getDate() % HELLOS.length] };
}

/** What she says about something you just finished (null: nothing to say, e.g. a checkpoint has its own screen) */
function praiseFor(a: LessonAttempt): string | null {
  if (levelOfCheckpoint(a.lessonId) || parseSkillChallenge(a.lessonId)) return null;
  if (a.lessonId === REVIEW_LESSON_ID) return '好叻! Mistakes review done 🎉';
  const lesson = ALL_LESSONS.find((l) => l.id === a.lessonId);
  if (!lesson) return null;
  const clean = a.totalGraded > 0 && a.correctFirstTry === a.totalGraded;
  return clean ? `好叻! No mistakes in “${lesson.title}” 🎉` : `好叻! “${lesson.title}” done 🎉`;
}
