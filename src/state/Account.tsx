import type { LanguageId } from '@/languages';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as DeviceState, Platform } from 'react-native';
import { deleteAccount, getProfile, Profile, saveProfile, sendSignInEmail, Session, signInFromLink, signOut, supabase, verifySignInCode } from '@/data/cloud';
import * as Linking from 'expo-linking';
import { clearAccountLanguage, forgetSyncedAccount, syncAll } from '@/data/sync';
import { useApp } from './AppState';

/**
 * The account, if there is one: who's signed in, their username, and keeping progress saved to it.
 * Without an account nothing here does anything, and the app works on the device as before.
 */
export type SyncStatus = 'signedOut' | 'syncing' | 'saved' | 'offline';

interface Account {
  /** Signed in (or still finding out, at start-up: `checking`) */
  session: Session | null;
  checking: boolean;
  email: string | null;
  /** null until a username has been chosen */
  profile: Profile | null;
  status: SyncStatus;
  lastSyncedAt: Date | null;
  sendEmail: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  saveProfile: (p: Profile) => Promise<void>;
  syncNow: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  /**
   * Starts the language in use again, on this device and (signed in) in the account too. Throws, changing
   * nothing, if the account can't be reached.
   */
  resetProgress: () => Promise<void>;
}

const Ctx = createContext<Account | null>(null);

/** How long after a change before it's sent up (several changes in a row go together) */
const SYNC_DELAY_MS = 4000;

export function AccountProvider({ children }: { children: ReactNode }) {
  const { ready, language, reload, switchLanguage, progress, world, chat, settings, resetProgress: resetDevice } = useApp();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [status, setStatus] = useState<SyncStatus>('signedOut');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const userId = session?.user.id ?? null;

  // who's signed in, now and whenever it changes (including coming back from the emailed link)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  // on a phone, the emailed link opens the app with the sign-in in its address (see signInFromLink)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const use = (url: string | null) => void signInFromLink(url).catch(() => {});
    void Linking.getInitialURL().then(use);
    const sub = Linking.addEventListener('url', ({ url }) => use(url));
    return () => sub.remove();
  }, []);

  // on phones, the sign-in is kept fresh only while the app is open
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = DeviceState.addEventListener('change', (s) => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
    return () => sub.remove();
  }, []);

  // the profile belongs to whoever is signed in; signed out there's none
  const [profileOf, setProfileOf] = useState<string | null>(null);
  useEffect(() => {
    if (!userId) return;
    let live = true;
    getProfile(userId)
      .then((p) => {
        if (!live) return;
        setProfile(p);
        setProfileOf(userId);
      })
      .catch(() => live && setStatus('offline'));
    return () => {
      live = false;
    };
  }, [userId]);

  // one sync at a time; a change during one asks for another straight after
  const running = useRef<Promise<void> | null>(null);
  const again = useRef(false);
  const latest = useRef({ language, reload, switchLanguage });
  useEffect(() => {
    latest.current = { language, reload, switchLanguage };
  }, [language, reload, switchLanguage]);
  const syncNow = useCallback(async () => {
    if (!userId) return;
    if (running.current) {
      again.current = true;
      return running.current;
    }
    const run = (async () => {
      do {
        again.current = false;
        setStatus('syncing');
        try {
          const { changed, firstHere, lessons } = await syncAll(userId);
          // just signed in on a new device, which starts on a language you haven't begun: over to the one you're learning
          const learning = (Object.keys(lessons) as LanguageId[]).filter((l) => lessons[l] > 0).sort((a, b) => lessons[b] - lessons[a])[0];
          if (firstHere && !lessons[latest.current.language] && learning) latest.current.switchLanguage(learning);
          else if (changed.includes(latest.current.language)) latest.current.reload();
          setLastSyncedAt(new Date());
          setStatus('saved');
        } catch (e) {
          console.warn('Could not sync', e);
          setStatus('offline');
        }
      } while (again.current);
    })();
    running.current = run;
    try {
      await run;
    } finally {
      running.current = null;
    }
  }, [userId]);

  // as soon as someone's signed in (the first time, this uploads what's on the device)
  useEffect(() => {
    if (userId && ready) void syncNow();
  }, [userId, ready, syncNow]);

  // after each change, a moment later
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!userId || !ready) return;
    const t = setTimeout(() => void syncNow(), SYNC_DELAY_MS);
    return () => clearTimeout(t);
  }, [progress, world, chat, settings, userId, ready, syncNow]);

  const value = useMemo<Account>(
    () => ({
      session,
      // still finding out who's signed in, or (signed in) whether they've a username yet
      checking: checking || (!!userId && profileOf !== userId && status !== 'offline'),
      email: session?.user.email ?? null,
      profile: userId && profileOf === userId ? profile : null,
      status: userId ? status : 'signedOut',
      lastSyncedAt,
      sendEmail: sendSignInEmail,
      verifyCode: async (email, code) => {
        await verifySignInCode(email, code);
      },
      saveProfile: async (p) => {
        if (!userId) throw new Error('Not signed in');
        await saveProfile(userId, p);
        setProfile(p);
        setProfileOf(userId);
        // badges and medals already won show on the leaderboard now there's a name for them
        void syncNow();
      },
      syncNow,
      signOut: async () => {
        // send up anything not sent yet; the copy on this device stays
        await syncNow().catch(() => {});
        await signOut();
      },
      deleteAccount: async () => {
        await deleteAccount();
        // what's left on the device goes with whoever signs in next
        await forgetSyncedAccount();
      },
      resetProgress: async () => {
        if (userId) {
          // let a sync that's under way finish first, so it can't send the old copy back up afterwards
          await running.current?.catch(() => {});
          await clearAccountLanguage(userId, language);
        }
        await resetDevice();
      },
    }),
    [session, checking, profile, profileOf, status, lastSyncedAt, userId, syncNow, language, resetDevice],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAccount must be used inside AccountProvider');
  return v;
}
