import { ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewInstance } from 'react-native';
import { lang } from '@/languages';
import { radius } from '@/config/brand';
import { Item, PatternSlot } from '@/content';
import { ROLE_NAMES, roleOf } from '@/content/roles';
import { segmentLine } from '@/content/segment';
import { dialogueScene, Exercise } from '@/engine/buildLesson';
import type { PatternVariant } from '@/content';
import { useApp } from '@/state/AppState';
import { Button, RoleEnglish, TargetText, SpeakerButton, Tile, TileState, ScrollArea, TintContext, useSpeak, VoiceContext } from './ui';
import { WordPicture } from './IconArt';
import { makeStyles, useColors, usePartColor } from '@/state/theme';
import { RepeatAudio, SayIt, SpeakSentence, TranslateEnglish } from './speakingExercises';
import { ListenHead, PictureHead, SortParts } from './partsExercises';
import { GuideRow, KEEP_VIEW, SpeechBubble } from './Guide';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { DISTRICTS } from '@/features/world/art/districts';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { PAPER } from '@/features/world/components/paper';
import { HostFlyContext, HostPicture } from './HostPicture';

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
  /**
   * Not answered: skipped because you can't speak now. In practice it doesn't count either way (and isn't asked
   * again); in a test (checkpoint or skill challenge) it counts as missed, so `correct` is false
   */
  skipped?: boolean;
}

interface Props<T extends Exercise['type']> {
  ex: Extract<Exercise, { type: T }>;
  locked: boolean;
  onResult: (r: ExerciseResult) => void;
}

const targetLabel = (i: Item) => `${i.target}  (${i.roman})`;

function useAutoPlay(text: string, always = false) {
  const { settings } = useApp();
  const speak = useSpeak();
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
/**
 * The card with the Cantonese in it, under the question's top row (the guide and the instruction, see
 * GuideRow). When someone says it (`speaks`: the text, in a lesson whose unit has a guide), the card is
 * their speech bubble. `optionalPrompt`: a simple question's instruction, left out after the first section.
 */
function QuestionCard({
  children,
  speaks,
  badge,
  prompt,
  optionalPrompt,
  compact,
}: {
  children: ReactNode;
  speaks?: string;
  badge?: string;
  prompt?: string;
  optionalPrompt?: boolean;
  /** A smaller guide and less padding, for a card with a lot on it */
  compact?: boolean;
}) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  const teacher = useContext(VoiceContext);
  const who = speaks ? teacher?.(speaks) : undefined;
  const card = [styles.questionCard, { borderTopColor: tint }, compact && styles.questionCardCompact];
  const guideSize = compact ? COMPACT_GUIDE : undefined;
  return (
    <>
      <GuideRow who={who} prompt={prompt} optional={optionalPrompt} badge={badge} size={guideSize} />
      {who ? (
        <SpeechBubble style={[card, { borderColor: colors.border, borderTopColor: tint }]} edge={5} guideSize={guideSize}>
          {children}
        </SpeechBubble>
      ) : (
        <View style={card}>{children}</View>
      )}
    </>
  );
}

/** The guide's picture on a compact card (three quarters of the usual) */
const COMPACT_GUIDE = 54;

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
  useAutoPlay(ex.item.target);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={styles.body}>
        <QuestionCard speaks={ex.item.target} badge={ex.item.kind === 'sentence' ? 'NEW SENTENCE' : 'NEW WORD'}>
          {ex.item.picture && <WordPicture wordId={ex.item.wordIds[0]} emoji={ex.item.picture} size={56} />}
          <TargetText target={ex.item.target} roman={ex.item.roman} size={ex.item.kind === 'sentence' ? 'lg' : 'xl'} />
          <Text style={[styles.introEnglish, { textAlign: 'center' }]}><RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} /></Text>
          <SpeakerButton text={ex.item.target} />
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

// ── Pattern: one frame, many sentences ──────────────────────────────
/** Each slot's romanisation and word-for-word meaning, from the example's words in order (a slot is one or more whole words) */
function slotWords(slots: PatternSlot[], example: Item): { roman: string; gloss: string }[] {
  const words = segmentLine(example.target, example.roman).filter((s) => !s.punct);
  let w = 0;
  return slots.map((slot) => {
    let text = '';
    const roman: string[] = [];
    const parts: { text: string; meaning?: string }[] = [];
    while (w < words.length && text.length < slot.target.length) {
      text += words[w].text;
      roman.push(words[w].roman);
      // particles (を, が) have no meaning of their own: the slot's label says what they do
      // (nor measure words, 個 and 杯: "one pineapple bun" reads better without them)
      const info = words[w].info;
      const meaning = info?.gloss.replace(/[,;.]+$/, '').trim();
      parts.push({ text: words[w].text, meaning: info && meaning && !info.particle && !/measure word|counter/i.test(meaning) && !meaning.startsWith('(') ? meaning : undefined });
      w++;
    }
    // a number said in several words reads as one: 十九歳 is "19 years old", not "ten nine years old"
    const digits = parts.findIndex((p) => numeral(p.text) === undefined);
    const run = digits < 0 ? parts.length : digits;
    const said = run >= 2 ? numeral(parts.slice(0, run).map((p) => p.text).join('')) : undefined;
    const gloss = (said !== undefined ? [said.toLocaleString('en'), ...parts.slice(run).map((p) => p.meaning)] : parts.map((p) => p.meaning)).filter(Boolean) as string[];
    // a part that never changes says what it does in this frame (好 is “really” before a feeling, not “good”)
    const fixed = !slot.role && !slot.swap;
    return { roman: roman.join(' '), gloss: !gloss.length ? `(${slot.label})` : fixed ? slot.label : gloss.join(' ') };
  });
}

const DIGITS: Record<string, number> = { 零: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const UNITS: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };

/** The value of a number written in characters (十九 → 19, 一万五千 → 15000), or undefined if it isn't one */
function numeral(text: string): number | undefined {
  if (!text || ![...text].every((c) => c in DIGITS || c in UNITS || c === '万' || c === '萬')) return undefined;
  let total = 0;
  let section = 0;
  let digit = 0;
  for (const c of text) {
    if (c in DIGITS) digit = DIGITS[c];
    else if (c in UNITS) {
      section += (digit || 1) * UNITS[c];
      digit = 0;
    } else {
      total += (section + digit || 1) * 10000;
      section = digit = 0;
    }
  }
  return total + section + digit;
}

/** A slot's name in a pattern's heading: its part (Who, Action…), or for a describing word its label */
const partName = (s: PatternSlot) => (s.role ? ROLE_NAMES[s.role] : s.label.charAt(0).toUpperCase() + s.label.slice(1));

/** A pattern's heading: the parts you can change, in order and in their colours, e.g. Who + Action + Thing */
export function PatternTitle({ slots, title, style }: { slots: PatternSlot[]; title: string; style?: StyleProp<TextStyle> }) {
  const colors = useColors();
  const named = slots.filter((s) => s.role || s.swap);
  return (
    <Text style={style} accessibilityLabel={title}>
      {named.map((s, i) => (
        <Text key={i}>
          {i > 0 && <Text style={{ color: colors.muted }}> + </Text>}
          <Text style={{ color: s.role ? colors.roles[s.role] : colors.text }}>{partName(s)}</Text>
        </Text>
      ))}
    </Text>
  );
}

/**
 * One pattern, many sentences: the frame in coloured parts, and a playground below it. Each part has the words you
 * know for it (the sentences you know in this frame): tap one and the sentence above becomes that sentence, said aloud.
 */
function PatternCard({ ex, onResult }: Props<'pattern'>) {
  const styles = useStyles();
  const colors = useColors();
  const { settings } = useApp();
  const speak = useSpeak();
  useAutoPlay(ex.example.target);
  // (a lesson saved before the playground has no variants: just its example)
  const variants = useMemo<PatternVariant[]>(
    () => (ex.variants?.length ? ex.variants : [{ item: ex.example, fillers: ex.slots.map((s) => s.target) }]),
    [ex.variants, ex.example, ex.slots],
  );
  const [at, setAt] = useState(0);
  const now = variants[at] ?? variants[0];
  const slotsNow = useMemo(() => ex.slots.map((s, i) => ({ ...s, target: now.fillers[i] })), [ex.slots, now]);
  const words = useMemo(() => slotWords(slotsNow, now.item), [slotsNow, now]);
  const partInk = (s: PatternSlot) => (s.role ? colors.roles[s.role] : colors.text);
  // the parts you can swap, each with the words you know for it (in the order you meet them)
  const choices = useMemo(
    () =>
      ex.slots
        .map((slot, k) => ({ slot, k, options: [...new Set(variants.map((v) => v.fillers[k]))] }))
        .filter((c) => (c.slot.role || c.slot.swap) && c.options.length > 1),
    [ex.slots, variants],
  );
  /** Whether `filler` in slot k makes a sentence you know with the other parts as they are now */
  const fitsNow = (k: number, filler: string) => variants.some((v) => v.fillers[k] === filler && v.fillers.every((f, j) => j === k || f === now.fillers[j]));
  /** Picks the sentence with `filler` in slot k that keeps the most of the other parts as they are */
  const choose = (k: number, filler: string) => {
    let best = -1;
    let score = -1;
    variants.forEach((v, i) => {
      if (v.fillers[k] !== filler) return;
      const same = v.fillers.filter((f, j) => f === now.fillers[j]).length;
      if (same > score) [best, score] = [i, same];
    });
    if (best < 0) return;
    setAt(best);
    speak(variants[best].item.target);
  };
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, { gap: 10, paddingVertical: 8 }]}>
        {/* the guide is the example's, whichever sentence is showing */}
        <QuestionCard speaks={ex.example.target} compact>
          {/* the heading names the coloured parts, in order, the same names in every pattern */}
          <PatternTitle slots={ex.slots} title={ex.title} style={styles.patternTitle} />
          {/* each part on its own: tap one to hear it. A part you've swapped is filled in. */}
          <View style={styles.slotRow}>
            {slotsNow.map((slot, i) => {
              const ink = slot.role ? colors.roles[slot.role] : slot.swap ? colors.text : colors.muted;
              const swapped = slot.target !== ex.slots[i].target;
              return (
                <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Hear ${slot.target}, ${words[i].gloss}`} onPress={() => speak(slot.target)} style={styles.slot}>
                  <View style={[styles.slotChip, { borderColor: ink, backgroundColor: slot.role ? `${ink}${swapped ? '40' : '1F'}` : slot.swap && swapped ? colors.border : 'transparent' }]}>
                    <Text style={[styles.slotTarget, { color: slot.role ? ink : colors.text }]}>{slot.target}</Text>
                    {settings.showRoman && !!words[i].roman && <Text style={[styles.slotRoman, { color: slot.role ? ink : colors.muted }]}>{words[i].roman}</Text>}
                  </View>
                  <Text style={[styles.slotLabel, { color: ink }]}>{words[i].gloss}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.patternNatural}>
            <Text style={[styles.introEnglish, { textAlign: 'center', flexShrink: 1 }]}>
              <RoleEnglish english={now.item.english} target={now.item.target} roman={now.item.roman} />
            </Text>
            <SpeakerButton text={now.item.target} />
          </View>
        </QuestionCard>
        {choices.length > 0 && (
          <View style={{ gap: 2 }}>
            <Text style={styles.patternSwap}>Swap a part:</Text>
            {/* a faded pick isn't a sentence with your other picks: it changes another part too */}
            {choices.some(({ k, options }) => options.some((o) => !fitsNow(k, o))) && <Text style={styles.swapHint}>Faded picks change another part too.</Text>}
          </View>
        )}
        {choices.map(({ slot, k, options }) => {
          const ink = partInk(slot);
          return (
            <View key={k} style={styles.swapRow}>
              <Text style={[styles.swapLabel, { color: ink }]}>{partName(slot)}</Text>
              <View style={styles.swapOptions}>
                {options.map((o) => {
                  const on = now.fillers[k] === o;
                  const fits = on || fitsNow(k, o);
                  return (
                    <Pressable
                      key={o}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={`${partName(slot)}: ${o}${fits ? '' : ', changes another part too'}`}
                      onPress={() => choose(k, o)}
                      style={({ pressed }) => [styles.swapOption, { borderColor: on ? ink : colors.border, backgroundColor: on ? `${ink}2E` : colors.card }, !fits && styles.swapFar, pressed && { opacity: 0.7 }]}
                    >
                      <Text style={[styles.swapTarget, { color: on ? ink : colors.text }]}>{o}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollArea>
      <Button label="Got it" onPress={() => onResult({ correct: true, silent: true })} style={styles.footerButton} />
    </View>
  );
}

// ── Meet: the unit's host says hello ────────────────────────────────
const MEET_PICTURE = 190;
function Meet({ ex, onResult }: Props<'meet'>) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  const { settings } = useApp();
  const speak = useSpeak();
  const { host } = ex;
  const character = CHARACTERS[host.id];
  // only a place you can get to in this language's districts
  const place = LOCATIONS.find((l) => l.characterId === host.id && DISTRICTS.some((d) => d.places.some((p) => p.id === l.id)));
  const fly = useContext(HostFlyContext);
  const pictureRef = useRef<ViewInstance>(null);
  const [flying, setFlying] = useState(false);
  /** "Nice to meet you!": the picture flies up into the header corner, then the lesson starts */
  const go = () => {
    if (flying) return;
    const done = () => onResult({ correct: true, silent: true });
    if (!fly || !pictureRef.current) return done();
    setFlying(true);
    pictureRef.current.measureInWindow((x, y, w, h) => {
      setFlying(true);
      void fly({ x, y, w, h }).then(done);
    });
  };
  useEffect(() => {
    if (settings.autoPlayAudio) speak(host.greeting.target, { who: host.id, gender: character?.voice });
    // say hello once when the card appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={styles.body}>
        <Text style={styles.badge}>{ex.returning ? 'YOUR GUIDE IS BACK' : 'MEET YOUR GUIDE'}</Text>
        <View style={styles.meetTop}>
          {/* hidden while its copy flies to the header */}
          <View ref={pictureRef} {...KEEP_VIEW} style={{ opacity: flying ? 0 : 1 }}>
            <HostPicture characterId={host.id} size={MEET_PICTURE} ring={tint} />
          </View>
          <Text style={styles.meetName}>
            {character?.name} <Text style={styles.meetTarget}>{character?.targetName}</Text>
          </Text>
          <Text style={styles.meetRole}>{character?.role}</Text>
        </View>
        <View style={[styles.meetBubble, { borderColor: tint }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <SpeakerButton text={host.greeting.target} who={host.id} gender={character?.voice} />
            <View style={{ flex: 1 }}>
              <TargetText target={host.greeting.target} roman={host.greeting.roman} size="sm" align="left" />
            </View>
          </View>
          <Text style={styles.bubbleEnglish}>{host.greeting.english}</Text>
        </View>
        <Text style={styles.meetAbout}>{host.about}</Text>
        {place && (
          <Text style={styles.meetPlace}>
            📍 Visit {character?.name} in World: {place.icon} {place.name}
          </Text>
        )}
      </ScrollArea>
      <Button label={ex.returning ? 'Good to see you again!' : 'Nice to meet you!'} onPress={go} disabled={flying} style={styles.footerButton} />
    </View>
  );
}

// ── Fill the gap: pick the missing word ─────────────────────────────
function FillGap({ ex, locked, onResult }: Props<'fill-gap'>) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  const speak = useSpeak();
  const [selected, setSelected] = useState<string | null>(null);
  const chosen = ex.options.find((o) => o.key === selected);
  // once checked, the gap shows the right word
  const inGap = locked ? ex.answer : chosen;
  // the gap takes the colour of the part that's missing (an action, a thing…)
  const part = usePartColor();
  const partInk = part.color(roleOf(ex.answer.wordIds[0]));
  const gapInk = partInk ?? tint;
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <QuestionCard prompt="Fill the gap">
          <Text style={styles.englishPrompt}>“<RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} />”</Text>
          <View style={styles.gapLine}>
            {ex.parts.map((p, i) =>
              i === ex.gap ? (
                <View key={i} style={[styles.gapBox, { borderColor: gapInk }, inGap && { backgroundColor: partInk ? `${partInk}22` : colors.primarySoft }]}>
                  <Text style={[styles.gapTarget, partInk && { color: partInk }]}>{inGap ? inGap.target : '＿'}</Text>
                  <Text style={styles.gapRoman}>{inGap ? inGap.roman : ' '}</Text>
                </View>
              ) : (
                <View key={i} style={styles.gapPart}>
                  <Text style={[styles.gapTarget, !!part.color(p.role) && { color: part.color(p.role) }]}>{p.target}</Text>
                  <Text style={[styles.gapRoman, part.on && { color: part.color(p.role) ?? colors.text }]}>{p.roman || ' '}</Text>
                </View>
              ),
            )}
          </View>
        </QuestionCard>
        <View style={styles.grid}>
          {ex.options.map((o) => (
            <Tile
              key={o.key}
              style={styles.gridTile}
              state={choiceState(o.key, selected, ex.answer.key, locked)}
              disabled={locked}
              onPress={() => {
                setSelected(o.key);
                speak(o.target);
              }}
            >
              <TargetText target={o.target} roman={o.roman} size="md" />
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() => {
          const correct = selected === ex.answer.key;
          if (correct) speak(ex.item.target);
          onResult({ correct, solution: targetLabel(ex.item) });
        }}
      />
    </View>
  );
}

// ── What would you say? Pick your reply ─────────────────────────────
function Reply({ ex, locked, onResult }: Props<'reply'>) {
  const styles = useStyles();
  const { settings } = useApp();
  const speak = useSpeak();
  const [selected, setSelected] = useState<string | null>(null);
  const character = CHARACTERS[ex.characterId];
  useEffect(() => {
    if (ex.line && settings.autoPlayAudio) speak(ex.line.target, { who: ex.characterId, gender: character?.voice });
    // say their line once when the exercise appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <GuideRow who={ex.characterId} prompt="What would you say?" />
        {/* their line, then the situation you're in (or, with no line, just the situation) */}
        {ex.line && (
          <SpeechBubble>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <SpeakerButton text={ex.line.target} who={ex.characterId} gender={character?.voice} />
              <View style={{ flex: 1 }}>
                <TargetText target={ex.line.target} roman={ex.line.roman} size="sm" align="left" />
              </View>
            </View>
          </SpeechBubble>
        )}
        {ex.situation && (
          <View style={[styles.situation, { marginTop: 12 }]}>
            <Text style={styles.situationText}>{ex.situation}</Text>
          </View>
        )}
        <Text style={styles.youSay}>You say…</Text>
        <View style={styles.options}>
          {ex.options.map((o) => (
            <Tile
              key={o.key}
              state={choiceState(o.key, selected, ex.answer.key, locked)}
              disabled={locked}
              // replies read from the left, like the rest of the conversation (not centred in the tile)
              style={styles.replyTile}
              onPress={() => {
                setSelected(o.key);
                speak(o.target, { who: 'you' });
              }}
            >
              <TargetText target={o.target} roman={o.roman} size="sm" align="left" />
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() => onResult({ correct: selected === ex.answer.key, solution: `${targetLabel(ex.answer)} (${ex.answer.english})` })}
      />
    </View>
  );
}

// ── Cantonese → English ─────────────────────────────────────────────
function PickMeaning({ ex, locked, onResult }: Props<'pick-meaning'>) {
  const styles = useStyles();
  const speak = useSpeak();
  useAutoPlay(ex.item.target, ex.listen);
  const [selected, setSelected] = useState<string | null>(null);
  // listening: heard only, until it's answered or you ask to see the words (that counts as a hint)
  const [shown, setShown] = useState(!ex.listen);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <QuestionCard speaks={ex.item.target} prompt={ex.listen ? 'What did you hear?' : 'What does this mean?'} optionalPrompt>
          {shown || locked ? (
            <TargetText target={ex.item.target} roman={ex.item.roman} size={ex.item.kind === 'word' ? 'xl' : 'md'} />
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setShown(true)} hitSlop={8}>
              <Text style={styles.reveal}>💡 Show the words</Text>
            </Pressable>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <SpeakerButton text={ex.item.target} big={ex.listen && !locked} />
            {ex.listen && !locked && (
              <Pressable accessibilityRole="button" accessibilityLabel="Hear it slowly" hitSlop={8} onPress={() => speak(ex.item.target, { slow: true })}>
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
function PickTarget({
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
  const { settings } = useApp();
  const speak = useSpeak();
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    if (mode === 'listen' && settings.autoPlayAudio) speak(ex.item.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        {mode === 'english' ? (
          <>
            <QuestionCard prompt="How do you say this?" optionalPrompt>
              <Text style={styles.englishPrompt}>“<RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} />”</Text>
            </QuestionCard>
          </>
        ) : (
          <>
            <QuestionCard speaks={ex.item.target} prompt="Tap what you hear" optionalPrompt>
              <SpeakerButton text={ex.item.target} big />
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
                if (mode === 'english') speak(o.target);
              }}
            >
              <TargetText target={o.target} roman={o.roman} size="md" />
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() => onResult({ correct: selected === ex.item.key, solution: targetLabel(ex.item) })}
      />
    </View>
  );
}

// ── Tones ───────────────────────────────────────────────────────────
// ── Cantonese → picture ─────────────────────────────────────────────
function PickPicture({ ex, locked, onResult }: Props<'pick-picture'>) {
  const styles = useStyles();
  useAutoPlay(ex.item.target);
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <QuestionCard speaks={ex.item.target} prompt="Tap the right picture" optionalPrompt>
          <TargetText target={ex.item.target} roman={ex.item.roman} size="lg" />
          <SpeakerButton text={ex.item.target} />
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
              <WordPicture wordId={o.wordIds[0]} emoji={o.picture ?? ''} size={42} />
              <Text style={styles.pictureLabel}>{o.english}</Text>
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
  useAutoPlay(ex.item.target);
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <QuestionCard speaks={ex.item.target} prompt="Listen. Which tones are right?">
          <TargetText target={ex.item.target} roman={ex.item.roman} size="lg" hideRoman />
          <Text style={styles.muted}>{ex.item.english}</Text>
          <SpeakerButton text={ex.item.target} />
        </QuestionCard>
        <Text style={styles.hint}>Tones: 1 high · 2 rising · 3 mid · 4 low falling · 5 low rising · 6 low</Text>
        <View style={styles.options}>
          {ex.options.map((o) => (
            <Tile key={o} state={choiceState(o, selected, ex.item.roman, locked)} disabled={locked} onPress={() => setSelected(o)}>
              <Text style={[styles.optionText, { fontSize: 20, letterSpacing: 1 }]}>{o}</Text>
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={!selected}
        onCheck={() => onResult({ correct: selected === ex.item.roman, solution: ex.item.roman })}
      />
    </View>
  );
}

// ── Match pairs ─────────────────────────────────────────────────────
function MatchPairs({ ex, onResult }: Props<'match-pairs'>) {
  const styles = useStyles();
  const speak = useSpeak();
  // shuffled once (each exercise is a fresh component)
  const [left] = useState(() => [...ex.pairs].sort(() => Math.random() - 0.5));
  const [right] = useState(() => [...ex.pairs].sort(() => Math.random() - 0.5));
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [wrong, setWrong] = useState<[string, string] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // once one of each side is chosen: a match stays, a mismatch flashes and clears
  const check = (l: string | null, r: string | null) => {
    if (!l || !r) return;
    if (l === r) {
      const next = new Set(matched).add(l);
      setMatched(next);
      setSelL(null);
      setSelR(null);
      if (next.size === ex.pairs.length) {
        timer.current = setTimeout(() => onResult({ correct: true, solution: mistakes ? `${mistakes} ${mistakes === 1 ? 'mismatch' : 'mismatches'}. Keep practising!` : undefined }), 350);
      }
    } else {
      setWrong([l, r]);
      setMistakes((m) => m + 1);
      timer.current = setTimeout(() => {
        setWrong(null);
        setSelL(null);
        setSelR(null);
      }, 600);
    }
  };

  const stateFor = (key: string, side: 'L' | 'R'): TileState => {
    if (matched.has(key)) return 'done';
    if (wrong && (side === 'L' ? wrong[0] : wrong[1]) === key) return 'wrong';
    if ((side === 'L' ? selL : selR) === key) return 'selected';
    return 'idle';
  };

  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={styles.body}>
        <GuideRow prompt="Tap the matching pairs" optional />
        <View style={styles.matchRow}>
          <View style={styles.matchCol}>
            {left.map((p) => (
              <Tile
                key={p.key}
                state={stateFor(p.key, 'L')}
                onPress={() => {
                  if (wrong) return;
                  setSelL(p.key);
                  speak(p.target);
                  check(p.key, selR);
                }}
                style={styles.matchTile}
              >
                <TargetText target={p.target} roman={p.roman} size="sm" />
              </Tile>
            ))}
          </View>
          <View style={styles.matchCol}>
            {right.map((p) => (
              <Tile key={p.key} state={stateFor(p.key, 'R')} onPress={() => {
                  if (wrong) return;
                  setSelR(p.key);
                  check(selL, p.key);
                }} style={styles.matchTile}>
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
const bare = (text: string) => text.replace(/[\p{P}\s]/gu, '');

/** `head`: what to build, in place of the English (heard only, or pictures: see partsExercises) */
function BuildSentence({ ex, locked, onResult, head }: Props<'build-sentence'> & { head?: ReactNode }) {
  const styles = useStyles();
  const speak = useSpeak();
  const [chosen, setChosen] = useState<string[]>([]);
  const tileByKey = useMemo(() => new Map(ex.tiles.map((t) => [t.key, t])), [ex.tiles]);
  // punctuation isn't a tile (Cantonese ，。 or Japanese 、。), so it doesn't count
  const answer = bare(ex.item.target);

  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        {head ?? (
          <>
            <GuideRow prompt={`Build this sentence in ${lang().name}`} />
            <Text style={styles.englishPrompt}>“<RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} />”</Text>
          </>
        )}
        <View style={styles.answerArea}>
          {chosen.map((k) => {
            const t = tileByKey.get(k)!;
            return (
              <Tile key={k} disabled={locked} onPress={() => setChosen((c) => c.filter((x) => x !== k))} style={styles.wordTile}>
                <TargetText target={t.target} roman={t.roman} size="sm" />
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
                speak(t.target);
              }}
              style={styles.wordTile}
            >
              <TargetText target={t.target} roman={t.roman} size="sm" />
            </Tile>
          ))}
        </View>
      </ScrollArea>
      <Footer
        locked={locked}
        disabled={chosen.length === 0}
        onCheck={() => {
          const built = bare(chosen.map((k) => tileByKey.get(k)!.target).join(''));
          const correct = built === answer;
          if (correct) speak(ex.item.target);
          onResult({ correct, solution: targetLabel(ex.item) });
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
  const tint = useContext(TintContext) ?? colors.primary;
  const paper = PAPER[colors.scheme === 'dark' ? 'dark' : 'light'];
  const cast = ex.lines.some((l) => l.who);
  // the people you're talking to go on the left and you on the right, like a chat; with no "you", A is on the left
  const youSide = ex.lines.find((l) => l.who === 'you')?.speaker ?? 'B';
  const people = [...new Set(ex.lines.map((l) => l.who).filter((w): w is string => !!w && w !== 'you'))];
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={[styles.body, locked && styles.bodyLocked]}>
        <Prompt>Conversation</Prompt>
        {cast && people.length > 0 && (
          <View style={styles.castRow}>
            {people.map((p) => (
              <View key={p} style={styles.castPerson}>
                <ChatAvatar characterId={p} size={48} ring={tint} />
                <View style={{ flexShrink: 1 }}>
                  <Text style={styles.castName}>
                    {CHARACTERS[p]?.name} <Text style={styles.castTarget}>{CHARACTERS[p]?.targetName}</Text>
                  </Text>
                  <Text style={styles.castRole}>{CHARACTERS[p]?.role}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
        <Text style={styles.muted}>{sceneText(ex)}. Tap a bubble to see the English.</Text>
        <View style={{ gap: 12, marginVertical: 14 }}>
          {ex.lines.map((l, i) => {
            const mine = cast ? l.speaker === youSide : l.speaker === 'B';
            const isYou = l.who === 'you';
            const character = l.who && !isYou ? CHARACTERS[l.who] : undefined;
            return (
              <View key={i} style={[styles.bubbleRow, { flexDirection: mine ? 'row-reverse' : 'row' }]}>
                {character ? (
                  <ChatAvatar characterId={l.who} size={40} />
                ) : isYou ? (
                  <View style={[styles.youDot, { backgroundColor: tint }]}>
                    <Text style={styles.youDotText}>You</Text>
                  </View>
                ) : (
                  <Text style={styles.speakerLabel}>{l.speaker}</Text>
                )}
                <View style={{ flexShrink: 1, gap: 2, alignItems: mine ? 'flex-end' : 'flex-start' }}>
                  {cast && <Text style={styles.bubbleName}>{character ? character.name : isYou ? 'You' : l.speaker}</Text>}
                  <Pressable
                    onPress={() => setRevealed((r) => new Set(r).add(i))}
                    // the people you talk to speak on paper, like their speech bubbles in World
                    style={[styles.bubble, mine ? { backgroundColor: colors.primarySoft } : { backgroundColor: paper.paper, borderColor: paper.edge }]}
                  >
                    <TargetText target={l.item.target} roman={l.item.roman} size="sm" align="left" ink={mine ? undefined : { ...paper, roles: 'light' }} />
                    {revealed.has(i) && <Text style={[styles.bubbleEnglish, !mine && { color: paper.muted }]}>{l.item.english}</Text>}
                  </Pressable>
                </View>
                <SpeakerButton text={l.item.target} who={character ? l.who : isYou ? 'you' : undefined} gender={character?.voice} />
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

/** The dialogue's scene line: the title, with its parts A and B shown as people once it has a cast */
function sceneText(ex: Extract<Exercise, { type: 'dialogue' }>): string {
  if (!ex.lines.some((l) => l.who)) return ex.title;
  return dialogueScene(ex.title, ex.lines.find((l) => l.who === 'you')?.speaker);
}

export function ExerciseView({ ex, locked, onResult }: { ex: Exercise; locked: boolean; onResult: (r: ExerciseResult) => void }) {
  switch (ex.type) {
    case 'intro':
      return <Intro ex={ex} locked={locked} onResult={onResult} />;
    case 'meet':
      return <Meet ex={ex} locked={locked} onResult={onResult} />;
    case 'pattern':
      return <PatternCard ex={ex} locked={locked} onResult={onResult} />;
    case 'fill-gap':
      return <FillGap ex={ex} locked={locked} onResult={onResult} />;
    case 'reply':
      return <Reply ex={ex} locked={locked} onResult={onResult} />;
    case 'pick-meaning':
      return <PickMeaning ex={ex} locked={locked} onResult={onResult} />;
    case 'pick-cantonese':
      return <PickTarget ex={ex} locked={locked} onResult={onResult} mode="english" />;
    case 'pick-picture':
      return <PickPicture ex={ex} locked={locked} onResult={onResult} />;
    case 'listen-pick':
      return <PickTarget ex={ex} locked={locked} onResult={onResult} mode="listen" />;
    case 'tone-pick':
      return <TonePick ex={ex} locked={locked} onResult={onResult} />;
    case 'match-pairs':
      return <MatchPairs ex={ex} locked={locked} onResult={onResult} />;
    case 'build-sentence':
      return <BuildSentence ex={ex} locked={locked} onResult={onResult} />;
    case 'listen-build':
      return <BuildSentence ex={{ ...ex, type: 'build-sentence' }} locked={locked} onResult={onResult} head={<ListenHead item={ex.item} />} />;
    case 'picture-build':
      return <BuildSentence ex={{ ...ex, type: 'build-sentence' }} locked={locked} onResult={onResult} head={<PictureHead cues={ex.cues} plain={ex.plain} scene={ex.scene} cast={ex.cast} />} />;
    case 'sort-parts':
      return <SortParts ex={ex} locked={locked} onResult={onResult} />;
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
    replyTile: { alignItems: 'stretch', paddingHorizontal: 18 },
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
  questionCardCompact: { paddingVertical: 12, paddingHorizontal: 12, gap: 8, marginVertical: 2 },
  // short answers: square-ish cards, two to a row
  answerCard: { flexGrow: 1, flexBasis: '45%', minHeight: 78, justifyContent: 'center' },
  options: { gap: 10, marginTop: 8 },
  optionText: { fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  gridTile: { flexGrow: 1, flexBasis: '45%', minHeight: 90 },
  // kept short so all four pictures stay visible above the feedback sheet on small phones
  pictureTile: { flexGrow: 1, flexBasis: '45%', minHeight: 96, paddingVertical: 10, gap: 2 },
  pictureLabel: { fontSize: 14, fontWeight: '600', color: colors.text, textAlign: 'center' },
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
  patternTitle: { fontSize: 17, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: -6 },
  patternNatural: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, alignSelf: 'stretch' },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  slot: { alignItems: 'center', gap: 4 },
  slotChip: { borderWidth: 2, borderRadius: radius.md, paddingHorizontal: 8, paddingVertical: 6, alignItems: 'center', minWidth: 40 },
  slotTarget: { fontSize: 22, fontWeight: '700' },
  slotRoman: { fontSize: 12 },
  slotLabel: { fontSize: 12, fontWeight: '600', maxWidth: 110, textAlign: 'center' },
  patternSwap: { fontSize: 15, fontWeight: '800', color: colors.text },
  swapHint: { fontSize: 12, color: colors.muted },
  swapFar: { opacity: 0.45, borderStyle: 'dashed' },
  swapRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  swapLabel: { width: 74, fontSize: 14, fontWeight: '800', paddingTop: 9 },
  swapOptions: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swapOption: { borderWidth: 2, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 6, minWidth: 44, alignItems: 'center' },
  swapTarget: { fontSize: 18, fontWeight: '700' },
  gapLine: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: 4, marginTop: 8 },
  gapPart: { alignItems: 'center' },
  gapBox: { alignItems: 'center', minWidth: 52, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.sm },
  gapTarget: { fontSize: 26, fontWeight: '700', color: colors.text },
  gapRoman: { fontSize: 13, color: colors.muted },
  situation: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.noteBg, borderRadius: radius.md, padding: 14, marginBottom: 12 },
  situationText: { flex: 1, fontSize: 16, lineHeight: 22, color: colors.text, fontStyle: 'italic' },
  youSay: { color: colors.muted, fontWeight: '700', marginTop: 16, marginBottom: 6 },
  meetTop: { alignItems: 'center', gap: 2, marginTop: 6 },
  meetName: { color: colors.text, fontSize: 24, fontWeight: '800', marginTop: 10 },
  meetTarget: { color: colors.muted, fontWeight: '600' },
  meetRole: { color: colors.muted, fontSize: 15 },
  meetBubble: { borderWidth: 2, borderRadius: radius.md, padding: 14, backgroundColor: colors.card, marginTop: 16, gap: 6 },
  meetAbout: { color: colors.text, fontSize: 16, lineHeight: 23, marginTop: 14 },
  meetPlace: { color: colors.muted, fontSize: 14, marginTop: 10 },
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
  bubbleName: { color: colors.muted, fontSize: 12, fontWeight: '700', paddingHorizontal: 4 },
  youDot: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  youDotText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  castRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 4, marginBottom: 8 },
  castPerson: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  castName: { color: colors.text, fontWeight: '800', fontSize: 16 },
  castTarget: { color: colors.muted, fontWeight: '600' },
  castRole: { color: colors.muted, fontSize: 13 },
  }),
);
