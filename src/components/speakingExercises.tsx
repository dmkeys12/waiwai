import { ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { OfflineSpeechDownload } from './OfflineSpeechDownload';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { recognitionLog } from '@/audio/recognition';
import { pauseSpeaking, speakingPaused, useListen } from '@/audio/useListen';
import { radius } from '@/config/brand';
import { Item } from '@/content';
import { segmentLine } from '@/content/segment';
import { Exercise } from '@/engine/buildLesson';
import { MicButton } from '@/features/world/components/SpeakPanel';
import { SpokenFeedback } from '@/components/SpokenFeedback';
import { CHARACTERS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import type { ExerciseResult } from './exercises';
import { Button, RoleEnglish, TargetText, ScrollArea, SpeakerButton, Tile, TintContext, useSpeak } from './ui';
import { GuideRow, SpeechBubble } from './Guide';
import { TappableTarget } from './WordBreakdown';

/**
 * The newer lesson exercises, all built around one of the lesson's sentences:
 * - Translate this sentence: a character says it, you build the English from word tiles
 * - Repeat what you hear: a character says it, you say it back (the words stay hidden unless you ask)
 * - Say this sentence: read it aloud; each word lights up as it's heard
 * Speaking is practice, so it's never marked wrong: you try again, or tap "Can't speak now"
 * (which skips speaking for 15 minutes).
 */

interface Props<T extends Exercise['type']> {
  ex: Extract<Exercise, { type: T }>;
  locked: boolean;
  onResult: (r: ExerciseResult) => void;
}

/** A character says the line, in a speech bubble */
/** A character's line: them in the top row with the instruction, and what they say in a bubble underneath */
function CharacterLine({ characterId, prompt, children }: { characterId: string; prompt: string; children: ReactNode }) {
  return (
    <>
      <GuideRow who={characterId} prompt={prompt} />
      <SpeechBubble>{children}</SpeechBubble>
    </>
  );
}

/** The character's voice for a line (their recorded voice where there is one) */
function useCharacterVoice(characterId: string) {
  const speak = useSpeak();
  const gender = CHARACTERS[characterId]?.voice;
  return (text: string, slow?: boolean) => speak(text, { who: characterId, gender, slow });
}

// ── Translate: Cantonese → English word tiles ───────────────────────

/** Little English words that Cantonese mostly does without: leaving one out (or adding one) still counts */
const SMALL_WORDS = new Set(['a', 'an', 'the', 'of', 'to']);
const simple = (w: string) => w.toLowerCase().replace(/’/g, "'");

type Mark = { word: string; kind: 'ok' | 'wrong' | 'missing' };

/**
 * Lines up what you built with the answer (longest run of words in the same order): matching words are
 * right, the rest of yours are wrong, and answer words you left out go in the gaps where they belong.
 */
export function markTranslation(built: string[], answer: string[]): Mark[] {
  const n = built.length;
  const m = answer.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = simple(built[i]) === simple(answer[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out: Mark[] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && simple(built[i]) === simple(answer[j])) {
      out.push({ word: built[i], kind: 'ok' });
      i++;
      j++;
    } else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) {
      out.push({ word: answer[j], kind: 'missing' });
      j++;
    } else {
      out.push({ word: built[i], kind: 'wrong' });
      i++;
    }
  }
  return out;
}
export function TranslateEnglish({ ex, locked, onResult }: Props<'translate-english'>) {
  const styles = useStyles();
  const { settings } = useApp();
  const say = useCharacterVoice(ex.characterId);
  const [chosen, setChosen] = useState<number[]>([]);
  useEffect(() => {
    if (settings.autoPlayAudio) say(ex.item.target);
    // play once when the exercise appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const built = chosen.map((i) => ex.tiles[i]);
  // after Check: each placed word right or wrong, and any words left out
  const marked = locked ? markTranslation(built, ex.answer) : null;
  const check = () => {
    const m = markTranslation(built, ex.answer);
    const slips = m.filter((x) => x.kind !== 'ok');
    // only small English words wrong (Cantonese mostly doesn't have them): count it, with a tip
    const forgiven = slips.length > 0 && slips.every((x) => SMALL_WORDS.has(simple(x.word)));
    const missed = slips.filter((x) => x.kind === 'missing').map((x) => `“${x.word}”`);
    const extra = slips.filter((x) => x.kind === 'wrong').map((x) => `“${x.word}”`);
    onResult({
      correct: slips.length === 0 || forgiven,
      solution: ex.item.english,
      note: forgiven
        ? `Almost perfect! ${missed.length ? `You missed ${missed.join(' and ')}` : `You didn’t need ${extra.join(' or ')}`}: ${ex.item.english}`
        : undefined,
    });
  };
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <CharacterLine characterId={ex.characterId} prompt="Translate this sentence">
          <View style={styles.speechTop}>
            <SpeakerButton text={ex.item.target} who={ex.characterId} gender={CHARACTERS[ex.characterId]?.voice} />
            <View style={{ flex: 1 }}>
              <TappableTarget line={{ target: ex.item.target, roman: ex.item.roman, who: ex.characterId }}>
                <TargetText target={ex.item.target} roman={ex.item.roman} size="sm" align="left" />
              </TappableTarget>
            </View>
          </View>
        </CharacterLine>
        <View style={styles.answerArea}>
          {marked
            ? marked.map((m, k) =>
                m.kind === 'missing' ? (
                  // a word you left out, slotted into its gap
                  <View key={k} style={styles.missingTile}>
                    <Text style={[styles.englishTile, styles.missingText]}>{m.word}</Text>
                  </View>
                ) : (
                  <Tile key={k} state={m.kind === 'ok' ? 'correct' : 'wrong'} disabled style={styles.wordTile}>
                    <Text style={styles.englishTile}>{m.word}</Text>
                  </Tile>
                ),
              )
            : chosen.map((i) => (
                // chosen words wear the lesson's colour: "chosen", not "right" (that's only shown after Check)
                <Tile key={i} state="selected" onPress={() => setChosen((c) => c.filter((x) => x !== i))} style={styles.wordTile}>
                  <Text style={styles.englishTile}>{ex.tiles[i]}</Text>
                </Tile>
              ))}
        </View>
        <View style={styles.bank}>
          {ex.tiles.map((t, i) => (
            <Tile key={i} state={chosen.includes(i) ? 'done' : 'idle'} disabled={locked} onPress={() => setChosen((c) => [...c, i])} style={styles.wordTile}>
              <Text style={styles.englishTile}>{t}</Text>
            </Tile>
          ))}
        </View>
      </ScrollArea>
      {!locked && (
        <Button
          label="Check"
          disabled={chosen.length === 0}
          style={styles.footerButton}
          onPress={check}
        />
      )}
    </View>
  );
}

// ── Speaking: the microphone area ───────────────────────────────────
function SpeakArea({
  item,
  locked,
  onSpoken,
  onHeardChange,
  reveal = true,
}: {
  item: Item;
  locked: boolean;
  onSpoken: () => void;
  onHeardChange?: (h: string) => void;
  /** The line's on screen, so a go that didn't count can show which part was off (not while it's hidden) */
  reveal?: boolean;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { settings } = useApp();
  const targets = useMemo(() => [{ id: item.key, target: item.target, roman: item.roman }], [item]);
  const listen = useListen(targets, settings.speakingLevel, () => onSpoken());
  useEffect(() => onHeardChange?.(listen.heard), [listen.heard, onHeardChange]);
  // a go that didn't count, with something heard: show which part was off
  const missed = listen.status === 'unclear' && !!listen.heard && !listen.message;
  if (locked) return null;
  return (
    <View style={styles.micArea}>
      <MicButton listening={listen.listening} onPress={listen.listening ? listen.stop : listen.start} />
      <Text style={styles.hint}>{listen.listening ? 'Listening… tap when you’ve finished' : 'Tap the microphone and speak'}</Text>
      {/* what was heard and how it went, in a space kept for it, so nothing jumps as words come in */}
      <View style={styles.zone}>
        {missed && reveal ? (
          <SpokenFeedback heard={listen.heard} target={item.target} roman={item.roman} />
        ) : (
          <>
            {!!listen.heard && <Text style={styles.heard}>I heard: {listen.heard}</Text>}
            {listen.status === 'unclear' && (
              <Text style={[styles.hint, { color: colors.wrong }]}>
                {listen.message || (missed ? 'Not quite. Show the words to see which part was off.' : 'Not quite. Have another listen, then try again.')}
              </Text>
            )}
          </>
        )}
        {listen.status === 'error' && <Text style={[styles.hint, { color: colors.wrong }]}>{listen.message}</Text>}
        {listen.status === 'error' && listen.offline && <OfflineSpeechDownload />}
        {/* what the recogniser did, for testers to send us when it doesn't hear them */}
        {((listen.status === 'unclear' && !missed) || listen.status === 'error') && !!recognitionLog() && <Text style={styles.diag}>{recognitionLog()}</Text>}
      </View>
    </View>
  );
}

/** "Can't speak now": skips this and other speaking exercises for 15 minutes */
function CantSpeak({ locked, onSkip }: { locked: boolean; onSkip: () => void }) {
  const styles = useStyles();
  if (locked) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Skips speaking exercises for 15 minutes"
      onPress={() => {
        pauseSpeaking();
        onSkip();
      }}
      hitSlop={8}
      style={styles.cantSpeakWrap}
    >
      <Text style={styles.cantSpeak}>Can’t speak now</Text>
    </Pressable>
  );
}

/** Skipped straight away while "Can't speak now" is on */
function useSkipIfPaused(onResult: (r: ExerciseResult) => void) {
  useEffect(() => {
    if (speakingPaused()) onResult({ correct: true, silent: true });
    // only when the exercise appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// ── Repeat what you hear ────────────────────────────────────────────
export function RepeatAudio({ ex, locked, onResult }: Props<'repeat-audio'>) {
  const styles = useStyles();
  const { settings } = useApp();
  const say = useCharacterVoice(ex.characterId);
  const [shown, setShown] = useState(false);
  useSkipIfPaused(onResult);
  useEffect(() => {
    if (settings.autoPlayAudio && !speakingPaused()) say(ex.item.target);
    // play once when the exercise appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <CharacterLine characterId={ex.characterId} prompt="Repeat what you hear">
          <View style={styles.speechTop}>
            <SpeakerButton text={ex.item.target} who={ex.characterId} gender={CHARACTERS[ex.characterId]?.voice} />
            <Pressable accessibilityRole="button" accessibilityLabel="Hear it slowly" hitSlop={8} onPress={() => say(ex.item.target, true)}>
              <Text style={styles.slow}>🐢</Text>
            </Pressable>
          </View>
          {shown || locked ? (
            <TappableTarget line={{ target: ex.item.target, roman: ex.item.roman, english: ex.item.english, who: ex.characterId }}>
              <TargetText target={ex.item.target} roman={ex.item.roman} size="sm" align="left" />
              <Text style={styles.muted}><RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} /></Text>
            </TappableTarget>
          ) : (
            <View style={styles.hiddenLines}>
              <View style={[styles.hiddenLine, { width: '90%' }]} />
              <View style={[styles.hiddenLine, { width: '60%' }]} />
            </View>
          )}
        </CharacterLine>
        {!shown && !locked && (
          <Pressable accessibilityRole="button" onPress={() => setShown(true)} hitSlop={8} style={{ alignSelf: 'flex-end' }}>
            <Text style={styles.reveal}>Show the words</Text>
          </Pressable>
        )}
        <SpeakArea item={ex.item} locked={locked} reveal={shown} onSpoken={() => onResult({ correct: true })} />
      </ScrollArea>
      <CantSpeak locked={locked} onSkip={() => onResult({ correct: true, silent: true })} />
    </View>
  );
}

// ── Say this sentence: words light up as they're heard ──────────────
export function SpeakSentence({ ex, locked, onResult }: Props<'speak-sentence'>) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  const { settings } = useApp();
  const [heard, setHeard] = useState('');
  useSkipIfPaused(onResult);
  const words = useMemo(() => segmentLine(ex.item.target, ex.item.roman), [ex.item]);
  const heardChars = new Set([...heard]);
  // once you've said it, every word is lit
  const lit = (text: string) => locked || [...text].every((c) => heardChars.has(c));
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <GuideRow prompt="Say this sentence" />
        <View style={[styles.card, { borderTopColor: tint }]}>
          <View style={styles.sayLine}>
            {words.map((w, i) =>
              w.punct ? (
                <Text key={i} style={styles.sayPunct}>
                  {w.text}
                </Text>
              ) : (
                <View key={i} style={[styles.sayWord, lit(w.text) && { backgroundColor: `${tint}33`, borderColor: tint }]}>
                  <Text style={[styles.sayHz, lit(w.text) && { color: tint }]}>{w.text}</Text>
                  {settings.showRoman && <Text style={styles.sayJp}>{w.roman}</Text>}
                </View>
              ),
            )}
          </View>
          <Text style={styles.muted}><RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} /></Text>
          <SpeakerButton text={ex.item.target} />
        </View>
        <SpeakArea item={ex.item} locked={locked} onSpoken={() => onResult({ correct: true })} onHeardChange={setHeard} />
      </ScrollArea>
      <CantSpeak locked={locked} onSkip={() => onResult({ correct: true, silent: true })} />
    </View>
  );
}

// ── Say it (Speaking challenge): English only, you say it in Cantonese ──
export function SayIt({ ex, locked, onResult }: Props<'say-it'>) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  const speak = useSpeak();
  const [shown, setShown] = useState(false);
  const [heardExample, setHeardExample] = useState(false);
  const hinted = shown || heardExample;
  const solution = `${ex.item.target}  (${ex.item.roman})`;
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <GuideRow prompt={`Say it in ${lang().name}`} />
        <View style={[styles.card, { borderTopColor: tint }]}>
          <Text style={styles.sayEnglish}>“<RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} />”</Text>
          {shown || locked ? (
            <TargetText target={ex.item.target} roman={ex.item.roman} size="md" />
          ) : (
            <View style={styles.hintRow}>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => {
                  setHeardExample(true);
                  speak(ex.item.target);
                }}
              >
                <Text style={styles.reveal}>🔊 Hear an example</Text>
              </Pressable>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setShown(true)}>
                <Text style={styles.reveal}>💡 Show the words</Text>
              </Pressable>
            </View>
          )}
        </View>
        {!locked && <Text style={styles.hint}>Say it your own way first. Hints are fine, but the score counts it as said with help.</Text>}
        <SpeakArea
          item={ex.item}
          locked={locked}
          reveal={shown}
          onSpoken={() =>
            onResult({ correct: true, assisted: hinted, solution, note: hinted ? 'Said it, with a hint. Next time try it on your own!' : undefined })
          }
        />
      </ScrollArea>
      {!locked && (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Moves on without it"
          onPress={() => onResult({ correct: false, skipped: true, solution })}
          hitSlop={8}
          style={styles.cantSpeakWrap}
        >
          <Text style={styles.cantSpeak}>Skip this one</Text>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    fill: { flex: 1 },
    body: { paddingVertical: 16, gap: 12 },
    bodyLocked: { paddingBottom: 110 },
    prompt: { fontSize: 22, fontWeight: '700', color: colors.text },
    muted: { color: colors.muted, fontSize: 15 },
    hint: { color: colors.muted, fontSize: 13, textAlign: 'center' },
    diag: { color: colors.muted, fontSize: 10, textAlign: 'center', opacity: 0.7 },
    footerButton: { marginVertical: 12 },
    characterRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginVertical: 6 },
    speech: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, padding: 12, gap: 8 },
    speechTail: {
      position: 'absolute',
      left: -9,
      top: 24,
      width: 16,
      height: 16,
      backgroundColor: colors.card,
      borderLeftWidth: 2,
      borderBottomWidth: 2,
      transform: [{ rotate: '45deg' }],
    },
    speechTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    slow: { fontSize: 22 },
    hiddenLines: { gap: 8, paddingVertical: 4 },
    hiddenLine: { height: 10, borderRadius: 5, backgroundColor: colors.border },
    reveal: { fontSize: 14, fontWeight: '800', color: colors.primaryText },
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
    englishTile: { fontSize: 16, fontWeight: '600', color: colors.text },
    missingTile: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: radius.md,
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: colors.gold,
      minHeight: 44,
      justifyContent: 'center',
    },
    missingText: { color: colors.gold, fontStyle: 'italic' },
    micArea: { alignItems: 'center', gap: 8, marginTop: 16 },
    zone: { minHeight: 112, alignItems: 'center', justifyContent: 'flex-start', gap: 4, alignSelf: 'stretch' },
    heard: { fontSize: 15, color: colors.text },
    cantSpeakWrap: { alignSelf: 'center', paddingVertical: 12 },
    cantSpeak: { fontSize: 14, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 2,
      borderTopWidth: 5,
      borderColor: colors.border,
      paddingVertical: 22,
      paddingHorizontal: 16,
      alignItems: 'center',
      gap: 12,
    },
    sayLine: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
    sayWord: { alignItems: 'center', borderRadius: 10, borderWidth: 2, borderColor: 'transparent', paddingHorizontal: 6, paddingVertical: 4 },
    sayHz: { fontSize: 26, fontWeight: '700', color: colors.text },
    sayJp: { fontSize: 12, color: colors.muted },
    sayEnglish: { fontSize: 22, fontWeight: '700', color: colors.text, textAlign: 'center' },
    hintRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 18 },
    sayPunct: { fontSize: 26, fontWeight: '700', color: colors.muted, alignSelf: 'flex-start', paddingTop: 4 },
  }),
);
