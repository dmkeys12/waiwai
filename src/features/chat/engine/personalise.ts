import type { ChatLine, Conversation } from '../types';

/**
 * Conversations can use the learner's own details from Settings › About you.
 * Write {name}, {country}, {place} or {job} in any line: the Cantonese gets the characters,
 * the Jyutping gets the Jyutping and the English gets the English, e.g.
 *   { cantonese: '我係{country}人。', jyutping: 'ngo5 hai6 {country} jan4.', english: 'I’m from {country}.' }
 * English values include "the" or "a" where needed ("the UK", "an engineer").
 */
export type SlotName = 'name' | 'country' | 'place' | 'job';

export interface SlotValue {
  hanzi: string;
  jyutping: string;
  english: string;
}

export type ChatSlots = Record<SlotName, SlotValue>;

/** The app's example answers (same as ABOUT_DEFAULTS in src/content/aboutYou.ts), used to validate conversations */
export const EXAMPLE_SLOTS: ChatSlots = {
  name: { hanzi: '阿明', jyutping: 'aa3 ming4', english: 'Ah Ming' },
  country: { hanzi: '英國', jyutping: 'jing1 gwok3', english: 'the UK' },
  place: { hanzi: '香港', jyutping: 'hoeng1 gong2', english: 'Hong Kong' },
  job: { hanzi: '老師', jyutping: 'lou5 si1', english: 'a teacher' },
};

const SLOT = /\{(name|country|place|job)\}/g;

function fill(text: string, slots: ChatSlots, part: keyof SlotValue): string {
  return text.replace(SLOT, (_, k: SlotName) => slots[k][part]);
}

/** Capital letter after filling, for English lines that start with a slot ("The UK…") */
function fillEnglish(text: string, slots: ChatSlots): string {
  const out = fill(text, slots, 'english');
  return out.charAt(0).toUpperCase() + out.slice(1);
}

function line<T extends ChatLine>(l: T, slots: ChatSlots): T {
  return { ...l, cantonese: fill(l.cantonese, slots, 'hanzi'), jyutping: fill(l.jyutping, slots, 'jyutping'), english: fillEnglish(l.english, slots) };
}

/** Does this text use any of the learner's details? */
export function usesSlots(text: string): boolean {
  return /\{(name|country|place|job)\}/.test(text);
}

/** A copy of the conversation with the learner's details filled in. The original is unchanged. */
export function personalise(conv: Conversation, slots: ChatSlots): Conversation {
  const nodes: Conversation['nodes'] = {};
  for (const [id, n] of Object.entries(conv.nodes)) {
    nodes[id] = {
      ...n,
      messages: n.messages.map((m) => line(m, slots)),
      replies: n.replies?.map((r) => ({ ...line(r, slots), feedback: r.feedback && fill(r.feedback, slots, 'hanzi') })),
    };
  }
  return { ...conv, nodes, keyPhrases: conv.keyPhrases.map((k) => line(k, slots)) };
}
