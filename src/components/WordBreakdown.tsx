import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ALL_LESSONS, COURSE } from '@/content';
import { roleOf } from '@/content/roles';
import { Segment, segmentLine } from '@/content/segment';
import { reviewDue } from '@/data/progress';
import { metWordIds } from '@/engine/review';
import { rightCount, rightInHistory, WordState, wordState } from '@/engine/words';
import { onSpeech, stopSpeaking, type VoiceGender } from '@/audio/speech';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors, usePartColor } from '@/state/theme';
import { SpeakerIcon, TurtleIcon } from './LineIcons';
import { StrengthBar, Tag, unitTag, WordHead } from './WordHead';
import { RoleEnglish } from './ui';

/**
 * Word by word: tap a line of Cantonese and a sheet slides up showing it split into words, with the
 * Jyutping and a short meaning under each one. Tap a word for its full meaning, how it's built and
 * whether you've learned it. Opened from anywhere with useBreakdown().open(line).
 */

export interface BreakdownLine {
  target: string;
  roman: string;
  english?: string;
  /** Voice for the play buttons (a World character id and their voice) */
  who?: string;
  gender?: VoiceGender;
}

const Ctx = createContext<{ open: (line: BreakdownLine) => void } | null>(null);

export function useBreakdown() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useBreakdown needs <BreakdownProvider>');
  return c;
}

/** Which lesson teaches each Learn word, and that lesson's unit number */
const TAUGHT_IN = (() => {
  const m = new Map<string, { lessonId: string; unit: number }>();
  for (const l of ALL_LESSONS) {
    const unit = COURSE.findIndex((u) => u.lessons.includes(l)) + 1;
    for (const w of l.newWords) if (!m.has(w)) m.set(w, { lessonId: l.id, unit });
  }
  return m;
})();

export function BreakdownProvider({ children }: { children: ReactNode }) {
  const [line, setLine] = useState<BreakdownLine | null>(null);
  const open = useCallback((l: BreakdownLine) => setLine(l), []);
  const value = useMemo(() => ({ open }), [open]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <Modal visible={!!line} transparent animationType="slide" onRequestClose={() => setLine(null)}>
        {line && <Sheet key={line.target} line={line} onClose={() => setLine(null)} />}
      </Modal>
    </Ctx.Provider>
  );
}

/** A line of Cantonese characters you can tap to open the breakdown */
export function TappableTarget({ line, children }: { line: BreakdownLine; children: ReactNode }) {
  const { open } = useBreakdown();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${line.target} Tap for word by word`}
      accessibilityHint="Shows each word with its meaning"
      onPress={() => open(line)}
      hitSlop={4}
    >
      {children}
    </Pressable>
  );
}

/**
 * A small 🔍 for places where tapping the Cantonese already does something else (a reply option picks
 * that reply), so the breakdown gets its own button beside it.
 */
export function BreakdownButton({
  line,
  style,
  tint,
  allow,
}: {
  line: BreakdownLine;
  style?: object;
  /** Draws a plain icon in this colour */
  tint?: string;
  /** Asked first on each press: it only opens if this says yes (e.g. help that costs a medal asks twice) */
  allow?: () => boolean;
}) {
  const { open } = useBreakdown();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Word by word: ${line.target}`}
      hitSlop={10}
      onPress={() => (!allow || allow()) && open(line)}
      style={[{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      {tint ? (
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Circle cx={10.5} cy={10.5} r={6.5} stroke={tint} strokeWidth={1.9} fill="none" />
          <Path d="M15.5 15.5 21 21" stroke={tint} strokeWidth={1.9} strokeLinecap="round" />
        </Svg>
      ) : (
        <Text style={{ fontSize: 16 }}>🔍</Text>
      )}
    </Pressable>
  );
}

/** Seconds of quiet at the start and end of a recording, around the words */
const LEAD_IN = 0.05;
const TAIL = 0.3;
/** A comma or full stop inside a line: a pause about this many syllables long */
const PAUSE = 0.8;

/**
 * Which word of the line is being said, while it plays: from when the sound starts, the line's length
 * is shared out between its words by their syllables (each syllable takes about as long as the next).
 * With a recording its real length is known; with the device's voice it's a guess.
 */
function useFollowAlong(segments: Segment[]) {
  const [playing, setPlaying] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const unhear = useRef<(() => void) | null>(null);
  const stopFollow = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    unhear.current?.();
    unhear.current = null;
    setPlaying(null);
  }, []);
  useEffect(() => () => {
    stopFollow();
    stopSpeaking();
  }, [stopFollow]);

  const follow = (slow: boolean) => {
    stopFollow();
    // each word's share of the line: its syllables, and a short pause at punctuation inside the line
    const lastWord = segments.findLastIndex((s) => !s.punct);
    const syllables = segments.map((s, i) => (s.punct ? (i < lastWord ? PAUSE : 0) : Math.max(1, s.roman.split(/\s+/).filter(Boolean).length)));
    const total = syllables.reduce((a, b) => a + b, 0) || 1;
    let heard = false;
    unhear.current = onSpeech((say) => {
      if (!say) {
        // it's stopped (or finished): only once it had started
        if (heard) stopFollow();
        return;
      }
      if (heard) return;
      heard = true;
      const started = Date.now();
      // seconds of speech, as played
      const length = say.duration
        ? Math.max(0.3, say.duration - LEAD_IN - TAIL) / (say.rate || 1)
        : total * (say.device ? (slow ? 0.42 : 0.3) : 0.32 / (say.rate || 1));
      const lead = say.duration ? LEAD_IN / (say.rate || 1) : 0;
      const tick = () => {
        const t = (Date.now() - started) / 1000 - lead;
        const at = Math.min(total - 0.001, Math.max(0, (t / length) * total));
        let sum = 0;
        for (let i = 0; i < syllables.length; i++) {
          sum += syllables[i];
          // in a pause, the word before it stays lit
          if (syllables[i] && at < sum) return segments[i].punct ? undefined : setPlaying(i);
        }
      };
      tick();
      timer.current = setInterval(tick, 50);
    });
  };
  return { playing, follow, stopFollow };
}

type Status = { kind: 'learned'; unit: number } | { kind: 'new'; unit?: number } | { kind: 'particle' } | { kind: 'extra' };

function Sheet({ line, onClose }: { line: BreakdownLine; onClose: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { progress, speak, addToReview } = useApp();
  const segments = useMemo(() => segmentLine(line.target, line.roman), [line]);
  const part = usePartColor();
  const colourParts = part.on && segments.filter((s) => !s.punct).length > 1;
  const words = segments.filter((s) => !s.punct);
  const statusOf = (s: Segment): Status => {
    if (s.info?.particle) return { kind: 'particle' };
    const id = s.info?.wordId;
    const taught = id ? TAUGHT_IN.get(id) : undefined;
    if (taught && progress.lessons[taught.lessonId]) return { kind: 'learned', unit: taught.unit };
    if (taught) return { kind: 'new', unit: taught.unit };
    return s.info ? { kind: 'extra' } : { kind: 'new' };
  };
  // start on the first word you haven't learned yet (or the first word)
  const [sel, setSel] = useState(() => {
    const i = segments.findIndex((s) => !s.punct && statusOf(s).kind !== 'learned' && statusOf(s).kind !== 'particle');
    return i >= 0 ? i : segments.findIndex((s) => !s.punct);
  });
  const chosen = segments[sel];
  // the whole line, normal or 🐢 slow, with each word lit up as it's said
  const { playing, follow, stopFollow } = useFollowAlong(segments);
  const playLine = (slow: boolean) => {
    // started after: starting a line ends the one before (and anything waiting for it to end)
    speak(line.target, { who: line.who, gender: line.gender, slow, onDone: stopFollow });
    follow(slow);
  };
  // how well you know each course word, as in My Words
  const met = useMemo(() => new Set(metWordIds(progress)), [progress]);
  const history = useMemo(() => rightInHistory(progress), [progress]);
  const knowOf = (id?: string) => {
    if (!id || !TAUGHT_IN.has(id)) return undefined;
    const count = rightCount(progress.words[id], history.get(id));
    const state = wordState(progress.words[id], met.has(id), count);
    return state === 'unseen' ? undefined : { state, sessions: count.sessions };
  };
  const onList = (id?: string) => {
    const stat = id ? progress.words[id] : undefined;
    return !!stat && reviewDue(stat) > 0;
  };

  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close word by word" onPress={onClose} />
      <View style={styles.sheet} accessibilityViewIsModal>
        <View style={styles.handle} />
        <View style={styles.head}>
          <Text style={styles.title}>Word by word</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Play the whole sentence" hitSlop={10} onPress={() => playLine(false)} style={styles.playBtn}>
            <SpeakerIcon color={colors.primaryText} size={20} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Play the whole sentence slowly" hitSlop={10} onPress={() => playLine(true)} style={styles.playBtn}>
            <TurtleIcon color={colors.primaryText} size={22} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={onClose}>
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          <View style={styles.line} accessibilityRole="list">
            {segments.map((s, i) => {
              if (s.punct) {
                return (
                  <Text key={i} style={styles.punct}>
                    {s.text}
                  </Text>
                );
              }
              const st = statusOf(s);
              const on = i === sel;
              // the doing word in its own colour, who and how many more quietly, as on the sentence
              const role = colourParts ? roleOf(s.info?.wordId) : undefined;
              // the word being said right now
              const lit = i === playing;
              return (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${s.text}, ${s.roman}, ${s.info?.gloss ?? 'no meaning yet'}`}
                  onPress={() => setSel(i)}
                  style={[styles.word, on && { backgroundColor: colors.primarySoft }, lit && styles.wordLit]}
                >
                  <View style={st.kind === 'new' || st.kind === 'extra' ? styles.unlearned : styles.learned}>
                    <Text style={[styles.wordHz, on && { color: colors.primaryText }, !!part.color(role) && { color: part.color(role) }, lit && styles.wordHzLit]}>{s.text}</Text>
                  </View>
                  <Text style={[styles.wordJp, !!part.color(role) && { color: part.color(role) }, lit && styles.wordHzLit]}>{s.roman}</Text>
                  <Text style={[styles.wordEn, s.info?.particle && styles.particle, on && { color: colors.primaryText }, !!part.color(role) && { color: part.color(role) }, lit && styles.wordHzLit]} numberOfLines={1}>
                    {s.info?.gloss ?? '–'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {!!line.english && (
            <Text style={styles.whole}>
              <RoleEnglish english={line.english} target={line.target} roman={line.roman} />
            </Text>
          )}

          {chosen && !chosen.punct && (
            <Detail
              seg={chosen}
              status={statusOf(chosen)}
              onReview={chosen.info?.wordId ? () => addToReview([chosen.info!.wordId!]) : undefined}
              onList={onList(chosen.info?.wordId)}
              know={knowOf(chosen.info?.wordId)}
              who={line.who}
              gender={line.gender}
            />
          )}
          {words.length > 1 && <Text style={styles.tip}>Tap a word for more. Dotted words are ones you haven’t learned yet.</Text>}
        </ScrollView>
      </View>
    </View>
  );
}

function Detail({
  seg,
  status,
  onReview,
  onList,
  know,
  who,
  gender,
}: {
  seg: Segment;
  status: Status;
  onReview?: () => void;
  /** Already on the mistakes review list */
  onList: boolean;
  /** How well you know it (course words you've met) */
  know?: { state: WordState; sessions: number };
  who?: string;
  gender?: VoiceGender;
}) {
  const styles = useStyles();
  const colors = useColors();
  const tag: Tag =
    status.kind === 'learned' || (status.kind === 'new' && status.unit)
      ? unitTag(colors, status.unit!, status.kind === 'learned')
      : status.kind === 'particle'
        ? { text: 'Particle', bg: colors.border, fg: colors.muted }
        : status.kind === 'extra'
          ? { text: 'Extra word', bg: colors.border, fg: colors.muted }
          : { text: 'New', bg: colors.noteBg, fg: colors.text };
  return (
    <View style={styles.detail}>
      <WordHead
        compact
        target={seg.text}
        roman={seg.roman}
        english={seg.info?.english ?? 'Not in the word list yet.'}
        state={know?.state}
        tag={tag}
        play={{ text: seg.text, who, gender }}
      />
      {!!seg.parts && (
        <Text style={styles.parts}>
          {seg.parts.map((p) => `${p.target} ${p.roman} ${p.gloss}`).join('   +   ')}
        </Text>
      )}
      {!!seg.info?.note && <Text style={styles.note}>{seg.info.note}</Text>}
      {(know || onReview) && (
        <View style={styles.progressRow}>
          {know && (
            <View style={{ flex: 1 }}>
              <StrengthBar sessions={know.sessions} thin />
            </View>
          )}
          {onReview &&
            (onList ? (
              <Text style={[styles.review, { color: colors.correct }]}>✓ On your review list</Text>
            ) : (
              <Pressable accessibilityRole="button" onPress={onReview} hitSlop={8}>
                <Text style={styles.review}>＋ Add to review</Text>
              </Pressable>
            ))}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      paddingHorizontal: 14,
      maxHeight: '78%',
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
    },
    handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginTop: 8 },
    head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
    title: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.text },
    playBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
    wordLit: { backgroundColor: colors.gold },
    wordHzLit: { color: '#1B1B1B' },
    close: { fontSize: 18, fontWeight: '700', color: colors.muted },
    line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 2 },
    word: { alignItems: 'center', paddingHorizontal: 6, paddingTop: 4, paddingBottom: 6, borderRadius: 10, minWidth: 40, maxWidth: 260 },
    wordHz: { fontSize: 24, fontWeight: '700', color: colors.text, lineHeight: 30 },
    // a dotted line under words you haven't learned (the same space is kept under the others)
    unlearned: { borderBottomWidth: 2, borderStyle: 'dotted', borderColor: colors.gold },
    learned: { borderBottomWidth: 2, borderColor: 'transparent' },
    wordJp: { fontSize: 11, color: colors.muted },
    wordEn: { fontSize: 11, color: colors.text, marginTop: 1 },
    particle: { color: colors.muted, fontStyle: 'italic' },
    punct: { fontSize: 24, fontWeight: '700', color: colors.muted, paddingTop: 4 },
    whole: { fontSize: 14, color: colors.muted, fontStyle: 'italic', marginTop: 6, marginHorizontal: 4 },
    detail: { marginTop: 14, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 14, paddingHorizontal: 4, gap: 10 },
    progressRow: { flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' },
    parts: { fontSize: 13, color: colors.muted, backgroundColor: colors.card, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
    note: { fontSize: 13, lineHeight: 19, color: colors.text },
    review: { fontSize: 14, fontWeight: '700', color: colors.primaryText },
    tip: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 12 },
  }),
);
