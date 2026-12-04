import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { radius } from '@/config/brand';
import { LANGUAGES, LanguageId } from '@/languages';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * The languages to choose from; picking one switches to it. Each language keeps its own progress and settings, so
 * switching back finds everything where you left it.
 */
function LanguageOptions({ onPicked, returnTo }: { onPicked: () => void; returnTo?: string }) {
  const styles = useStyles();
  const colors = useColors();
  const { language, switchLanguage } = useApp();
  const options = (Object.keys(LANGUAGES) as LanguageId[]).map((id) => LANGUAGES[id]);
  return (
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
              onPicked();
              switchLanguage(l.id, returnTo);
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
  );
}

/** The language you're learning: the list as a sheet over the page, opened from the You page's header */
export function LanguageSheet({ visible, onClose, returnTo }: { visible: boolean; onClose: () => void; /** where to come back to once the language has loaded */ returnTo?: string }) {
  const styles = useStyles();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.shade} accessibilityLabel="Close" onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}} accessible={false}>
          <Text style={styles.sheetTitle} accessibilityRole="header">
            Learning
          </Text>
          <LanguageOptions onPicked={onClose} returnTo={returnTo} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    name: { fontSize: 16, fontWeight: '800', color: colors.text },
    native: { fontSize: 15, fontWeight: '500', color: colors.muted },
    list: { gap: 8, paddingBottom: 12 },
    option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 8 },
    muted: { fontSize: 13, color: colors.muted },
    tag: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: `${colors.gold}33` },
    shade: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', padding: 20 },
    sheet: { alignSelf: 'center', width: '100%', maxWidth: 440, backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, gap: 8 },
    sheetTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 4 },
    tagText: { fontSize: 12, fontWeight: '800', color: colors.gold },
  }),
);
