import type { ChatLine, Conversation } from '../types';

const JYUTPING_SYLLABLE = /^[a-z]+[1-6]$/;
const HAS_HAN = /[㐀-鿿]/;

function checkLine(where: string, l: ChatLine | undefined, problems: string[]) {
  if (!l) return problems.push(`${where}: missing line`);
  if (!l.cantonese?.trim() || !HAS_HAN.test(l.cantonese)) problems.push(`${where}: Cantonese text is missing`);
  if (!l.english?.trim()) problems.push(`${where}: English is missing`);
  if (!l.jyutping?.trim()) return problems.push(`${where}: Jyutping is missing`);
  const bad = l.jyutping
    .replace(/[,.!?;:'"“”‘’…—-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && !JYUTPING_SYLLABLE.test(t));
  if (bad.length) problems.push(`${where}: Jyutping "${bad.join(' ')}" needs lowercase letters and a tone number 1-6`);
}

/**
 * Checks a conversation before it's playable. Returns a list of problems (empty = fine):
 * every link points at a real node, every reachable node can reach an ending, there are no loops,
 * every line has Cantonese, Jyutping and English, and every wrong reply explains itself.
 */
export function validateConversation(conv: Conversation): string[] {
  const p: string[] = [];
  const id = conv.id;
  const nodes = conv.nodes;
  if (!nodes[conv.startNodeId]) p.push(`${id}: start node "${conv.startNodeId}" doesn't exist`);
  if (!conv.title || !conv.description || !conv.characterId) p.push(`${id}: title, description and character are required`);
  conv.keyPhrases.forEach((k, i) => checkLine(`${id} key phrase ${i + 1}`, k, p));

  const edges: Record<string, string[]> = {};
  for (const [key, n] of Object.entries(nodes)) {
    const at = `${id}/${key}`;
    if (n.id !== key) p.push(`${at}: id "${n.id}" doesn't match its key`);
    if (!n.messages.length) p.push(`${at}: the character needs to say something`);
    n.messages.forEach((m, i) => checkLine(`${at} message ${i + 1}`, m, p));
    const replies = n.replies ?? [];
    const next: string[] = [];

    if (n.type === 'completion') {
      if (replies.length || n.nextNodeId) p.push(`${at}: a completion node ends the conversation, so it has no replies or next node`);
    } else if (!replies.length) {
      if (!n.nextNodeId) p.push(`${at}: needs replies or a next node`);
      else next.push(n.nextNodeId);
    } else {
      if (n.nextNodeId) p.push(`${at}: has replies, so nextNodeId is ignored; remove it`);
      if (replies.length < 2 || replies.length > 4) p.push(`${at}: offer 2 to 4 replies (has ${replies.length})`);
      const ids = new Set<string>();
      for (const r of replies) {
        const rat = `${at} reply "${r.id}"`;
        if (ids.has(r.id)) p.push(`${rat}: duplicate id`);
        ids.add(r.id);
        checkLine(rat, r, p);
        if (!r.intent) p.push(`${rat}: intent is missing`);
        if (r.valid) {
          if (!r.nextNodeId) p.push(`${rat}: a valid reply needs a next node`);
          else next.push(r.nextNodeId);
        } else {
          if (!r.feedback?.trim()) p.push(`${rat}: a reply that doesn't fit needs feedback explaining why`);
          if (r.nextNodeId) p.push(`${rat}: a reply that doesn't fit stays on the node, so remove nextNodeId`);
        }
      }
      const valid = replies.filter((r) => r.valid).length;
      if (!valid) p.push(`${at}: no reply fits, so the conversation can't continue`);
      if (n.type === 'branch' && valid !== replies.length) p.push(`${at}: every reply on a branch node must be valid`);
      if (n.type === 'assessment' && valid === replies.length) p.push(`${at}: an assessment needs at least one reply that doesn't fit`);
    }
    for (const to of next) if (!nodes[to]) p.push(`${at}: points to missing node "${to}"`);
    edges[key] = next.filter((to) => nodes[to]);
  }
  if (!nodes[conv.startNodeId]) return p;

  // reachable nodes, loops (depth-first search), and whether each node can reach an ending
  const reachable = new Set<string>();
  const state: Record<string, 'visiting' | 'done'> = {};
  const visit = (n: string, path: string[]) => {
    if (state[n] === 'visiting') return p.push(`${id}: loop ${[...path, n].join(' → ')}`);
    if (state[n] === 'done') return;
    state[n] = 'visiting';
    reachable.add(n);
    for (const to of edges[n] ?? []) visit(to, [...path, n]);
    state[n] = 'done';
  };
  visit(conv.startNodeId, []);

  const ends = new Set(Object.keys(nodes).filter((k) => nodes[k].type === 'completion'));
  if (![...ends].some((e) => reachable.has(e))) p.push(`${id}: no ending can be reached`);
  let changed = true;
  const canEnd = new Set(ends);
  while (changed) {
    changed = false;
    for (const [k, tos] of Object.entries(edges)) {
      if (!canEnd.has(k) && tos.some((t) => canEnd.has(t))) {
        canEnd.add(k);
        changed = true;
      }
    }
  }
  for (const k of reachable) if (!canEnd.has(k)) p.push(`${id}/${k}: can't reach an ending`);
  for (const k of Object.keys(nodes)) if (!reachable.has(k)) p.push(`${id}/${k}: can never be reached`);
  return p;
}
