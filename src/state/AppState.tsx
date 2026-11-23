import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { speakCantonese, VoiceGender } from '@/audio/speech';
import { ALL_LESSONS, unitOfLesson } from '@/content';
import {
  DEFAULT_SETTINGS,
  EMPTY_PROGRESS,
  EMPTY_WORLD,
  LessonAttempt,
  LOCAL_USER,
  MISSION_FIRST_COMPLETION_XP,
  MissionAttempt,
  Progress,
  Settings,
  store,
  User,
  WorldProgress,
} from '@/data';

interface AppState {
  ready: boolean;
  user: User;
  settings: Settings;
  progress: Progress;
  world: WorldProgress;
  updateSettings: (patch: Partial<Settings>) => void;
  recordAttempt: (a: LessonAttempt) => Promise<void>;
  resetProgress: () => Promise<void>;
  /** Saves a World mission attempt; returns XP awarded (only on first completion) */
  recordMissionAttempt: (a: MissionAttempt) => Promise<{ xpAwarded: number }>;
  isLessonUnlocked: (lessonId: string) => boolean;
  /** Speak using the user's voice settings; pass gender 'male' for male characters. `onDone` runs when it ends, is stopped or fails. */
  speak: (text: string, opts?: { gender?: VoiceGender; onDone?: () => void }) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  // When accounts are added, `user` comes from the sign-in session instead.
  const user = LOCAL_USER;
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [world, setWorld] = useState<WorldProgress>(EMPTY_WORLD);

  useEffect(() => {
    let cancelled = false;
    Promise.all([store.getSettings(user.id), store.getProgress(user.id), store.getWorld(user.id)]).then(([s, p, w]) => {
      if (cancelled) return;
      setSettings(s);
      setProgress(p);
      setWorld(w);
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
    setWorld(EMPTY_WORLD);
  }, [user.id]);

  const recordMissionAttempt = useCallback(
    async (a: MissionAttempt) => {
      const { world: next, firstCompletion } = await store.recordMissionAttempt(user.id, a);
      setWorld(next);
      // words from answers that didn't fit go on the Learn mistakes review list
      if (a.incorrectVocabularyIds.length) setProgress(await store.markForReview(user.id, a.incorrectVocabularyIds));
      if (!firstCompletion) return { xpAwarded: 0 };
      setProgress(await store.addXp(user.id, MISSION_FIRST_COMPLETION_XP));
      return { xpAwarded: MISSION_FIRST_COMPLETION_XP };
    },
    [user.id],
  );

  const isLessonUnlocked = useCallback(
    (lessonId: string) => {
      if (settings.unlockAll) return true;
      const unit = unitOfLesson(lessonId);
      if (unit && settings.unlockedUnits.includes(unit.id)) return true;
      const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
      if (idx <= 0) return idx === 0;
      return !!progress.lessons[ALL_LESSONS[idx - 1].id];
    },
    [settings.unlockAll, settings.unlockedUnits, progress.lessons],
  );

  const speak = useCallback(
    (text: string, opts?: { gender?: VoiceGender; onDone?: () => void }) => {
      void speakCantonese(text, {
        rate: settings.speechRate,
        voiceId: settings.voiceId,
        gender: opts?.gender,
        maleVoiceId: settings.maleVoiceId,
        onDone: opts?.onDone,
      });
    },
    [settings.speechRate, settings.voiceId, settings.maleVoiceId],
  );

  const value = useMemo<AppState>(
    () => ({
      ready,
      user,
      settings,
      progress,
      world,
      updateSettings,
      recordAttempt,
      resetProgress,
      recordMissionAttempt,
      isLessonUnlocked,
      speak,
    }),
    [ready, user, settings, progress, world, updateSettings, recordAttempt, resetProgress, recordMissionAttempt, isLessonUnlocked, speak],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppStateProvider');
  return v;
}
