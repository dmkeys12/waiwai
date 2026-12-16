import { lang, liveList, onLanguageChange } from '@/languages';
import { validateAboutYou } from './aboutYou';
import { COURSE, SECTIONS } from './course';
import { PICTURES } from './pictures';
import { SENTENCES } from './sentences';
import { Lesson, Pattern, PUNCTUATION, Punct, Sentence, SentenceId, Unit, Word } from './types';
import { WORDS } from './words';
import { roleOf, type Role } from './roles';

export * from './types';
export * from './aboutYou';
export * from './levels';
export { COURSE };

// lookups by id, built when first needed and again after the language changes
let byId: { words: Map<string, Word>; sentences: Map<string, Sentence> } | null = null;
const lookup = () => (byId ??= { words: new Map(WORDS.map((w) => [w.id, w])), sentences: new Map(SENTENCES.map((s) => [s.id, s])) });

export function isPunct(token: string): token is Punct {
  return (PUNCTUATION as readonly string[]).includes(token);
}

export function getWord(id: string): Word {
  const w = lookup().words.get(id);
  if (!w) throw new Error(`Unknown word id "${id}"`);
  return w;
}

export function hasWord(id: string): boolean {
  return lookup().words.has(id);
}

export function getSentence(id: string): Sentence {
  const s = lookup().sentences.get(id);
  if (!s) throw new Error(`Unknown sentence id "${id}"`);
  return s;
}

const PUNCT_ASCII: Record<Punct, string> = { '，': ',', '、': ',', '。': '.', '！': '!', '？': '?', '…': '…' };

/** A piece of Cantonese the UI can display and speak: a word or a whole sentence. */
export interface Item {
  key: string;
  target: string;
  roman: string;
  english: string;
  note?: string;
  /** Picture for the word (emoji for now), if it has one */
  picture?: string;
  /** Word ids involved, used for per-word progress stats */
  wordIds: string[];
  kind: 'word' | 'sentence';
  /** Hand-written wrong meanings close to this one (sentences only; see Sentence.nearMisses) */
  nearMisses?: string[];
}

export function wordItem(w: Word): Item {
  return {
    key: `w:${w.id}`,
    target: w.target,
    roman: w.roman,
    english: w.english,
    note: w.note,
    picture: PICTURES[w.id],
    wordIds: [w.id],
    kind: 'word',
  };
}

export function sentenceItem(s: Sentence): Item {
  let target = '';
  let roman = '';
  const wordIds: string[] = [];
  for (const t of s.tokens) {
    if (isPunct(t)) {
      target += t;
      roman += PUNCT_ASCII[t];
    } else {
      const w = getWord(t);
      wordIds.push(w.id);
      target += w.target;
      roman += (roman && !roman.endsWith(' ') ? ' ' : '') + w.roman;
    }
  }
  return { key: `s:${s.id}`, target, roman: roman.trim(), english: s.english, note: s.note, wordIds, kind: 'sentence', nearMisses: s.nearMisses };
}

/** Units that can be played, in order */
export { SECTIONS };

/** The section a unit belongs to */
export function sectionOfUnit(unitId: string) {
  return SECTIONS.find((s) => s.unitIds.includes(unitId));
}

export const PLAYABLE_UNITS: Unit[] = liveList(() => lang().content.course.filter((u) => !u.comingSoon && u.lessons.length > 0));

/** Every playable lesson in unlock order */
export const ALL_LESSONS: Lesson[] = liveList(() => PLAYABLE_UNITS.flatMap((u) => u.lessons));

/**
 * Who teaches a word or sentence, by its characters: the host of the unit that teaches it (the first one,
 * if it's taught more than once). Lessons play it in that person's voice wherever it comes up again.
 * Undefined for units without a host yet (they use the lesson voice).
 */
let teachers: Map<string, string> | undefined;
onLanguageChange(() => {
  byId = null;
  teachers = undefined;
});
export function teacherOf(target: string): string | undefined {
  if (!teachers) {
    teachers = new Map();
    for (const u of PLAYABLE_UNITS) {
      if (!u.host) continue;
      for (const l of u.lessons) {
        for (const id of l.newWords) if (!teachers.has(getWord(id).target)) teachers.set(getWord(id).target, u.host.id);
        for (const id of l.sentences) {
          const h = sentenceItem(getSentence(id)).target;
          if (!teachers.has(h)) teachers.set(h, u.host.id);
        }
      }
    }
  }
  return teachers.get(target.trim());
}

export function getLesson(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function unitOfLesson(id: string): Unit | undefined {
  return PLAYABLE_UNITS.find((u) => u.lessons.some((l) => l.id === id));
}

/** Words introduced in all lessons up to and including `lessonId` */
export function knownWordsUpTo(lessonId: string): Word[] {
  const ids: string[] = [];
  for (const l of ALL_LESSONS) {
    ids.push(...l.newWords);
    if (l.id === lessonId) break;
  }
  return ids.map(getWord);
}

/** Sentences used in all lessons up to and including `lessonId` */
export function knownSentencesUpTo(lessonId: string): Sentence[] {
  const ids: string[] = [];
  for (const l of ALL_LESSONS) {
    ids.push(...l.sentences);
    if (l.id === lessonId) break;
  }
  return ids.map(getSentence);
}

/** Sentence patterns, each practised at the end of the lesson that completes it (see Pattern) */
export const PATTERNS: Pattern[] = liveList(() => lang().content.patterns);

/** The pattern a lesson completes, if any */
export function patternOfLesson(lessonId: string): Pattern | undefined {
  return PATTERNS.find((p) => p.lessonId === lessonId);
}

/** Patterns completed in all lessons up to and including `lessonId` */
export function knownPatternsUpTo(lessonId: string): Pattern[] {
  const done = new Set<string>();
  for (const l of ALL_LESSONS) {
    done.add(l.id);
    if (l.id === lessonId) break;
  }
  return PATTERNS.filter((p) => done.has(p.lessonId));
}

/** The last lesson you've done (in `done`), or `lessonId` if that comes later: how far your known sentences reach */
export function furthestLessonFrom(lessonId: string, done: Record<string, unknown>): string {
  const at = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  const last = ALL_LESSONS.reduce((n, l, i) => (done[l.id] ? i : n), at);
  return ALL_LESSONS[Math.max(at, last, 0)].id;
}

const NOUNS = new Set<Role>(['who', 'thing']);
/** Parts that can take more or fewer words than the example's: 巴士站 for 機場, 二十五歳 for 十九歳 */
const STRETCHY = new Set<Role>(['who', 'thing', 'count']);

/** A sentence in a pattern's frame, and the words in each of its slots (as written) */
export interface PatternVariant {
  item: Item;
  fillers: string[];
}

/**
 * The sentences that fit a pattern: the same words as the example in its plain slots (particles) and its action,
 * and words of the same part (who, how many, thing) in each of its other slots, at the same places. Each slot's words
 * are found by their written length in the example. One who or thing slot may take more or fewer words than the
 * example's (巴士站 is two words where 機場 is one), and so may a count. Null if it doesn't fit.
 */
export function fitPattern(p: Pattern, s: Sentence): PatternVariant | null {
  const words = (t: string[]) => t.filter((x) => !isPunct(x));
  const ex = words(getSentence(p.example).tokens);
  const mine = words(s.tokens);
  // how many of the example's words each slot holds
  const sizes: number[] = [];
  let w = 0;
  for (const slot of p.slots) {
    let text = '';
    const start = w;
    while (w < ex.length && text.length < slot.target.length) text += getWord(ex[w++]).target;
    sizes.push(w - start);
  }
  if (w !== ex.length) return null;
  const diff = mine.length - ex.length;
  const stretchy = diff === 0 ? [-1] : p.slots.map((sl, i) => (sl.role && STRETCHY.has(sl.role) && sizes[i] + diff > 0 ? i : -1)).filter((i) => i >= 0);
  for (const at of stretchy) {
    const fillers: string[] = [];
    let e = 0;
    let m = 0;
    let ok = true;
    p.slots.forEach((slot, i) => {
      if (!ok) return;
      const mineSize = sizes[i] + (i === at ? diff : 0);
      const theirs = ex.slice(e, e + sizes[i]);
      const ours = mine.slice(m, m + mineSize);
      e += sizes[i];
      m += mineSize;
      const same = ours.join() === theirs.join();
      // a count that takes more or fewer words keeps its counter: 二千五百円 for 一万円, not 二人
      if (i === at && slot.role === 'count' && ours[ours.length - 1] !== theirs[theirs.length - 1]) ok = false;
      // a plain slot (a particle) and the action stay as they are; any other slot takes words that play its part
      if (!slot.swap && (!slot.role || slot.role === 'doing') && !same) ok = false;
      // a describing word swaps for another describing word (a word with no part)
      if (slot.swap && !slot.role && !same && !ours.every((t) => !roleOf(t))) ok = false;
      // (who and thing are both people or things: 佢 can be where 洗手間 was)
      const fits = (t: string) => roleOf(t) === slot.role || (NOUNS.has(slot.role!) && NOUNS.has(roleOf(t)!));
      if (slot.role && (slot.role !== 'doing' || slot.swap) && !same && !ours.every(fits)) ok = false;
      fillers.push(ours.map((t) => getWord(t).target).join(''));
    });
    if (ok) return { item: sentenceItem(s), fillers };
  }
  return null;
}

/**
 * Every sentence in a pattern's frame: the example first, then its drills and extras, then the other `known` sentences
 * that fit (each sentence once). A known sentence joins only with words the pattern's own sentences use in its
 * swappable parts, so 私はケンです doesn't join アパートは古いです, nor ご飯を食べます join ご飯を食べています.
 */
export function patternVariants(p: Pattern, known: SentenceId[]): PatternVariant[] {
  const own = [p.example, ...p.drills, ...(p.extras ?? [])];
  const seen = new Set<string>();
  const out: PatternVariant[] = [];
  const swapOk = new Map<number, Set<string>>();
  for (const id of [...new Set([...own, ...known])]) {
    const v = fitPattern(p, getSentence(id));
    if (!v || seen.has(v.item.target)) continue;
    const mine = own.includes(id);
    if (!mine && p.slots.some((slot, i) => slot.swap && !swapOk.get(i)?.has(v.fillers[i]))) continue;
    if (mine) p.slots.forEach((slot, i) => slot.swap && swapOk.set(i, (swapOk.get(i) ?? new Set()).add(v.fillers[i])));
    seen.add(v.item.target);
    out.push(v);
  }
  return out;
}

/**
 * Checks content rules and returns a list of problems.
 * Run in development so content mistakes show up straight away.
 */
export function validateContent(): string[] {
  const problems: string[] = validateAboutYou();

  // Word roles (for colouring sentences): real words, each with one role
  const { doing, who, count, thing, time, not, english } = lang().roles;
  const roleIds = [...doing, ...who, ...count, ...thing, ...time, ...not];
  for (const id of Object.keys(english ?? {})) if (!doing.includes(id) && !not.includes(id)) problems.push(`roles: English forms for "${id}", which isn't a doing or not word`);
  for (const id of roleIds) if (!WORDS.some((w) => w.id === id)) problems.push(`roles: unknown word "${id}"`);
  if (new Set(roleIds).size !== roleIds.length) problems.push('roles: a word has more than one role');

  // Patterns: in a real lesson, the parts join up into the example, and the drills use only words taught by then
  for (const p of PATTERNS) {
    if (!getLesson(p.lessonId)) {
      problems.push(`pattern "${p.id}": unknown lesson "${p.lessonId}"`);
      continue;
    }
    const taught = new Set(knownWordsUpTo(p.lessonId).map((w) => w.id));
    const ids = [p.example, ...p.drills, ...(p.extras ?? [])];
    for (const id of p.extras ?? []) {
      const sen = SENTENCES.find((x) => x.id === id);
      if (sen && !fitPattern(p, sen)) problems.push(`pattern "${p.id}": extra "${id}" doesn't fit its frame`);
    }
    if (p.drills.length < 3 || p.drills.length > 4) problems.push(`pattern "${p.id}": ${p.drills.length} drills (should be 3 or 4)`);
    if (new Set(ids).size !== ids.length) problems.push(`pattern "${p.id}": a sentence is used twice`);
    for (const id of ids) {
      const sen = SENTENCES.find((x) => x.id === id);
      if (!sen) {
        problems.push(`pattern "${p.id}": unknown sentence "${id}"`);
        continue;
      }
      const untaught = sen.tokens.filter((t) => !isPunct(t) && !taught.has(t));
      if (untaught.length) problems.push(`pattern "${p.id}": "${id}" uses ${untaught.join(', ')}, not taught by ${p.lessonId}`);
      if (id === p.example) {
        const bare = sen.tokens.filter((t) => !isPunct(t)).map((t) => getWord(t).target).join('');
        if (p.slots.map((x) => x.target).join('') !== bare) problems.push(`pattern "${p.id}": its parts don't join up into ${bare}`);
      }
    }
  }
  if (new Set(PATTERNS.map((p) => p.lessonId)).size !== PATTERNS.length) problems.push('patterns: two patterns in one lesson');

  // Sections: every unit in exactly one section, and no section pointing at a unit that doesn't exist
  for (const u of COURSE) {
    const n = SECTIONS.filter((sec) => sec.unitIds.includes(u.id)).length;
    if (n !== 1) problems.push(`unit "${u.id}" is in ${n} sections (should be exactly one)`);
  }
  for (const sec of SECTIONS) for (const id of sec.unitIds) if (!COURSE.some((u) => u.id === id)) problems.push(`section "${sec.id}" lists unknown unit "${id}"`);
  const seen = new Set<string>();

  // Words: well-formed romanisation, one syllable per character (Chinese), and no two words sharing an English meaning
  // (shared meanings would make "pick the meaning" questions ambiguous)
  const byEnglish = new Map<string, string>();
  const ids = new Set<string>();
  for (const w of WORDS) {
    if (ids.has(w.id)) problems.push(`two words share the id "${w.id}"`);
    ids.add(w.id);
    const syllables = w.roman.trim().split(/\s+/);
    const bad = syllables.filter((s) => !lang().roman.syllable.test(s));
    if (bad.length) problems.push(`word "${w.id}": badly formed ${lang().romanName} "${bad.join(' ')}"`);
    if (lang().script.oneSyllablePerChar && [...w.target].length !== syllables.length)
      problems.push(`word "${w.id}": ${[...w.target].length} characters but ${syllables.length} ${lang().romanName} syllables`);
    const en = w.english.toLowerCase();
    const other = byEnglish.get(en);
    if (other) problems.push(`words "${other}" and "${w.id}" share the English meaning "${w.english}"`);
    byEnglish.set(en, w.id);
  }
  // checks only this language needs
  problems.push(...(lang().checks?.() ?? []));

  const sentenceIds = new Set<string>();
  for (const s of SENTENCES) {
    if (sentenceIds.has(s.id)) problems.push(`two sentences share the id "${s.id}"`);
    sentenceIds.add(s.id);
    // near misses are wrong options: never the answer again, and never two the same
    const gist = (t: string) => t.toLowerCase().replace(/[\p{P}\s]/gu, '');
    const misses = (s.nearMisses ?? []).map(gist);
    if (misses.includes(gist(s.english))) problems.push(`sentence "${s.id}": a near miss is its own meaning`);
    if (new Set(misses).size !== misses.length) problems.push(`sentence "${s.id}": two near misses are the same`);
  }

  const used = new Set(ALL_LESSONS.flatMap((l) => l.newWords));
  for (const w of WORDS) if (!used.has(w.id)) problems.push(`word "${w.id}" is never taught in a lesson`);
  for (const id of ALL_LESSONS.flatMap((l) => l.newWords).filter((id, i, all) => all.indexOf(id) !== i))
    problems.push(`word "${id}" is taught in more than one lesson`);

  for (const lesson of ALL_LESSONS) {
    for (const id of lesson.newWords) {
      if (!lookup().words.has(id)) problems.push(`${lesson.id}: unknown word "${id}"`);
      seen.add(id);
    }
    // "What would you say?": every id a known word or sentence, and the reply not among the wrong ones
    for (const x of lesson.exchanges ?? []) {
      if (!x.line && !x.situation) problems.push(`${lesson.id}: an exchange needs a line or a situation`);
      if (x.wrong.includes(x.reply)) problems.push(`${lesson.id}: exchange reply "${x.reply}" is also listed as wrong`);
      for (const id of [x.reply, ...x.wrong]) {
        if (lookup().words.has(id)) {
          if (!seen.has(id)) problems.push(`${lesson.id}: exchange uses "${id}" before it is taught`);
        } else if (!lookup().sentences.has(id)) problems.push(`${lesson.id}: exchange uses unknown word or sentence "${id}"`);
      }
      const kinds = new Set([x.reply, ...x.wrong].map((id) => (lookup().words.has(id) ? 'word' : 'sentence')));
      if (kinds.size > 1) problems.push(`${lesson.id}: exchange mixes words and sentences in its answers`);
    }
    const sentenceIds = [
      ...lesson.sentences,
      ...(lesson.dialogue?.lines.map((l) => l.sentence) ?? []),
      ...(lesson.exchanges ?? []).flatMap((x) => [x.line, x.reply, x.wrong[0], x.wrong[1]].filter((id): id is string => !!id && lookup().sentences.has(id))),
    ];
    for (const sid of sentenceIds) {
      const s = lookup().sentences.get(sid);
      if (!s) {
        problems.push(`${lesson.id}: unknown sentence "${sid}"`);
        continue;
      }
      for (const t of s.tokens) {
        if (isPunct(t)) continue;
        if (!lookup().words.has(t)) problems.push(`${sid}: unknown word "${t}"`);
        else if (!seen.has(t)) problems.push(`${lesson.id}: sentence "${sid}" uses "${t}" before it is taught`);
      }
    }
  }
  return problems;
}
