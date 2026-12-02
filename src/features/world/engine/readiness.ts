import { lang } from '@/languages';
import { getLesson, Lesson, unitOfLesson } from '@/content';
import { Progress } from '@/data';
import { WorldMission } from '../types';

export type ReadinessState = 'ready' | 'some' | 'new';

export interface Readiness {
  state: ReadinessState;
  /** The recommended Learn lesson, if it exists yet */
  lesson?: Lesson;
  /** e.g. "Unit 1 · Review: at the café" */
  lessonLabel?: string;
  /** Share of the mission's vocabulary the learner has met in lessons (0..1) */
  seenRatio: number;
}

/**
 * How prepared the learner is, based on real Learn progress:
 * - ready: the recommended lesson is completed
 * - some:  at least half of the mission's words have come up in lessons
 * - new:   little or none of the language has been met yet
 * Missions are never locked; this only drives recommendations and hint defaults.
 */
export function missionReadiness(m: WorldMission, progress: Progress): Readiness {
  const lesson = m.recommendedLessonId ? getLesson(m.recommendedLessonId) : undefined;
  const unit = lesson ? unitOfLesson(lesson.id) : undefined;
  const lessonLabel = lesson && unit ? `${unit.title} · ${lesson.title}` : undefined;

  const words = m.requiredVocabularyIds;
  const seen = words.filter((w) => (progress.words[w]?.seen ?? 0) > 0).length;
  const seenRatio = words.length ? seen / words.length : 1;

  if (lesson && progress.lessons[lesson.id]) return { state: 'ready', lesson, lessonLabel, seenRatio };
  if (seenRatio >= 0.5) return { state: 'some', lesson, lessonLabel, seenRatio };
  return { state: 'new', lesson, lessonLabel, seenRatio };
}

export const READINESS_TEXT: Record<ReadinessState, { badge: string; message: string }> = {
  ready: { badge: 'Ready', message: 'You’re ready for this conversation!' },
  some: {
    badge: 'Preparation recommended',
    message: 'You’ve met some of these words. The recommended lesson will make this conversation easier.',
  },
  new: {
    badge: 'New territory',
    message: `This conversation uses ${lang().name} you haven’t learned yet. We recommend practising the basics first.`,
  },
};
