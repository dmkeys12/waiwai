import { useEffect, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { radius } from '@/config/brand';
import type { Section } from '@/content/types';
import { makeStyles, useColors } from '@/state/theme';
import { IconArt } from './IconArt';
import { mix, solid, textOn } from './learn/colour';
import { LevelBadge } from './LevelBadge';
import { ChevronDownIcon } from './LineIcons';
import { SectionBadge } from './SectionBadge';

/**
 * Learn's section menu: one bar in the section's colour ("🍜 Section 2 of 5 · Everyday life · 8/16 ▾").
 * Tapping it slides up a sheet listing every section with its progress, grouped under the badge level
 * each belongs to (A1.1, A1.2, A2.1…), so the menu stays one row however big the course grows.
 */

export interface SectionProgress {
  section: Section;
  done: number;
  total: number;
  /** Listening and Speaking challenges passed (🏅) */
  mastered?: boolean;
}

/** A badge level and its sections, for the headings in the list */
export interface LevelGroup {
  id: string;
  label: string;
  name: string;
  color: string;
  progress: number;
  earned: boolean;
  sectionIds: string[];
}

export function SectionPicker({
  items,
  levels,
  currentId,
  onPick,
}: {
  items: SectionProgress[];
  levels: LevelGroup[];
  currentId: string;
  onPick: (id: string) => void;
}) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  // the bar's icon and title fade across to a newly picked section
  const [fade] = useState(() => new Animated.Value(1));
  useEffect(() => {
    fade.setValue(0.2);
    Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [currentId, fade]);
  const index = Math.max(0, items.findIndex((i) => i.section.id === currentId));
  const cur = items[index];
  if (!cur) return null;
  const complete = cur.total > 0 && cur.done === cur.total;
  // the list grouped under each badge level (sections in no level, if any, go at the end)
  const grouped = levels
    .map((l) => ({ level: l as LevelGroup | null, items: items.filter((it) => l.sectionIds.includes(it.section.id)) }))
    .filter((g) => g.items.length);
  const loose = items.filter((it) => !levels.some((l) => l.sectionIds.includes(it.section.id)));
  if (loose.length) grouped.push({ level: null, items: loose });
  return (
    <>
      {/* filled with the section's colour; the whole bar opens the list */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Section ${index + 1} of ${items.length}, ${cur.section.title}, ${cur.done} of ${cur.total} lessons done. Choose a section`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.bar, { backgroundColor: solid(cur.section.color) }, pressed && { transform: [{ scale: 0.985 }] }]}
      >
        <Animated.View style={{ opacity: fade }}>
          <IconArt id={cur.section.id} emoji={cur.section.icon} size={24} />
        </Animated.View>
        <Animated.View style={{ flex: 1, opacity: fade }}>
          <Text style={styles.barSmall}>
            Section {index + 1} of {items.length}
            {cur.mastered ? '  🏅' : ''}
          </Text>
          <Text style={styles.barTitle} numberOfLines={1}>
            {cur.section.title}
            {complete ? ' · ✓ done' : cur.done > 0 ? ` · ${cur.done}/${cur.total}` : ''}
          </Text>
        </Animated.View>
        <ChevronDownIcon color="#FFFFFF" />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close" onPress={() => setOpen(false)} />
          <View style={styles.sheet} accessibilityViewIsModal>
            <View style={styles.handle} />
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Choose a section</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={() => setOpen(false)}>
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
              {grouped.map((g) => (
                <View key={g.level?.id ?? 'more'} style={{ marginBottom: 6 }}>
                  {g.level && (
                    <View style={styles.levelHead}>
                      <LevelBadge label={g.level.label} color={g.level.color} progress={g.level.progress} earned={g.level.earned} size="xs" />
                      <Text style={[styles.levelTitle, { color: g.level.color }]} numberOfLines={1}>
                        {g.level.label} · {g.level.name}
                      </Text>
                      <Text style={[styles.levelPct, { color: g.level.color }]}>{g.level.earned ? '✓' : `${Math.round(g.level.progress * 100)}%`}</Text>
                    </View>
                  )}
                  {g.items.map((it) => (
                    <SectionRow
                      key={it.section.id}
                      item={it}
                      number={items.indexOf(it) + 1}
                      active={it.section.id === currentId}
                      onPress={() => {
                        setOpen(false);
                        onPick(it.section.id);
                      }}
                    />
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

function SectionRow({ item, number, active, onPress }: { item: SectionProgress; number: number; active: boolean; onPress: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { section, done, total } = item;
  const complete = total > 0 && done === total;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`Section ${number}, ${section.title}, ${done} of ${total} lessons done${item.mastered ? ', mastered' : ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, active && { backgroundColor: `${section.color}22`, borderColor: section.color }, pressed && { opacity: 0.85 }]}
    >
      <SectionBadge icon={section.icon} artId={section.id} color={section.color} complete={complete} mastered={item.mastered} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.rowTitle, active && { color: textOn(section.color, mix(section.color, colors.card, 0.14)) }]} numberOfLines={1}>
          {number} · {section.title}
        </Text>
        <Text style={styles.rowDesc} numberOfLines={1}>
          {section.description}
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${total ? (done / total) * 100 : 0}%`, backgroundColor: section.color }]} />
        </View>
      </View>
      <Text style={[styles.rowCount, complete && { color: colors.correct }]}>
        {complete ? '✓' : `${done}/${total}`}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    levelHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 4 },
    levelTitle: { flex: 1, fontSize: 14, fontWeight: '900', letterSpacing: 0.3 },
    levelPct: { fontSize: 13, fontWeight: '800' },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      paddingVertical: 10,
      paddingHorizontal: 14,
      marginTop: 6,
    },
    barSmall: { fontSize: 12, fontWeight: '600', color: 'rgba(255, 255, 255, 0.92)' },
    barTitle: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
    backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      paddingHorizontal: 14,
      maxHeight: '80%',
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
    },
    handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginTop: 8 },
    sheetHead: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    sheetTitle: { flex: 1, fontSize: 17, fontWeight: '800', color: colors.text },
    close: { fontSize: 18, fontWeight: '700', color: colors.muted },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 10,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: 'transparent',
      marginBottom: 4,
    },
    rowTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
    rowDesc: { fontSize: 12, color: colors.muted },
    track: { height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden', marginTop: 3 },
    fill: { height: '100%', borderRadius: 3 },
    rowCount: { fontSize: 13, fontWeight: '800', color: colors.muted, minWidth: 36, textAlign: 'right' },
  }),
);
