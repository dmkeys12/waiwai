import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_LANGUAGE, LANGUAGES, lang, LanguageId } from '@/languages';
import { parseSaved } from './legacy';
import { applyAttempt, applyChatCompletion, applyChatReview, applyChatSession, applyLessonSession, applyMarkForReview, applyMissionAttempt, applyWordsRight } from './progress';
import { ChatProgress, DataStore, DEFAULT_SETTINGS, EMPTY_CHAT, EMPTY_PROGRESS, EMPTY_WORLD, Progress, Settings, WorldProgress } from './types';

// Storage keys keep the original "gonggong" prefix so existing progress survives the rename.
// Each language keeps its own settings and progress; Cantonese, the first, keeps the original keys.
const keyFor = (userId: string, language: LanguageId, name: string) => (language === 'yue' ? `gonggong:v1:${userId}:${name}` : `gonggong:v1:${userId}:${language}:${name}`);
const key = (userId: string, name: string) => keyFor(userId, lang().id, name);
/** Which language is being learned (shared by all languages) */
const languageKey = (userId: string) => `gonggong:v1:${userId}:language`;

async function readJson<T>(k: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(k);
    return raw ? { ...fallback, ...(parseSaved(raw) as T) } : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Changes to one stored record run one after another, so a save made in the background (a lesson's
 * place, a chat in progress) can never land after, and undo, the change that followed it.
 */
const queues = new Map<string, Promise<unknown>>();
function serial<T>(k: string, change: () => Promise<T>): Promise<T> {
  const run = (queues.get(k) ?? Promise.resolve()).then(change, change);
  queues.set(k, run.catch(() => {}));
  return run;
}

/**
 * For sync (sync.ts): read one stored record of any language, and change it in turn with the app's own saves,
 * so a save made while syncing is never lost. `change` gets what's stored (null if nothing) and returns what to
 * store (null leaves it as it is).
 */
export function updateStored<T>(userId: string, language: LanguageId, name: string, change: (stored: T | null) => T | null): Promise<T | null> {
  const k = keyFor(userId, language, name);
  return serial(k, async () => {
    const raw = await AsyncStorage.getItem(k);
    const stored = raw ? (parseSaved(raw) as T) : null;
    const next = change(stored);
    if (next !== null) await AsyncStorage.setItem(k, JSON.stringify(next));
    return next ?? stored;
  });
}

/** On-device storage (AsyncStorage: SQLite/files on phones, localStorage on web). */
export const localStore: DataStore = {
  async getLanguage(userId) {
    const id = await AsyncStorage.getItem(languageKey(userId)).catch(() => null);
    return id && id in LANGUAGES ? (id as LanguageId) : DEFAULT_LANGUAGE;
  },

  async saveLanguage(userId, id) {
    await AsyncStorage.setItem(languageKey(userId), id);
  },

  getSettings: (userId) => readJson<Settings>(key(userId, 'settings'), DEFAULT_SETTINGS),

  saveSettings: (userId, settings) =>
    serial(key(userId, 'settings'), async () => {
      await AsyncStorage.setItem(key(userId, 'settings'), JSON.stringify(settings));
    }),

  getProgress: (userId) => readJson<Progress>(key(userId, 'progress'), EMPTY_PROGRESS),

  recordAttempt: (userId, attempt) =>
    serial(key(userId, 'progress'), async () => {
      const next = applyAttempt(await localStore.getProgress(userId), attempt);
      await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
      return next;
    }),

  async resetProgress(userId) {
    await AsyncStorage.multiRemove([key(userId, 'progress'), key(userId, 'world'), key(userId, 'chat'), key(userId, 'dismissedNudges')]);
    return EMPTY_PROGRESS;
  },

  addXp: (userId, xp) =>
    serial(key(userId, 'progress'), async () => {
      const current = await localStore.getProgress(userId);
      const next = { ...current, xp: current.xp + xp };
      await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
      return next;
    }),

  markForReview: (userId, wordIds) =>
    serial(key(userId, 'progress'), async () => {
      const next = applyMarkForReview(await localStore.getProgress(userId), wordIds);
      await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
      return next;
    }),

  recordWordsRight: (userId, wordIds) =>
    serial(key(userId, 'progress'), async () => {
      const next = applyWordsRight(await localStore.getProgress(userId), wordIds);
      await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
      return next;
    }),

  saveLessonSession: (userId, lessonId, session) =>
    serial(key(userId, 'progress'), async () => {
      const next = applyLessonSession(await localStore.getProgress(userId), lessonId, session);
      await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
      return next;
    }),

  getWorld: (userId) => readJson<WorldProgress>(key(userId, 'world'), EMPTY_WORLD),

  recordMissionAttempt: (userId, attempt) =>
    serial(key(userId, 'world'), async () => {
      const result = applyMissionAttempt(await localStore.getWorld(userId), attempt);
      await AsyncStorage.setItem(key(userId, 'world'), JSON.stringify(result.world));
      return result;
    }),

  getChat: (userId) => readJson<ChatProgress>(key(userId, 'chat'), EMPTY_CHAT),

  saveChatSession: (userId, conversationId, session) =>
    serial(key(userId, 'chat'), async () => {
      const next = applyChatSession(await localStore.getChat(userId), conversationId, session);
      await AsyncStorage.setItem(key(userId, 'chat'), JSON.stringify(next));
      return next;
    }),

  recordChatCompletion: (userId, session, stars, accuracy) =>
    serial(key(userId, 'chat'), async () => {
      const result = applyChatCompletion(await localStore.getChat(userId), session, stars, accuracy);
      // throws if it can't be saved, so the app never shows a completion that wasn't stored
      await AsyncStorage.setItem(key(userId, 'chat'), JSON.stringify(result.chat));
      return result;
    }),

  saveChatReview: (userId, conversationId, review) =>
    serial(key(userId, 'chat'), async () => {
      const next = applyChatReview(await localStore.getChat(userId), conversationId, review);
      await AsyncStorage.setItem(key(userId, 'chat'), JSON.stringify(next));
      return next;
    }),
};
