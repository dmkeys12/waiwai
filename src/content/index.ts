import { lang, liveList, onLanguageChange } from '@/languages';
import { validateAboutYou } from './aboutYou';
import { COURSE, SECTIONS } from './course';
import { PICTURES } from './pictures';
import { SENTENCES } from './sentences';
import { Lesson, PUNCTUATION, Punct, Sentence, Unit, Word } from './types';
import { WORDS } from './words';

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

const PUNCT_ASCII: Record<Punct, string> = { '，': ',', '。': '.', '！': '!', '？': '?' };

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
  return { key: `s:${s.id}`, target, roman: roman.trim(), english: s.english, note: s.note, wordIds, kind: 'sentence' };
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

/** Common characters that only exist in Simplified Chinese (each has a different Traditional form) */
const SIMPLIFIED_ONLY = new Set(
  [...'识们这说话么来时点钱买卖贵东车机场转远开头医门对问题马鸡鱼饭饮汤见电视学习书写读听语认谢请让给还没为国会过实间应边发风热饿样欢爱妈儿亲饺饼猪鸭鲜岁两个钟广冻体动带区处号红蓝绿纸单图华圆园张总员难离尔经验级种关备务业产厂队阳阴乡帮'],
);

function simplifiedIn(text: string): string {
  return [...new Set([...text].filter((c) => SIMPLIFIED_ONLY.has(c)))].join(' ');
}

/**
 * Checks content rules and returns a list of problems.
 * Run in development so content mistakes show up straight away.
 */
export function validateContent(): string[] {
  const problems: string[] = validateAboutYou();

  // Sections: every unit in exactly one section, and no section pointing at a unit that doesn't exist
  for (const u of COURSE) {
    const n = SECTIONS.filter((sec) => sec.unitIds.includes(u.id)).length;
    if (n !== 1) problems.push(`unit "${u.id}" is in ${n} sections (should be exactly one)`);
  }
  for (const sec of SECTIONS) for (const id of sec.unitIds) if (!COURSE.some((u) => u.id === id)) problems.push(`section "${sec.id}" lists unknown unit "${id}"`);
  const seen = new Set<string>();

  // Words: well-formed Jyutping, one syllable per character, and no two words sharing an English meaning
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
  // Simplified characters sneaking in (the course is Traditional, Hong Kong style)
  for (const w of WORDS) {
    const found = simplifiedIn(w.target + (w.note ?? ''));
    if (found) problems.push(`word "${w.id}" contains simplified character(s): ${found}`);
  }
  for (const s of SENTENCES) {
    const found = simplifiedIn(s.note ?? '');
    if (found) problems.push(`sentence "${s.id}" note contains simplified character(s): ${found}`);
  }

  const sentenceIds = new Set<string>();
  for (const s of SENTENCES) {
    if (sentenceIds.has(s.id)) problems.push(`two sentences share the id "${s.id}"`);
    sentenceIds.add(s.id);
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
