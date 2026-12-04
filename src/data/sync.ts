import AsyncStorage from '@react-native-async-storage/async-storage';
import { LANGUAGES, LanguageId } from '@/languages';
import { supabase } from './cloud';
import { updateStored } from './localStore';
import { mergeChat, mergeProgress, mergeSettings, mergeWorld } from './merge';
import { ChatProgress, DEFAULT_SETTINGS, EMPTY_CHAT, EMPTY_PROGRESS, EMPTY_WORLD, Progress, Settings, WorldProgress } from './types';

/**
 * Keeping the device and the account in step (docs/accounts-plan.md). The device copy stays the one the app
 * reads and writes, as before; a sync fetches the account's copy, merges the two, stores the result on the
 * device and sends it up. The first sync after signing in is what uploads progress made before there was an account.
 */

/** The device keeps everything under the one local user, signed in or not */
const DEVICE_USER = 'local';

type Kind = 'settings' | 'progress' | 'world' | 'chat';
const KINDS: Kind[] = ['settings', 'progress', 'world', 'chat'];

/** What was last sent up, per account (so we know if settings were changed here since) */
const META_KEY = 'gonggong:v1:sync';
interface SyncMeta {
  userId: string;
  /** language → settings as last synced (JSON) */
  settings: Record<string, string>;
}

/** The last sync's record for this account, and whether this device last synced with a different one */
async function readMeta(userId: string): Promise<{ meta: SyncMeta; otherAccount: boolean; firstHere: boolean }> {
  try {
    const m = JSON.parse((await AsyncStorage.getItem(META_KEY)) ?? 'null') as SyncMeta | null;
    if (m && m.userId === userId) return { meta: m, otherAccount: false, firstHere: false };
    if (m) return { meta: { userId, settings: {} }, otherAccount: true, firstHere: true };
  } catch {
    // start again
  }
  return { meta: { userId, settings: {} }, otherAccount: false, firstHere: true };
}

/** After deleting an account: what's on the device is no one's, so the next account to sign in takes it up */
export async function forgetSyncedAccount() {
  await AsyncStorage.removeItem(META_KEY);
}

/**
 * Starting a language again while signed in: the account's copy of it goes too, or the next sync would merge it
 * all back. (Badges and medals already on the leaderboard stay; they were won.)
 */
export async function clearAccountLanguage(userId: string, language: LanguageId) {
  const { error } = await supabase.from('progress_docs').delete().eq('user_id', userId).eq('language', language).in('kind', ['progress', 'world', 'chat']);
  if (error) throw error;
}

/** What a language's kind holds when it's empty (for a device taking up another account's copy) */
const EMPTY: Record<Exclude<Kind, 'settings'>, unknown> = { progress: EMPTY_PROGRESS, world: EMPTY_WORLD, chat: EMPTY_CHAT };

/** Settings without what's merged separately or set on every open, to tell whether they were really changed */
const settingsKey = (s: Settings) => JSON.stringify({ ...s, unlockAll: undefined, celebrated: undefined, catPraised: undefined });

export interface SyncResult {
  /** Languages whose copy on this device changed (the app reloads if it's the one in use) */
  changed: LanguageId[];
  /** The first sync on this device for this account (just signed in here) */
  firstHere: boolean;
  /** Lessons done in each language, after merging */
  lessons: Record<LanguageId, number>;
}

/**
 * Sync every language. Safe to run as often as you like. Throws if the connection fails part-way; nothing is lost
 * then, because merging is safe to repeat and what's on the device is sent up again next time.
 *
 * If this device last synced with a different account (someone signed out and someone else signed in), its
 * progress belongs to the first account (sent up when they signed out), so it isn't merged into this one: the
 * device takes this account's copy instead. Settings, which are about the device as much as the person, still merge.
 */
export async function syncAll(userId: string): Promise<SyncResult> {
  const { meta, otherAccount, firstHere } = await readMeta(userId);
  const { data, error } = await supabase.from('progress_docs').select('language, kind, doc').eq('user_id', userId);
  if (error) throw error;
  const remote = new Map<string, unknown>(data.map((r) => [`${r.language}:${r.kind}`, r.doc]));

  const changed: LanguageId[] = [];
  const uploads: { user_id: string; language: string; kind: Kind; doc: unknown; updated_at: string }[] = [];
  for (const language of Object.keys(LANGUAGES) as LanguageId[]) {
    let languageChanged = false;
    for (const kind of KINDS) {
      const theirs = remote.get(`${language}:${kind}`);
      let merged: unknown = null;
      await updateStored<unknown>(DEVICE_USER, language, kind, (stored) => {
        if (otherAccount && kind !== 'settings') {
          // another account's progress: replace it with this account's (or start empty)
          if (stored === null && theirs === undefined) return null;
          merged = theirs ?? EMPTY[kind];
          const same = JSON.stringify(merged) === JSON.stringify(stored);
          if (!same) languageChanged = true;
          return same ? null : merged;
        }
        if (stored === null && theirs === undefined) return null; // never used, here or anywhere
        merged = merge(kind, stored, theirs, meta.settings[language]);
        const same = JSON.stringify(merged) === JSON.stringify(stored);
        if (!same) languageChanged = true;
        return same ? null : merged;
      });
      if (merged === null) continue;
      if (JSON.stringify(merged) !== JSON.stringify(theirs)) uploads.push({ user_id: userId, language, kind, doc: merged, updated_at: new Date().toISOString() });
      if (kind === 'settings') meta.settings[language] = settingsKey(merged as Settings);
    }
    if (languageChanged) changed.push(language);
  }

  if (uploads.length) {
    const { error: upErr } = await supabase.from('progress_docs').upsert(uploads);
    if (upErr) throw upErr;
  }
  await AsyncStorage.setItem(META_KEY, JSON.stringify(meta));
  await publishAchievements(userId);
  const lessons = {} as Record<LanguageId, number>;
  for (const language of Object.keys(LANGUAGES) as LanguageId[]) {
    const progress = await updateStored<Progress>(DEVICE_USER, language, 'progress', () => null);
    lessons[language] = Object.keys(progress?.lessons ?? {}).length;
  }
  return { changed, firstHere, lessons };
}

function merge(kind: Kind, stored: unknown, theirs: unknown, lastSynced: string | undefined): unknown {
  switch (kind) {
    case 'progress':
      return mergeProgress((stored ?? undefined) as Progress | undefined, theirs as Progress | undefined);
    case 'world':
      return mergeWorld((stored ?? undefined) as WorldProgress | undefined, theirs as WorldProgress | undefined);
    case 'chat':
      return mergeChat((stored ?? undefined) as ChatProgress | undefined, theirs as ChatProgress | undefined);
    case 'settings': {
      const local = { ...DEFAULT_SETTINGS, ...(stored as Settings | null) };
      if (!theirs) return local;
      // changed here since the last sync (or never synced on this device): this device's wins
      const changedHere = stored !== null && (lastSynced === undefined || settingsKey(local) !== lastSynced);
      return mergeSettings(local, { ...DEFAULT_SETTINGS, ...(theirs as Settings) }, changedHere);
    }
  }
}

// ── Badges and medals, for the leaderboard ─────────────────────────────────────────────────────────

/** A Chat conversation's medals are listed under its id with this in front, apart from World's */
export const CHAT_ITEM = 'chat-';
const SKILL_ID = /^skill-(.+)-(listening|speaking|reading)$/;
/** The pass mark for a skill challenge (SKILL_PASS in content/levels.ts) */
const SKILL_PASS = 0.8;

interface Achievement {
  user_id: string;
  language: string;
  kind: 'listening' | 'speaking' | 'reading' | 'silver' | 'gold';
  item: string;
  won_at: string;
}

/** Every badge and medal won on this device, in every language; ones already sent are left as they were */
async function publishAchievements(userId: string) {
  const now = new Date().toISOString();
  const notFuture = (t?: string) => (t && t < now ? t : now);
  const rows: Achievement[] = [];
  for (const language of Object.keys(LANGUAGES) as LanguageId[]) {
    const progress = await updateStored<Progress>(DEVICE_USER, language, 'progress', () => null);
    for (const [id, l] of Object.entries(progress?.lessons ?? {})) {
      const m = SKILL_ID.exec(id);
      if (m && l.bestAccuracy >= SKILL_PASS) rows.push({ user_id: userId, language, kind: m[2] as Achievement['kind'], item: m[1], won_at: notFuture(l.lastCompletedAt) });
    }
    const world = await updateStored<WorldProgress>(DEVICE_USER, language, 'world', () => null);
    for (const [id, mission] of Object.entries(world?.missions ?? {})) {
      if (mission.modes?.practice) rows.push({ user_id: userId, language, kind: 'silver', item: id, won_at: notFuture(mission.modes.practice.firstCompletedAt) });
      if (mission.modes?.speak) rows.push({ user_id: userId, language, kind: 'gold', item: id, won_at: notFuture(mission.modes.speak.firstCompletedAt) });
    }
    // Chat's medals: the Reading Test's best is silver, the Speaking Test's gold (features/chat/engine/medals.ts)
    const chat = await updateStored<ChatProgress>(DEVICE_USER, language, 'chat', () => null);
    for (const [id, c] of Object.entries(chat?.conversations ?? {})) {
      if (c.best.practice) rows.push({ user_id: userId, language, kind: 'silver', item: `${CHAT_ITEM}${id}`, won_at: notFuture(c.best.practice.completedAt) });
      if (c.best.speak) rows.push({ user_id: userId, language, kind: 'gold', item: `${CHAT_ITEM}${id}`, won_at: notFuture(c.best.speak.completedAt) });
    }
  }
  if (!rows.length) return;
  const { error } = await supabase.from('achievements').upsert(rows, { onConflict: 'user_id,language,kind,item', ignoreDuplicates: true });
  if (error) throw error;
}
