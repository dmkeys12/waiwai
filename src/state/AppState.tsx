import { CHAT_MEDALS } from '@/config/flags';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setLessonSoundsEnabled } from '@/audio/sfx';
import { setEffectsEnabled, speakTarget, VoiceGender } from '@/audio/speech';
import { ALL_LESSONS, COURSE, unitOfLesson } from '@/content';
import { chatRightWordIds } from '@/engine/review';
import { lang, LanguageId, setLanguage } from '@/languages';
import {
  ChatCompletionResult,
  ChatProgress,
  DEFAULT_SETTINGS,
  EMPTY_CHAT,
  EMPTY_PROGRESS,
  EMPTY_WORLD,
  LessonAttempt,
  LessonSession,
  LOCAL_USER,
  MISSION_FIRST_COMPLETION_XP,
  MissionAttempt,
  Progress,
  Settings,
  store,
  User,
  WorldProgress,
} from '@/data';
import { accuracy, SCORING, starsFor } from '@/features/chat/engine/scoring';
import { applyRefresh, localDate, RefreshAnswer, reviewStateOf } from '@/features/chat/engine/refresh';
import type { ChatReviewState, ChatSession, Conversation, RefreshResult } from '@/features/chat/types';

/** Testing: open every lesson whenever the app (or a language) opens. Set to false once real learners use it. */
const UNLOCK_ALL_ON_OPEN = true;

interface AppState {
  ready: boolean;
  /** The language being learned (its pack: lang()) */
  language: LanguageId;
  /** Switch to learning another language: its own settings and progress load, and every screen starts again */
  /** Switches language; the screens reload, then open `returnTo` (a path such as '/you') if given */
  switchLanguage: (id: LanguageId, returnTo?: string) => void;
  /** Read everything again from the device (after a sync has brought in progress from another device) */
  reload: () => void;
  user: User;
  settings: Settings;
  progress: Progress;
  world: WorldProgress;
  updateSettings: (patch: Partial<Settings>) => void;
  recordAttempt: (a: LessonAttempt) => Promise<void>;
  /** Saves a lesson's place part-way through (null removes it). Saving happens in the background. */
  saveLessonSession: (lessonId: string, session: LessonSession | null) => void;
  resetProgress: () => Promise<void>;
  /** Saves a World mission attempt; returns XP awarded (only on first completion) */
  recordMissionAttempt: (a: MissionAttempt) => Promise<{ xpAwarded: number }>;
  isLessonUnlocked: (lessonId: string) => boolean;
  chat: ChatProgress;
  /** Saves an unfinished conversation (null removes it). Saving happens in the background. */
  saveChatSession: (conversationId: string, session: ChatSession | null) => void;
  /** Saves a finished conversation and gives XP the first time each mode is finished. Throws if it can't be saved. */
  finishChat: (session: ChatSession) => Promise<ChatCompletionResult & { stars: 1 | 2 | 3; xpAwarded: number }>;
  /** Saves a finished Conversation Refresh and moves its schedule on (only when it was due). Throws if it can't be saved. */
  finishRefresh: (
    conversationId: string,
    answers: RefreshAnswer[],
    refreshId: string,
  ) => Promise<{ review: ChatReviewState; result: RefreshResult; scheduled: boolean }>;
  /** Unit still to finish before a conversation opens, or null if it's open */
  chatLockedBy: (conv: Conversation) => { unitNumber: number; unitTitle: string } | null;
  /** Speak using the user's voice settings; pass gender 'male' for male characters. `onDone` runs when it ends, is stopped or fails. */
  speak: (text: string, opts?: { gender?: VoiceGender; who?: string; onDone?: () => void; slow?: boolean }) => void;
  /** Puts Learn words on the mistakes review list (e.g. from the word-by-word breakdown) */
  addToReview: (wordIds: string[]) => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

/** Where to go once a language switch has loaded (the screens are rebuilt, so they'd start on Learn) */
export const afterSwitch: { path: string | null } = { path: null };

export function AppStateProvider({ children }: { children: ReactNode }) {
  // When accounts are added, `user` comes from the sign-in session instead.
  const user = LOCAL_USER;
  const [ready, setReady] = useState(false);
  const [language, setLanguageId] = useState<LanguageId>(lang().id);
  // bumped to load everything again (after switching language)
  const [loads, setLoads] = useState(0);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [world, setWorld] = useState<WorldProgress>(EMPTY_WORLD);
  const [chat, setChat] = useState<ChatProgress>(EMPTY_CHAT);

  useEffect(() => {
    let cancelled = false;
    // the language first: its pack's content fills the app, and its saved progress is what loads
    // (this runs after any screens were taken down for a switch, so none of them sees the change)
    store
      .getLanguage(user.id)
      .then((id) => {
        setLanguage(id);
        if (!cancelled) setLanguageId(id);
        return Promise.all([store.getSettings(user.id), store.getProgress(user.id), store.getWorld(user.id), store.getChat(user.id)]);
      })
      .then(([s, p, w, c]) => {
        if (cancelled) return;
        // while the app is being tested, everything starts unlocked in every language (it can still be turned
        // off in Settings until the app next opens)
        setSettings(UNLOCK_ALL_ON_OPEN ? { ...s, unlockAll: true } : s);
        setProgress(p);
        setWorld(w);
        setChat(c);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user.id, loads]);

  const switchLanguage = useCallback(
    (id: LanguageId, returnTo?: string) => {
      if (id === lang().id) return;
      afterSwitch.path = returnTo ?? null;
      // take the screens down (the loader above runs once they're gone), save the choice, then load it
      setReady(false);
      void store.saveLanguage(user.id, id).then(() => setLoads((n) => n + 1));
    },
    [user.id],
  );

  const reload = useCallback(() => setLoads((n) => n + 1), []);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        // Never hide both characters and Jyutping
        if (!next.showCharacters && !next.showRoman) next.showRoman = true;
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

  const saveLessonSession = useCallback(
    (lessonId: string, session: LessonSession | null) => {
      // shown straight away; the save runs behind it (saves to the same record queue up in order)
      setProgress((p) => ({ ...p, sessions: session ? { ...p.sessions, [lessonId]: session } : omit(p.sessions ?? {}, lessonId) }));
      store.saveLessonSession(user.id, lessonId, session).catch((e) => console.warn('Could not save your place in the lesson', e));
    },
    [user.id],
  );

  const resetProgress = useCallback(async () => {
    setProgress(await store.resetProgress(user.id));
    setWorld(EMPTY_WORLD);
    setChat(EMPTY_CHAT);
  }, [user.id]);

  // interface sounds follow Settings › Sound effects
  useEffect(() => {
    setEffectsEnabled(settings.soundEffects);
    setLessonSoundsEnabled(settings.soundEffects);
  }, [settings.soundEffects]);

  const addToReview = useCallback(
    async (wordIds: string[]) => {
      if (wordIds.length) setProgress(await store.markForReview(user.id, wordIds));
    },
    [user.id],
  );

  const recordMissionAttempt = useCallback(
    async (a: MissionAttempt) => {
      const { world: next, firstCompletion } = await store.recordMissionAttempt(user.id, a);
      setWorld(next);
      // words from answers that didn't fit go on the Learn mistakes review list
      if (a.incorrectVocabularyIds.length) setProgress(await store.markForReview(user.id, a.incorrectVocabularyIds));
      // words in the replies that fitted count as right answers (My Words)
      if (a.correctVocabularyIds?.length) setProgress(await store.recordWordsRight(user.id, a.correctVocabularyIds));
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

  const saveChatSession = useCallback(
    (conversationId: string, session: ChatSession | null) => {
      // shown straight away; the save runs behind it (the next save carries the latest state if one fails)
      setChat((c) => ({ ...c, sessions: session ? { ...c.sessions, [conversationId]: session } : omit(c.sessions, conversationId) }));
      store.saveChatSession(user.id, conversationId, session).catch((e) => console.warn('Could not save the conversation', e));
    },
    [user.id],
  );

  const finishChat = useCallback(
    async (session: ChatSession) => {
      const stars = starsFor(session);
      const result = await store.recordChatCompletion(user.id, session, stars, accuracy(session));
      setChat(result.chat);
      const right = chatRightWordIds(session);
      if (right.length) setProgress(await store.recordWordsRight(user.id, right));
      let xpAwarded = 0;
      if (result.firstInMode) xpAwarded += SCORING.firstCompletionXp[result.played];
      if (result.firstNoHints) xpAwarded += SCORING.noHintBonusXp;
      if (xpAwarded) setProgress(await store.addXp(user.id, xpAwarded));
      return { ...result, stars, xpAwarded };
    },
    [user.id],
  );

  const finishRefresh = useCallback(
    async (conversationId: string, answers: RefreshAnswer[], refreshId: string) => {
      const prev = reviewStateOf(chat.conversations[conversationId]);
      if (!prev) throw new Error('This conversation has no refresh schedule yet');
      const out = applyRefresh(prev, answers, { today: localDate(), now: new Date().toISOString(), refreshId });
      if (out.review !== prev) setChat(await store.saveChatReview(user.id, conversationId, out.review));
      return out;
    },
    [user.id, chat.conversations],
  );

  const chatLockedBy = useCallback(
    (conv: Conversation) => {
      // with Chat medals nothing's locked: the card says which unit to do first, like World
      if (!conv.requiredUnitId || settings.unlockAll || CHAT_MEDALS) return null;
      const index = COURSE.findIndex((u) => u.id === conv.requiredUnitId);
      const unit = COURSE[index];
      if (!unit || unit.lessons.every((l) => progress.lessons[l.id])) return null;
      return { unitNumber: index + 1, unitTitle: unit.title };
    },
    [settings.unlockAll, progress.lessons],
  );

  const speak = useCallback(
    (text: string, opts?: { gender?: VoiceGender; who?: string; onDone?: () => void; slow?: boolean }) => {
      void speakTarget(text, {
        who: opts?.who,
        // `slow` plays it at the Slow setting whatever the usual speed is (e.g. a call's "Slower")
        rate: opts?.slow ? (settings.speechRate <= 0.6 ? 0.5 : 0.6) : settings.speechRate,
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
      language,
      switchLanguage,
      reload,
      user,
      settings,
      progress,
      world,
      updateSettings,
      recordAttempt,
      saveLessonSession,
      resetProgress,
      recordMissionAttempt,
      isLessonUnlocked,
      chat,
      saveChatSession,
      finishChat,
      finishRefresh,
      chatLockedBy,
      speak,
      addToReview,
    }),
    [
      ready,
      language,
      switchLanguage,
      reload,
      user,
      settings,
      progress,
      world,
      updateSettings,
      recordAttempt,
      saveLessonSession,
      resetProgress,
      recordMissionAttempt,
      isLessonUnlocked,
      chat,
      saveChatSession,
      finishChat,
      finishRefresh,
      chatLockedBy,
      speak,
      addToReview,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function omit<T>(record: Record<string, T>, key: string): Record<string, T> {
  const next = { ...record };
  delete next[key];
  return next;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppStateProvider');
  return v;
}
