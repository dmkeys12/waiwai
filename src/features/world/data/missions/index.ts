import { WorldMission } from '../../types';
import { sayHello } from './sayHello';

/** Playable missions, in display order */
export const MISSIONS: WorldMission[] = [sayHello];

/** Shown on the mission list as "coming soon" */
export const UPCOMING_MISSIONS = [
  { title: 'Order a Drink', description: 'Order milk tea or coffee from Ling.', recommended: 'Food and drink' },
  { title: 'Meet Someone', description: 'Introduce yourself to a regular at the café.', recommended: 'Unit 2' },
];

export function getMission(id: string): WorldMission | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function missionsAt(locationId: string): WorldMission[] {
  return MISSIONS.filter((m) => m.locationId === locationId);
}
