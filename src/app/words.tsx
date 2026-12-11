import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ALL_LESSONS, getSentence, Item, sentenceItem, teacherOf, Word } from '@/content';
import { Screen, ScrollArea, SpeakerButton, TargetText } from '@/components/ui';
import { radius } from '@/config/brand';
import { WordStat } from '@/data';
import { REVIEW_LESSON_ID, REVIEW_SIZE } from '@/engine/buildLesson';
import { countStates, myWords, RightCount, STRONG_DAYS, STRONG_SESSIONS, UnitWords, WordState } from '@/engine/words';
import { lang } from '@/languages';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, Palette, useColors } from '@/state/theme';

/**
 * My Words: every word the course teaches, coloured by how well you know it, so there's something to
 * turn green. Opened from You. Tap a word for its card: hear it, see it in a sentence, practise it.
 */

type Display = 'target' | 'both' | 'roman' | 'english';
/** What the words show; the sounds are named for the language (Jyutping, Romaji) */
const displayLabel = (d: Display) => (d === 'target' ? 'Characters' : d === 'both' ? `Both` : d === 'roman' ? lang().romanName : 'English');
const NEXT_DISPLAY: Record<Display, Display> = { target: 'both', both: 'roman', roman: 'english', english: 'target' };

const STATE_LABEL: Record<WordState, string> = {
  strong: 'Strong',
  growing: 'Getting there',
  new: 'Introduced',
  review: 'Needs practice',
  unseen: 'Not met yet',
};
const STATE_ORDER: WordState[] = ['strong', 'growing', 'new', 'review', 'unseen'];

/** Fill and ink for each state, in the light and dark themes */
function stateColors(c: Palette): Record<WordState, { bg: string; ink: string }> {
  const dark = c.scheme === 'dark';
  return {
    strong: { bg: c.correct, ink: '#fff' },
    growing: dark ? { bg: '#24533A', ink: '#CFF0DA' } : { bg: '#BFE5C9', ink: '#1F5B37' },
    new: dark ? { bg: '#4A3C12', ink: '#F6DE95' } : { bg: '#FCE9A8', ink: '#6B4E00' },
    // the words to act on: bright, so they stand out from the rest
    review: dark ? { bg: '#D9622A', ink: '#fff' } : { bg: '#D45A1E', ink: '#fff' },
    unseen: dark ? { bg: '#2C393E', ink: '#7D8D92' } : { bg: '#EEE8DF', ink: '#9A9187' },
  };
}

/** The first course sentence that uses a word, to show it in context */
function exampleFor(wordId: string): Item | undefined {
  for (const l of ALL_LESSONS) {
    for (const id of l.sentences) {
      const s = getSentence(id);
      if (s.tokens.includes(wordId)) return sentenceItem(s);
    }
  }
  return undefined;
}

function lastSeen(iso?: string): string {
  if (!iso) return '';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 14 ? `${days} days ago` : days < 60 ? `${Math.round(days / 7)} weeks ago` : `${Math.round(days / 30)} months ago`;
}

export default function WordsScreen() {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const { progress } = useApp();
  const [display, setDisplay] = useState<Display>('target');
  // one big wall of every word, or grouped by unit
  const [wall, setWall] = useState(false);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  // tap a colour in the key to see just those words
  const [only, setOnly] = useState<WordState | null>(null);
  const router = useRouter();
  const [chosen, setChosen] = useState<{ word: Word; state: WordState; stat?: WordStat; count: RightCount; unitNo: number } | null>(null);
  const units = useMemo(() => myWords(progress), [progress]);
  const counts = countStates(units);
  const met = counts.total - counts.unseen;
  const palette = stateColors(colors);

  const q = query.trim().toLowerCase();
  const matches = (w: Word) => !q || w.target.includes(q) || w.roman.toLowerCase().includes(q) || w.english.toLowerCase().includes(q) || (w.reading ?? '').includes(q);
  // units you've started are open; the next one shows what's coming; later ones are folded away
  const firstUnstarted = units.findIndex((u) => u.words.every((w) => w.state === 'unseen'));
  const isOpen = (u: UnitWords, i: number) => !!q || !!only || (open[u.unit.id] ?? (firstUnstarted < 0 || i <= firstUnstarted));
  const show = (w: UnitWords['words'][number]) => matches(w.word) && (!only || w.state === only);
  const chip = ({ word, state, stat, count }: UnitWords['words'][number], unitNo: number) => (
    <Pressable
      key={word.id}
      accessibilityRole="button"
      accessibilityLabel={`${word.target}, ${word.english}, ${STATE_LABEL[state]}`}
      onPress={() => setChosen({ word, state, stat, count, unitNo })}
      style={({ pressed }) => [styles.chip, display === 'both' && styles.chipBoth, { backgroundColor: palette[state].bg }, pressed && { transform: [{ scale: 0.96 }] }]}
    >
      {display === 'both' ? (
        <>
          <Text style={[styles.chipTarget, { color: palette[state].ink }]} numberOfLines={1}>
            {word.target}
          </Text>
          <Text style={[styles.chipRoman, { color: palette[state].ink }]} numberOfLines={1}>
            {word.roman}
          </Text>
        </>
      ) : (
        <Text style={[display === 'target' ? styles.chipTarget : styles.chipText, { color: palette[state].ink }]} numberOfLines={1}>
          {display === 'target' ? word.target : display === 'roman' ? word.roman : word.english}
        </Text>
      )}
    </Pressable>
  );
  const toPractise = units.flatMap((u) => u.words.filter((w) => w.state === 'review').map((w) => w.word.id));
  // the filtered words to practise: mistakes as listed; yellow and light green ones practised longest ago first
  const filtered =
    only === 'review'
      ? toPractise
      : only === 'new' || only === 'growing'
        ? units
            .flatMap((u) => u.words.filter((w) => w.state === only))
            .sort((a, b) => (a.stat?.lastSeenAt ?? '').localeCompare(b.stat?.lastSeenAt ?? ''))
            .map((w) => w.word.id)
        : [];

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My Words</Text>
          <Text style={styles.muted}>Turn your words green</Text>
        </View>
      </View>
      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 14 }} keyboardShouldPersistTaps="handled">
        <View style={styles.card} accessible accessibilityLabel={`${met} of ${counts.total} words met, ${counts.strong} strong`}>
          <View style={styles.statsRow}>
            <Stat label="Met" value={met} />
            <View style={styles.statDivider} />
            <Stat label="Strong" value={counts.strong} color={colors.correct} />
            <View style={styles.statDivider} />
            <Stat label="Total words" value={counts.total} />
          </View>
          <View style={styles.barRow}>
            <View style={styles.bar}>
              {STATE_ORDER.filter((s) => s !== 'unseen').map((s) => (counts[s] ? <View key={s} style={{ flex: counts[s], backgroundColor: palette[s].bg }} /> : null))}
              {counts.unseen ? <View style={{ flex: counts.unseen }} /> : null}
            </View>
            <Text style={styles.pct}>{counts.total ? Math.round((100 * counts.strong) / counts.total) : 0}%</Text>
          </View>
          <View style={styles.legend}>
            {STATE_ORDER.map((s) => (
              <Pressable
                key={s}
                accessibilityRole="button"
                accessibilityState={{ selected: only === s, disabled: !counts[s] }}
                accessibilityLabel={`${STATE_LABEL[s]}, ${counts[s]} words. ${only === s ? 'Show all words' : 'Show only these'}`}
                disabled={!counts[s]}
                onPress={() => setOnly(only === s ? null : s)}
                style={[styles.legendItem, only === s && { borderColor: palette[s].bg, backgroundColor: `${palette[s].bg}22` }, !counts[s] && { opacity: 0.5 }]}
              >
                <View style={[styles.dot, { backgroundColor: palette[s].bg }]} />
                <Text style={[styles.legendText, only === s && { color: colors.text, fontWeight: '700' }]}>
                  {STATE_LABEL[s]} {counts[s]}
                </Text>
              </Pressable>
            ))}
          </View>
          {toPractise.length > 0 && only !== 'review' && (
            <Pressable accessibilityRole="button" onPress={() => setOnly('review')} hitSlop={6}>
              <Text style={[styles.link, { color: palette.review.bg }]}>
                {toPractise.length} word{toPractise.length === 1 ? '' : 's'} need{toPractise.length === 1 ? 's' : ''} practice: show {toPractise.length === 1 ? 'it' : 'them'} ›
              </Text>
            </Pressable>
          )}
        </View>

        {only && (
          <View style={[styles.filterBar, { borderColor: palette[only].bg }]}>
            <Text style={[styles.filterText, { flex: 1 }]}>
              Showing {STATE_LABEL[only].toLowerCase()} only
            </Text>
            <Pressable accessibilityRole="button" onPress={() => setOnly(null)} hitSlop={8}>
              <Text style={styles.link}>Show all</Text>
            </Pressable>
          </View>
        )}
        {only && filtered.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Practise ${Math.min(filtered.length, REVIEW_SIZE)} of these words`}
            onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: REVIEW_LESSON_ID, words: filtered.slice(0, REVIEW_SIZE).join(',') } })}
            style={({ pressed }) => [styles.practise, { backgroundColor: only === 'review' ? palette.review.bg : colors.correct }, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.practiseText}>
              {filtered.length > REVIEW_SIZE ? `Practise ${REVIEW_SIZE} of these` : `Practise ${filtered.length === 1 ? 'it' : `these ${filtered.length}`}`}
            </Text>
          </Pressable>
        )}

        <View style={styles.tools}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search words…"
            placeholderTextColor={colors.muted}
            style={styles.search}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Search words"
          />
          <Pressable accessibilityRole="button" accessibilityLabel={`Showing ${displayLabel(display)}. Change`} onPress={() => setDisplay(NEXT_DISPLAY[display])} style={({ pressed }) => [styles.display, pressed && { opacity: 0.8 }]}>
            <Text style={styles.displayText}>{displayLabel(display)} ⇄</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={wall ? 'Showing every word together. Group by unit' : 'Grouped by unit. Show every word together'}
            onPress={() => setWall(!wall)}
            style={({ pressed }) => [styles.display, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.displayText}>{wall ? 'Units' : 'All'}</Text>
          </Pressable>
        </View>

        {wall ? (
          <View style={styles.grid}>{units.flatMap((u) => u.words.filter(show).map((w) => chip(w, u.no)))}</View>
        ) : (
          units.map((u, i) => {
            const shown = u.words.filter(show);
            if ((q || only) && !shown.length) return null;
            const strong = u.words.filter((w) => w.state === 'strong').length;
            const expanded = isOpen(u, i);
            return (
              <View key={u.unit.id} style={{ gap: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  accessibilityLabel={`Unit ${u.no}, ${u.unit.title}, ${strong} of ${u.words.length} strong`}
                  onPress={() => setOpen((o) => ({ ...o, [u.unit.id]: !expanded }))}
                  style={styles.unitHead}
                >
                  <Text style={styles.unitTitle} numberOfLines={1}>
                    Unit {u.no} · {u.unit.title}
                  </Text>
                  <Text style={styles.muted}>
                    {strong}/{u.words.length} strong {expanded ? '▾' : '▸'}
                  </Text>
                </Pressable>
                {expanded && <View style={styles.grid}>{shown.map((w) => chip(w, u.no))}</View>}
              </View>
            );
          })
        )}
      </ScrollArea>
      <WordCard chosen={chosen} onClose={() => setChosen(null)} palette={palette} />
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

function WordCard({ chosen, onClose, palette }: { chosen: { word: Word; state: WordState; stat?: WordStat; count: RightCount; unitNo: number } | null; onClose: () => void; palette: ReturnType<typeof stateColors> }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  if (!chosen) return null;
  const { word, state, stat, count, unitNo } = chosen;
  const { sessions, days } = count;
  const knownWell = sessions >= STRONG_SESSIONS && days >= STRONG_DAYS;
  const example = exampleFor(word.id);
  const canPractise = state !== 'unseen';
  const strength =
    state === 'strong'
      ? `Strong: right in ${sessions} practice sessions, on ${days} different days`
      : state === 'review'
        ? 'You slipped up on this recently: practise it to clear it'
        : state === 'growing' && knownWell
          ? 'You know this, but slipped up recently: practise it to make it strong again'
          : state === 'unseen'
          ? 'You’ll meet this in a lesson'
          : sessions < STRONG_SESSIONS
            ? `Right in ${sessions} of ${STRONG_SESSIONS} practice sessions needed${days < STRONG_DAYS ? ', on at least 2 different days' : ''}`
            : 'Get it right again on another day to make it strong';
  return (
    <Modal transparent animationType="slide" visible onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.sheetHead}>
          <View style={[styles.pill, { backgroundColor: palette[state].bg }]}>
            <Text style={[styles.pillText, { color: palette[state].ink }]}>{STATE_LABEL[state]}</Text>
          </View>
          <Text style={styles.muted}>Unit {unitNo}</Text>
        </View>
        <View style={styles.wordRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <TargetText target={word.target} roman={word.roman} size="lg" align="left" tight />
            <Text style={styles.english}>{word.english}</Text>
          </View>
          <SpeakerButton text={word.target} who={teacherOf(word.target)} label={`Play ${word.target}`} tint={colors.primaryText} style={styles.speaker} />
        </View>
        {example && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>In a sentence</Text>
            <View style={styles.wordRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <TargetText target={example.target} roman={example.roman} size="sm" align="left" tight />
                <Text style={styles.muted}>{example.english}</Text>
              </View>
              <SpeakerButton text={example.target} who={teacherOf(example.target)} label="Play the sentence" tint={colors.primaryText} style={styles.speakerSmall} />
            </View>
          </View>
        )}
        <View style={styles.section}>
          <Text style={styles.strength}>{strength}</Text>
          {!!stat?.seen && (
            <Text style={styles.muted}>
              Right {stat.correct} · wrong {stat.wrong} · last seen {lastSeen(stat.lastSeenAt)}
            </Text>
          )}
          <View style={styles.days}>
            {Array.from({ length: STRONG_SESSIONS }, (_, i) => (
              <View key={i} style={[styles.day, { backgroundColor: i < sessions ? palette.strong.bg : palette.unseen.bg }]} />
            ))}
          </View>
        </View>
        {canPractise && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onClose();
              router.push({ pathname: '/lesson/[id]', params: { id: REVIEW_LESSON_ID, words: word.id } });
            }}
            style={({ pressed }) => [styles.practise, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.practiseText}>Practise this word</Text>
          </Pressable>
        )}
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    title: { fontSize: 24, fontWeight: '800', color: colors.text },
    muted: { fontSize: 13, color: colors.muted },
    card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 14, gap: 12 },
    statsRow: { flexDirection: 'row', alignItems: 'center' },
    stat: { flex: 1, alignItems: 'center', gap: 2 },
    statLabel: { fontSize: 13, color: colors.muted, fontWeight: '600' },
    statValue: { fontSize: 28, fontWeight: '900', color: colors.text },
    statDivider: { width: 1, alignSelf: 'stretch', backgroundColor: colors.border },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    bar: { flex: 1, flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: colors.scheme === 'dark' ? '#2C393E' : '#EEE8DF' },
    pct: { fontSize: 14, fontWeight: '800', color: colors.text, minWidth: 36, textAlign: 'right' },
    legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1.5, borderColor: 'transparent', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
    link: { fontSize: 14, fontWeight: '700', color: colors.primaryText },
    filterBar: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 2, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.card },
    filterText: { fontSize: 14, fontWeight: '700', color: colors.text },
    dot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: colors.muted },
    tools: { flexDirection: 'row', gap: 8 },
    search: { flex: 1, minWidth: 0, width: 0, minHeight: 44, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: 14, fontSize: 16, color: colors.text },
    display: { flexShrink: 0, minHeight: 44, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: 12, justifyContent: 'center' },
    displayText: { fontSize: 14, fontWeight: '700', color: colors.text },
    unitHead: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
    unitTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.text },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    chip: { minWidth: 64, minHeight: 44, paddingHorizontal: 12, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', maxWidth: '100%' },
    chipTarget: { fontSize: 19, fontWeight: '700' },
    chipText: { fontSize: 14, fontWeight: '700' },
    chipBoth: { paddingVertical: 5, gap: 0 },
    chipRoman: { fontSize: 11, fontWeight: '600', opacity: 0.85 },
    scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
    sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 20, paddingBottom: 32, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' },
    handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.border, marginTop: -8 },
    sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    pill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
    pillText: { fontSize: 13, fontWeight: '800' },
    wordRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    english: { fontSize: 20, fontWeight: '800', color: colors.text },
    speaker: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primarySoft },
    speakerSmall: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft },
    section: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, gap: 6 },
    sectionLabel: { fontSize: 13, color: colors.muted, fontWeight: '600' },
    strength: { fontSize: 15, fontWeight: '700', color: colors.text },
    days: { flexDirection: 'row', gap: 6, marginTop: 2 },
    day: { flex: 1, height: 8, borderRadius: 4 },
    practise: { backgroundColor: colors.primary, borderRadius: radius.md, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
    practiseText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  }),
);
