import { WorldMission } from '../../types';
import { meetColleague } from './meetColleague';
import { sayHello } from './sayHello';

/** Playable missions, in display order */
export const MISSIONS: WorldMission[] = [sayHello, meetColleague];

/** Shown on each place's mission list as "coming soon" */
export const UPCOMING_MISSIONS: { locationId: string; title: string; description: string; recommended: string }[] = [
  { locationId: 'cafe', title: 'Order a Drink', description: 'Order milk tea or coffee from Ling.', recommended: 'Food and drink' },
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

export function upcomingAt(locationId: string) {
  return UPCOMING_MISSIONS.filter((u) => u.locationId === locationId);
}
