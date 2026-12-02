import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { radius } from '@/config/brand';
import { ALL_LESSONS, COURSE } from '@/content';
import { Segment, segmentLine } from '@/content/segment';
import { reviewDue } from '@/data/progress';
import type { VoiceGender } from '@/audio/speech';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Word by word: tap a line of Cantonese and a sheet slides up showing it split into words, with the
 * Jyutping and a short meaning under each one. Tap a word for its full meaning, how it's built and
 * whether you've learned it. Opened from anywhere with useBreakdown().open(line).
 */

export interface BreakdownLine {
  cantonese: string;
  jyutping: string;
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
        {line && <Sheet key={line.cantonese} line={line} onClose={() => setLine(null)} />}
      </Modal>
    </Ctx.Provider>
  );
}

/** A line of Cantonese characters you can tap to open the breakdown */
export function TappableCanto({ line, children }: { line: BreakdownLine; children: ReactNode }) {
  const { open } = useBreakdown();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${line.cantonese} Tap for word by word`}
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
export function BreakdownButton({ line, style, tint }: { line: BreakdownLine; style?: object; /** Draws a plain icon in this colour */ tint?: string }) {
  const { open } = useBreakdown();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Word by word: ${line.cantonese}`}
      hitSlop={10}
      onPress={() => open(line)}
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

type Status = { kind: 'learned'; unit: number } | { kind: 'new'; unit?: number } | { kind: 'particle' } | { kind: 'extra' };

function Sheet({ line, onClose }: { line: BreakdownLine; onClose: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { progress, speak, addToReview } = useApp();
  const segments = useMemo(() => segmentLine(line.cantonese, line.jyutping), [line]);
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
  const say = (text: string) => speak(text, { who: line.who, gender: line.gender });
  const chosen = segments[sel];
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
          <Pressable accessibilityRole="button" accessibilityLabel="Play the whole sentence" hitSlop={10} onPress={() => say(line.cantonese)}>
            <Text style={styles.icon}>🔊</Text>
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
              return (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${s.text}, ${s.jyutping}, ${s.info?.gloss ?? 'no meaning yet'}`}
                  onPress={() => setSel(i)}
                  style={[styles.word, on && { backgroundColor: colors.primarySoft }]}
                >
                  <View style={st.kind === 'new' || st.kind === 'extra' ? styles.unlearned : styles.learned}>
                    <Text style={[styles.wordHz, on && { color: colors.primaryText }]}>{s.text}</Text>
                  </View>
                  <Text style={styles.wordJp}>{s.jyutping}</Text>
                  <Text style={[styles.wordEn, s.info?.particle && styles.particle, on && { color: colors.primaryText }]} numberOfLines={1}>
                    {s.info?.gloss ?? '–'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {!!line.english && <Text style={styles.whole}>{line.english}</Text>}

          {chosen && !chosen.punct && (
            <Detail
              seg={chosen}
              status={statusOf(chosen)}
              onReview={chosen.info?.wordId ? () => addToReview([chosen.info!.wordId!]) : undefined}
              onList={onList(chosen.info?.wordId)}
              onPlay={() => say(chosen.text)}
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
  onPlay,
  onReview,
  onList,
}: {
  seg: Segment;
  status: Status;
  onPlay: () => void;
  onReview?: () => void;
  /** Already on the mistakes review list */
  onList: boolean;
}) {
  const styles = useStyles();
  const colors = useColors();
  const tag =
    status.kind === 'learned'
      ? { text: `Unit ${status.unit}`, bg: colors.correctBg, fg: colors.correct }
      : status.kind === 'particle'
        ? { text: 'Particle', bg: colors.border, fg: colors.muted }
        : status.kind === 'extra'
          ? { text: 'Extra word', bg: colors.border, fg: colors.muted }
          : { text: status.unit ? `New · Unit ${status.unit}` : 'New', bg: colors.noteBg, fg: colors.text };
  return (
    <View style={styles.detail}>
      <View style={styles.detailTop}>
        <Text style={styles.detailHz}>{seg.text}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.detailJp}>{seg.jyutping}</Text>
          <Text style={styles.detailEn}>{seg.info?.english ?? 'Not in the word list yet.'}</Text>
        </View>
        <View style={[styles.tag, { backgroundColor: tag.bg }]}>
          <Text style={[styles.tagText, { color: tag.fg }]}>{tag.text}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Play ${seg.text}`} hitSlop={10} onPress={onPlay}>
          <Text style={styles.icon}>🔊</Text>
        </Pressable>
      </View>
      {!!seg.parts && (
        <Text style={styles.parts}>
          {seg.parts.map((p) => `${p.hanzi} ${p.jyutping} ${p.gloss}`).join('   +   ')}
        </Text>
      )}
      {!!seg.info?.note && <Text style={styles.note}>{seg.info.note}</Text>}
      {onReview &&
        (onList ? (
          <Text style={[styles.review, { color: colors.correct }]}>✓ On your review list</Text>
        ) : (
          <Pressable accessibilityRole="button" onPress={onReview} hitSlop={8}>
            <Text style={styles.review}>＋ Add to review</Text>
          </Pressable>
        ))}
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
    head: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 10 },
    title: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.text },
    icon: { fontSize: 18 },
    close: { fontSize: 18, fontWeight: '700', color: colors.muted },
    line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 2 },
    word: { alignItems: 'center', paddingHorizontal: 6, paddingTop: 4, paddingBottom: 6, borderRadius: 10, minWidth: 40, maxWidth: 120 },
    wordHz: { fontSize: 24, fontWeight: '700', color: colors.text, lineHeight: 30 },
    // a dotted line under words you haven't learned (the same space is kept under the others)
    unlearned: { borderBottomWidth: 2, borderStyle: 'dotted', borderColor: colors.gold },
    learned: { borderBottomWidth: 2, borderColor: 'transparent' },
    wordJp: { fontSize: 11, color: colors.muted },
    wordEn: { fontSize: 11, color: colors.text, marginTop: 1 },
    particle: { color: colors.muted, fontStyle: 'italic' },
    punct: { fontSize: 24, fontWeight: '700', color: colors.muted, paddingTop: 4 },
    whole: { fontSize: 14, color: colors.muted, fontStyle: 'italic', marginTop: 6, marginHorizontal: 4 },
    detail: { marginTop: 14, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, gap: 8 },
    detailTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    detailHz: { fontSize: 28, fontWeight: '700', color: colors.text },
    detailJp: { fontSize: 13, color: colors.muted },
    detailEn: { fontSize: 15, color: colors.text },
    tag: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    tagText: { fontSize: 11, fontWeight: '800' },
    parts: { fontSize: 13, color: colors.muted, backgroundColor: colors.card, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
    note: { fontSize: 13, lineHeight: 19, color: colors.text },
    review: { fontSize: 14, fontWeight: '700', color: colors.primaryText },
    tip: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 12 },
  }),
);
