import { ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius } from '@/config/brand';
import { Item } from '@/content';
import { Exercise } from '@/engine/buildLesson';
import { useApp } from '@/state/AppState';
import { Button, CantoText, SpeakerButton, Tile, TileState, ScrollArea, TintContext } from './ui';
import { makeStyles, useColors } from '@/state/theme';
import { RepeatAudio, SayIt, SpeakSentence, TranslateEnglish } from './speakingExercises';

export interface ExerciseResult {
  correct: boolean;
  /** Shown to the learner when they get it wrong */
  solution?: string;
  /** Skip the feedback banner and go straight on (teaching cards) */
  silent?: boolean;
  /** A tip shown with the feedback, e.g. "Almost perfect! You missed “of”" */
  note?: string;
  /** Right, but with a hint (a skill challenge doesn't count it as right on your own) */
  assisted?: boolean;
}

interface Props<T extends Exercise['type']> {
  ex: Extract<Exercise, { type: T }>;
  locked: boolean;
  onResult: (r: ExerciseResult) => void;
}

const cantoLabel = (i: Item) => `${i.hanzi}  (${i.jyutping})`;

function useAutoPlay(text: string, always = false) {
  const { settings, speak } = useApp();
  useEffect(() => {
    // a listening question always plays: there's nothing else to go on
    if (settings.autoPlayAudio || always) speak(text);
    // play once when the exercise appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function Prompt({ children }: { children: string }) {
  const styles = useStyles();
  return <Text style={styles.prompt}>{children}</Text>;
}

/** The question in a centred card, with the lesson's colour along the top */
function QuestionCard({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  return <View style={[styles.questionCard, { borderTopColor: tint }]}>{children}</View>;
}

/** Short answers sit in a 2×2 grid of cards; longer ones stay full-width rows */
const fitsGrid = (options: string[]) => options.length === 4 && options.every((o) => o.length <= 14);

function Footer({ onCheck, disabled, locked }: { onCheck: () => void; disabled: boolean; locked: boolean }) {
  const styles = useStyles();
  if (locked) return null;
  return <Button label="Check" onPress={onCheck} disabled={disabled} style={styles.footerButton} />;
}

function choiceState(option: string, selected: string | null, answer: string, locked: boolean): TileState {
  if (!locked) return option === selected ? 'selected' : 'idle';
  if (option === answer) return 'correct';
  if (option === selected) return 'wrong';
  return 'idle';
}

// ── Intro: teach a new word ─────────────────────────────────────────
function Intro({ ex, onResult }: Props<'intro'>) {
  const styles = useStyles();
  useAutoPlay(ex.item.hanzi);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={styles.body}>
        <Text style={styles.badge}>{ex.item.kind === 'sentence' ? 'NEW SENTENCE' : 'NEW WORD'}</Text>
        <QuestionCard>
          {ex.item.picture && <Text style={styles.introPicture}>{ex.item.picture}</Text>}
          <CantoText hanzi={ex.item.hanzi} jyutping={ex.item.jyutping} size={ex.item.kind === 'sentence' ? 'lg' : 'xl'} />
          <Text style={[styles.introEnglish, { textAlign: 'center' }]}>{ex.item.english}</Text>
          <SpeakerButton text={ex.item.hanzi} />
        </QuestionCard>
        {ex.item.note && (
          <View style={styles.note}>
            <Text style={styles.noteText}>💡 {ex.item.note}</Text>
          </View>
        )}
      </ScrollArea>
      <Button label="Got it" onPress={() => onResult({ correct: true, silent: true })} style={styles.footerButton} />
    </View>
  );
}

// ── Cantonese → English ─────────────────────────────────────────────
function PickMeaning({ ex, locked, onResult }: Props<'pick-meaning'>) {
  const styles = useStyles();
  const { speak } = useApp();
  useAutoPlay(ex.item.hanzi, ex.listen);
  const [selected, setSelected] = useState<string | null>(null);
  // listening: heard only, until it's answered or you ask to see the words (that counts as a hint)
  const [shown, setShown] = useState(!ex.listen);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <Prompt>{ex.listen ? 'What did you hear?' : 'What does this mean?'}</Prompt>
        <QuestionCard>
          {shown || locked ? (
            <CantoText hanzi={ex.item.hanzi} jyutping={ex.item.jyutping} size={ex.item.kind === 'word' ? 'xl' : 'md'} />
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setShown(true)} hitSlop={8}>
              <Text style={styles.reveal}>💡 Show the words</Text>
            </Pressable>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <SpeakerButton text={ex.item.hanzi} big={ex.listen && !locked} />
            {ex.listen && !locked && (
              <Pressable accessibilityRole="button" accessibilityLabel="Hear it slowly" hitSlop={8} onPress={() => speak(ex.item.hanzi, { slow: true })}>
                <Text style={{ fontSize: 26 }}>🐢</Text>
              </Pressable>
            )}
          </View>
        </QuestionCard>
        <View style={fitsGrid(ex.options) ? styles.grid : styles.options}>
          {ex.options.map((o) => (
            <Tile
              key={o}
              style={fitsGrid(ex.options) ? styles.answerCard : undefined}
              state={choiceState(o, selected, ex.item.english, locked)}
              disabled={locked}
              onPress={() => setSelected(o)}
            >
              <Text style={styles.optionText}>{o}</Text>
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() =>
          onResult({
            correct: selected === ex.item.english,
            solution: ex.item.english,
            assisted: ex.listen && shown,
            note: ex.listen && shown && selected === ex.item.english ? 'Right, with the words showing.' : undefined,
          })
        }
      />
    </View>
  );
}

// ── English → Cantonese, and Listen → Cantonese ─────────────────────
function PickCanto({
  ex,
  locked,
  onResult,
  mode,
}: {
  ex: Extract<Exercise, { type: 'pick-cantonese' | 'listen-pick' }>;
  locked: boolean;
  onResult: (r: ExerciseResult) => void;
  mode: 'english' | 'listen';
}) {
  const styles = useStyles();
  const { speak, settings } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    if (mode === 'listen' && settings.autoPlayAudio) speak(ex.item.hanzi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        {mode === 'english' ? (
          <>
            <Prompt>How do you say this?</Prompt>
            <QuestionCard>
              <Text style={styles.englishPrompt}>“{ex.item.english}”</Text>
            </QuestionCard>
          </>
        ) : (
          <>
            <Prompt>Tap what you hear</Prompt>
            <QuestionCard>
              <SpeakerButton text={ex.item.hanzi} big />
              <Text style={styles.muted}>Tap to hear it again</Text>
            </QuestionCard>
          </>
        )}
        <View style={styles.grid}>
          {ex.options.map((o) => (
            <Tile
              key={o.key}
              style={styles.gridTile}
              state={choiceState(o.key, selected, ex.item.key, locked)}
              disabled={locked}
              onPress={() => {
                setSelected(o.key);
                if (mode === 'english') speak(o.hanzi);
              }}
            >
              <CantoText hanzi={o.hanzi} jyutping={o.jyutping} size="md" />
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() => onResult({ correct: selected === ex.item.key, solution: cantoLabel(ex.item) })}
      />
    </View>
  );
}

// ── Tones ───────────────────────────────────────────────────────────
// ── Cantonese → picture ─────────────────────────────────────────────
function PickPicture({ ex, locked, onResult }: Props<'pick-picture'>) {
  const styles = useStyles();
  useAutoPlay(ex.item.hanzi);
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <Prompt>Tap the right picture</Prompt>
        <QuestionCard>
          <CantoText hanzi={ex.item.hanzi} jyutping={ex.item.jyutping} size="lg" />
          <SpeakerButton text={ex.item.hanzi} />
        </QuestionCard>
        <View style={styles.grid}>
          {ex.options.map((o) => (
            <Tile
              key={o.key}
              style={styles.pictureTile}
              state={choiceState(o.key, selected, ex.item.key, locked)}
              disabled={locked}
              onPress={() => setSelected(o.key)}
            >
              <Text style={styles.pictureEmoji}>{o.picture}</Text>
              {locked && <Text style={styles.pictureLabel}>{o.english}</Text>}
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() => onResult({ correct: selected === ex.item.key, solution: `${ex.item.picture} ${ex.item.english}` })}
      />
    </View>
  );
}

function TonePick({ ex, locked, onResult }: Props<'tone-pick'>) {
  const styles = useStyles();
  useAutoPlay(ex.item.hanzi);
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <Prompt>Listen. Which tones are right?</Prompt>
        <QuestionCard>
          <CantoText hanzi={ex.item.hanzi} jyutping={ex.item.jyutping} size="lg" hideJyutping />
          <Text style={styles.muted}>{ex.item.english}</Text>
          <SpeakerButton text={ex.item.hanzi} />
        </QuestionCard>
        <Text style={styles.hint}>Tones: 1 high · 2 rising · 3 mid · 4 low falling · 5 low rising · 6 low</Text>
        <View style={styles.options}>
          {ex.options.map((o) => (
            <Tile key={o} state={choiceState(o, selected, ex.item.jyutping, locked)} disabled={locked} onPress={() => setSelected(o)}>
              <Text style={[styles.optionText, { fontSize: 20, letterSpacing: 1 }]}>{o}</Text>
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() => onResult({ correct: selected === ex.item.jyutping, solution: ex.item.jyutping })}
      />
    </View>
  );
}

// ── Match pairs ─────────────────────────────────────────────────────
function MatchPairs({ ex, onResult }: Props<'match-pairs'>) {
  const styles = useStyles();
  const { speak } = useApp();
  const left = useMemo(() => [...ex.pairs].sort(() => Math.random() - 0.5), [ex.pairs]);
  const right = useMemo(() => [...ex.pairs].sort(() => Math.random() - 0.5), [ex.pairs]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [wrong, setWrong] = useState<[string, string] | null>(null);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    if (!selL || !selR) return;
    if (selL === selR) {
      const next = new Set(matched).add(selL);
      setMatched(next);
      setSelL(null);
      setSelR(null);
      if (next.size === ex.pairs.length) {
        setTimeout(() => onResult({ correct: true, solution: mistakes ? `${mistakes} ${mistakes === 1 ? 'mismatch' : 'mismatches'}. Keep practising!` : undefined }), 350);
      }
    } else {
      setWrong([selL, selR]);
      setMistakes((m) => m + 1);
      const t = setTimeout(() => {
        setWrong(null);
        setSelL(null);
        setSelR(null);
      }, 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selL, selR]);

  const stateFor = (key: string, side: 'L' | 'R'): TileState => {
    if (matched.has(key)) return 'done';
    if (wrong && (side === 'L' ? wrong[0] : wrong[1]) === key) return 'wrong';
    if ((side === 'L' ? selL : selR) === key) return 'selected';
    return 'idle';
  };

  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={styles.body}>
        <Prompt>Tap the matching pairs</Prompt>
        <View style={styles.matchRow}>
          <View style={styles.matchCol}>
            {left.map((p) => (
              <Tile
                key={p.key}
                state={stateFor(p.key, 'L')}
                onPress={() => {
                  if (wrong) return;
                  setSelL(p.key);
                  speak(p.hanzi);
                }}
                style={styles.matchTile}
              >
                <CantoText hanzi={p.hanzi} jyutping={p.jyutping} size="sm" />
              </Tile>
            ))}
          </View>
          <View style={styles.matchCol}>
            {right.map((p) => (
              <Tile key={p.key} state={stateFor(p.key, 'R')} onPress={() => !wrong && setSelR(p.key)} style={styles.matchTile}>
                <Text style={[styles.optionText, { fontSize: 15 }]}>{p.english}</Text>
              </Tile>
            ))}
          </View>
        </View>
      </ScrollArea>
    </View>
  );
}

// ── Build a sentence from tiles ─────────────────────────────────────
function BuildSentence({ ex, locked, onResult }: Props<'build-sentence'>) {
  const styles = useStyles();
  const { speak } = useApp();
  const [chosen, setChosen] = useState<string[]>([]);
  const tileByKey = useMemo(() => new Map(ex.tiles.map((t) => [t.key, t])), [ex.tiles]);
  const answer = ex.item.hanzi.replace(/[，。！？]/g, '');

  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <Prompt>Build this sentence in Cantonese</Prompt>
        <Text style={styles.englishPrompt}>“{ex.item.english}”</Text>
        <View style={styles.answerArea}>
          {chosen.map((k) => {
            const t = tileByKey.get(k)!;
            return (
              <Tile key={k} disabled={locked} onPress={() => setChosen((c) => c.filter((x) => x !== k))} style={styles.wordTile}>
                <CantoText hanzi={t.hanzi} jyutping={t.jyutping} size="sm" />
              </Tile>
            );
          })}
        </View>
        <View style={styles.bank}>
          {ex.tiles.map((t) => (
            <Tile
              key={t.key}
              state={chosen.includes(t.key) ? 'done' : 'idle'}
              disabled={locked}
              onPress={() => {
                setChosen((c) => [...c, t.key]);
                speak(t.hanzi);
              }}
              style={styles.wordTile}
            >
              <CantoText hanzi={t.hanzi} jyutping={t.jyutping} size="sm" />
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={chosen.length === 0}
        onCheck={() => {
          const built = chosen.map((k) => tileByKey.get(k)!.hanzi).join('');
          const correct = built === answer;
          if (correct) speak(ex.item.hanzi);
          onResult({ correct, solution: cantoLabel(ex.item) });
        }}
      />
    </View>
  );
}

// ── Dialogue + comprehension question ───────────────────────────────
function Dialogue({ ex, locked, onResult }: Props<'dialogue'>) {
  const colors = useColors();
  const styles = useStyles();
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const answer = ex.options[ex.answerIndex];
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <Prompt>Conversation</Prompt>
        <Text style={styles.muted}>{ex.title}. Tap a bubble to see the English.</Text>
        <View style={{ gap: 10, marginVertical: 14 }}>
          {ex.lines.map((l, i) => {
            const isA = l.speaker === 'A';
            return (
              <View key={i} style={[styles.bubbleRow, { flexDirection: isA ? 'row' : 'row-reverse' }]}>
                <Text style={styles.speakerLabel}>{l.speaker}</Text>
                <Pressable
                  onPress={() => setRevealed((r) => new Set(r).add(i))}
                  style={[styles.bubble, { backgroundColor: isA ? colors.card : colors.primarySoft }]}
                >
                  <CantoText hanzi={l.item.hanzi} jyutping={l.item.jyutping} size="sm" align="left" />
                  {revealed.has(i) && <Text style={styles.bubbleEnglish}>{l.item.english}</Text>}
                </Pressable>
                <SpeakerButton text={l.item.hanzi} />
              </View>
            );
          })}
        </View>
        <Text style={[styles.prompt, { fontSize: 18 }]}>{ex.prompt}</Text>
        <View style={styles.options}>
          {ex.options.map((o, i) => (
            <Tile key={o} state={choiceState(o, selected === null ? null : ex.options[selected], answer, locked)} disabled={locked} onPress={() => setSelected(i)}>
              <Text style={styles.optionText}>{o}</Text>
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer locked={locked} disabled={selected === null} onCheck={() => onResult({ correct: selected === ex.answerIndex, solution: answer })} />
    </View>
  );
}

export function ExerciseView({ ex, locked, onResult }: { ex: Exercise; locked: boolean; onResult: (r: ExerciseResult) => void }) {
  switch (ex.type) {
    case 'intro':
      return <Intro ex={ex} locked={locked} onResult={onResult} />;
    case 'pick-meaning':
      return <PickMeaning ex={ex} locked={locked} onResult={onResult} />;
    case 'pick-cantonese':
      return <PickCanto ex={ex} locked={locked} onResult={onResult} mode="english" />;
    case 'pick-picture':
      return <PickPicture ex={ex} locked={locked} onResult={onResult} />;
    case 'listen-pick':
      return <PickCanto ex={ex} locked={locked} onResult={onResult} mode="listen" />;
    case 'tone-pick':
      return <TonePick ex={ex} locked={locked} onResult={onResult} />;
    case 'match-pairs':
      return <MatchPairs ex={ex} locked={locked} onResult={onResult} />;
    case 'build-sentence':
      return <BuildSentence ex={ex} locked={locked} onResult={onResult} />;
    case 'dialogue':
      return <Dialogue ex={ex} locked={locked} onResult={onResult} />;
    case 'translate-english':
      return <TranslateEnglish ex={ex} locked={locked} onResult={onResult} />;
    case 'repeat-audio':
      return <RepeatAudio ex={ex} locked={locked} onResult={onResult} />;
    case 'speak-sentence':
      return <SpeakSentence ex={ex} locked={locked} onResult={onResult} />;
    case 'say-it':
      return <SayIt ex={ex} locked={locked} onResult={onResult} />;
  }
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
  fill: { flex: 1 },
  body: { paddingVertical: 16, gap: 12 },
  // once answered, the feedback sheet covers the bottom of the screen: leave room to scroll everything above it
  bodyLocked: { paddingBottom: 110 },
  prompt: { fontSize: 22, fontWeight: '700', color: colors.text },
  reveal: { fontSize: 15, fontWeight: '800', color: colors.primaryText, paddingVertical: 10 },
  englishPrompt: { fontSize: 24, fontWeight: '600', color: colors.text, textAlign: 'center' },
  questionCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderTopWidth: 5,
    borderColor: colors.border,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 12,
    marginVertical: 6,
  },
  // short answers: square-ish cards, two to a row
  answerCard: { flexGrow: 1, flexBasis: '45%', minHeight: 78, justifyContent: 'center' },
  options: { gap: 10, marginTop: 8 },
  optionText: { fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  gridTile: { flexGrow: 1, flexBasis: '45%', minHeight: 90 },
  // kept short so all four pictures stay visible above the feedback sheet on small phones
  pictureTile: { flexGrow: 1, flexBasis: '45%', minHeight: 96, paddingVertical: 10, gap: 2 },
  pictureEmoji: { fontSize: 42, lineHeight: 52 },
  pictureLabel: { fontSize: 13, color: colors.muted },
  introPicture: { fontSize: 56, lineHeight: 68 },
  footerButton: { marginVertical: 12 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  introEnglish: { fontSize: 22, color: colors.text },
  note: { backgroundColor: colors.noteBg, borderRadius: radius.md, padding: 14 },
  noteText: { fontSize: 15, color: colors.text, lineHeight: 21 },
  muted: { color: colors.muted, fontSize: 15 },
  hint: { color: colors.muted, fontSize: 13 },
  matchRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  matchCol: { flex: 1, gap: 10 },
  matchTile: { minHeight: 70 },
  answerArea: {
    minHeight: 90,
    borderBottomWidth: 2,
    borderTopWidth: 2,
    borderColor: colors.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 },
  wordTile: { paddingVertical: 8, paddingHorizontal: 12 },
  bubbleRow: { alignItems: 'center', gap: 8 },
  speakerLabel: { fontWeight: '800', color: colors.muted, width: 16, textAlign: 'center' },
  bubble: { flexShrink: 1, borderRadius: radius.md, padding: 12, borderWidth: 2, borderColor: colors.border },
  bubbleEnglish: { color: colors.muted, marginTop: 4, fontSize: 14 },
  }),
);
