import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius } from '@/config/brand';
import { ChevronDownIcon } from '@/components/LineIcons';
import { LANGUAGES, LanguageId } from '@/languages';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * The language you're learning, as a dropdown: tap to open the list, pick one to switch. Each language
 * keeps its own progress and settings, so switching back finds everything where you left it.
 */
export function LanguagePicker() {
  const styles = useStyles();
  const colors = useColors();
  const { language, switchLanguage } = useApp();
  const [open, setOpen] = useState(false);
  const current = LANGUAGES[language];
  const options = (Object.keys(LANGUAGES) as LanguageId[]).map((id) => LANGUAGES[id]);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Learning ${current.name}. Change language`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
      >
        <Text style={styles.label}>Learning</Text>
        <View style={{ flex: 1 }} />
        <Text style={styles.name}>{current.name}</Text>
        <Text style={styles.native}>{current.nativeName}</Text>
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <ChevronDownIcon color={colors.muted} />
        </View>
      </Pressable>
      {open && (
        <View accessibilityRole="radiogroup" style={styles.list}>
          {options.map((l) => {
            const on = l.id === language;
            return (
              <Pressable
                key={l.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${l.name}${l.draft ? ', draft course for testing' : ''}`}
                onPress={() => {
                  setOpen(false);
                  switchLanguage(l.id);
                }}
                style={({ pressed }) => [styles.option, on && { borderColor: colors.primary, backgroundColor: `${colors.primary}1F` }, pressed && { opacity: 0.8 }]}
              >
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={styles.name}>
                    {l.name} <Text style={styles.native}>{l.nativeName}</Text>
                  </Text>
                  <Text style={styles.muted}>{l.draft ? 'Draft course, still being checked' : l.tagline}</Text>
                </View>
                {l.draft && (
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>Draft</Text>
                  </View>
                )}
                {on && <Text style={[styles.name, { color: colors.primaryText }]}>✓</Text>}
              </Pressable>
            );
          })}
          <Text style={styles.muted}>Each language keeps its own progress.</Text>
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    card: { backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 4 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
    label: { fontSize: 15, fontWeight: '700', color: colors.muted },
    name: { fontSize: 16, fontWeight: '800', color: colors.text },
    native: { fontSize: 15, fontWeight: '500', color: colors.muted },
    list: { gap: 8, paddingBottom: 12 },
    option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 8 },
    muted: { fontSize: 13, color: colors.muted },
    tag: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: `${colors.gold}33` },
    tagText: { fontSize: 12, fontWeight: '800', color: colors.gold },
  }),
);
