import { DialogueChoice, DialogueNode, WorldMission } from '../types';
import { lang, liveList, onLanguageChange } from '@/languages';
import { missionsAt } from './missions';

/**
 * Conversations set by day that make just as much sense in the evening: only what the language's pack lists
 * (its evenings.ts) is different then. Replies are found by id, and keep whatever isn't given.
 */
export interface Evening {
  title?: string;
  description?: string;
  completionMessage?: string;
  nodes: Record<string, Omit<Partial<DialogueNode>, 'choices'> & { choices?: Record<string, Partial<DialogueChoice>> }>;
}

const made = new Map<string, WorldMission>();
onLanguageChange(() => made.clear());

/** A conversation as it is now: in the evening, some are a little different. The others set by day stay as they are. */
export function forTime(m: WorldMission, night: boolean): WorldMission {
  const e = night ? lang().content.evenings[m.id] : undefined;
  if (!e) return m;
  let v = made.get(m.id);
  if (!v) {
    const { nodes, ...words } = e;
    const all = { ...m.nodes };
    for (const [id, { choices, ...change }] of Object.entries(nodes)) {
      const node = all[id];
      all[id] = { ...node, ...change, choices: node.choices?.map((c) => ({ ...c, ...choices?.[c.id] })) };
    }
    v = { ...m, ...words, nodes: all, daytime: false };
    made.set(m.id, v);
  }
  return v;
}

export const missionsNow = (locationId: string, night: boolean) => missionsAt(locationId).map((m) => forTime(m, night));

/** Every evening version, for checking and recording them */
export const EVENINGS: WorldMission[] = liveList(() => lang().content.missions.filter((m) => lang().content.evenings[m.id]).map((m) => forTime(m, true)));
