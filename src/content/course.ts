import { lang, liveList } from '@/languages';
import { Section, Unit } from './types';

/** The course in the language being learned: its units, in order (from its pack: src/languages/<id>/course.ts) */
export const COURSE: Unit[] = liveList(() => lang().content.course);

/** How the units are grouped into sections */
export const SECTIONS: Section[] = liveList(() => lang().content.sections);
