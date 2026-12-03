import { useRouter } from 'expo-router';
import { Nudge, NudgeItem, useDismissedNudges } from '@/components/Nudge';
import { ALL_LESSONS, COURSE, SECTIONS } from '@/content';
import { missionsForLesson } from '@/features/world/data/missions';
import { useNight } from '@/features/world/components/useNight';
import { forTime } from '@/features/world/data/evening';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { useAccount } from '@/state/Account';
import { useApp } from '@/state/AppState';

/**
 * Learn's pop-up: a reminder to sign in once you've done two lessons, a section you've finished, or a real
 * conversation you're ready for. Each shows until you close it.
 */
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
  const nudges: NudgeItem[] = [];
  // after a second lesson, while signed out: progress only lives on this device until you sign in
  const lessonsDone = Object.keys(progress.lessons).length;
  if (lessonsDone >= 2 && !account.session && !account.checking) {
    nudges.push({
      key: 'save-progress',
      icon: '☁️',
      heading: 'Keep your progress safe',
      title: 'Save your progress',
      body: 'Sign in so your lessons are backed up, and you can carry on on another phone.',
      action: 'Sign in',
      onAction: () => router.push('/account'),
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
  const nudge = dismissed ? nudges.find((n) => !dismissed.has(n.key)) : undefined;
  return nudge ? <Nudge key={nudge.key} item={nudge} onClose={() => dismiss(nudge.key)} /> : null;
}
