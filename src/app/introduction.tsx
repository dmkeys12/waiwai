import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { Button, Furigana, Screen, ScrollArea, SpeakerButton } from '@/components/ui';
import { radius } from '@/config/brand';
import { introduction, IntroLine } from '@/content';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

const TOPIC_LABEL: Record<IntroLine['topic'], string> = {
  name: 'Your name',
  country: 'Where you’re from',
  place: 'Where you live',
  job: 'What you do',
};

/** Your own self-introduction in Cantonese, built from "About you" in Settings */
export default function IntroductionScreen() {
  const styles = useStyles();
  const goBack = useGoBack();
  const router = useRouter();
  const { settings, speak } = useApp();
  const lines = introduction(settings.aboutYou);
  const greeting = lang().greetings.everyone;
  const usesDefaults = lines.some((l) => l.isDefault);

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} hitSlop={12}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>My introduction</Text>
      </View>
      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 14 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.hint}>Listen to each line, then say it out loud. This is how you’d introduce yourself in {lang().place}.</Text>

        <Line target={greeting.target} roman={greeting.roman} english={greeting.english} />
        {lines.map((l) => (
          <Line
            key={l.topic}
            label={TOPIC_LABEL[l.topic]}
            target={l.target}
            roman={l.roman}
            english={l.english}
            example={l.isDefault}
          />
        ))}

        <Button
          label="🔊 Play it all"
          onPress={() => speak(greeting.target + lines.map((l) => l.target).join(''))}
        />
        {usesDefaults && (
          <View style={styles.note}>
            <Text style={styles.noteText}>
              Lines marked “example” use the app’s sample answers. Add your own in Settings › About you to make it yours.
            </Text>
          </View>
        )}
        <Button label="Edit About you" variant="secondary" onPress={() => (router.canGoBack() ? goBack() : router.replace('/settings'))} />
        <Text style={styles.draft}>Draft content: still to be checked by a native speaker.</Text>
      </ScrollArea>
    </Screen>
  );
}

function Line({ label, target, roman, english, example }: { label?: string; target: string; roman: string; english: string; example?: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={styles.card}>
      <View style={{ flex: 1, gap: 2 }}>
        {label && (
          <Text style={styles.label}>
            {label}
            {example ? ' · example' : ''}
          </Text>
        )}
        {lang().script.furigana ? (
          <Furigana target={target} roman={roman} size={26} color={colors.text} rubyColor={colors.muted} align="left" />
        ) : (
          <Text style={styles.target}>{target}</Text>
        )}
        <Text style={styles.roman}>{roman}</Text>
        <Text style={styles.english}>{english}</Text>
      </View>
      <SpeakerButton text={target} label={`Play: ${target}`} />
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    title: { fontSize: 22, fontWeight: '800', color: colors.text },
    hint: { fontSize: 15, lineHeight: 21, color: colors.muted },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 14,
    },
    label: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, color: colors.muted, textTransform: 'uppercase' },
    target: { fontSize: 26, fontWeight: '600', color: colors.text },
    roman: { fontSize: 15, color: colors.muted },
    english: { fontSize: 15, color: colors.muted, fontStyle: 'italic' },
    note: { backgroundColor: colors.noteBg, borderRadius: radius.md, padding: 12 },
    noteText: { fontSize: 14, lineHeight: 20, color: colors.text },
    draft: { fontSize: 12, color: colors.muted, textAlign: 'center' },
  }),
);
