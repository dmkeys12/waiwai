import { localStore } from './localStore';
import { DataStore, User } from './types';

export * from './types';
export * from './progress';

/**
 * The one place that decides where data lives.
 * When accounts arrive: implement DataStore against the API (e.g. apiStore.ts)
 * and return it here for signed-in users.
 */
export const store: DataStore = localStore;

/** Until accounts exist, everyone is the same local guest user on their device. */
export const LOCAL_USER: User = { id: 'local', displayName: 'Learner', isGuest: true };
