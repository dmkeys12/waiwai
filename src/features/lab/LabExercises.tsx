import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getWord, isPunct, sentenceItem, type Item } from '@/content';
import { PICTURES } from '@/content/pictures';
import { ROLE_NAMES, roleOf, type Role } from '@/content/roles';
import { lang } from '@/languages';
import { Button, SpeakerButton, TargetText, useSpeak } from '@/components/ui';
import { WordPicture } from '@/components/IconArt';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { MOODS, partName, whoSign, type Answer, type ChangeOne, type Grow, type Hear, type Mood, type Part, type Picture, type SortParts, type Spot, type WordBit } from './labData';

export interface LabProps<T> {
  ex: T;
  /** Colour the parts (off: to compare with plain) */
  coloured: boolean;
  /** Answered: right or not */
  onDone: (correct: boolean) => void;
}

type ChipState = 'idle' | 'selected' | 'right' | 'wrong' | 'used' | 'open';

/** A word or a part of a sentence on a tile, in its part's colour */
function Chip({
  text,
  roman,
  role,
  coloured,
  state = 'idle',
  onPress,
  big,
  label,
}: {
  text: string;
  roman?: string;
  role?: Role;
  coloured: boolean;
  state?: ChipState;
  onPress?: () => void;
  big?: boolean;
  label?: string;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { settings } = useApp();
  const ink = coloured && role ? colors.roles[role] : colors.text;
  const edge = state === 'right' ? colors.correct : state === 'wrong' ? colors.wrong : state === 'selected' || state === 'open' ? colors.primary : coloured && role ? ink : colors.border;
  const fill = state === 'used' ? colors.border : state === 'right' ? colors.correctBg : state === 'wrong' ? colors.wrongBg : coloured && role ? `${ink}1A` : colors.card;
  const look = [
    styles.chip,
    { borderColor: edge, backgroundColor: fill },
    (state === 'selected' || state === 'open') && styles.chipLifted,
    state === 'open' && styles.chipOpen,
    state === 'used' && { opacity: 0.35 },
  ];
  const face = (
    <>
      <Text style={[styles.chipText, big && { fontSize: 26 }, { color: state === 'open' ? colors.primary : ink }]}>{text}</Text>
      {settings.showRoman && !!roman && <Text style={[styles.chipRoman, { color: coloured && role ? ink : colors.muted }]}>{roman}</Text>}
    </>
  );
  // a chip that can't be tapped is a plain view, so it can sit inside a button
  if (!onPress) return <View accessibilityLabel={label ?? text} style={look}>{face}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? text} disabled={state === 'used'} onPress={onPress} style={({ pressed }) => [...look, pressed && { opacity: 0.7 }]}>
      {face}
    </Pressable>
  );
}

/** What you'd see after Check: right or not, and the sentence as it should be */
function Result({ correct, item, note, coloured }: { correct: boolean; item?: Item; note?: ReactNode; coloured: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={[styles.result, { borderColor: correct ? colors.correct : colors.wrong, backgroundColor: correct ? colors.correctBg : colors.wrongBg }]} accessibilityLiveRegion="polite">
      <Text style={[styles.resultHead, { color: correct ? colors.correct : colors.wrong }]}>{correct ? '✓ Right!' : '✗ Not quite.'}</Text>
      {item && (
        <View style={styles.resultLine}>
          <View style={{ flexShrink: 1 }}>
            <TargetText target={item.target} roman={item.roman} size="sm" align="left" plain={!coloured} />
            <Text style={styles.english}>{item.english}</Text>
          </View>
          <SpeakerButton text={item.target} />
        </View>
      )}
      {note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

function Instruction({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.instruction}>{children}</Text>;
}

/** Tap tiles to build a line; tap a built one to take it back */
function Builder({ tiles, coloured, done, onCheck }: { tiles: WordBit[]; coloured: boolean; done: boolean; onCheck: (built: string) => void }) {
  const styles = useStyles();
  const speak = useSpeak();
  const [chosen, setChosen] = useState<string[]>([]);
  const byKey = useMemo(() => new Map(tiles.map((t) => [t.key, t])), [tiles]);
  return (
    <>
      <View style={styles.answerLine}>
        {chosen.map((k) => {
          const t = byKey.get(k)!;
          return <Chip key={k} text={t.text} roman={t.roman} role={t.role} coloured={coloured} onPress={done ? undefined : () => setChosen((c) => c.filter((x) => x !== k))} />;
        })}
      </View>
      <View style={styles.bank}>
        {tiles.map((t) => (
          <Chip
            key={t.key}
            text={t.text}
            roman={t.roman}
            role={t.role}
            coloured={coloured}
            state={chosen.includes(t.key) ? 'used' : 'idle'}
            onPress={done ? undefined : () => {
              setChosen((c) => [...c, t.key]);
              speak(t.text);
            }}
          />
        ))}
      </View>
      {!done && <Button label="Check" disabled={!chosen.length} onPress={() => onCheck(chosen.map((k) => byKey.get(k)!.text).join(''))} />}
    </>
  );
}

const bare = (t: string) => t.replace(/[\p{P}\s]/gu, '');

// ── 1. Change one part ────────────────────────────────────────────
export function ChangeOneView({ ex, coloured, onDone }: LabProps<ChangeOne>) {
  const styles = useStyles();
  const colors = useColors();
  const speak = useSpeak();
  const [open, setOpen] = useState<number | null>(null);
  const [filled, setFilled] = useState<Record<number, string>>({});
  const [done, setDone] = useState<boolean | null>(null);
  useEffect(() => speak(ex.from.item.target), []); // eslint-disable-line react-hooks/exhaustive-deps
  const part = ex.from.parts[ex.at];
  const target = ex.to.parts[ex.at];
  const ink = coloured && part.role ? colors.roles[part.role] : colors.text;
  const built = ex.from.parts.map((p, i) => filled[i] ?? p.text);
  return (
    <View style={styles.gap}>
      <Instruction>
        Change the <Text style={{ color: ink }}>{partName(part).toLowerCase()}</Text>: “{part.gloss || part.text}” → “{target.gloss || target.text}”
      </Instruction>
      <Text style={styles.hint}>Tap the part to change, then pick what goes in its place.</Text>
      <View style={styles.answerLine}>
        {ex.from.parts.map((p, i) => (
          <Chip
            key={i}
            text={open === i && !filled[i] ? '？' : built[i]}
            roman={filled[i] ? undefined : p.roman}
            role={p.role}
            coloured={coloured}
            state={done !== null ? (i === ex.at ? (done ? 'right' : 'wrong') : 'idle') : open === i ? 'open' : 'idle'}
            onPress={done !== null || (!p.role && !p.swap) ? undefined : () => setOpen(i)}
          />
        ))}
      </View>
      <Text style={styles.english}>{ex.from.item.english}</Text>
      {open !== null && done === null && (
        <View style={styles.bank}>
          {ex.options.map((o) => (
            <Chip key={o} text={o} role={part.role} coloured={coloured} state={filled[open] === o ? 'selected' : 'idle'} onPress={() => setFilled({ [open]: o })} />
          ))}
        </View>
      )}
      {done === null ? (
        <Button
          label="Check"
          disabled={!Object.keys(filled).length}
          onPress={() => {
            const ok = built.join('') === ex.to.parts.map((p) => p.text).join('');
            setDone(ok);
            if (ok) speak(ex.to.item.target);
            onDone(ok);
          }}
        />
      ) : (
        <Result correct={done} item={ex.to.item} coloured={coloured} />
      )}
    </View>
  );
}

// ── 2. Sort the parts ─────────────────────────────────────────────
export function SortPartsView({ ex, coloured, onDone }: LabProps<SortParts>) {
  const styles = useStyles();
  const colors = useColors();
  const speak = useSpeak();
  const items = ex.frame.parts.map((p, i) => ({ p, i })).filter(({ p }) => p.role);
  const [sel, setSel] = useState<number | null>(null);
  const [placed, setPlaced] = useState<Record<number, Role>>({});
  const [done, setDone] = useState<boolean | null>(null);
  const place = (role: Role) => {
    if (sel === null) return;
    setPlaced((x) => ({ ...x, [sel]: role }));
    setSel(null);
  };
  return (
    <View style={styles.gap}>
      <Instruction>Which part is each word? Tap a word, then its box.</Instruction>
      <View style={styles.sentenceCard}>
        <TargetText target={ex.frame.item.target} roman={ex.frame.item.roman} size="md" plain={done === null || !coloured} />
        <Text style={styles.english}>{ex.frame.item.english}</Text>
      </View>
      <View style={styles.bank}>
        {items.map(({ p, i }) => (
          <Chip
            key={i}
            text={p.text}
            roman={p.roman}
            coloured={false}
            state={done !== null ? (placed[i] === p.role ? 'right' : 'wrong') : placed[i] ? 'used' : sel === i ? 'selected' : 'idle'}
            onPress={done !== null ? undefined : () => setSel(i)}
          />
        ))}
      </View>
      <View style={styles.boxes}>
        {ex.boxes.map((r) => {
          const ink = colors.roles[r];
          const inside = items.filter(({ i }) => placed[i] === r);
          return (
            <View key={r} style={[styles.box, { borderColor: ink, backgroundColor: `${ink}14` }, sel !== null && styles.boxReady]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${ROLE_NAMES[r]} box`}
                disabled={done !== null}
                onPress={() => place(r)}
                style={StyleSheet.absoluteFill}
              />
              <Text style={[styles.boxLabel, { color: ink }]} pointerEvents="none">{ROLE_NAMES[r]}</Text>
              <View style={styles.boxInside}>
                {inside.map(({ p, i }) => (
                  <Chip key={i} text={p.text} role={r} coloured onPress={done !== null ? undefined : () => setPlaced(({ [i]: _, ...rest }) => rest)} />
                ))}
              </View>
            </View>
          );
        })}
      </View>
      {done === null ? (
        <Button
          label="Check"
          disabled={items.some(({ i }) => !placed[i])}
          onPress={() => {
            const ok = items.every(({ p, i }) => placed[i] === p.role);
            setDone(ok);
            speak(ex.frame.item.target);
            onDone(ok);
          }}
        />
      ) : (
        <Result correct={done} note={done ? undefined : `Each word's box: ${items.map(({ p }) => `${p.text} = ${ROLE_NAMES[p.role!]}`).join(', ')}.`} coloured={coloured} />
      )}
    </View>
  );
}

// ── 3. Grow the sentence ──────────────────────────────────────────
export function GrowView({ ex, coloured, onDone, onGrowMore }: LabProps<Grow> & { onGrowMore?: () => void }) {
  const styles = useStyles();
  const speak = useSpeak();
  const from = sentenceItem(ex.from);
  const to = sentenceItem(ex.to);
  const fromWords = ex.from.tokens.filter((t) => !isPunct(t));
  const [at, setAt] = useState<number | null>(null);
  const [done, setDone] = useState<boolean | null>(null);
  useEffect(() => speak(from.target), []); // eslint-disable-line react-hooks/exhaustive-deps
  const adds = ex.adds.map((id) => getWord(id));
  const addText = adds.map((w) => w.target).join('');
  const addRole = ex.adds.map((id) => roleOf(id)).find(Boolean);
  const gap = (i: number) => (
    <Pressable
      key={`g${i}`}
      accessibilityRole="button"
      accessibilityLabel={`Put it here, gap ${i + 1}`}
      disabled={done !== null}
      onPress={() => setAt(i)}
      style={[styles.gapButton, at === i && styles.gapOn]}
    >
      <Text style={styles.gapPlus}>{at === i ? '' : '+'}</Text>
      {at === i && <Chip text={addText} role={addRole} coloured={coloured} state={done === null ? 'selected' : done ? 'right' : 'wrong'} />}
    </Pressable>
  );
  return (
    <View style={styles.gap}>
      <Instruction>Make it: “{to.english}”</Instruction>
      <View style={styles.addCard}>
        <Text style={styles.hint}>Put this in:</Text>
        <Chip text={addText} roman={adds.map((w) => w.roman).join(' ')} role={addRole} coloured={coloured} big />
        <Text style={styles.hint}>“{adds.map((w) => w.english.split(/[;,]/)[0]).join(' ')}”</Text>
      </View>
      <View style={styles.answerLine}>
        {fromWords.map((id, i) => {
          const w = getWord(id);
          return [gap(i), <Chip key={`w${i}`} text={w.target} roman={w.roman} role={roleOf(id)} coloured={coloured} />];
        })}
        {gap(fromWords.length)}
      </View>
      <Text style={styles.english}>Now: {from.english}</Text>
      {done === null ? (
        <Button
          label="Check"
          disabled={at === null}
          onPress={() => {
            const ok = at === ex.at;
            setDone(ok);
            speak(to.target);
            onDone(ok);
          }}
        />
      ) : (
        <>
          <Result correct={done} item={to} coloured={coloured} />
          {onGrowMore && <Button label="Grow it more" variant="secondary" onPress={onGrowMore} />}
        </>
      )}
    </View>
  );
}

// ── 4. Spot the mistake ───────────────────────────────────────────
export function SpotView({ ex, coloured, onDone }: LabProps<Spot>) {
  const styles = useStyles();
  const speak = useSpeak();
  const [tapped, setTapped] = useState<number | null>(null);
  const done = tapped !== null;
  const ok = tapped !== null && ex.wrong.includes(tapped);
  return (
    <View style={styles.gap}>
      <Instruction>One part of this is wrong. Tap it.</Instruction>
      <Text style={styles.english}>Meant to say: “{ex.frame.item.english}”</Text>
      <View style={styles.answerLine}>
        {ex.shown.map((p: Part, i) => (
          <Chip
            key={i}
            text={p.text}
            roman={p.roman}
            role={p.role}
            coloured={coloured}
            state={!done ? 'idle' : ex.wrong.includes(i) ? 'right' : i === tapped ? 'wrong' : 'idle'}
            onPress={done ? undefined : () => {
              setTapped(i);
              speak(ex.frame.item.target);
              onDone(ex.wrong.includes(i));
            }}
          />
        ))}
      </View>
      {done && <Result correct={ok} item={ex.frame.item} note={ex.why} coloured={coloured} />}
    </View>
  );
}

// ── 5. Hear it, build it ──────────────────────────────────────────
export function HearView({ ex, coloured, onDone }: LabProps<Hear>) {
  const styles = useStyles();
  const speak = useSpeak();
  const [done, setDone] = useState<boolean | null>(null);
  const item = ex.frame.item;
  useEffect(() => speak(item.target), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={styles.gap}>
      <Instruction>Build what you hear.</Instruction>
      <View style={styles.playRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Play again" onPress={() => speak(item.target)} style={styles.playBig}>
          <Text style={styles.playIcon}>🔊</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Play slowly" onPress={() => speak(item.target, { slow: true })} style={styles.playSmall}>
          <Text style={styles.playIconSmall}>🐢</Text>
        </Pressable>
      </View>
      <Builder
        tiles={ex.tiles}
        coloured={coloured}
        done={done !== null}
        onCheck={(built) => {
          const ok = bare(built) === bare(item.target);
          setDone(ok);
          onDone(ok);
        }}
      />
      {done !== null && <Result correct={done} item={item} coloured={coloured} />}
    </View>
  );
}

// ── 6. Answer the question ────────────────────────────────────────
export function AnswerView({ ex, coloured, onDone }: LabProps<Answer>) {
  const styles = useStyles();
  const speak = useSpeak();
  const [done, setDone] = useState<boolean | null>(null);
  const [english, setEnglish] = useState(false);
  const q = sentenceItem(ex.question);
  const a = sentenceItem(ex.answer);
  useEffect(() => speak(q.target, { who: ex.asker }), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={styles.gap}>
      <Instruction>They ask you:</Instruction>
      <View style={styles.sentenceCard}>
        <View style={styles.resultLine}>
          <TargetText target={q.target} roman={q.roman} size="md" plain={!coloured} />
          <SpeakerButton text={q.target} who={ex.asker} />
        </View>
        {english ? <Text style={styles.english}>{q.english}</Text> : <Text onPress={() => setEnglish(true)} style={styles.link}>Show the English</Text>}
      </View>
      <Text style={styles.hint}>Reply: “{a.english}”</Text>
      <Builder
        tiles={ex.tiles}
        coloured={coloured}
        done={done !== null}
        onCheck={(built) => {
          const ok = bare(built) === bare(a.target);
          setDone(ok);
          if (ok) speak(a.target);
          onDone(ok);
        }}
      />
      {done !== null && <Result correct={done} item={a} coloured={coloured} />}
    </View>
  );
}

// ── 7. Describe the picture ───────────────────────────────────────
export function PictureView({ ex, coloured, onDone }: LabProps<Picture>) {
  const styles = useStyles();
  const colors = useColors();
  const [done, setDone] = useState<boolean | null>(null);
  const item = ex.frame.item;
  const count = ex.frame.parts.find((p) => p.role === 'count');
  const times = count ? Math.min(4, Math.max(1, ['one', 'two', 'three', 'four'].indexOf(count.gloss.split(' ')[0].toLowerCase()) + 1)) : 1;
  return (
    <View style={styles.gap}>
      <Instruction>Say what the picture shows.</Instruction>
      <View style={styles.pictureCard}>
        {ex.frame.parts.map((p, i) => {
          if (!p.role || p.role === 'count') return null;
          const ink = coloured ? colors.roles[p.role] : colors.text;
          let face: ReactNode;
          if (p.role === 'who') face = <Text style={styles.sign}>{whoSign(p.gloss)}</Text>;
          else if (p.role === 'not') face = <Text style={styles.sign}>🚫</Text>;
          else if (p.role === 'thing')
            face = (
              <View style={styles.things}>
                {Array.from({ length: times }, (_, k) => (
                  <View key={k}>
                    {p.words.filter((w) => PICTURES[w]).map((w) => (
                      <WordPicture key={w} wordId={w} emoji={PICTURES[w]} size={times > 2 ? 30 : 40} />
                    ))}
                  </View>
                ))}
              </View>
            );
          else face = <Text style={[styles.cueWord, { color: ink }]}>{p.gloss}</Text>;
          return (
            <View key={i} style={[styles.cue, { borderColor: coloured ? ink : colors.border }]}>
              {face}
              <Text style={[styles.cueLabel, { color: ink }]}>{ROLE_NAMES[p.role]}</Text>
            </View>
          );
        })}
      </View>
      <Builder
        tiles={ex.tiles}
        coloured={coloured}
        done={done !== null}
        onCheck={(built) => {
          const ok = bare(built) === bare(item.target);
          setDone(ok);
          onDone(ok);
        }}
      />
      {done !== null && <Result correct={done} item={item} coloured={coloured} />}
    </View>
  );
}

// ── 8. Particle mood ──────────────────────────────────────────────
export function MoodView({ ex, coloured, onDone }: LabProps<Mood>) {
  const styles = useStyles();
  const speak = useSpeak();
  const [chosen, setChosen] = useState<string | null>(null);
  const item = sentenceItem(ex.sentence);
  const meaning = MOODS[lang().id] ?? {};
  return (
    <View style={styles.gap}>
      <Instruction>Which ending gives it this feeling?</Instruction>
      <Text style={styles.english}>“{item.english}”</Text>
      <View style={styles.sentenceCard}>
        <Text style={styles.blankLine}>
          {ex.before}
          <Text style={styles.blank}>{chosen ?? '＿'}</Text>
          {ex.after}
        </Text>
      </View>
      <View style={styles.bank}>
        {ex.options.map((o) => (
          <Chip
            key={o}
            text={o}
            big
            coloured={false}
            state={chosen === null ? 'idle' : o === ex.answer ? 'right' : o === chosen ? 'wrong' : 'idle'}
            onPress={chosen !== null ? undefined : () => {
              setChosen(o);
              speak(item.target);
              onDone(o === ex.answer);
            }}
          />
        ))}
      </View>
      {chosen !== null && (
        <Result
          correct={chosen === ex.answer}
          item={item}
          coloured={coloured}
          note={
            <>
              {ex.answer}: {meaning[ex.answer]}
              {chosen !== ex.answer ? `\n${chosen}: ${meaning[chosen]}` : ''}
            </>
          }
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    gap: { gap: 12 },
    instruction: { fontSize: 19, fontWeight: '800', color: colors.text },
    hint: { fontSize: 14, color: colors.muted },
    english: { fontSize: 15, color: colors.muted },
    link: { fontSize: 14, color: colors.primary, fontWeight: '700' },
    note: { fontSize: 14, color: colors.text, marginTop: 4 },
    chip: { borderWidth: 2, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center', minWidth: 40, borderBottomWidth: 4 },
    chipLifted: { transform: [{ translateY: -2 }] },
    chipOpen: { borderStyle: 'dashed' },
    chipText: { fontSize: 21, fontWeight: '700' },
    chipRoman: { fontSize: 12, marginTop: 1 },
    answerLine: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', minHeight: 64, paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: colors.border },
    bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', paddingVertical: 6 },
    result: { borderWidth: 2, borderRadius: 14, padding: 12, gap: 6 },
    resultHead: { fontSize: 17, fontWeight: '800' },
    resultLine: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'space-between' },
    sentenceCard: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6, alignItems: 'center' },
    boxes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    box: { flexBasis: '47%', flexGrow: 1, minHeight: 84, borderWidth: 2, borderRadius: 14, padding: 8, gap: 6 },
    boxReady: { borderStyle: 'dashed' },
    boxLabel: { fontSize: 14, fontWeight: '800' },
    boxInside: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    addCard: { alignItems: 'center', gap: 6, backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 12 },
    gapButton: { minWidth: 26, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.border, borderStyle: 'dashed' },
    gapOn: { borderColor: 'transparent' },
    gapPlus: { fontSize: 18, fontWeight: '800', color: colors.muted },
    playRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 14 },
    playBig: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
    playIcon: { fontSize: 38 },
    playSmall: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    playIconSmall: { fontSize: 24 },
    pictureCard: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 12 },
    cue: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: 12, padding: 8, minWidth: 70, gap: 4 },
    cueLabel: { fontSize: 12, fontWeight: '800' },
    cueWord: { fontSize: 16, fontWeight: '700' },
    sign: { fontSize: 36 },
    things: { flexDirection: 'row', gap: 2 },
    blankLine: { fontSize: 28, color: colors.text, textAlign: 'center' },
    blank: { color: colors.primary, fontWeight: '800' },
  }),
);
