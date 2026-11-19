import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { speakCantonese } from '@/audio/speech';
import { ALL_LESSONS } from '@/content';
import {
  DEFAULT_SETTINGS,
  EMPTY_PROGRESS,
  LessonAttempt,
  LOCAL_USER,
  Progress,
  Settings,
  store,
  User,
} from '@/data';

interface AppState {
  ready: boolean;
  user: User;
  settings: Settings;
  progress: Progress;
  updateSettings: (patch: Partial<Settings>) => void;
  recordAttempt: (a: LessonAttempt) => Promise<void>;
  resetProgress: () => Promise<void>;
  isLessonUnlocked: (lessonId: string) => boolean;
  /** Speak using the user's voice settings */
  speak: (text: string) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  // When accounts are added, `user` comes from the sign-in session instead.
  const user = LOCAL_USER;
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);

  useEffect(() => {
    let cancelled = false;
    Promise.all([store.getSettings(user.id), store.getProgress(user.id)]).then(([s, p]) => {
      if (cancelled) return;
      setSettings(s);
      setProgress(p);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        // Never hide both characters and Jyutping
        if (!next.showCharacters && !next.showJyutping) next.showJyutping = true;
        void store.saveSettings(user.id, next);
        return next;
      });
    },
    [user.id],
  );

  const recordAttempt = useCallback(
    async (a: LessonAttempt) => {
      setProgress(await store.recordAttempt(user.id, a));
    },
    [user.id],
  );

  const resetProgress = useCallback(async () => {
    setProgress(await store.resetProgress(user.id));
  }, [user.id]);

  const isLessonUnlocked = useCallback(
    (lessonId: string) => {
      if (settings.unlockAll) return true;
      const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
      if (idx <= 0) return idx === 0;
      return !!progress.lessons[ALL_LESSONS[idx - 1].id];
    },
    [settings.unlockAll, progress.lessons],
  );

  const speak = useCallback(
    (text: string) => {
      void speakCantonese(text, { rate: settings.speechRate, voiceId: settings.voiceId });
    },
    [settings.speechRate, settings.voiceId],
  );

  const value = useMemo<AppState>(
    () => ({ ready, user, settings, progress, updateSettings, recordAttempt, resetProgress, isLessonUnlocked, speak }),
    [ready, user, settings, progress, updateSettings, recordAttempt, resetProgress, isLessonUnlocked, speak],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppStateProvider');
  return v;
}
