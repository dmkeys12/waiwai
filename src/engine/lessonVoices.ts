/**
 * Who speaks in a lesson's "Repeat what you hear" and "Translate this sentence" exercises: one of the
 * World characters, a different one for each lesson (always the same one for a given lesson), so you
 * get to know the people you'll meet in World. Their lines are recorded in their own voice
 * (scripts/generate-audio.js records every lesson sentence in that lesson's character's voice).
 * Plain data, no imports, so the content checks and the audio script can use it too.
 */
export const LESSON_CHARACTERS = ['ling', 'ahyan', 'kit', 'janje', 'chanbaak', 'leungje', 'grandma', 'ahsi', 'ahkei', 'meije'] as const;

export function lessonCharacter(lessonId: string): string {
  let h = 0;
  for (let i = 0; i < lessonId.length; i++) h = (h * 31 + lessonId.charCodeAt(i)) >>> 0;
  return LESSON_CHARACTERS[h % LESSON_CHARACTERS.length];
}
