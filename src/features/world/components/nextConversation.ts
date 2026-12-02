import { ALL_LESSONS } from '@/content';
import type { Progress, WorldProgress } from '@/data/types';
import { missionsForLesson } from '@/features/world/data/missions';
import type { WorldMission } from '@/features/world/types';

/** The first conversation you're ready for and haven't done (or else just the first you haven't done), in course order */
export function nextConversation(progress: Progress, world: WorldProgress, placeIds?: string[]): WorldMission | undefined {
  const todo = ALL_LESSONS.flatMap((l) => missionsForLesson(l.id)).filter((m) => !world.missions[m.id] && (!placeIds || placeIds.includes(m.locationId)));
  return todo.find((m) => isReady(m, progress)) ?? todo[0];
}

/** You've done the lesson it's for */
export const isReady = (m: WorldMission, progress: Progress) => !!m.recommendedLessonId && !!progress.lessons[m.recommendedLessonId];
