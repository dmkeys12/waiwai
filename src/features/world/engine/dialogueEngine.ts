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

/** All word ids a mission practises (for the summary screen) */
export function missionWordIds(m: WorldMission): string[] {
  const ids = new Set<string>();
  for (const node of Object.values(m.nodes)) {
    for (const c of node.choices ?? []) if (c.isAppropriate) c.wordIds?.forEach((w) => ids.add(w));
  }
  return [...ids];
}
