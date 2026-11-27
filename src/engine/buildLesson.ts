import {
  getSentence,
  Skill,
  getWord,
  isPunct,
  Item,
  knownSentencesUpTo,
  knownWordsUpTo,
  Lesson,
  sentenceItem,
  wordItem,
} from '@/content';
import { lessonCharacter } from './lessonVoices';
import { sample, shuffle } from './random';
import { toneOptions } from './tones';

export type Exercise = { id: string } & (
  | { type: 'intro'; item: Item }
  /** `listen`: heard only, the words stay hidden until it's answered (or you ask) */
  | { type: 'pick-meaning'; item: Item; options: string[]; listen?: boolean }
  | { type: 'pick-cantonese'; item: Item; options: Item[] }
  | { type: 'pick-picture'; item: Item; options: Item[] }
  | { type: 'listen-pick'; item: Item; options: Item[] }
  | { type: 'tone-pick'; item: Item; options: string[] }
  | { type: 'match-pairs'; pairs: Item[] }
  | { type: 'build-sentence'; item: Item; tiles: Item[] }
  /** Read Cantonese (said by a character), build the English from word tiles */
  | { type: 'translate-english'; item: Item; characterId: string; tiles: string[]; answer: string[] }
  /** Hear a character say it, say it back (the words stay hidden until you ask) */
  | { type: 'repeat-audio'; item: Item; characterId: string }
  /** Read the sentence aloud; each word lights up as it's heard */
  | { type: 'speak-sentence'; item: Item }
  /** Speaking challenge: the English only, you say it in Cantonese (graded; hints count against it) */
  | { type: 'say-it'; item: Item }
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
  // speaking is practice: it's never marked wrong (you try again, or skip with "Can't speak now")
  return ex.type !== 'intro' && ex.type !== 'repeat-audio' && ex.type !== 'speak-sentence';
}

/** The English as word tiles: "I’m having a meal." → ["I’m", "having", "a", "meal"] */
export function englishWords(english: string): string[] {
  return english
    .replace(/\(.*?\)/g, ' ')
    .replace(/[.,!?;:“”"]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** Answer tiles plus a few wrong words from other sentences you know */
function translateTiles(item: Item, others: Item[]): { tiles: string[]; answer: string[] } {
  const answer = englishWords(item.english);
  const lower = new Set(answer.map((w) => w.toLowerCase()));
  const extra = [...new Set(shuffle(others).flatMap((o) => englishWords(o.english)))].filter((w) => !lower.has(w.toLowerCase()));
  return { answer, tiles: shuffle([...answer, ...extra.slice(0, Math.max(3, 8 - answer.length))]) };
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
  // a sentence can be taught in more than one lesson: count it once
  const knownSentences = [...new Map(knownSentencesUpTo(lesson.id).map((k) => [k.id, sentenceItem(k)])).values()];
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
  // each sentence gets one of the newer exercises too, in turn: translate it, repeat it, or say it
  const who = lessonCharacter(lesson.id);
  const kind = (i: number) => (['translate', 'repeat', 'speak'] as const)[i % 3];
  sentences.forEach(({ item }, i) => {
    if (kind(i) !== 'translate') return;
    // wrong words from other sentences you know (or, early on, from the words you know)
    const others = [...knownSentences, ...knownWords].filter((k) => k.key !== item.key);
    out.push({ id: nextId(), type: 'translate-english', item, characterId: who, ...translateTiles(item, others) });
  });
  const builds = shuffle(sentences);
  // don't build the sentence you've only just been shown
  if (builds.length > 1 && builds[0].s.id === sentences[sentences.length - 1].s.id) builds.push(builds.shift()!);
  for (const { s, item } of builds) out.push(buildSentenceExercise(item, s.tokens, knownWords));
  // speaking last, once the sentences are familiar
  sentences.forEach(({ item }, i) => {
    if (kind(i) === 'repeat') out.push({ id: nextId(), type: 'repeat-audio', item, characterId: who });
  });
  sentences.forEach(({ item }, i) => {
    if (kind(i) === 'speak') out.push({ id: nextId(), type: 'speak-sentence', item });
  });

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

/**
 * A level's checkpoint: a short exam over everything in the level's sections, mostly listening and
 * speaking. Each sentence keeps the character (and recorded voice) of the lesson it came from.
 * Passing (see CHECKPOINT_PASS) earns the level's badge; it can be retaken any time.
 */
export function buildCheckpoint(sectionUnitIds: string[], lessons: Lesson[]): Exercise[] {
  const inLevel = lessons.filter((l) => !l.isReview && sectionUnitIds.some((u) => l.id.startsWith(`${u}-`)));
  if (!inLevel.length) return [];
  const last = inLevel[inLevel.length - 1];
  const known = knownWordsUpTo(last.id).map(wordItem);
  const knownSentences = [...new Map(knownSentencesUpTo(last.id).map((k) => [k.id, sentenceItem(k)])).values()];
  const words = shuffle([...new Set(inLevel.flatMap((l) => l.newWords))].map((id) => wordItem(getWord(id))));
  const sentences = shuffle(
    [...new Map(inLevel.flatMap((l) => l.sentences.map((sid) => [sid, { s: getSentence(sid), lessonId: l.id }] as const))).values()],
  );
  const out: Exercise[] = [];
  const w = (n: number) => words.splice(0, n);
  const s = (n: number) => sentences.splice(0, n);

  // listening first: hear it, pick it
  for (const item of w(4)) out.push({ id: nextId(), type: 'listen-pick', item, options: cantoneseOptions(item, known) });
  for (const item of w(3)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, known) });
  for (const item of w(2)) out.push({ id: nextId(), type: 'pick-cantonese', item, options: cantoneseOptions(item, known) });
  const pairs = w(5);
  if (pairs.length >= 3) out.push({ id: nextId(), type: 'match-pairs', pairs });
  for (const item of w(2)) out.push({ id: nextId(), type: 'tone-pick', item, options: toneOptions(item.jyutping, 2) });
  // then sentences: understand, translate, build
  for (const { s: sen } of s(3)) {
    const item = sentenceItem(sen);
    out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, [...known, ...knownSentences], 3) });
  }
  for (const { s: sen, lessonId } of s(2)) {
    const item = sentenceItem(sen);
    const others = [...knownSentences, ...known].filter((k) => k.key !== item.key);
    out.push({ id: nextId(), type: 'translate-english', item, characterId: lessonCharacter(lessonId), ...translateTiles(item, others) });
  }
  for (const { s: sen } of s(2)) out.push(buildSentenceExercise(sentenceItem(sen), sen.tokens, known));
  // and speaking to finish
  for (const { s: sen, lessonId } of s(2)) out.push({ id: nextId(), type: 'repeat-audio', item: sentenceItem(sen), characterId: lessonCharacter(lessonId) });
  for (const { s: sen } of s(1)) out.push({ id: nextId(), type: 'speak-sentence', item: sentenceItem(sen) });
  return out;
}

/** Takes from each group in turn (one unit's items, then the next unit's…), so a short test covers them all */
function spread<T>(groups: T[][]): T[] {
  const queues = groups.map((g) => [...g]);
  const out: T[] = [];
  while (queues.some((q) => q.length)) for (const q of queues) if (q.length) out.push(q.shift()!);
  return out;
}

/** Fine to ask for on its own in English: not a particle or a note in brackets */
const sayable = (i: Item) => !/^[(（]/.test(i.english.trim()) && [...i.hanzi].length >= 2;

/**
 * A section's skill challenge: a short optional test of one skill over all the section's units, with
 * items taken from each unit in turn. Harder than a lesson because it mixes the units and gives fewer
 * clues, never because of new language: everything comes from the section's own lessons.
 * - Listening (8): hear it, pick the Cantonese or the meaning; the words stay hidden
 * - Speaking (6): see the English, say it in Cantonese
 * - Reading (8): read it and pick the meaning, pick the Cantonese for the English, build sentences
 */
export function buildSkillChallenge(skill: Skill, unitIds: string[], lessons: Lesson[]): Exercise[] {
  const inSection = lessons.filter((l) => !l.isReview && unitIds.some((u) => l.id.startsWith(`${u}-`)));
  if (!inSection.length) return [];
  const last = inSection[inSection.length - 1];
  const known = knownWordsUpTo(last.id).map(wordItem);
  const knownSentences = [...new Map(knownSentencesUpTo(last.id).map((k) => [k.id, sentenceItem(k)])).values()];
  const byUnit = unitIds.map((u) => inSection.filter((l) => l.id.startsWith(`${u}-`))).filter((ls) => ls.length);
  const words = [...new Set(spread(byUnit.map((ls) => shuffle([...new Set(ls.flatMap((l) => l.newWords))]))))].map((id) => wordItem(getWord(id)));
  const seen = new Set<string>();
  const sentences = spread(byUnit.map((ls) => shuffle([...new Set(ls.flatMap((l) => l.sentences))])))
    .filter((sid) => !seen.has(sid) && !!seen.add(sid))
    .map((sid) => ({ sen: getSentence(sid), item: sentenceItem(getSentence(sid)) }));
  const out: Exercise[] = [];
  const takeWords = (n: number, ok: (i: Item) => boolean = () => true) => {
    const picked = words.filter(ok).slice(0, n);
    for (const p of picked) words.splice(words.indexOf(p), 1);
    return picked;
  };
  const takeSentences = (n: number) => sentences.splice(0, n);
  const allKnown = [...known, ...knownSentences];

  if (skill === 'listening') {
    for (const item of takeWords(3)) out.push({ id: nextId(), type: 'listen-pick', item, options: cantoneseOptions(item, known) });
    for (const item of takeWords(1, sayable)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, known), listen: true });
    for (const { item } of takeSentences(4)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, allKnown, 3), listen: true });
  } else if (skill === 'speaking') {
    for (const item of takeWords(2, sayable)) out.push({ id: nextId(), type: 'say-it', item });
    // shorter sentences first: they're the ones a learner can say in one go
    const said = takeSentences(8).sort((a, b) => a.item.hanzi.length - b.item.hanzi.length).slice(0, 4);
    for (const { item } of shuffle(said)) out.push({ id: nextId(), type: 'say-it', item });
  } else {
    for (const item of takeWords(2)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, known) });
    for (const { item } of takeSentences(2)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, allKnown, 3) });
    for (const item of takeWords(1)) out.push({ id: nextId(), type: 'pick-cantonese', item, options: cantoneseOptions(item, known) });
    for (const { item } of takeSentences(1)) out.push({ id: nextId(), type: 'pick-cantonese', item, options: cantoneseOptions(item, knownSentences, 3) });
    for (const { sen, item } of takeSentences(2)) out.push(buildSentenceExercise(item, sen.tokens, known));
  }
  return out;
}
