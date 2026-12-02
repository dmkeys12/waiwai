import { DialogueChoice, DialogueNode, WorldMission } from '../types';

/**
 * Pure, data-driven conversation state. Screens call these functions and
 * render whatever node the state points at.
 */
export interface MissionState {
  nodeId: string;
  /** Wrong choices already tried on the current node (they get disabled) */
  triedWrong: string[];
  /** Choice nodes answered, and how many were right first time */
  questions: number;
  firstTryCorrect: number;
  /** Word ids from inappropriate choices, for weak-word tracking */
  mistakeWordIds: string[];
  /** Word ids from the replies you gave (conversations can fork, so not every route's) */
  usedWordIds: string[];
  /** Translations/text revealed in Practice mode */
  hintsUsed: number;
  complete: boolean;
}

export function startMission(m: WorldMission): MissionState {
  return {
    nodeId: m.startNodeId,
    triedWrong: [],
    questions: 0,
    firstTryCorrect: 0,
    mistakeWordIds: [],
    usedWordIds: [],
    hintsUsed: 0,
    complete: !!m.nodes[m.startNodeId]?.isTerminal,
  };
}

export function currentNode(m: WorldMission, s: MissionState): DialogueNode {
  return m.nodes[s.nodeId];
}

function goTo(m: WorldMission, s: MissionState, nextId: string | undefined): MissionState {
  if (!nextId || !m.nodes[nextId]) return { ...s, complete: true };
  return { ...s, nodeId: nextId, triedWrong: [], complete: !!m.nodes[nextId].isTerminal };
}

export type ChoiceOutcome =
  | { kind: 'correct'; choice: DialogueChoice; next: MissionState }
  | { kind: 'wrong'; choice: DialogueChoice; next: MissionState };

/** Evaluate a response. Wrong answers stay on the same node so the learner can try again. */
export function choose(m: WorldMission, s: MissionState, choiceId: string): ChoiceOutcome {
  const node = currentNode(m, s);
  const choice = node.choices?.find((c) => c.id === choiceId);
  if (!choice) throw new Error(`Choice "${choiceId}" is not on node "${node.id}"`);
  const firstAttempt = s.triedWrong.length === 0;

  if (choice.isAppropriate) {
    const counted: MissionState = {
      ...s,
      questions: s.questions + 1,
      firstTryCorrect: s.firstTryCorrect + (firstAttempt ? 1 : 0),
      usedWordIds: [...new Set([...s.usedWordIds, ...(choice.wordIds ?? [])])],
    };
    return { kind: 'correct', choice, next: goTo(m, counted, choice.nextNodeId) };
  }
  return {
    kind: 'wrong',
    choice,
    next: {
      ...s,
      triedWrong: [...s.triedWrong, choice.id],
      mistakeWordIds: [...s.mistakeWordIds, ...(choice.wordIds ?? [])],
    },
  };
}

/** Move past a node that has no choices (e.g. the character speaking) */
export function advance(m: WorldMission, s: MissionState): MissionState {
  const node = currentNode(m, s);
  if (node.choices?.length) return s;
  if (node.isTerminal) return { ...s, complete: true };
  return goTo(m, s, node.nextNodeId);
}

export function recordHint(s: MissionState): MissionState {
  return { ...s, hintsUsed: s.hintsUsed + 1 };
}

/** How many replies there are still to give, taking the shortest way to an ending */
export function repliesLeft(m: WorldMission, nodeId: string): number {
  let here = [nodeId];
  const seen = new Set(here);
  for (let replies = 0; here.length; replies++) {
    // everything you'd reach without replying again
    const next: string[] = [];
    for (let i = 0; i < here.length; i++) {
      const n = m.nodes[here[i]];
      if (!n || n.isTerminal) return replies;
      if (n.choices?.length) n.choices.forEach((ch) => ch.isAppropriate && ch.nextNodeId && next.push(ch.nextNodeId));
      else if (n.nextNodeId && !seen.has(n.nextNodeId)) {
        seen.add(n.nextNodeId);
        here.push(n.nextNodeId);
      }
    }
    here = [...new Set(next)].filter((id) => !seen.has(id));
    here.forEach((id) => seen.add(id));
  }
  return 0;
}

/** Whether it forks to more than one ending */
export const hasOtherEnding = (m: WorldMission) => Object.values(m.nodes).filter((n) => n.isTerminal).length > 1;
