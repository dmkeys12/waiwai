import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { getWord, hasWord } from '@/content';
import { ROLE_NAMES, type Role } from '@/content/roles';
import { lang } from '@/languages';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

const PARTS: { role: Role; label: string; hint: string }[] = [
  { role: 'doing', label: ROLE_NAMES.doing, hint: 'the action' },
  { role: 'who', label: ROLE_NAMES.who, hint: 'who does it' },
  { role: 'count', label: ROLE_NAMES.count, hint: 'numbers and counters' },
  { role: 'thing', label: ROLE_NAMES.thing, hint: 'food, places, people, things' },
  { role: 'time', label: ROLE_NAMES.time, hint: 'when, and how often' },
  { role: 'not', label: ROLE_NAMES.not, hint: 'not, no, not yet' },
];

/** A few of the language's words for a part, as an example (要, 食, 去) */
function examples(role: Role): string {
  const ids = lang().roles[role] ?? [];
  // Japanese “not” is an ending, not a word of its own
  if (role === 'not' && !ids.length && lang().roles.notEnding) return '〜ません 〜ない';
  return ids
    .filter(hasWord)
    .slice(0, 3)
    .map((id) => getWord(id).target)
    .join(' ');
}

/**
 * Colouring the parts of sentences: on or off, and each part on its own. Also the key to what each colour means.
 * In Settings, and in a lesson behind the colour button (ColourPartsButton).
 */
export function ColourPartsSettings() {
  const styles = useStyles();
  const colors = useColors();
  const { settings, updateSettings } = useApp();
  const on = settings.colourParts !== false;
  const plain = settings.plainParts ?? [];
  const setPart = (role: Role, show: boolean) => updateSettings({ plainParts: show ? plain.filter((r) => r !== role) : [...plain, role] });
  return (
    <View style={{ gap: 4 }}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Colour the parts of sentences</Text>
          <Text style={styles.hint}>Helps you see where each part starts and ends: in the sentence, its sounds and its English.</Text>
        </View>
        <Switch
          accessibilityLabel="Colour the parts of sentences"
          value={on}
          onValueChange={(v) => updateSettings({ colourParts: v })}
          trackColor={{ true: colors.primary, false: colors.locked }}
          thumbColor="#fff"
        />
      </View>
      {PARTS.map(({ role, label, hint }) => {
        const shown = on && !plain.includes(role);
        const ink = colors.roles[role];
        return (
          <View key={role} style={[styles.row, styles.partRow, !on && { opacity: 0.45 }]}>
            <View style={[styles.swatch, { backgroundColor: shown ? ink : 'transparent', borderColor: ink }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.partLabel, { color: shown ? ink : colors.muted }]}>
                {label} <Text style={styles.partExample}>{examples(role)}</Text>
              </Text>
              <Text style={styles.hint}>{hint}</Text>
            </View>
            <Switch
              accessibilityLabel={`Colour ${label.toLowerCase()}`}
              disabled={!on}
              value={shown}
              onValueChange={(v) => setPart(role, v)}
              trackColor={{ true: ink, false: colors.locked }}
              thumbColor="#fff"
            />
          </View>
        );
      })}
      <View style={[styles.row, styles.fadeRow, !on && { opacity: 0.45 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Fade colours as you practise</Text>
          <Text style={styles.hint}>
            In a lesson, new words and sentences are fully coloured; when you practise them, only the action and the part
            you’re working on are.
          </Text>
        </View>
        <Switch
          accessibilityLabel="Fade colours as you practise"
          disabled={!on}
          value={!!settings.fadeColours}
          onValueChange={(v) => updateSettings({ fadeColours: v })}
          trackColor={{ true: colors.primary, false: colors.locked }}
          thumbColor="#fff"
        />
      </View>
    </View>
  );
}

/** A round button with four coloured dots that opens the colour settings in a sheet, for a lesson's top bar */
export function ColourPartsButton({ style }: { style?: object }) {
  const styles = useStyles();
  const colors = useColors();
  const { settings } = useApp();
  const [open, setOpen] = useState(false);
  const on = settings.colourParts !== false;
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Sentence colours" hitSlop={4} onPress={() => setOpen(true)} style={style}>
        <View style={styles.dots}>
          {PARTS.map(({ role }) => (
            <View key={role} style={[styles.dot, { backgroundColor: on && !(settings.plainParts ?? []).includes(role) ? colors.roles[role] : colors.locked }]} />
          ))}
        </View>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Close sentence colours" onPress={() => setOpen(false)} />
          <View style={styles.sheet} accessibilityViewIsModal>
            <View style={styles.head}>
              <Text style={styles.title}>Sentence colours</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} onPress={() => setOpen(false)}>
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>
            <ColourPartsSettings />
          </View>
        </View>
      </Modal>
    </>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
    partRow: { paddingLeft: 4 },
    fadeRow: { marginTop: 10, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    label: { fontSize: 16, fontWeight: '700', color: colors.text },
    hint: { fontSize: 13, color: colors.muted, marginTop: 2 },
    partLabel: { fontSize: 16, fontWeight: '800' },
    partExample: { fontSize: 15, fontWeight: '600' },
    swatch: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
    dots: { width: 18, height: 18, flexDirection: 'row', flexWrap: 'wrap', gap: 2, alignContent: 'center', justifyContent: 'center' },
    dot: { width: 8, height: 8, borderRadius: 4 },
    backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 28,
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
    },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    title: { fontSize: 18, fontWeight: '800', color: colors.text },
    close: { fontSize: 18, fontWeight: '800', color: colors.muted },
  }),
);
