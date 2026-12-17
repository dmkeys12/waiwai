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
  Exchange,
  hasWord,
  unitOfLesson,
  PLAYABLE_UNITS,
  UnitHost,
  wordItem,
  ALL_LESSONS,
  patternVariants,
  knownPatternsUpTo,
  Pattern,
  PatternSlot,
  type PatternVariant,
  patternOfLesson,
  PATTERNS,
  type Sentence,
} from '@/content';
import { roleOf, type Role } from '@/content/roles';
import { PICTURES } from '@/content/pictures';
import { lessonCharacter } from './lessonVoices';
import { sample, shuffle } from './random';
import { toneOptions } from './tones';

/**
 * The parts of a lesson, shown as stretches of the progress bar so you can see what's coming and when
 * a part is done. 'retry' is the questions you got wrong, asked again at the end.
 */
export type LessonPart = 'words' | 'practice' | 'sentences' | 'speaking' | 'pattern' | 'talk' | 'retry';

export const PART_LABELS: Record<LessonPart, string> = {
  words: 'New words',
  practice: 'Practice',
  sentences: 'Sentences',
  speaking: 'Speaking',
  pattern: 'Pattern',
  talk: 'Conversation',
  retry: 'Second tries',
};

export type Exercise = {
  id: string;
  part?: LessonPart;
  /** Practice: only these parts of a sentence are coloured (the rest is plain); unset, all are (see roles) */
  focus?: Role[];
} & (
  | { type: 'intro'; item: Item }
  /** One pattern, many sentences: a frame in coloured parts, and sentences that swap one part (not graded) */
  | {
      type: 'pattern';
      title: string;
      slots: PatternSlot[];
      example: Item;
      drills: Item[];
      note?: string;
      /** The playground: every sentence you know in this frame, with what fills each slot (the example first) */
      variants: PatternVariant[];
    }
  /** The unit's host introduces themselves, at the start of the unit's first lesson (not graded) */
  | { type: 'meet'; host: UnitHost; /** they guided an earlier unit too */ returning?: boolean }
  /** `listen`: heard only, the words stay hidden until it's answered (or you ask) */
  | { type: 'pick-meaning'; item: Item; options: string[]; listen?: boolean }
  | { type: 'pick-cantonese'; item: Item; options: Item[] }
  | { type: 'pick-picture'; item: Item; options: Item[] }
  | { type: 'listen-pick'; item: Item; options: Item[] }
  | { type: 'tone-pick'; item: Item; options: string[] }
  | { type: 'match-pairs'; pairs: Item[] }
  | { type: 'build-sentence'; item: Item; tiles: Item[] }
  /** The sentence's words without their colours: put each part in its coloured box (one box stays empty) */
  | { type: 'sort-parts'; item: Item; parts: { target: string; roman: string; role: Role }[]; boxes: Role[] }
  /** Heard only: build it from tiles (the words and the English stay hidden until it's answered) */
  | { type: 'listen-build'; item: Item; tiles: Item[] }
  /** The sentence as pictures and signs, part by part (who, action, how many, thing): build it from tiles */
  | { type: 'picture-build'; item: Item; cues: PictureCue[]; tiles: Item[]; plain?: boolean; /** The World place it's set in (see sceneFor) */ scene?: string; /** Who stands in it (see castFor) */ cast?: Cast[] }
  /** Read Cantonese (said by a character), build the English from word tiles */
  | { type: 'translate-english'; item: Item; characterId: string; tiles: string[]; answer: string[] }
  /** Hear a character say it, say it back (the words stay hidden until you ask) */
  | { type: 'repeat-audio'; item: Item; characterId: string }
  /** Read the sentence aloud; each word lights up as it's heard */
  | { type: 'speak-sentence'; item: Item }
  /** Speaking challenge: the English only, you say it in Cantonese (graded; hints count against it) */
  | { type: 'say-it'; item: Item }
  /** A sentence with one word missing (`gap` is its index in `parts`): pick the word that fits */
  | { type: 'fill-gap'; item: Item; parts: { target: string; roman: string; role?: Role }[]; gap: number; answer: Item; options: Item[] }
  /** What would you say? A character's line and/or a situation; pick your reply */
  | { type: 'reply'; characterId: string; situation?: string; line?: Item; answer: Item; options: Item[] }
  | {
      type: 'dialogue';
      title: string;
      /** : the World character saying the line, or 'you' (the learner); missing when the dialogue has no cast */
      lines: { speaker: 'A' | 'B'; who?: string; item: Item }[];
      prompt: string;
      options: string[];
      answerIndex: number;
    }
);

/** One part of a sentence shown as a picture or a sign, for picture-build */
export interface PictureCue {
  /** The part it plays; none for a word that says how someone or something is (嬲 angry, 熱 hot) */
  role?: Role;
  /** A sign for who (🙋, 🧑…), for not (🚫) or for an action (🍽️ eat), shown above `text` when both are set */
  sign?: string;
  /** The thing's pictures (word id and emoji), shown `times` times (how many) */
  pictures?: { wordId: string; emoji: string }[];
  times?: number;
  /** The thing is a place (a kitchen, the airport): in a scene it's a label under it, not something on the counter */
  place?: boolean;
  /** The number the sentence says, shown beside the thing (set only when it says one) */
  count?: number;
  /** The part in English, where there's no picture for it (an action, a time), or a small label under an action's sign */
  text?: string;
}

export type ExerciseType = Exercise['type'];

/** Exercises that don't count towards accuracy (teaching cards) */
export function isGraded(ex: Exercise): boolean {
  // speaking is practice: it's never marked wrong (you try again, or skip with "Can't speak now")
  return ex.type !== 'intro' && ex.type !== 'meet' && ex.type !== 'pattern' && ex.type !== 'repeat-audio' && ex.type !== 'speak-sentence';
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
    case 'meet':
      return [];
    case 'pattern':
      return ex.example.wordIds;
    case 'reply':
      return ex.answer.wordIds;
    default:
      return ex.item.wordIds;
  }
}

/**
 * Who says a lesson's lines (Repeat, Translate): its unit's host, or for units without one yet, a World
 * character picked for the lesson. scripts/generate-audio.js records the lines in this person's voice.
 */
export function lessonSpeaker(lessonId: string): string {
  return unitOfLesson(lessonId)?.host?.id ?? lessonCharacter(lessonId);
}

/** Who says a sentence: the speaker of the lesson that teaches it (so its recording exists) */
function sentenceSpeaker(sentenceId: string, fallbackLessonId: string): string {
  const l = ALL_LESSONS.find((x) => x.sentences.includes(sentenceId));
  return lessonSpeaker(l?.id ?? fallbackLessonId);
}

/** The words that carry an English meaning ("thank you (for a gift)" → ["thank"]), for spotting near-synonyms */
const LITTLE_WORDS = new Set(['a', 'an', 'the', 'to', 'of', 'for', 'you', 'i', 'me', 'it', 'is', 'be', 'and', 'or', 'not', 'in', 'on', 'at', 'as']);
function meaningWords(english: string): string[] {
  return englishWords(english.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/\//g, ' ')).filter((w) => !LITTLE_WORDS.has(w));
}

/** Fill the gap: the sentence with one word missing (a new word if it has one), and three words to choose from */
function fillGap(item: Item, tokens: string[], knownWords: Item[], newWords: Item[]): Exercise | null {
  const words = tokens.filter((t) => !isPunct(t));
  if (words.length < 2) return null;
  const newIds = new Set(newWords.flatMap((w) => w.wordIds));
  const candidates = words.filter((t) => newIds.has(t));
  const gapId = (candidates.length ? candidates : words)[0];
  const answer = wordItem(getWord(gapId));
  const inSentence = new Set(words.map((t) => getWord(t).target));
  // wrong words: ones you know that aren't already in the sentence, the lesson's new words first, and never
  // one that shares a meaning word with the answer (唔該 and 多謝 are both "thank you": either could fit)
  const answerMeaning = meaningWords(answer.english);
  const pool = uniqueBy([...newWords, ...shuffle(knownWords)], (w) => w.target).filter(
    (w) => !inSentence.has(w.target) && !meaningWords(w.english).some((m) => answerMeaning.includes(m)),
  );
  const wrong = pool.slice(0, 2);
  if (wrong.length < 2) return null;
  // each word keeps its part, so the sentence is coloured like any other
  const parts = tokens.map((t) => (isPunct(t) ? { target: t, roman: '' } : { target: getWord(t).target, roman: getWord(t).roman, role: roleOf(t) }));
  return { id: nextId(), type: 'fill-gap', item, parts, gap: tokens.indexOf(gapId), answer, options: shuffle([answer, ...wrong]) };
}

/** An item for a word or sentence id */
function itemFor(id: string): Item {
  return hasWord(id) ? wordItem(getWord(id)) : sentenceItem(getSentence(id));
}

/** What would you say? A line (or a situation), your reply and two wrong ones */
function replyExercise(x: Exchange, characterId: string): Exercise {
  const answer = itemFor(x.reply);
  return {
    id: nextId(),
    type: 'reply',
    characterId,
    situation: x.situation,
    line: x.line ? sentenceItem(getSentence(x.line)) : undefined,
    answer,
    options: shuffle([answer, ...x.wrong.map(itemFor)]),
  };
}

/** "Which tone?" questions: off for now, they're too hard for learners at this stage */
const TONE_QUESTIONS = false;

let counter = 0;
const nextId = () => `ex${++counter}`;

/** English options: the answer plus distractors drawn from other known items */
/** One item per value of `key`, so no two options read the same (different words can share a meaning) */
function uniqueBy(items: Item[], key: (i: Item) => string): Item[] {
  const seen = new Set<string>();
  return items.filter((i) => !seen.has(key(i)) && !!seen.add(key(i)));
}

/** English as it reads aloud: "No, thank you." and "No, thank you!" are the same answer */
const gist = (english: string) => english.toLowerCase().replace(/[\p{P}\s]/gu, '');

function englishOptions(answer: Item, pool: Item[], n = 4): string[] {
  // near misses first (same main word, another part changed), so the answer can't be found by its noun alone
  const near = sample(
    [...new Set(answer.nearMisses ?? [])].filter((m) => gist(m) !== gist(answer.english)),
    n - 1,
  );
  const taken = new Set([answer.english, ...near].map(gist));
  const unique = uniqueBy(pool, (p) => gist(p.english)).filter((p) => !taken.has(gist(p.english)));
  const others = unique.filter((p) => p.kind === answer.kind);
  const fallback = unique.filter((p) => p.kind !== answer.kind);
  const picks = sample(others, n - 1 - near.length);
  if (near.length + picks.length < n - 1) picks.push(...sample(fallback, n - 1 - near.length - picks.length));
  return shuffle([answer.english, ...near, ...picks.map((p) => p.english)]);
}

function targetOptions(answer: Item, pool: Item[], n = 4): Item[] {
  const others = uniqueBy(pool, (p) => p.target).filter((p) => p.target !== answer.target && p.kind === answer.kind);
  return shuffle([answer, ...sample(others, n - 1)]);
}

function buildSentenceExercise(item: Item, sentenceTokens: string[], knownWords: Item[], rivals = false): Exercise {
  const answerTiles = sentenceTokens.filter((t) => !isPunct(t)).map((t) => wordItem(getWord(t)));
  const answerTarget = new Set(answerTiles.map((t) => t.target));
  const others = knownWords.filter((w) => !answerTarget.has(w.target));
  const n = Math.min(3, Math.max(2, answerTiles.length));
  const distractors = rivals ? rivalWords(sentenceTokens, others, n + 1) : sample(others, n);
  // give each tile a unique key in case a word appears twice
  const tiles = shuffle([...answerTiles, ...distractors]).map((t, i) => ({ ...t, key: `${t.key}#${i}` }));
  return { id: nextId(), type: 'build-sentence', item, tiles };
}

/**
 * Wrong tiles that could stand in the sentence: a known word for each part it has (another who, another action,
 * another number, another thing), so hearing or seeing it is what tells them apart, not the colours. Topped up
 * with any known words.
 */
function rivalWords(tokens: string[], others: Item[], n: number): Item[] {
  const roles = [...new Set(tokens.map((t) => roleOf(t)).filter((r): r is Role => !!r && r !== 'not'))];
  // the parts that are easiest to mix up by ear first
  const order: Role[] = ['doing', 'thing', 'count', 'who', 'time'];
  const picked: Item[] = [];
  for (const role of shuffle(roles).sort((a, b) => order.indexOf(a) - order.indexOf(b))) {
    const same = others.filter((w) => roleOf(w.wordIds[0]) === role && !picked.includes(w));
    if (same.length) picked.push(sample(same, 1)[0]);
  }
  // a second rival for the action and the thing, which have the most to choose from
  for (const role of ['doing', 'thing'] as Role[]) {
    if (picked.length >= n || !roles.includes(role)) continue;
    const same = others.filter((w) => roleOf(w.wordIds[0]) === role && !picked.includes(w));
    if (same.length) picked.push(sample(same, 1)[0]);
  }
  const rest = others.filter((w) => !picked.includes(w));
  return uniqueBy([...picked.slice(0, n), ...sample(rest, Math.max(0, n - picked.length))], (w) => w.target);
}

/** A sentence's words cut into runs that play the same part (一 + 個 is one “how many”); words that play none have no role */
function roleRuns(tokens: string[]): { ids: string[]; role?: Role }[] {
  const runs: { ids: string[]; role?: Role }[] = [];
  for (const t of tokens) {
    if (isPunct(t)) continue;
    const role = roleOf(t);
    const last = runs[runs.length - 1];
    if (last && role && last.role === role) last.ids.push(t);
    else runs.push({ ids: [t], role });
  }
  return runs;
}

/** The order of the boxes in sort-parts */
const ROLE_ORDER: Role[] = ['who', 'time', 'not', 'doing', 'count', 'thing'];

/** Sort the parts: the sentence's coloured parts to put in their boxes (null if it has fewer than two kinds of part) */
function sortPartsExercise(item: Item, tokens: string[]): Exercise | null {
  const parts = roleRuns(tokens)
    .filter((r): r is { ids: string[]; role: Role } => !!r.role)
    .map((r) => ({ target: r.ids.map((id) => getWord(id).target).join(''), roman: r.ids.map((id) => getWord(id).roman).join(' '), role: r.role }));
  const roles = [...new Set(parts.map((p) => p.role))];
  // the same words twice in different boxes couldn't be told apart
  if (roles.length < 2 || new Set(parts.map((p) => p.target)).size < parts.length) return null;
  // one box that nothing goes in, so the last part isn't a given
  const spare = shuffle(ROLE_ORDER.filter((r) => !roles.includes(r)))[0];
  return { id: nextId(), type: 'sort-parts', item, parts: shuffle(parts), boxes: ROLE_ORDER.filter((r) => roles.includes(r) || r === spare) };
}

/** A word's meaning, short: its first sense, without brackets or “to” */
const shortMeaning = (id: string) =>
  getWord(id)
    .english.split(/[;,/]/)[0]
    .replace(/\(.*?\)/g, '')
    .replace(/^to /, '')
    .trim();
/** Signs for common actions, by their short meaning or its first word (others are shown in English) */
const ACTION_SIGNS: Record<string, string> = {
  eat: '🍽️', ate: '🍽️', 'am eating': '🍽️', drink: '🥤', want: '💭', like: '❤️', love: '❤️', have: '🤲', buy: '🛒',
  go: '🚶', 'go home': '🏠', 'go back': '🏠', come: '🏃', see: '👀', look: '👀', watch: '📺', watched: '📺',
  read: '📖', write: '✍️', sleep: '😴', listen: '🎧', 'listen to music': '🎧', hear: '👂', cook: '🍳', study: '📚',
  learn: '📚', work: '💼', play: '⚽', 'play football': '⚽', 'go hiking': '🥾', swim: '🏊', sing: '🎤', drive: '🚗',
  walk: '🚶', run: '🏃', give: '🎁', take: '✋', call: '📞', phone: '📞', wait: '⏳', sit: '🪑', open: '🔓',
  close: '🔒', pay: '💳', 'top up': '💳', book: '📝', meet: '🤝', 'let’s meet': '🤝', got: '🎁', received: '🎁',
  turn: '↪️', 'look for': '🔍', 'can’t find': '🔍', please: '🙏',
};

/** Signs for times, by their short meaning (shown with it in English) */
const TIME_SIGNS: Record<string, string> = {
  today: '📅', tomorrow: '📅', yesterday: '📅', 'in the morning': '🌅', morning: '🌅', 'in the evening': '🌙',
  evening: '🌙', night: '🌙', 'in a moment': '⏳', later: '⏳', now: '⏰',
};

/** A sign from a table, by the whole meaning or its first word */
const signFor = (table: Record<string, string>, meaning: string) => {
  const m = meaning.toLowerCase();
  return table[m] ?? table[m.split(' ')[0]];
};

/** Words a picture can leave out: they only tie the sentence together (は, を, です, 喺, 呀) */
const LINKING = /marker|^\(?marks |ending|’s \(belonging|^at \/ in|^by \/ with|^am \/ is/;
/** Words that say how someone or something is, which a picture can show (😠 angry, 🥵 hot, 🌧️ rain) */
const DESCRIBING =
  /^(angry|scared|happy|sad|warm|cold|hot|tired|thirsty|hungry|busy|young|old|new|lazy|funny|sleepy|rain|sunny|sweet|spicy|salty|small|big|tall|expensive|cheap|delicious|tasty|beautiful|pretty|fun|bored|sick|hurts?|painful|a day off|closed|full|cloudy|snow|windy|clean|dirty|quiet|noisy)\b/i;
/** “Done” and “doing it right now” endings (咗, 緊), shown as a sign with the time */
const ASPECT: { test: RegExp; sign: string; text: string }[] = [
  { test: /action done/, sign: '✅', text: 'done' },
  { test: /right now/, sign: '▶️', text: 'right now' },
];

/** Things that are places, which a scene shows around you rather than on its counter */
const PLACE_WORDS = /\b(kitchen|living room|room|bedroom|home|house|flat|apartment|station|airport|hotel|pharmacy|post office|toilet|restroom|bus stop|stop|exit|entrance|way in)\b/i;

/** A number word's value (一 1, 百 100, 万 10000), or null for one that isn't a number */
function numberOf(id: string): number | null {
  const e = getWord(id).english.toLowerCase();
  if (/ten thousand/.test(e)) return 10000;
  if (/thousand/.test(e)) return 1000;
  if (/hundred/.test(e)) return 100;
  const n = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].indexOf(e.split(/[ /(]/)[0]);
  return n < 0 ? null : n + 1;
}

/**
 * How many a run of count words says (二十一 21, 五百蚊 500, 一個 1), and what of: dollars, yen or years.
 * Measure words (個, 杯) don't change it. Null if a word in it isn't a number.
 */
function countOf(ids: string[]): { n: number; unit?: '$' | '¥' | 'years' } | null {
  let total = 0;
  let cur = 0;
  let unit: '$' | '¥' | 'years' | undefined;
  let any = false;
  for (const id of ids) {
    const e = getWord(id).english.toLowerCase();
    if (/measure word/.test(e)) continue;
    if (/dollar/.test(e)) unit = '$';
    else if (/\byen\b/.test(e)) unit = '¥';
    else if (/years old/.test(e)) unit = 'years';
    else {
      const v = numberOf(id);
      if (v === null) return null;
      any = true;
      if (v === 10000) {
        total = (total + (cur || 1)) * 10000;
        cur = 0;
      } else if (v === 10 || v === 100 || v === 1000) {
        total += (cur || 1) * v;
        cur = 0;
      } else cur = v;
    }
  }
  return any ? { n: total + cur, unit } : unit ? null : { n: 1 };
}

/** A sign for a who word, by its meaning */
function whoSign(id: string): string {
  const g = getWord(id).english.toLowerCase();
  if (/^(we|us)\b/.test(g)) return '👫';
  if (/^they\b/.test(g)) return '👥';
  if (/^you\b/.test(g)) return '👉';
  if (/^(i|me)\b/.test(g)) return '🙋';
  return '🧑';
}

/**
 * Where a picture's scene is set, by the thing in it: the place in World where you'd meet it (a drink at the café,
 * a train at the station). Undefined for things that belong nowhere in particular.
 */
const SCENE_OF: [RegExp, string][] = [
  [/\b(tea|coffee|water|bread|bun|egg tart|cake|ice)\b/, 'cafe'],
  [/\b(rice|meal|noodles|ramen|breakfast|lunch|bento|dish|cooking)\b/, 'dimsum'],
  [/\b(apple|fruit|vegetables?|orange|banana)\b/, 'market'],
  [/\b(mum|dad|brothers?|sisters?|son|daughter|family|child|children|grandma|grandpa)\b/, 'family'],
  [/\b(home|house|flat|apartment|room|bedroom|kitchen|bath|bathroom|bed|key|towel|window|lamp|lights|door|air-con|hot water|shower|toilet)\b/, 'home'],
  [/\b(mtr|metro|subway|underground|train|station|card|octopus|exit|entrance|way in)\b/, 'mtr'],
  [/\b(taxi|airport|hotel|passport|plane|road|street|junction|crossroads|corner|traffic|map|address|bus)\b/, 'taxi'],
  [/\b(medicine|pharmacy|doctor|eye|ear|hand|foot|leg)\b/, 'pharmacy'],
  [/\b(clothes|shirt|shoes|top|glasses|umbrella|hat)\b/, 'clothes'],
  [/\b(phone|smartphone|watch|clock|camera|photo|wi-fi)\b/, 'electronics'],
  [/\b(film|movie|music|karaoke)\b/, 'cinema'],
  [/\b(work|job|exam|book|post office|parcel|receipt|money|cash|price)\b/, 'office'],
  [/\b(friend|sports?|football|cherry blossom|hobby)\b/, 'park'],
  [/\b(mooncake|red packet|present|gift|birthday|new year money)\b/, 'family'],
];
/** The people a picture can show: you (the player), a friend (he/she), Kit (you), and family */
export type Cast = 'player' | 'friend' | 'kit' | 'mum' | 'dad' | 'grandma';

/**
 * Who stands in a picture's scene: the sentence's who, as people (我 you, 佢 a friend, 我哋 you and a friend). A
 * sentence that leaves “I” out (Japanese often does) is read from its English. Empty for a who that can't be shown
 * (a brother, a name), so no one stands there to be taken for them.
 */
export function castFor(tokens: string[], english: string): Cast[] {
  const who = tokens.filter((t) => !isPunct(t) && roleOf(t) === 'who');
  if (who.length > 1) return [];
  if (!who.length) {
    // “I’m going home”, “My foot hurts”, “Two cakes, please”: you; “Mum is in the kitchen”: Mum
    if (/^(I|I’[a-z]+|My)\b/.test(english) || /please[.!]?$/.test(english)) return ['player'];
    if (/^We\b/.test(english)) return ['player', 'friend'];
    if (/^Mum\b/.test(english)) return ['mum'];
    if (/^Dad\b/.test(english)) return ['dad'];
    return [];
  }
  const e = getWord(who[0]).english.toLowerCase();
  if (/^(we|us)\b/.test(e)) return ['player', 'friend'];
  if (/^they\b/.test(e)) return ['friend', 'kit'];
  if (/^you\b/.test(e)) return ['kit'];
  if (/^(i|me)\b/.test(e)) return ['player'];
  if (/^(he|she)\b/.test(e)) return ['friend'];
  if (/\b(mum|mother)\b/.test(e)) return ['mum'];
  if (/\b(dad|father)\b/.test(e)) return ['dad'];
  if (/\bgrandma\b/.test(e)) return ['grandma'];
  return [];
}

export function sceneFor(thingIds: string[]): string | undefined {
  for (const id of thingIds) {
    const e = getWord(id).english.toLowerCase();
    const hit = SCENE_OF.find(([re]) => re.test(e));
    if (hit) return hit[1];
  }
  return undefined;
}

/**
 * A sentence as pictures and signs, part by part: who as a sign, the thing as its pictures (as many as the count
 * says, up to four, with the number beside them), not as 🚫, actions and times as signs with their English, a word
 * that says how someone or something is (嬲 angry, 熱 hot) as its picture, and money or an age as the number.
 * Words that only tie the sentence together are left out. Null for a question, or a sentence with a part that
 * can't be shown (a name, “than”, “because”), or too little to make a picture of.
 */
export function pictureCues(tokens: string[]): PictureCue[] | null {
  // a picture can't ask a question
  if (tokens.some((t) => t === '？' || t === '?')) return null;
  const runs = roleRuns(tokens);
  let counted: { n: number; unit?: string } | null = null;
  const cues: PictureCue[] = [];
  for (const [i, r] of runs.entries()) {
    if (!r.role) {
      for (const id of r.ids) {
        const w = getWord(id);
        const aspect = ASPECT.find((a) => a.test.test(w.english));
        if (aspect) cues.push({ role: 'time', sign: aspect.sign, text: aspect.text });
        else if (LINKING.test(w.english)) continue;
        // 好 before a describing word is “really”: the picture says it
        else if (/^(good \/ ok|very|really)\b/i.test(w.english) && runs[i + 1] && !runs[i + 1].role) continue;
        else if (PICTURES[id] && DESCRIBING.test(shortMeaning(id))) cues.push({ sign: PICTURES[id], text: shortMeaning(id) });
        else return null;
      }
      continue;
    }
    if (r.role === 'count') {
      const c = countOf(r.ids);
      if (!c) return null;
      if (c.unit === '$' || c.unit === '¥') cues.push({ role: 'count', sign: '💰', text: `${c.unit}${c.n.toLocaleString('en')}` });
      else if (c.unit === 'years') cues.push({ role: 'count', sign: '🎂', text: `${c.n} years old` });
      else counted = c;
    } else if (r.role === 'thing') {
      const pictures = r.ids.map((id) => ({ wordId: id, emoji: wordItem(getWord(id)).picture ?? '' }));
      if (pictures.some((p) => !p.emoji)) return null;
      const place = r.ids.every((id) => PLACE_WORDS.test(getWord(id).english));
      cues.push({ role: 'thing', pictures, ...(place && { place }) });
    } else if (r.role === 'who') {
      if (r.ids.length > 1) return null;
      cues.push({ role: 'who', sign: whoSign(r.ids[0]) });
    } else if (r.role === 'not') cues.push({ role: 'not', sign: '🚫' });
    else {
      // a word whose first meaning could be the wrong one here (まだ: “not yet”, or “still”)
      if (r.ids.some((id) => /not yet \/ still/.test(getWord(id).english))) return null;
      // います is “be (somewhere)” when the sentence says where (に), and “have” when it doesn't
      const somewhere = tokens.some((t) => !isPunct(t) && /^at \/ in/.test(getWord(t).english));
      const text = r.ids.map((id) => (somewhere && /be \(somewhere\)/.test(getWord(id).english) ? 'be at' : shortMeaning(id))).join(' ');
      const table = r.role === 'time' ? TIME_SIGNS : ACTION_SIGNS;
      // 想飲 “want to drink”: a sign for each word, when they all have one
      const signs = r.ids.map((id) => (text === 'be at' ? '📍' : signFor(table, shortMeaning(id))));
      cues.push({ role: r.role, text, sign: signs.every(Boolean) ? signs.join('') : undefined });
    }
  }
  const thing = cues.find((c) => c.role === 'thing');
  if (counted && !thing) return null;
  if (thing) {
    const n = counted?.n ?? 1;
    thing.times = n <= 4 ? n : 1;
    if (counted) thing.count = n;
  }
  // a picture needs something to show besides who: a thing, a sign or a describing word
  if (!cues.some((c) => c.role !== 'who' && (c.pictures || c.sign))) return null;
  return cues;
}

/** A pattern's card: the frame in coloured parts, its example, the sentences that swap one part, and every sentence you know in it (also opened from My Patterns) */
export function patternCard(p: Pattern, known: ReturnType<typeof knownSentencesUpTo>): Exercise {
  const drills = p.drills.map((id) => sentenceItem(getSentence(id)));
  const variants = patternVariants(p, known.map((s) => s.id));
  return { id: nextId(), type: 'pattern', title: p.title, slots: p.slots, example: sentenceItem(getSentence(p.example)), drills, note: p.note, variants };
}

/** Practising sentences already met: their colours fade to the part being practised (see buildLesson) */
const PRACTISED = new Set<Exercise['type']>(['build-sentence', 'listen-build', 'picture-build', 'translate-english', 'fill-gap', 'repeat-audio', 'speak-sentence']);

/**
 * A pattern's drills, a different way each: pick the meaning (near misses keep the frame), fill the part that
 * changed, build one from tiles, and hear one and pick its meaning. `recap` (in a review): two drills.
 * (The card itself comes earlier, before the lesson's sentences use the pattern.)
 */
function patternSteps(p: Pattern, knownWords: Item[], pool: Item[], recap = false): Exercise[] {
  const drills = p.drills.map((id) => getSentence(id));
  // in a review, one to build and one to understand
  const steps = recap ? sample(drills, 2) : drills;
  return patternDrills(getSentence(p.example), steps, knownWords, pool, recap ? ['build', 'meaning'] : PRACTICE_KINDS.new, p.lessonId);
}

/**
 * How a pattern's sentences are drilled: understand them (meaning, listen), complete them (fill), make them
 * (build from English, translate into English) and say them (speak: read aloud; say: from the English alone, a
 * strong pattern's last step; neither is marked wrong for skipping it when you can't speak)
 */
type DrillKind = 'meaning' | 'fill' | 'build' | 'listen' | 'english' | 'speak' | 'say' | 'sort' | 'hear' | 'picture';

/**
 * The drills of a pattern practice, by how well you know the pattern: understanding it at first, then more
 * making and saying sentences with it, until a strong pattern is mostly made from the English
 */
const PRACTICE_KINDS: Record<PatternState, DrillKind[]> = {
  unseen: ['sort', 'meaning', 'fill', 'build', 'picture', 'listen', 'hear', 'fill'],
  new: ['sort', 'meaning', 'fill', 'build', 'picture', 'listen', 'hear', 'fill'],
  growing: ['hear', 'fill', 'picture', 'english', 'sort', 'build', 'fill', 'speak'],
  strong: ['build', 'english', 'hear', 'picture', 'fill', 'english', 'build', 'say'],
  review: ['listen', 'sort', 'hear', 'english', 'picture', 'build', 'fill', 'speak'],
};
/** The three drills of a pattern in daily practice, the same way */
const RECAP_KINDS: Record<PatternState, DrillKind[]> = {
  unseen: ['sort', 'fill', 'build'],
  new: ['sort', 'fill', 'build'],
  growing: ['hear', 'fill', 'picture'],
  strong: ['build', 'english', 'hear'],
  review: ['listen', 'sort', 'hear'],
};

/** One exercise per sentence in a pattern's frame, taking the kinds in turn (see patternSteps); speaking comes last */
function patternDrills(example: Sentence, sentences: Sentence[], knownWords: Item[], pool: Item[], kinds: DrillKind[], lessonId: string, state: PatternState = 'new'): Exercise[] {
  // once a pattern is strong (or due again), the picture's parts lose their colours
  const plain = state === 'strong' || state === 'review';
  const out: Exercise[] = [];
  const spoken: Exercise[] = [];
  sentences.forEach((s, i) => {
    const item = sentenceItem(s);
    const kind = kinds[i % kinds.length];
    if (kind === 'speak') spoken.push({ id: nextId(), type: 'speak-sentence', item });
    else if (kind === 'say') spoken.push({ id: nextId(), type: 'say-it', item });
    else if (kind === 'english') {
      const others = pool.filter((k) => k.key !== item.key);
      out.push({ id: nextId(), type: 'translate-english', item, characterId: sentenceSpeaker(s.id, lessonId), ...translateTiles(item, others) });
    } else if (kind === 'build') out.push(buildSentenceExercise(item, s.tokens, knownWords));
    else if (kind === 'sort') out.push(sortPartsExercise(item, s.tokens) ?? { id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, pool, 3) });
    else if (kind === 'hear') {
      const b = buildSentenceExercise(item, s.tokens, knownWords, true);
      out.push(b.type === 'build-sentence' ? { id: b.id, type: 'listen-build', item, tiles: b.tiles } : b);
    } else if (kind === 'picture') {
      const b = buildSentenceExercise(item, s.tokens, knownWords, true);
      const cues = pictureCues(s.tokens);
      const cast = castFor(s.tokens, s.english);
      // Mum standing in the picture is Mum: her own picture isn't also on the counter
      const shown = cues?.flatMap((c) => {
        const pictures = c.pictures?.filter((p) => !cast.some((who) => who === 'mum' || who === 'dad') || !/\b(mum|dad|mother|father)\b/i.test(getWord(p.wordId).english));
        return !c.pictures ? [c] : pictures?.length ? [{ ...c, pictures }] : [];
      });
      const scene = shown ? sceneFor(shown.flatMap((c) => c.pictures?.map((p) => p.wordId) ?? [])) : undefined;
      out.push(shown && b.type === 'build-sentence' ? { id: b.id, type: 'picture-build', item, cues: scene ? shown : cues!, tiles: b.tiles, plain, scene, cast: scene ? cast : undefined } : b);
    }
    else if (kind === 'fill') {
      // the gap is the part that changed, and the part it replaced is one of the wrong answers
      const swapped = s.tokens.filter((t) => !isPunct(t) && !example.tokens.includes(t)).map((t) => wordItem(getWord(t)));
      const replaced = example.tokens.filter((t) => !isPunct(t) && !s.tokens.includes(t)).map((t) => wordItem(getWord(t)));
      const gap = fillGap(item, s.tokens, knownWords, [...swapped, ...replaced]);
      // (fillGap leaves out words that share a meaning word, 姉 and 妹 both being "sister": here the English settles it)
      const swap = replaced[0];
      if (gap?.type === 'fill-gap' && swap && swap.target !== gap.answer.target && !gap.options.some((o) => o.target === swap.target)) {
        const wrong = gap.options.findIndex((o) => o.key !== gap.answer.key);
        gap.options[wrong] = swap;
      }
      out.push(gap ?? buildSentenceExercise(item, s.tokens, knownWords));
    } else out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, pool, 3), listen: kind === 'listen' || undefined });
  });
  return [...out, ...spoken];
}

/** Lesson ids of pattern practice (opened from My Patterns at /lesson/pattern-pat-jiu) start with this */
export const PATTERN_PRACTICE_PREFIX = 'pattern-';

/** The pattern a practice lesson id is for, if it's one */
export function patternOfPractice(lessonId: string): Pattern | undefined {
  return lessonId.startsWith(PATTERN_PRACTICE_PREFIX) ? PATTERNS.find((p) => p.id === lessonId.slice(PATTERN_PRACTICE_PREFIX.length)) : undefined;
}

/** How many sentences one pattern practice drills */
export const PATTERN_PRACTICE_SIZE = 8;

/**
 * Practising one pattern (from My Patterns): its card to play with first, then drills on sentences in its frame,
 * from every sentence you know up to `upToLessonId`, each a different way in turn. Not graded as a lesson.
 */
export function buildPatternPractice(p: Pattern, upToLessonId: string, state: PatternState = 'new'): Exercise[] {
  const { known, example, picked, knownWords, pool } = framed(p, upToLessonId, PATTERN_PRACTICE_SIZE);
  return [patternCard(p, known), ...patternDrills(example, picked, knownWords, pool, PRACTICE_KINDS[state], p.lessonId, state)];
}

/** Sentences in a pattern's frame to drill, `size` of them at random (see buildPatternPractice), and what the drills need */
function framed(p: Pattern, upToLessonId: string, size: number) {
  const known = knownSentencesUpTo(upToLessonId);
  const knownWords = knownWordsUpTo(upToLessonId).map(wordItem);
  const pool = [...knownWords, ...[...new Map(known.map((k) => [k.id, sentenceItem(k)])).values()]];
  const example = getSentence(p.example);
  // every sentence in the frame but the example (which the card shows), and the pattern's drills, which can change
  // the frame a little (我冇姐姐); the example too if that leaves only a few
  const fits = patternVariants(p, known.map((s) => s.id)).map((v) => v.item.key.slice(2));
  const others = [...new Set([...fits, ...p.drills])].filter((id) => id !== example.id).map((id) => getSentence(id));
  const picked = sample(others, Math.min(size, others.length));
  if (picked.length < Math.min(4, size)) picked.push(example);
  return { known, example, picked: shuffle(picked), knownWords, pool };
}

/** How long after practising a pattern daily practice brings it back */
const PATTERN_AGAIN_MS = 20 * 60 * 60 * 1000;

/**
 * The pattern daily practice brings back: of the patterns you've met (their lesson done), the one you practised
 * longest ago (in its lesson, or from My Patterns or daily practice). One a day: none once you've practised a pattern
 * in the last day.
 */
export function duePattern(lessons: Record<string, LessonDone>, now = Date.now()): Pattern | undefined {
  // one a day: none if you've practised any pattern in the last day
  const practisedAt = Object.entries(lessons).filter(([id]) => id.startsWith(PATTERN_PRACTICE_PREFIX)).map(([, l]) => Date.parse(l.lastCompletedAt) || 0);
  if (practisedAt.some((t) => now - t < PATTERN_AGAIN_MS)) return undefined;
  const last = (p: Pattern) => Math.max(...[lessons[p.lessonId], lessons[`${PATTERN_PRACTICE_PREFIX}${p.id}`]].map((l) => (l ? Date.parse(l.lastCompletedAt) || 0 : 0)));
  // (equally old: the one met first in the course)
  const order = (p: Pattern) => ALL_LESSONS.findIndex((l) => l.id === p.lessonId);
  // patterns that need practice first (fading from not being practised), then the longest ago
  const fading = (p: Pattern) => (patternState(p, lessons, now) === 'review' ? 0 : 1);
  const met = PATTERNS.filter((p) => lessons[p.lessonId]).sort((a, b) => fading(a) - fading(b) || last(a) - last(b) || order(a) - order(b));
  return met.find((p) => now - last(p) >= PATTERN_AGAIN_MS);
}

/**
 * How well you know a pattern, like My Words: new once its lesson is done, growing once you've practised it
 * (on its own or in daily practice), strong once you've practised it on PATTERN_STRONG_DAYS different days.
 * One you've practised but not for PATTERN_FADE_DAYS (more for a strong one) needs practice again: one more
 * practice puts it back where it was.
 */
export type PatternState = 'strong' | 'growing' | 'new' | 'review' | 'unseen';
export const PATTERN_STRONG_DAYS = 3;
export const PATTERN_FADE_DAYS = 10;
export const PATTERN_STRONG_FADE_DAYS = 21;

type LessonDone = { completions: number; lastCompletedAt: string; days?: number };

export function patternState(p: Pattern, lessons: Record<string, LessonDone>, now = Date.now()): PatternState {
  if (!lessons[p.lessonId]) return 'unseen';
  const practice = lessons[`${PATTERN_PRACTICE_PREFIX}${p.id}`];
  if (!practice) return 'new';
  const strong = (practice.days ?? 1) >= PATTERN_STRONG_DAYS;
  const away = (now - (Date.parse(practice.lastCompletedAt) || now)) / 864e5;
  if (away >= (strong ? PATTERN_STRONG_FADE_DAYS : PATTERN_FADE_DAYS)) return 'review';
  return strong ? 'strong' : 'growing';
}

/** A pattern in daily practice: three of its sentences, harder ones as you get to know it (see RECAP_KINDS) */
export function patternRecap(p: Pattern, upToLessonId: string, state: PatternState = 'new'): Exercise[] {
  const { example, picked, knownWords, pool } = framed(p, upToLessonId, 3);
  return patternDrills(example, picked.slice(0, 3), knownWords, pool, RECAP_KINDS[state], p.lessonId, state);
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

  /** Tags everything added since the last call as one part of the lesson */
  let marked = 0;
  const mark = (part: LessonPart) => {
    for (; marked < out.length; marked++) out[marked].part = part;
  };

  // 0. A unit's first lesson opens with its host saying hello
  const unit = unitOfLesson(lesson.id);
  if (unit?.host && unit.lessons[0]?.id === lesson.id) {
    const earlier = PLAYABLE_UNITS.slice(0, PLAYABLE_UNITS.indexOf(unit));
    out.push({ id: nextId(), type: 'meet', host: unit.host, returning: earlier.some((u) => u.host?.id === unit.host!.id) });
  }

  // Each word and sentence is met in a few different ways rather than drilled with near-identical
  // questions: about 18 steps for a lesson of four words and three sentences.

  // 1. Words: each new word, then straight away one check of it, varied (a picture if it has one,
  //    otherwise its meaning or its sound in turn). A review checks three older words the same way.
  const withPictures = knownWords.filter((w) => w.picture);
  const checkWord = (w: Item, i: number): Exercise => {
    const others = sample(
      withPictures.filter((p) => p.key !== w.key && p.picture !== w.picture),
      3,
    );
    if (w.picture && others.length >= 2) return { id: nextId(), type: 'pick-picture', item: w, options: shuffle([w, ...others]) };
    return i % 2 === 0
      ? { id: nextId(), type: 'pick-meaning', item: w, options: englishOptions(w, knownWords) }
      : { id: nextId(), type: 'listen-pick', item: w, options: targetOptions(w, knownWords) };
  };
  const wordsToCheck = lesson.isReview ? newWords.slice(0, 3) : newWords;
  wordsToCheck.forEach((w, i) => {
    if (!lesson.isReview) out.push({ id: nextId(), type: 'intro', item: w });
    out.push(checkWord(w, i));
  });

  mark('words');

  // 2. Match pairs (new words first, topped up with older ones)
  const pairWords = [...newWords];
  for (const w of shuffle(knownWords)) {
    if (pairWords.length >= 5) break;
    if (!pairWords.some((p) => p.key === w.key)) pairWords.push(w);
  }
  if (pairWords.length >= 3) out.push({ id: nextId(), type: 'match-pairs', pairs: pairWords.slice(0, 5) });

  // 3. Produce two of them (English -> Cantonese). Tone questions are switched off for now (TONE_QUESTIONS):
  //    they're too hard this early on.
  for (const w of shuffle(newWords).slice(0, 2)) {
    out.push({ id: nextId(), type: 'pick-cantonese', item: w, options: targetOptions(w, knownWords) });
  }
  const toneWord = [...newWords].sort((a, b) => b.roman.split(' ').length - a.roman.split(' ').length)[0];
  if (TONE_QUESTIONS && toneWord) out.push({ id: nextId(), type: 'tone-pick', item: toneWord, options: toneOptions(toneWord.roman, 2) });

  mark('practice');

  // 4. Sentences: meet each one (a sentence with a teaching note gets its own card first) and pick its
  //    meaning, then practise each one once, a different way each time: build it, translate it, fill
  //    its gap, repeat it, say it. Speaking comes last, once the sentences are familiar.
  const sentences = sentenceIds.map((sid) => ({ s: getSentence(sid), item: sentenceItem(getSentence(sid)) }));
  // the lesson's pattern is explained before its sentences use it (its drills come after them)
  const pattern = lesson.isReview ? undefined : patternOfLesson(lesson.id);
  if (pattern) out.push(patternCard(pattern, knownSentencesUpTo(lesson.id)));
  for (const { item } of sentences) {
    if (item.note && !lesson.isReview) out.push({ id: nextId(), type: 'intro', item });
    out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, pool, 3) });
  }
  // in a review lesson the sentences come from earlier lessons: each keeps its own lesson's speaker
  const who = (item: Item) => sentenceSpeaker(item.key.replace(/^s:/, ''), lesson.id);
  const KINDS = ['build', 'translate', 'fill', 'repeat', 'speak'] as const;
  type Kind = (typeof KINDS)[number];
  // start the rotation somewhere different in each lesson, so lessons don't all feel the same
  const offset = Math.floor(Math.random() * KINDS.length);
  const practice = sentences.map(({ s, item }, i) => ({ s, item, kind: KINDS[(i + offset) % KINDS.length] as Kind }));
  // a one-word sentence has no gap to fill
  for (const p of practice) if (p.kind === 'fill' && !fillGap(p.item, p.s.tokens, knownWords, newWords)) p.kind = 'build';
  const speaking = (k: Kind) => k === 'repeat' || k === 'speak';
  const written = shuffle(practice.filter((p) => !speaking(p.kind)));
  // don't practise the sentence you've only just been shown
  if (written.length > 1 && written[0].s.id === sentences[sentences.length - 1]?.s.id) written.push(written.shift()!);
  for (const { s, item, kind } of [...written, ...practice.filter((p) => speaking(p.kind))]) {
    if (kind === 'build') out.push(buildSentenceExercise(item, s.tokens, knownWords));
    else if (kind === 'translate') {
      // wrong words from other sentences you know (or, early on, from the words you know)
      const others = [...knownSentences, ...knownWords].filter((k) => k.key !== item.key);
      out.push({ id: nextId(), type: 'translate-english', item, characterId: who(item), ...translateTiles(item, others) });
    } else if (kind === 'fill') out.push(fillGap(item, s.tokens, knownWords, newWords)!);
    else if (kind === 'repeat') out.push({ id: nextId(), type: 'repeat-audio', item, characterId: who(item) });
    else out.push({ id: nextId(), type: 'speak-sentence', item });
  }

  mark('sentences');
  // read aloud and repeat-after-me come last in that part: they get their own stretch
  for (const ex of out) if (ex.part === 'sentences' && (ex.type === 'repeat-audio' || ex.type === 'speak-sentence')) ex.part = 'speaking';

  // 4b. The lesson's pattern (its card came before the sentences): drills that swap one part. A review goes
  //     back over two drills of a pattern met before, so frames keep coming back.
  if (pattern) out.push(...patternSteps(pattern, knownWords, pool));
  else if (lesson.isReview) {
    const earlier = sample(knownPatternsUpTo(lesson.id), 1)[0];
    if (earlier) out.push(...patternSteps(earlier, knownWords, pool, true));
  }
  mark('pattern');

  // 5. What would you say? The guide says something (or there's a situation) and you pick your reply
  for (const x of lesson.exchanges ?? []) out.push(replyExercise(x, lessonSpeaker(lesson.id)));
  if (lesson.isReview && lesson.dialogue) {
    // in a review, one of the conversation's turns: a character's line, then yours
    const d = lesson.dialogue;
    const turns = d.lines.slice(1).flatMap((l, i) => {
      const prev = d.lines[i];
      const by = d.cast?.[prev.speaker];
      return d.cast?.[l.speaker] === 'you' && by && by !== 'you' ? [{ line: prev.sentence, reply: l.sentence, by }] : [];
    });
    const turn = sample(turns, 1)[0];
    if (turn) {
      const used = new Set(d.lines.map((l) => l.sentence));
      const replyText = sentenceItem(getSentence(turn.reply)).target;
      // two different-sounding wrong replies (some sentences share their words)
      const others = knownSentencesUpTo(lesson.id).filter((k) => !used.has(k.id) && sentenceItem(k).target !== replyText);
      const byText = new Map(others.map((k) => [sentenceItem(k).target, k.id]));
      const wrong = sample([...byText.values()], 2);
      // it comes before the conversation it's taken from, so it says where you are
      const youSpeaker = Object.entries(d.cast ?? {}).find(([, w]) => w === 'you')?.[0];
      const situation = dialogueScene(d.title, youSpeaker, true);
      if (wrong.length === 2) out.push(replyExercise({ situation, line: turn.line, reply: turn.reply, wrong: [wrong[0], wrong[1]] }, turn.by));
    }
  }

  // 7. Dialogue to finish
  if (lesson.dialogue) {
    const d = lesson.dialogue;
    out.push({
      id: nextId(),
      type: 'dialogue',
      title: d.title,
      lines: d.lines.map((l) => ({ speaker: l.speaker, who: d.cast?.[l.speaker], item: sentenceItem(getSentence(l.sentence)) })),
      prompt: d.question.prompt,
      options: d.question.options,
      answerIndex: d.question.answerIndex,
    });
  }

  mark('talk');
  // a single speaking question isn't worth its own stretch: it joins the sentences before it
  const spoken = out.filter((e) => e.part === 'speaking');
  if (spoken.length === 1) spoken[0].part = 'sentences';
  // Colours fade as you practise: new words and sentences (and the pattern card) are coloured all through; practising
  // them, only the action and “not” are, and in a gap, the part that's missing. (Reviews and tests are plain: see the lesson screen.)
  for (const ex of out) {
    // (a sentence's first “what does it mean?” is how you meet it; a pattern drill's is practice)
    const practised = PRACTISED.has(ex.type) || (ex.type === 'pick-meaning' && ex.part === 'pattern');
    if (!practised || ex.part === 'words' || ex.part === 'practice') continue;
    const gap = ex.type === 'fill-gap' ? roleOf(ex.answer.wordIds[0]) : undefined;
    ex.focus = [...new Set<Role>(['doing', 'not', ...(gap ? [gap] : [])])];
  }
  return out;
}

/**
 * A conversation's scene, from its title. Titles name the parts A and B ("The café owner (A) brings a
 * customer (B) a drink"); `you` is the learner's part, so the letters come out and your part becomes
 * "you": "The café owner brings you a drink". `sentence` ends it with a full stop.
 */
export function dialogueScene(title: string, you?: string, sentence = false): string {
  let t = title;
  if (you) {
    // "a customer (B)" → "you", "your group (B)" → "you"; but "You (A)" and "your weekend (B)" stay
    t = t.replace(new RegExp(`\\b(?:the|a|an|your)\\s+([\\w’' -]+?)\\s*\\(${you}\\)`, 'gi'), (m, noun: string) =>
      /^your/i.test(m) && !/group/i.test(noun) ? m : 'you',
    );
    // "you asks" → "you ask"
    t = t.replace(/^you (\w+?)s\b/i, (_, verb: string) => `you ${verb}`);
  }
  t = t.replace(/\s*\((A|B|A and B)\)/g, '');
  // a bare "B" left over ("calls B") is you when you're B; a bare "A" is left alone (it's usually "a")
  if (you === 'B') t = t.replace(/\bB’s\b/g, 'your').replace(/\bB\b/g, 'you');
  t = t.replace(/\byou, who is\b/, 'you. You’re');
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return sentence && !/[.!?]$/.test(t) ? `${t}.` : t;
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

  for (const w of shuffle(words)) out.push({ id: nextId(), type: 'listen-pick', item: w, options: targetOptions(w, known) });

  const pairs = [...words];
  for (const w of shuffle(known)) {
    if (pairs.length >= 5) break;
    if (!pairs.some((p) => p.key === w.key)) pairs.push(w);
  }
  if (pairs.length >= 3) out.push({ id: nextId(), type: 'match-pairs', pairs: pairs.slice(0, 5) });

  for (const w of shuffle(words)) out.push({ id: nextId(), type: 'pick-cantonese', item: w, options: targetOptions(w, known) });

  const toneCandidates = [...words].sort((a, b) => b.roman.split(' ').length - a.roman.split(' ').length);
  if (TONE_QUESTIONS) for (const w of toneCandidates.slice(0, 2)) out.push({ id: nextId(), type: 'tone-pick', item: w, options: toneOptions(w.roman, 2) });

  return out;
}

/** Copy of an exercise with a fresh id, used to re-ask a missed question at the end */
export function retryCopy(ex: Exercise): Exercise {
  return { ...ex, id: nextId(), part: ex.part ? 'retry' : undefined };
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
  for (const item of w(4)) out.push({ id: nextId(), type: 'listen-pick', item, options: targetOptions(item, known) });
  for (const item of w(3)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, known) });
  for (const item of w(2)) out.push({ id: nextId(), type: 'pick-cantonese', item, options: targetOptions(item, known) });
  const pairs = w(5);
  if (pairs.length >= 3) out.push({ id: nextId(), type: 'match-pairs', pairs });
  if (TONE_QUESTIONS) for (const item of w(2)) out.push({ id: nextId(), type: 'tone-pick', item, options: toneOptions(item.roman, 2) });
  // then sentences: understand, translate, build
  for (const { s: sen } of s(3)) {
    const item = sentenceItem(sen);
    out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, [...known, ...knownSentences], 3) });
  }
  for (const { s: sen, lessonId } of s(2)) {
    const item = sentenceItem(sen);
    const others = [...knownSentences, ...known].filter((k) => k.key !== item.key);
    out.push({ id: nextId(), type: 'translate-english', item, characterId: lessonSpeaker(lessonId), ...translateTiles(item, others) });
  }
  for (const { s: sen } of s(2)) out.push(buildSentenceExercise(sentenceItem(sen), sen.tokens, known));
  // and speaking to finish
  for (const { s: sen, lessonId } of s(2)) out.push({ id: nextId(), type: 'repeat-audio', item: sentenceItem(sen), characterId: lessonSpeaker(lessonId) });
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
const sayable = (i: Item) => !/^[(（]/.test(i.english.trim()) && [...i.target].length >= 2;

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
    for (const item of takeWords(3)) out.push({ id: nextId(), type: 'listen-pick', item, options: targetOptions(item, known) });
    for (const item of takeWords(1, sayable)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, known), listen: true });
    for (const { item } of takeSentences(4)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, allKnown, 3), listen: true });
  } else if (skill === 'speaking') {
    for (const item of takeWords(2, sayable)) out.push({ id: nextId(), type: 'say-it', item });
    // shorter sentences first: they're the ones a learner can say in one go
    const said = takeSentences(8).sort((a, b) => a.item.target.length - b.item.target.length).slice(0, 4);
    for (const { item } of shuffle(said)) out.push({ id: nextId(), type: 'say-it', item });
  } else {
    for (const item of takeWords(2)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, known) });
    for (const { item } of takeSentences(2)) out.push({ id: nextId(), type: 'pick-meaning', item, options: englishOptions(item, allKnown, 3) });
    for (const item of takeWords(1)) out.push({ id: nextId(), type: 'pick-cantonese', item, options: targetOptions(item, known) });
    for (const { item } of takeSentences(1)) out.push({ id: nextId(), type: 'pick-cantonese', item, options: targetOptions(item, knownSentences, 3) });
    for (const { sen, item } of takeSentences(2)) out.push(buildSentenceExercise(item, sen.tokens, known));
  }
  return out;
}
