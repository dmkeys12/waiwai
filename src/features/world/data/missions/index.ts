import { WorldMission } from '../../types';
import { buyFruit } from './buyFruit';
import { buyTShirt } from './buyTShirt';
import { feelingUnwell } from './feelingUnwell';
import { mtrDirections } from './mtrDirections';
import { chessInThePark } from './chessInThePark';
import { meetColleague } from './meetColleague';
import { orderBreakfast } from './orderBreakfast';
import { sayHello } from './sayHello';
import { sundayDinner } from './sundayDinner';
import { teaWithNeighbour } from './teaWithNeighbour';
import { yumCha } from './yumCha';

/** Playable missions, in display order */
export const MISSIONS: WorldMission[] = [sayHello, orderBreakfast, meetColleague, teaWithNeighbour, buyFruit, chessInThePark, yumCha, mtrDirections, buyTShirt, feelingUnwell, sundayDinner];

/** Shown on each place's mission list as "coming soon" */
export const UPCOMING_MISSIONS: { locationId: string; title: string; description: string; recommended: string }[] = [
  { locationId: 'cafe', title: 'Meet Someone', description: 'Introduce yourself to a regular at the café.', recommended: 'Unit 2' },
  { locationId: 'office', title: 'Who’s Who', description: 'Ask Kit about the people in the office.', recommended: 'Unit 2' },
  { locationId: 'office', title: 'Lunch Plans', description: 'Decide with Kit where to get lunch.', recommended: 'Food and drink' },
];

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
