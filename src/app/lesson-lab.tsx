import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { PatternTitle } from '@/components/exercises';
import { Button, Screen } from '@/components/ui';
import type { Sentence } from '@/content/types';
import {
  AnswerView,
  ChangeOneView,
  GrowView,
  HearView,
  MoodView,
  PictureView,
  SortPartsView,
  SpotView,
} from '@/features/lab/LabExercises';
import {
  growsOn,
  makeAnswer,
  makeChangeOne,
  makeGrow,
  makeHear,
  makeMood,
  makePicture,
  makeSortParts,
  makeSpot,
  patterns,
  unitLabel,
  type Answer,
  type ChangeOne,
  type Grow,
  type Hear,
  type Mood,
  type Picture,
  type SortParts,
  type Spot,
} from '@/features/lab/labData';
import { lang } from '@/languages';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import type { Pattern } from '@/content';

/**
 * Trying out new lesson types (not linked from the app: open /lesson-lab). Each is made from the course's own
 * pattern sentences, lesson sentences and dialogues. Mark each Keep, Maybe or Drop: the marks stay on this device.
 */

type TypeId = 'change' | 'sort' | 'grow' | 'spot' | 'hear' | 'answer' | 'picture' | 'mood';
type Ex = ChangeOne | SortParts | Grow | Spot | Hear | Answer | Picture | Mood;
type Rating = 'keep' | 'maybe' | 'drop';

const TYPES: { id: TypeId; name: string; about: string; usesPattern: boolean }[] = [
  { id: 'change', name: 'Change one part', about: 'A sentence and an instruction (“change who to he/she”): tap the part, pick its new words.', usesPattern: true },
  { id: 'sort', name: 'Sort the parts', about: 'The words of a sentence, uncoloured: put each one in its coloured box.', usesPattern: true },
  { id: 'grow', name: 'Grow the sentence', about: 'Put a new word into a sentence you know, in the right place (time, not, already…).', usesPattern: false },
  { id: 'spot', name: 'Spot the mistake', about: 'Two parts have swapped places (or, in Japanese, a particle is wrong): tap the one that’s wrong.', usesPattern: true },
  { id: 'hear', name: 'Hear it, build it', about: 'Only the sound: build the sentence from tiles. The other tiles could fit the same frame.', usesPattern: true },
  { id: 'answer', name: 'Answer the question', about: 'Someone asks you a question from a lesson dialogue: build your reply.', usesPattern: false },
  { id: 'picture', name: 'Describe the picture', about: 'The sentence as pictures and signs in coloured parts: build it.', usesPattern: true },
  { id: 'mood', name: 'Particle mood', about: 'Which ending gives the sentence its feeling (呀, 啦, 㗎, 喇 / ね, よ, か)?', usesPattern: false },
];

const KEY = 'gonggong:lab:ratings';
const loadRatings = (): Record<string, Rating> => {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
};

function make(type: TypeId, p: Pattern | undefined, growFrom?: Sentence): Ex | null {
  switch (type) {
    case 'change':
      return p ? makeChangeOne(p) : null;
    case 'sort':
      return p ? makeSortParts(p) : null;
    case 'spot':
      return p ? makeSpot(p) : null;
    case 'hear':
      return p ? makeHear(p) : null;
    case 'picture':
      return p ? makePicture(p) : null;
    case 'grow':
      return makeGrow(growFrom);
    case 'answer':
      return makeAnswer();
    case 'mood':
      return makeMood();
  }
}

export default function LessonLab() {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const { language, switchLanguage } = useApp();
  const list = useMemo(() => patterns(), [language]); // eslint-disable-line react-hooks/exhaustive-deps
  const [type, setType] = useState<TypeId>('change');
  const [at, setAt] = useState(0);
  const [coloured, setColoured] = useState(true);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState({ right: 0, all: 0 });
  const [answered, setAnswered] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Rating>>(loadRatings);
  const [growFrom, setGrowFrom] = useState<Sentence | undefined>();
  const info = TYPES.find((t) => t.id === type)!;
  const pattern = list[at % Math.max(1, list.length)];

  // a new question for this type and pattern; types that can't use this pattern say so
  const ex = useMemo(() => make(type, pattern, growFrom), [type, pattern, round, growFrom, language]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => {
    setGrowFrom(undefined);
    setAnswered(false);
    setRound((r) => r + 1);
  };
  const rate = (r: Rating) => {
    const all = { ...ratings, [type]: r };
    setRatings(all);
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(all));
    } catch {}
  };
  const onDone = (ok: boolean) => {
    setAnswered(true);
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), all: s.all + 1 }));
  };
  const props = { coloured, onDone };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.headRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} hitSlop={10}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <Text style={styles.title}>Lesson lab</Text>
          <View style={styles.langs}>
            {(['yue', 'ja'] as const).map((id) => (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected: language === id }}
                onPress={() => language !== id && switchLanguage(id, '/lesson-lab')}
                style={[styles.lang, language === id && { backgroundColor: colors.primary, borderColor: colors.primary }]}
              >
                <Text style={[styles.langText, language === id && { color: '#fff' }]}>{id === 'yue' ? '廣東話' : '日本語'}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Text style={styles.hint}>New lesson types to try, made from the course’s own sentences. Mark each one Keep, Maybe or Drop.</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TYPES.map((t, i) => {
            const r = ratings[t.id];
            return (
              <Pressable
                key={t.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: type === t.id }}
                onPress={() => {
                  setType(t.id);
                  next();
                }}
                style={[styles.tab, type === t.id && { borderColor: colors.primary, backgroundColor: colors.primarySoft }]}
              >
                <Text style={[styles.tabText, type === t.id && { color: colors.primaryText }]}>
                  {i + 1}. {t.name}
                </Text>
                {r && <Text style={styles.tabMark}>{r === 'keep' ? '👍' : r === 'maybe' ? '🤔' : '👎'}</Text>}
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.card}>
          <Text style={styles.typeName}>{info.name}</Text>
          <Text style={styles.hint}>{info.about}</Text>
          <View style={styles.controls}>
            {info.usesPattern && pattern && (
              <View style={styles.patternRow}>
                <Pressable accessibilityRole="button" accessibilityLabel="Previous pattern" onPress={() => { setAt((a) => (a + list.length - 1) % list.length); next(); }} style={styles.arrow}>
                  <Text style={styles.arrowText}>‹</Text>
                </Pressable>
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={styles.small}>{unitLabel(pattern.lessonId)} · pattern {at + 1} of {list.length}</Text>
                  <PatternTitle slots={pattern.slots} title={pattern.title} style={styles.patternTitle} />
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Next pattern" onPress={() => { setAt((a) => (a + 1) % list.length); next(); }} style={styles.arrow}>
                  <Text style={styles.arrowText}>›</Text>
                </Pressable>
              </View>
            )}
            <View style={styles.switchRow}>
              <Text style={styles.small}>Colours</Text>
              <Switch accessibilityLabel="Colours" value={coloured} onValueChange={setColoured} trackColor={{ true: colors.primary, false: colors.locked }} thumbColor="#fff" />
            </View>
          </View>
        </View>

        <View style={styles.exercise} key={`${type}-${round}-${language}-${growFrom?.id ?? ''}`}>
          {!ex ? (
            <Text style={styles.hint}>This pattern doesn’t make one of these: try the next pattern.</Text>
          ) : ex.kind === 'change' ? (
            <ChangeOneView ex={ex} {...props} />
          ) : ex.kind === 'sort' ? (
            <SortPartsView ex={ex} {...props} />
          ) : ex.kind === 'grow' ? (
            <GrowView
              ex={ex}
              {...props}
              onGrowMore={growsOn(ex.to) ? () => { setAnswered(false); setGrowFrom(ex.to); } : undefined}
            />
          ) : ex.kind === 'spot' ? (
            <SpotView ex={ex} {...props} />
          ) : ex.kind === 'hear' ? (
            <HearView ex={ex} {...props} />
          ) : ex.kind === 'answer' ? (
            <AnswerView ex={ex} {...props} />
          ) : ex.kind === 'picture' ? (
            <PictureView ex={ex} {...props} />
          ) : (
            <MoodView ex={ex} {...props} />
          )}
        </View>
        <Button label={answered ? 'Next' : 'Another one'} variant={answered ? 'primary' : 'secondary'} onPress={next} />
        {score.all > 0 && <Text style={[styles.small, { textAlign: 'center' }]}>{score.right} of {score.all} right this visit</Text>}

        <View style={styles.card}>
          <Text style={styles.typeName}>What do you think of “{info.name}”?</Text>
          <View style={styles.rateRow}>
            {(['keep', 'maybe', 'drop'] as Rating[]).map((r) => {
              const on = ratings[type] === r;
              const ink = r === 'keep' ? colors.correct : r === 'drop' ? colors.wrong : colors.gold;
              return (
                <Pressable
                  key={r}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => rate(r)}
                  style={[styles.rate, { borderColor: ink }, on && { backgroundColor: ink }]}
                >
                  <Text style={[styles.rateText, { color: on ? '#fff' : ink }]}>{r === 'keep' ? '👍 Keep' : r === 'maybe' ? '🤔 Maybe' : '👎 Drop'}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.typeName}>Your picks</Text>
          {TYPES.map((t, i) => (
            <Text key={t.id} style={styles.pick}>
              {i + 1}. {t.name}: <Text style={{ fontWeight: '800' }}>{ratings[t.id] === 'keep' ? '👍 Keep' : ratings[t.id] === 'maybe' ? '🤔 Maybe' : ratings[t.id] === 'drop' ? '👎 Drop' : 'not tried'}</Text>
            </Text>
          ))}
          <Text style={styles.hint}>Learning {lang().name}. Story lessons (idea 8) aren’t here: they need writing first.</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    page: { padding: 16, gap: 12, maxWidth: 640, width: '100%', alignSelf: 'center', paddingBottom: 48 },
    headRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    back: { fontSize: 32, color: colors.text, fontWeight: '600', paddingRight: 4 },
    title: { fontSize: 24, fontWeight: '800', color: colors.text, flex: 1 },
    langs: { flexDirection: 'row', gap: 6 },
    lang: { borderWidth: 2, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
    langText: { fontSize: 14, fontWeight: '700', color: colors.text },
    hint: { fontSize: 14, color: colors.muted },
    small: { fontSize: 13, color: colors.muted },
    tabs: { gap: 8, paddingVertical: 2 },
    tab: { flexDirection: 'row', gap: 4, alignItems: 'center', borderWidth: 2, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: colors.card },
    tabText: { fontSize: 14, fontWeight: '700', color: colors.text },
    tabMark: { fontSize: 13 },
    card: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 8 },
    typeName: { fontSize: 17, fontWeight: '800', color: colors.text },
    controls: { gap: 8 },
    patternRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    patternTitle: { fontSize: 16, fontWeight: '800', textAlign: 'center' },
    arrow: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    arrowText: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: -2 },
    switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
    exercise: { minHeight: 200, paddingVertical: 4 },
    rateRow: { flexDirection: 'row', gap: 8 },
    rate: { flex: 1, borderWidth: 2, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
    rateText: { fontSize: 15, fontWeight: '800' },
    pick: { fontSize: 15, color: colors.text },
  }),
);
