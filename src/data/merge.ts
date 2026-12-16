import type { ChatConversationProgress, ChatModeBest, ChatProgress, LessonProgress, MissionModeProgress, MissionProgress, Progress, Settings, WordStat, WorldProgress } from './types';
import { EMPTY_CHAT, EMPTY_PROGRESS, EMPTY_WORLD } from './types';

/**
 * Putting together the progress on two devices (docs/accounts-plan.md, "Merge rules"): keep the best of both,
 * lose nothing. Every rule gives the same answer however many times it's run, so syncing again is always safe.
 */

const later = (a?: string, b?: string) => ((a ?? '') >= (b ?? '') ? a : b);
const earlier = (a?: string, b?: string) => (!a ? b : !b ? a : a <= b ? a : b);

/** Every key in both records, each merged with `one` (or kept as it is when only one side has it) */
function byKey<T>(a: Record<string, T> | undefined, b: Record<string, T> | undefined, one: (x: T, y: T) => T): Record<string, T> {
  const out: Record<string, T> = { ...(a ?? {}) };
  for (const [k, v] of Object.entries(b ?? {})) out[k] = k in out ? one(out[k], v) : v;
  return out;
}

/** Both lists without repeats (by `id`), newest first, at most `cap` */
function union<T>(a: T[] | undefined, b: T[] | undefined, id: (x: T) => string, time: (x: T) => string, cap: number): T[] {
  const seen = new Map<string, T>();
  for (const x of [...(a ?? []), ...(b ?? [])]) if (!seen.has(id(x))) seen.set(id(x), x);
  return [...seen.values()].sort((x, y) => (time(x) < time(y) ? 1 : -1)).slice(0, cap);
}

// ── Learn ──────────────────────────────────────────────────────────────────────────────────────────

function lesson(a: LessonProgress, b: LessonProgress): LessonProgress {
  const days = Math.max(a.days ?? 0, b.days ?? 0);
  const lastDay = later(a.lastDay, b.lastDay);
  return { completions: Math.max(a.completions, b.completions), bestAccuracy: Math.max(a.bestAccuracy, b.bestAccuracy), lastCompletedAt: later(a.lastCompletedAt, b.lastCompletedAt)!, ...(days ? { days } : {}), ...(lastDay ? { lastDay } : {}) };
}

function word(a: WordStat, b: WordStat): WordStat {
  const newer = (a.lastSeenAt ?? '') >= (b.lastSeenAt ?? '') ? a : b;
  return {
    ...newer,
    seen: Math.max(a.seen, b.seen),
    correct: Math.max(a.correct, b.correct),
    wrong: Math.max(a.wrong, b.wrong),
    lastSeenAt: later(a.lastSeenAt, b.lastSeenAt)!,
    ...(a.rightDays != null || b.rightDays != null ? { rightDays: Math.max(a.rightDays ?? 0, b.rightDays ?? 0) } : {}),
    ...(a.rightSessions != null || b.rightSessions != null ? { rightSessions: Math.max(a.rightSessions ?? 0, b.rightSessions ?? 0) } : {}),
    ...(a.lastRightDate || b.lastRightDate ? { lastRightDate: later(a.lastRightDate, b.lastRightDate) } : {}),
  };
}

export function mergeProgress(local: Progress | undefined, remote: Progress | undefined): Progress {
  const a = { ...EMPTY_PROGRESS, ...local };
  const b = { ...EMPTY_PROGRESS, ...remote };
  const aDay = a.streak.lastActiveDate ?? '';
  const bDay = b.streak.lastActiveDate ?? '';
  // the streak runs to the later day; if the other device was used the day before, the two join up
  const [late, early] = aDay >= bDay ? [a.streak, b.streak] : [b.streak, a.streak];
  const dayBefore = (day: string) => new Date(Date.parse(`${day}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
  const current =
    aDay === bDay ? Math.max(a.streak.current, b.streak.current) : late.lastActiveDate && early.lastActiveDate === dayBefore(late.lastActiveDate) ? Math.max(late.current, early.current + 1) : late.current;
  return {
    xp: Math.max(a.xp, b.xp),
    streak: { current, longest: Math.max(a.streak.longest, b.streak.longest, current), lastActiveDate: aDay >= bDay ? a.streak.lastActiveDate : b.streak.lastActiveDate },
    lessons: byKey(a.lessons, b.lessons, lesson),
    words: byKey(a.words, b.words, word),
    recentAttempts: union(a.recentAttempts, b.recentAttempts, (x) => `${x.lessonId}@${x.finishedAt}`, (x) => x.finishedAt, 50),
    // a lesson left half-way: the one saved most recently
    sessions: byKey(a.sessions, b.sessions, (x, y) => (x.savedAt >= y.savedAt ? x : y)),
  };
}

// ── World ──────────────────────────────────────────────────────────────────────────────────────────

function modeDone(a: MissionModeProgress, b: MissionModeProgress): MissionModeProgress {
  return {
    completions: Math.max(a.completions, b.completions),
    bestAccuracy: Math.max(a.bestAccuracy, b.bestAccuracy),
    firstCompletedAt: earlier(a.firstCompletedAt, b.firstCompletedAt)!,
    lastCompletedAt: later(a.lastCompletedAt, b.lastCompletedAt)!,
  };
}

function mission(a: MissionProgress, b: MissionProgress): MissionProgress {
  const modes = a.modes || b.modes ? byKey(a.modes as Record<string, MissionModeProgress>, b.modes as Record<string, MissionModeProgress>, modeDone) : undefined;
  return { ...modeDone(a, b), ...(modes && { modes }) };
}

export function mergeWorld(local: WorldProgress | undefined, remote: WorldProgress | undefined): WorldProgress {
  const a = { ...EMPTY_WORLD, ...local };
  const b = { ...EMPTY_WORLD, ...remote };
  return {
    missions: byKey(a.missions, b.missions, mission),
    attempts: union(a.attempts, b.attempts, (x) => `${x.missionId}@${x.startedAt}`, (x) => x.completedAt ?? x.startedAt, 100),
    weakWords: byKey(a.weakWords, b.weakWords, Math.max),
  };
}

// ── Chat ───────────────────────────────────────────────────────────────────────────────────────────

function best(a: ChatModeBest, b: ChatModeBest): ChatModeBest {
  if (a.stars !== b.stars) return a.stars > b.stars ? a : b;
  return a.accuracy >= b.accuracy ? a : b;
}

function conversation(a: ChatConversationProgress, b: ChatConversationProgress): ChatConversationProgress {
  const newer = (a.lastCompletedAt ?? '') >= (b.lastCompletedAt ?? '') ? a : b;
  // the refresh schedule that has moved on furthest (most refreshes done, then the latest)
  const review =
    !a.review || !b.review ? (a.review ?? b.review) : a.review.reviews !== b.review.reviews ? (a.review.reviews > b.review.reviews ? a.review : b.review) : (a.review.lastReviewedAt ?? '') >= (b.review.lastReviewedAt ?? '') ? a.review : b.review;
  return {
    completions: Math.max(a.completions, b.completions),
    best: byKey(a.best as Record<string, ChatModeBest>, b.best as Record<string, ChatModeBest>, best),
    firstCompletedAt: earlier(a.firstCompletedAt, b.firstCompletedAt)!,
    lastCompletedAt: later(a.lastCompletedAt, b.lastCompletedAt)!,
    lastTranscript: newer.lastTranscript,
    ...(review && { review }),
  };
}

export function mergeChat(local: ChatProgress | undefined, remote: ChatProgress | undefined): ChatProgress {
  const a = { ...EMPTY_CHAT, ...local };
  const b = { ...EMPTY_CHAT, ...remote };
  return {
    conversations: byKey(a.conversations, b.conversations, conversation),
    sessions: byKey(a.sessions, b.sessions, (x, y) => (x.updatedAt >= y.updatedAt ? x : y)),
  };
}

// ── Settings ───────────────────────────────────────────────────────────────────────────────────────

/** Settings that belong to this device, not the account: the voices on it differ from phone to phone */
const DEVICE_ONLY: (keyof Settings)[] = ['voiceId', 'maleVoiceId', 'speechRate'];

/**
 * Settings aren't merged field by field: the side that was changed since the last sync wins (`preferLocal`),
 * keeping this device's own voice settings. Milestones already celebrated are kept from both, so nothing is
 * celebrated twice, and the welcome counts as seen if it was seen on either.
 */
export function mergeSettings(local: Settings, remote: Settings | undefined, preferLocal: boolean): Settings {
  if (!remote) return local;
  const base = preferLocal ? local : remote;
  const out: Settings = { ...local, ...base };
  for (const k of DEVICE_ONLY) (out as unknown as Record<string, unknown>)[k] = local[k];
  // (missing means "everything reached so far counts as celebrated", so a side without it keeps that meaning)
  out.celebrated = local.celebrated && remote.celebrated ? [...new Set([...local.celebrated, ...remote.celebrated])] : undefined;
  out.onboarded = !!(local.onboarded || remote.onboarded) || undefined;
  return out;
}
