import { COURSE } from '@/content';
import { segmentLine } from '@/content/segment';
import { lang } from '@/languages';
import { CHARACTERS } from '@/features/world/data/world';
import type { Conversation } from '../types';
import type { ChatSlots } from './personalise';
import { personalise } from './personalise';

/**
 * Which of the other person's lines use words Learn hasn't taught yet by the chat's unit.
 * In the tests those lines come with their English, free: you're tested on how you answer, and you
 * can't be expected to read words you've never met. Names, the learner's own details ({name},
 * {country}…) and particles don't count as new words.
 */

// the learner's details, left out of the check: they know their own name and country
const NO_SLOTS: ChatSlots = {
  name: { target: '', roman: '', english: '' },
  country: { target: '', roman: '', english: '' },
  place: { target: '', roman: '', english: '' },
  job: { target: '', roman: '', english: '' },
};

const cache = new Map<string, Set<string>>();

/** The words a line uses that you haven't met by the chat's unit (as written), for checks and tests */
export function untaughtWords(target: string, roman: string, known: Set<string>): string[] {
  const names = new Set(Object.values(CHARACTERS).map((c) => c.targetName));
  const pieces = new Set(lang().content.words.filter((w) => known.has(w.id)).map((w) => w.target));
  return segmentLine(target, roman)
    .filter((s) => !s.punct && s.text.trim() && !names.has(s.text))
    .filter((s) => !(s.info && (s.info.particle || /\bname\)/.test(s.info.english) || (s.info.wordId && known.has(s.info.wordId)))))
    .filter((s) => !madeOf(s.text, pieces) && !/^(ね|よ|よね)$/.test(s.text))
    .map((s) => s.text);
}

/** Whether a word is just taught words side by side (七時 = 七 + 時) */
function madeOf(text: string, pieces: Set<string>): boolean {
  const ok: boolean[] = [true];
  for (let end = 1; end <= text.length; end++) {
    ok[end] = false;
    for (let start = 0; start < end && !ok[end]; start++) ok[end] = ok[start] && pieces.has(text.slice(start, end));
  }
  return ok[text.length];
}

/** The word-bank ids taught up to and including a unit (every unit if it has none) */
export function wordsTaughtBy(unitId: string | undefined): Set<string> {
  const index = unitId ? COURSE.findIndex((u) => u.id === unitId) : COURSE.length - 1;
  return new Set(COURSE.slice(0, index + 1).flatMap((u) => u.lessons.flatMap((l) => l.newWords ?? [])));
}

/** "nodeId:index" of each of their lines that uses a word not taught yet */
export function linesWithNewWords(conv: Conversation): Set<string> {
  const key = `${lang().id}:${conv.id}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const known = wordsTaughtBy(conv.requiredUnitId);
  const plain = personalise(conv, NO_SLOTS);
  const out = new Set<string>();
  for (const n of Object.values(plain.nodes)) {
    n.messages.forEach((m, i) => {
      if (untaughtWords(m.target, m.roman, known).length) out.add(`${n.id}:${i}`);
    });
  }
  cache.set(key, out);
  return out;
}
