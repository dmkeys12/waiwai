import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Nudge, NudgeItem, useDismissedNudges } from '@/components/Nudge';
import { ALL_LESSONS, COURSE, SECTIONS } from '@/content';
import { missionsForLesson } from '@/features/world/data/missions';
import { useNight } from '@/features/world/components/useNight';
import { forTime } from '@/features/world/data/evening';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { useAccount } from '@/state/Account';
import { useApp } from '@/state/AppState';

const REMINDER_KEY = 'gonggong:v1:local:signInReminder';
/** How many times "Not yet" (or ✕) puts the sign-in reminder off before it stops asking */
const MAX_SNOOZES = 5;

/** Today on this device's calendar, YYYY-MM-DD */
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * The sign-in reminder's state on this device: whether it may show today, and putting it off until tomorrow.
 * After MAX_SNOOZES put-offs it stops; signing in stops it too (it only shows while signed out).
 */
function useSignInReminder(): [boolean | null, (counts: boolean) => void] {
  const [state, setState] = useState<{ snoozes: number; day: string } | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(REMINDER_KEY)
      .then((raw) => setState(raw ? JSON.parse(raw) : { snoozes: 0, day: '' }))
      .catch(() => setState({ snoozes: 0, day: '' }));
  }, []);
  const due = state ? state.snoozes < MAX_SNOOZES && state.day !== today() : null;
  // `counts`: a "Not yet" (towards the limit); opening sign-in only quiets it for the rest of today
  const snooze = (counts: boolean) => {
    const next = { snoozes: (state?.snoozes ?? 0) + (counts ? 1 : 0), day: today() };
    setState(next);
    AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(next)).catch(() => {});
  };
  return [due, snooze];
}

/**
 * Learn's pop-up: a reminder to sign in (once you've done a lesson; "Not yet" brings it back the next day,
 * up to MAX_SNOOZES times), a section you've finished, or a real conversation you're ready for. The others
 * show until you close them.
 */
const SIGN_IN = 'save-progress';

export function ReadyNudge() {
  const router = useRouter();
  const { progress, world } = useApp();
  const account = useAccount();
  const [night] = useNight();
  // The first World conversation you've done the lesson for but not tried yet (in course order)
  const readyMission = ALL_LESSONS.filter((l) => progress.lessons[l.id])
    .flatMap((l) => missionsForLesson(l.id))
    .find((m) => !world.missions[m.id]);
  // "you're ready for…" moments slide in as a card instead of pushing the page down; one at a time
  const [dismissed, dismiss] = useDismissedNudges();
  const [reminderDue, snoozeReminder] = useSignInReminder();
  const nudges: NudgeItem[] = [];
  // from the first lesson, while signed out: progress only lives on this device until you sign in
  const lessonsDone = Object.keys(progress.lessons).length;
  if (lessonsDone >= 1 && !account.session && !account.checking && reminderDue) {
    nudges.push({
      key: SIGN_IN,
      icon: '☁️',
      heading: 'Keep your progress safe',
      title: 'Save your progress',
      body: 'Sign in so your lessons are backed up, and you can carry on on another phone.',
      action: 'Sign in',
      later: 'Not yet',
      onAction: () => {
        snoozeReminder(false);
        router.push('/account');
      },
    });
  }
  const lessonsIn = (sec: (typeof SECTIONS)[number]) => COURSE.filter((u) => sec.unitIds.includes(u.id)).flatMap((u) => u.lessons);
  // the most recently finished section that still has World conversations to try
  const finished = [...SECTIONS].reverse().find((sec) => {
    const ls = lessonsIn(sec);
    return ls.length > 0 && ls.every((l) => progress.lessons[l.id]);
  });
  if (finished) {
    const ready = lessonsIn(finished).flatMap((l) => missionsForLesson(l.id)).filter((m) => !world.missions[m.id]);
    if (ready.length) {
      nudges.push({
        key: `section:${finished.id}`,
        icon: '🎉',
        heading: 'Section complete',
        title: `${finished.icon} ${finished.title} done!`,
        body: `You’re ready for ${ready.length} conversation${ready.length === 1 ? '' : 's'} in World.`,
        action: 'Go to World',
        onAction: () => router.push('/world'),
      });
    }
  }
  if (readyMission) {
    const place = LOCATIONS.find((l) => l.id === readyMission.locationId);
    const host = place?.characterId ? CHARACTERS[place.characterId] : undefined;
    if (place?.available) {
      nudges.push({
        key: `mission:${readyMission.id}`,
        icon: place.icon ?? '🗺️',
        heading: 'Ready for a real conversation',
        title: `${forTime(readyMission, night).title} · ${place.name}`,
        body: host ? `Talk to ${host.name} ${host.targetName}.` : readyMission.description,
        action: host ? `Talk to ${host.name}` : 'Start',
        onAction: () => router.push({ pathname: '/mission/[id]', params: { id: readyMission.id, mode: 'practice' } }),
      });
    }
  }
  // wait for both stores, so a sign-in reminder that's due isn't beaten to the spot by another card
  const nudge = dismissed && reminderDue !== null ? nudges.find((n) => n.key === SIGN_IN || !dismissed.has(n.key)) : undefined;
  return nudge ? <Nudge key={nudge.key} item={nudge} onClose={() => (nudge.key === SIGN_IN ? snoozeReminder(true) : dismiss(nudge.key))} /> : null;
}
