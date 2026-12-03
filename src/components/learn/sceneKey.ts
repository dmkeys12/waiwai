import { lang } from '@/languages';

/**
 * A section's scene, its moving parts and its lights are looked up by this: the section id for Cantonese (the first
 * language), and the language and section for the others (e.g. "ja:s1"), so each language has its own places.
 */
export const sceneKey = (sectionId: string) => (lang().id === 'yue' ? sectionId : `${lang().id}:${sectionId}`);
