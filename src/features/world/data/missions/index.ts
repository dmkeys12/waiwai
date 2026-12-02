import { lang, liveList } from '@/languages';
import { WorldMission } from '../../types';

/** Playable missions in the language being learned, in display order (from its pack) */
export const MISSIONS: WorldMission[] = liveList(() => lang().content.missions);

/** Shown on each place's mission list as "coming soon" */
export const UPCOMING_MISSIONS: { locationId: string; title: string; description: string; recommended: string }[] = [];

export function getMission(id: string): WorldMission | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function missionsAt(locationId: string): WorldMission[] {
  return MISSIONS.filter((m) => m.locationId === locationId);
}

/** Missions that a Learn lesson prepares you for (the lesson is their recommended lesson) */
export function missionsForLesson(lessonId: string): WorldMission[] {
  return MISSIONS.filter((m) => m.recommendedLessonId === lessonId);
}

export function upcomingAt(locationId: string) {
  return UPCOMING_MISSIONS.filter((u) => u.locationId === locationId);
}
