import {
  getSentence,
  getWord,
  isPunct,
  Item,
  knownSentencesUpTo,
  knownWordsUpTo,
  Lesson,
  sentenceItem,
  wordItem,
} from '@/content';
import { sample, shuffle } from './random';
import { toneOptions } from './tones';

export type Exercise = { id: string } & (
  | { type: 'intro'; item: Item }
  | { type: 'pick-meaning'; item: Item; options: string[] }
  | { type: 'pick-cantonese'; item: Item; options: Item[] }
  | { type: 'pick-picture'; item: Item; options: Item[] }
  | { type: 'listen-pick'; item: Item; options: Item[] }
  | { type: 'tone-pick'; item: Item; options: string[] }
  | { type: 'match-pairs'; pairs: Item[] }
  | { type: 'build-sentence'; item: Item; tiles: Item[] }
  | {
      type: 'dialogue';
      title: string;
      lines: { speaker: 'A' | 'B'; item: Item }[];
      prompt: string;
      options: string[];
      answerIndex: number;
    }
);

export type ExerciseType = Exercise['type'];

/** Exercises that don't count towards accuracy (teaching cards) */
export function isGraded(ex: Exercise): boolean {
  return ex.type !== 'intro';
}

export function exerciseWordIds(ex: Exercise): string[] {
  switch (ex.type) {
    case 'match-pairs':
      return ex.pairs.flatMap((p) => p.wordIds);
    case 'dialogue':
      return ex.lines.flatMap((l) => l.item.wordIds);
    default:
      return ex.item.wordIds;
  }
}

let counter = 0;
const nextId = () => `ex${++counter}`;

/** English options: the answer plus distractors drawn from other known items */
function englishOptions(answer: Item, pool: Item[], n = 4): string[] {
  const others = pool.filter((p) => p.english !== answer.english && p.kind === answer.kind);
  const fallback = pool.filter((p) => p.english !== answer.english && p.kind !== answer.kind);
  const picks = sample(others, n - 1);
  if (picks.length < n - 1) picks.push(...sample(fallback, n - 1 - picks.length));
  return shuffle([answer.english, ...picks.map((p) => p.english)]);
}

function cantoneseOptions(answer: Item, pool: Item[], n = 4): Item[] {
  const others = pool.filter((p) => p.hanzi !== answer.hanzi && p.kind === answer.kind);
  return shuffle([answer, ...sample(others, n - 1)]);
}

function buildSentenceExercise(item: Item, sentenceTokens: string[], knownWords: Item[]): Exercise {
  const answerTiles = sentenceTokens.filter((t) => !isPunct(t)).map((t) => wordItem(getWord(t)));
  const answerHanzi = new Set(answerTiles.map((t) => t.hanzi));
  const distractors = sample(
    knownWords.filter((w) => !answerHanzi.has(w.hanzi)),
    Math.min(3, Math.max(2, answerTiles.length)),
  );
  // give each tile a unique key in case a word appears twice
  const tiles = shuffle([...answerTiles, ...distractors]).map((t, i) => ({ ...t, key: `${t.key}#${i}` }));
  return { id: nextId(), type: 'build-sentence', item, tiles };
}

/**
 * Turns a lesson definition into a Duolingo-paced sequence of exercises:
 * introduce each new word, recognise it, hear it, match, produce it,
 * check tones, then use it in sentences.
 */
export function buildLesson(lesson: Lesson): Exercise[] {
  const knownWords = knownWordsUpTo(lesson.id).map(wordItem);
  const knownSentences = knownSentencesUpTo(lesson.id).map(sentenceItem);
  const pool = [...knownWords, ...knownSentences];

  const newWords = lesson.isReview
    ? sample(knownWords, Math.min(6, knownWords.length))
    : lesson.newWords.map((id) => wordItem(getWord(id)));
  const sentenceIds = lesson.isReview ? sample(knownSentencesUpTo(lesson.id), 3).map((s) => s.id) : lesson.sentences;

  const out: Exercise[] = [];

  if (!lesson.isReview) {
    // 1. Teach + immediately recognise each new word
    for (const w of newWords) {
      out.push({ id: nextId(), type: 'intro', item: w });
      out.push({ id: nextId(), type: 'pick-meaning', item: w, options: englishOptions(w, knownWords) });
    }
  } else {
    for (const w of newWords.slice(0, 3)) {
      out.push({ id: nextId(), type: 'pick-meaning', item: w, options: englishOptions(w, knownWords) });
    }
  }

  // 1b. Picture check: hear/see the word, tap the matching picture
  const withPictures = knownWords.filter((w) => w.picture);
  for (const w of newWords.filter((n) => n.picture).slice(0, lesson.isReview ? 2 : 3)) {
    const others = sample(
      withPictures.filter((p) => p.key !== w.key && p.picture !== w.picture),
      3,
    );
    if (others.length >= 2) {
      out.push({ id: nextId(), type: 'pick-picture', item: w, options: shuffle([w, ...others]) });
    }
  }

  // 2. Hear it
  const listenBlock = shuffle(newWords).map<Exercise>((w) => ({
    id: nextId(),
    type: 'listen-pick',
    item: w,
    options: cantoneseOptions(w, knownWords),
  }));
  out.push(...listenBlock.slice(0, lesson.isReview ? 2 : listenBlock.length));

  // 3. Match pairs (new words first, topped up with older ones)
  const pairWords = [...newWords];
  for (const w of shuffle(knownWords)) {
    if (pairWords.length >= 5) break;
    if (!pairWords.some((p) => p.key === w.key)) pairWords.push(w);
  }
  if (pairWords.length >= 3) out.push({ id: nextId(), type: 'match-pairs', pairs: pairWords.slice(0, 5) });

  // 4. Produce it (English → Cantonese)
  for (const w of shuffle(newWords).slice(0, lesson.isReview ? 3 : newWords.length)) {
    out.push({ id: nextId(), type: 'pick-cantonese', item: w, options: cantoneseOptions(w, knownWords) });
  }

  // 5. Tones (prefer multi-syllable words, they're more interesting)
  const toneCandidates = [...newWords].sort((a, b) => b.jyutping.split(' ').length - a.jyutping.split(' ').length);
  for (const w of toneCandidates.slice(0, 2)) {
    out.push({ id: nextId(), type: 'tone-pick', item: w, options: toneOptions(w.jyutping, 2) });
  }

  // 6. Sentences: meet each one first (read and hear it, pick its meaning; a sentence with a teaching
  //    note gets its own card before that), then build them later, in a different order, so building
  //    one never comes straight after seeing its English
  const sentences = sentenceIds.map((sid) => ({ s: getSentence(sid), item: sentenceItem(getSentence(sid)) }));
  for (const { item } of sentences) {
    if (item.note && !lesson.isReview) out.push({ id: nextId(), type: 'intro', item });
    out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, pool, 3) });
  }
  const builds = shuffle(sentences);
  // don't build the sentence you've only just been shown
  if (builds.length > 1 && builds[0].s.id === sentences[sentences.length - 1].s.id) builds.push(builds.shift()!);
  for (const { s, item } of builds) out.push(buildSentenceExercise(item, s.tokens, knownWords));

  // 7. Dialogue to finish
  if (lesson.dialogue) {
    const d = lesson.dialogue;
    out.push({
      id: nextId(),
      type: 'dialogue',
      title: d.title,
      lines: d.lines.map((l) => ({ speaker: l.speaker, item: sentenceItem(getSentence(l.sentence)) })),
      prompt: d.question.prompt,
      options: d.question.options,
      answerIndex: d.question.answerIndex,
    });
  }

  return out;
}

/** Id of the mistakes review "lesson" (opened at /lesson/review) */
export const REVIEW_LESSON_ID = 'review';

/** How many words one mistakes review covers */
export const REVIEW_SIZE = 6;

/**
 * Mistakes review: practise the words you got wrong, in several ways each
 * (meaning, listening, saying it, pictures, pairs, tones). `knownIds` are words
 * you've met, used for the wrong options so they're never unfamiliar.
 */
export function buildReview(wordIds: string[], knownIds: string[]): Exercise[] {
  const words = wordIds.slice(0, REVIEW_SIZE).map((id) => wordItem(getWord(id)));
  // nothing to review: no exercises (the screen says so), rather than pairs of words you already know
  if (!words.length) return [];
  const known = [...new Set([...knownIds, ...wordIds])].map((id) => wordItem(getWord(id)));
  const out: Exercise[] = [];

  for (const w of shuffle(words)) out.push({ id: nextId(), type: 'pick-meaning', item: w, options: englishOptions(w, known) });

  const withPictures = known.filter((w) => w.picture);
  for (const w of words.filter((n) => n.picture).slice(0, 2)) {
    const others = sample(withPictures.filter((p) => p.key !== w.key && p.picture !== w.picture), 3);
    if (others.length >= 2) out.push({ id: nextId(), type: 'pick-picture', item: w, options: shuffle([w, ...others]) });
  }

  for (const w of shuffle(words)) out.push({ id: nextId(), type: 'listen-pick', item: w, options: cantoneseOptions(w, known) });

  const pairs = [...words];
  for (const w of shuffle(known)) {
    if (pairs.length >= 5) break;
    if (!pairs.some((p) => p.key === w.key)) pairs.push(w);
  }
  if (pairs.length >= 3) out.push({ id: nextId(), type: 'match-pairs', pairs: pairs.slice(0, 5) });

  for (const w of shuffle(words)) out.push({ id: nextId(), type: 'pick-cantonese', item: w, options: cantoneseOptions(w, known) });

  const toneCandidates = [...words].sort((a, b) => b.jyutping.split(' ').length - a.jyutping.split(' ').length);
  for (const w of toneCandidates.slice(0, 2)) out.push({ id: nextId(), type: 'tone-pick', item: w, options: toneOptions(w.jyutping, 2) });

  return out;
}

/** Copy of an exercise with a fresh id, used to re-ask a missed question at the end */
export function retryCopy(ex: Exercise): Exercise {
  return { ...ex, id: nextId() };
}
