import { getWord } from '@/content';
import { CHARACTERS } from '../data/world';
import { Line, WorldMission } from '../types';

function hasText(l: Partial<Line> | undefined): boolean {
  return !!l && !!l.target?.trim() && !!l.roman?.trim() && !!l.english?.trim();
}

function knownWord(id: string): boolean {
  try {
    getWord(id);
    return true;
  } catch {
    return false;
  }
}

/** Returns a list of problems; empty means the mission is safe to play. */
export function validateMission(m: WorldMission): string[] {
  const p: string[] = [];
  const at = (msg: string) => p.push(`${m.id}: ${msg}`);

  if (!m.nodes[m.startNodeId]) at(`start node "${m.startNodeId}" does not exist`);

  for (const [key, node] of Object.entries(m.nodes)) {
    if (node.id !== key) at(`node key "${key}" does not match its id "${node.id}"`);
    if (node.speakerId === 'narrator') {
      if (!node.narration?.trim()) at(`narrator node "${key}" has no narration`);
    } else {
      if (!CHARACTERS[node.speakerId]) at(`node "${key}" has unknown speaker "${node.speakerId}"`);
      if (!hasText(node.line)) at(`node "${key}" is missing its words, romanisation or English`);
    }
    if (node.nextNodeId && !m.nodes[node.nextNodeId]) at(`node "${key}" points to missing node "${node.nextNodeId}"`);
    if (!node.choices?.length && !node.nextNodeId && !node.isTerminal) at(`node "${key}" is a dead end`);
    if (node.choices?.length) {
      if (!node.choices.some((c) => c.isAppropriate)) at(`node "${key}" has no appropriate choice`);
      for (const c of node.choices) {
        if (!hasText(c)) at(`choice "${c.id}" is missing its words, romanisation or English`);
        if (c.isAppropriate && (!c.nextNodeId || !m.nodes[c.nextNodeId])) at(`choice "${c.id}" has no valid next node`);
        if (!c.isAppropriate && !c.feedback?.trim()) at(`wrong choice "${c.id}" has no feedback`);
        for (const w of c.wordIds ?? []) if (!knownWord(w)) at(`choice "${c.id}" uses unknown word "${w}"`);
      }
    }
  }
  for (const w of m.requiredVocabularyIds) if (!knownWord(w)) at(`required word "${w}" is not in the word bank`);

  // A terminal node must be reachable from the start by following appropriate choices
  const seen = new Set<string>();
  const queue = [m.startNodeId];
  let reachesEnd = false;
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id) || !m.nodes[id]) continue;
    seen.add(id);
    const n = m.nodes[id];
    if (n.isTerminal) reachesEnd = true;
    if (n.nextNodeId) queue.push(n.nextNodeId);
    n.choices?.forEach((c) => c.isAppropriate && c.nextNodeId && queue.push(c.nextNodeId));
  }
  if (!reachesEnd) at('no ending can be reached from the start');

  return p;
}
