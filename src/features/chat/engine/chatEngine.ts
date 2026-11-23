import type { ChatLine, ChatMode, ChatNode, ChatReply, ChatSession, ChatTurn, Conversation } from '../types';

/**
 * Plays a conversation. Pure functions: each step takes a session and returns a new one,
 * so the same rules could run on a server, and replaying the same choices always gives the same result.
 */

/** Nodes whose answers count towards the score. Branch nodes are free choices and never graded. */
export function isGraded(node: ChatNode): boolean {
  return node.type === 'assessment' || (node.type === 'message' && !!node.replies?.some((r) => !r.valid));
}

function themTurns(node: ChatNode, startSeq: number): ChatTurn[] {
  return node.messages.map((line, i) => ({ seq: startSeq + i, nodeId: node.id, speaker: 'them' as const, line }));
}

/**
 * Enters a node: adds the character's bubbles, follows nodes that have no replies,
 * and stops at the first node that needs a reply (or the end).
 */
function enter(conv: Conversation, session: ChatSession, nodeId: string, now: string): ChatSession {
  let s = session;
  let id: string | undefined = nodeId;
  // the validator rejects loops; the guard just stops a broken file from hanging the app
  for (let guard = 0; id && guard < 100; guard++) {
    const node: ChatNode | undefined = conv.nodes[id];
    if (!node) throw new Error(`${conv.id}: missing node "${id}"`);
    s = { ...s, nodeId: node.id, wrongOnNode: [], turns: [...s.turns, ...themTurns(node, s.turns.length)], updatedAt: now };
    if (node.type === 'completion') return { ...s, status: 'completed', completedAt: now };
    if (node.replies?.length) return s;
    id = node.nextNodeId;
  }
  throw new Error(`${conv.id}: conversation never asks for a reply or ends after "${nodeId}"`);
}

export function startSession(conv: Conversation, mode: ChatMode, now = new Date().toISOString()): ChatSession {
  const empty: ChatSession = {
    conversationId: conv.id,
    mode,
    contentVersion: conv.contentVersion,
    nodeId: conv.startNodeId,
    status: 'awaiting',
    turns: [],
    wrongOnNode: [],
    graded: 0,
    firstTry: 0,
    hintsUsed: 0,
    startedAt: now,
    updatedAt: now,
  };
  return enter(conv, empty, conv.startNodeId, now);
}

/** The replies on offer right now (empty once finished) */
export function currentReplies(conv: Conversation, s: ChatSession): ChatReply[] {
  if (s.status !== 'awaiting') return [];
  return conv.nodes[s.nodeId]?.replies ?? [];
}

export type ChooseResult =
  /** Moved on: the reply was added and the character answered */
  | { kind: 'advanced'; session: ChatSession; reply: ChatReply }
  /** Didn't fit: stay on this node and explain */
  | { kind: 'wrong'; session: ChatSession; reply: ChatReply; feedback: string }
  /** Nothing happened (finished, unknown reply, or a wrong reply tapped again) */
  | { kind: 'ignored'; session: ChatSession };

export function chooseReply(conv: Conversation, s: ChatSession, replyId: string, now = new Date().toISOString()): ChooseResult {
  const node = conv.nodes[s.nodeId];
  const reply = currentReplies(conv, s).find((r) => r.id === replyId);
  if (!node || !reply || s.wrongOnNode.includes(replyId)) return { kind: 'ignored', session: s };

  if (!reply.valid) {
    return {
      kind: 'wrong',
      reply,
      feedback: reply.feedback ?? 'That doesn’t quite fit here.',
      session: { ...s, wrongOnNode: [...s.wrongOnNode, replyId], updatedAt: now },
    };
  }

  const graded = isGraded(node);
  const mine: ChatTurn = {
    seq: s.turns.length,
    nodeId: node.id,
    speaker: 'me',
    line: { cantonese: reply.cantonese, jyutping: reply.jyutping, english: reply.english },
    replyId,
    wrongTries: graded ? s.wrongOnNode.length : undefined,
  };
  const scored: ChatSession = {
    ...s,
    turns: [...s.turns, mine],
    graded: s.graded + (graded ? 1 : 0),
    firstTry: s.firstTry + (graded && s.wrongOnNode.length === 0 ? 1 : 0),
  };
  if (!reply.nextNodeId) throw new Error(`${conv.id}: reply "${replyId}" has no next node`);
  return { kind: 'advanced', reply, session: enter(conv, scored, reply.nextNodeId, now) };
}

/** Counts a hint and marks the bubble (by seq) that it was used on; -1 = the reply options */
export function recordHint(s: ChatSession, seq: number): ChatSession {
  return {
    ...s,
    hintsUsed: s.hintsUsed + 1,
    turns: s.turns.map((t) => (t.seq === seq ? { ...t, hinted: true } : t)),
  };
}

/** Longest number of learner replies from this node to the end (for progress and "≈ N exchanges") */
export function repliesToEnd(conv: Conversation, nodeId: string, seen: Set<string> = new Set()): number {
  const node = conv.nodes[nodeId];
  if (!node || node.type === 'completion' || seen.has(nodeId)) return 0;
  const next = new Set(seen).add(nodeId);
  if (!node.replies?.length) return node.nextNodeId ? repliesToEnd(conv, node.nextNodeId, next) : 0;
  const valid = node.replies.filter((r) => r.valid && r.nextNodeId);
  return 1 + Math.max(0, ...valid.map((r) => repliesToEnd(conv, r.nextNodeId!, next)));
}

export function exchangeCount(conv: Conversation): number {
  return repliesToEnd(conv, conv.startNodeId);
}

/** 0..1, how far through the conversation (an estimate on branching paths) */
export function sessionProgress(conv: Conversation, s: ChatSession): number {
  if (s.status === 'completed') return 1;
  const done = s.turns.filter((t) => t.speaker === 'me').length;
  const left = repliesToEnd(conv, s.nodeId);
  return done + left ? done / (done + left) : 0;
}

/** Every phrase the learner saw (both sides), for the results screen */
export function linesInSession(s: ChatSession): ChatLine[] {
  return s.turns.map((t) => t.line);
}
