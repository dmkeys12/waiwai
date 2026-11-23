import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyAttempt, applyMarkForReview, applyMissionAttempt } from './progress';
import { DataStore, DEFAULT_SETTINGS, EMPTY_PROGRESS, EMPTY_WORLD, Progress, Settings, WorldProgress } from './types';

// Storage keys keep the original "gonggong" prefix so existing progress survives the rename.
const key = (userId: string, name: string) => `gonggong:v1:${userId}:${name}`;

async function readJson<T>(k: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(k);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

/** On-device storage (AsyncStorage: SQLite/files on phones, localStorage on web). */
export const localStore: DataStore = {
  getSettings: (userId) => readJson<Settings>(key(userId, 'settings'), DEFAULT_SETTINGS),

  async saveSettings(userId, settings) {
    await AsyncStorage.setItem(key(userId, 'settings'), JSON.stringify(settings));
  },

  getProgress: (userId) => readJson<Progress>(key(userId, 'progress'), EMPTY_PROGRESS),

  async recordAttempt(userId, attempt) {
    const current = await localStore.getProgress(userId);
    const next = applyAttempt(current, attempt);
    await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
    return next;
  },

  async resetProgress(userId) {
    await AsyncStorage.multiRemove([key(userId, 'progress'), key(userId, 'world')]);
    return EMPTY_PROGRESS;
  },

  async addXp(userId, xp) {
    const current = await localStore.getProgress(userId);
    const next = { ...current, xp: current.xp + xp };
    await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
    return next;
  },

  async markForReview(userId, wordIds) {
    const current = await localStore.getProgress(userId);
    const next = applyMarkForReview(current, wordIds);
    await AsyncStorage.setItem(key(userId, 'progress'), JSON.stringify(next));
    return next;
  },

  getWorld: (userId) => readJson<WorldProgress>(key(userId, 'world'), EMPTY_WORLD),

  async recordMissionAttempt(userId, attempt) {
    const current = await localStore.getWorld(userId);
    const result = applyMissionAttempt(current, attempt);
    await AsyncStorage.setItem(key(userId, 'world'), JSON.stringify(result.world));
    return result;
  },
};
