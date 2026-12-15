import type { Expression, WorldMission } from '../types';
import { MISSIONS } from './missions';

/**
 * People you can stop on the street: some of the walkers going by (PassersBy), drawn facing you for the
 * conversation, on a picture of the pavement they were walking along. Who they are in the conversation is one of
 * two passers-by, a woman and a man (`character`), so any woman can say a woman's lines, in the same voice.
 * Their pictures were made from the walkers' own (scripts in the scratchpad: pav/img.js, pav/seal.py).
 */
export interface Stranger {
  character: 'stranger-f' | 'stranger-m';
  images: Partial<Record<Expression, number>> & { happy: number };
}

export const STRANGERS: Record<string, Stranger> = {
  office: {
    character: 'stranger-m',
    images: {
      happy: require('../../../../assets/world/strangers/office-happy.webp'),
      neutral: require('../../../../assets/world/strangers/office-calm.webp'),
      confused: require('../../../../assets/world/strangers/office-puzzled.webp'),
      waving: require('../../../../assets/world/strangers/office-wave.webp'),
    },
  },
  auntie: {
    character: 'stranger-f',
    images: {
      happy: require('../../../../assets/world/strangers/auntie-happy.webp'),
      neutral: require('../../../../assets/world/strangers/auntie-calm.webp'),
      confused: require('../../../../assets/world/strangers/auntie-puzzled.webp'),
      waving: require('../../../../assets/world/strangers/auntie-wave.webp'),
    },
  },
  cardigan: {
    character: 'stranger-f',
    images: {
      happy: require('../../../../assets/world/strangers/cardigan-happy.webp'),
      neutral: require('../../../../assets/world/strangers/cardigan-calm.webp'),
      confused: require('../../../../assets/world/strangers/cardigan-puzzled.webp'),
      waving: require('../../../../assets/world/strangers/cardigan-wave.webp'),
    },
  },
};

/** The pavement of a street, where its conversations with strangers are set */
export const pavementOf = (districtId: string) => `pavement-${districtId}`;

/** The conversations you can have with a walker on this street (none: they can't be stopped here) */
export function chatsWith(walker: string, districtId: string): WorldMission[] {
  const s = STRANGERS[walker];
  if (!s) return [];
  return MISSIONS.filter((m) => m.locationId === pavementOf(districtId) && m.nodes[m.startNodeId]?.speakerId === s.character);
}

/** Which scene a conversation is drawn in: its place's, or the pavement with the walker you stopped */
export const sceneFor = (locationId: string, walker?: string) => (walker && STRANGERS[walker] ? `${locationId}:${walker}` : locationId);

/** Which conversation to have with a walker you've stopped: one you haven't had yet, or else any of them */
export function chatFor(walker: string, districtId: string, done: (id: string) => boolean): WorldMission | undefined {
  const chats = chatsWith(walker, districtId);
  return chats.find((m) => !done(m.id)) ?? chats[Math.floor(Math.random() * chats.length)];
}
