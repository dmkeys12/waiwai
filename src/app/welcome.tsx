import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { lang } from '@/languages';
import { IconArt } from '@/components/IconArt';
import { Mascot } from '@/components/Mascot';
import { Button, TargetText, Screen, ScrollArea, SpeakerButton } from '@/components/ui';
import { APP_NAME, radius } from '@/config/brand';
import { COUNTRIES } from '@/content';
import type { LearningGoal } from '@/data';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/** Why people learn: each with one of the app's own drawn icons */
const GOALS: { id: LearningGoal; label: string; hint: string; art: string; emoji: string }[] = [
  { id: 'travel', label: 'Travel', get hint() {
      return `Visiting ${lang().visitPlace}`;
    }, art: 'u9-l2', emoji: '✈️' },
  { id: 'family', label: 'Family', hint: 'Talking with family or a partner’s family', art: 'u5-l1', emoji: '👪' },
  {
    id: 'living',
    get label() {
      return `Living in ${lang().place}`;
    }, hint: 'Getting by day to day', art: 's4', emoji: '🏠' },
  { id: 'work', label: 'Work', hint: 'Colleagues and clients', art: 'u15-l5', emoji: '🏢' },
  { id: 'fun', label: 'Just for fun', hint: 'Films, music, food, curiosity', art: 's5', emoji: '🎉' },
];

/**
 * The first-run welcome: three short steps before Learn, shown once to a new learner.
 * 1. Meet WaiWai (and hear her say hello)
 * 2. Why are you learning? (she mentions it now and then)
 * 3. Your name and where you're from, optional: they're used in your own introduction and in Chat
 * Every step can be skipped, and it's all changeable later in Settings › About you.
 */
export default function Welcome() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { settings, updateSettings } = useApp();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<LearningGoal | undefined>(settings.learningGoal);
  const [name, setName] = useState(settings.aboutYou.name);
  const [countryId, setCountryId] = useState<string | null>(settings.aboutYou.countryId);

  const finish = () => {
    updateSettings({
      onboarded: true,
      learningGoal: goal,
      aboutYou: { ...settings.aboutYou, name: name.trim(), countryId },
    });
    router.replace('/');
  };

  return (
    <Screen>
      <View style={styles.top}>
        <View style={styles.dots} accessibilityLabel={`Step ${step + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dot, i === step && { backgroundColor: colors.primary, width: 22 }]} />
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Skip the welcome" onPress={finish} hitSlop={10}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      {step === 0 && (
        <ScrollArea contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center' }}>
            <Mascot mood="cheer" size={170} />
          </View>
          <View style={styles.hello}>
            <TargetText target={lang().greetings.hello.target} roman={lang().greetings.hello.roman} size="lg" />
            <SpeakerButton text={lang().greetings.hello.target} label="Hear WaiWai say hello" />
          </View>
          <Text style={styles.big}>I’m {APP_NAME}!</Text>
          <Text style={styles.sub}>{lang().tagline}.</Text>
          <Text style={styles.body1}>
            Short lessons, real {lang().place} conversations in World, and chats with friends. I’ll cheer you on, and remind you when words need
            practice.
          </Text>
          <Button label="Nice to meet you!" onPress={() => setStep(1)} />
        </ScrollArea>
      )}

      {step === 1 && (
        <ScrollArea contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <Text style={styles.big}>Why are you learning {lang().name}?</Text>
          <Text style={styles.sub}>Pick the one that fits best.</Text>
          <View style={{ gap: 8 }}>
            {GOALS.map((g) => {
              const on = goal === g.id;
              return (
                <Pressable
                  key={g.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${g.label}. ${g.hint}`}
                  onPress={() => setGoal(g.id)}
                  style={({ pressed }) => [styles.choice, on && styles.choiceOn, pressed && { transform: [{ scale: 0.98 }] }]}
                >
                  <View style={styles.choiceArt}>
                    <IconArt id={g.art} emoji={g.emoji} size={28} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.choiceLabel}>{g.label}</Text>
                    <Text style={styles.choiceHint}>{g.hint}</Text>
                  </View>
                  {on && <Text style={styles.tick}>✓</Text>}
                </Pressable>
              );
            })}
          </View>
          <Button label="Continue" onPress={() => setStep(2)} disabled={!goal} />
        </ScrollArea>
      )}

      {step === 2 && (
        <ScrollArea contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={styles.big}>A little about you</Text>
          <Text style={styles.sub}>Optional. You’ll practise introducing yourself with these, and friends in Chat will use your name.</Text>
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Your name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Sam"
              placeholderTextColor={colors.muted}
              maxLength={30}
              autoCorrect={false}
              accessibilityLabel="Your name"
              style={styles.input}
            />
            <Text style={styles.choiceHint}>{lang().nameHint('Sam')}</Text>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={styles.label}>Where you’re from</Text>
            <View style={styles.chips}>
              {COUNTRIES.map((c) => {
                const on = c.id === countryId;
                return (
                  <Pressable
                    key={c.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    onPress={() => setCountryId(on ? null : c.id)}
                    style={[styles.chip, on && styles.choiceOn]}
                  >
                    <Text style={styles.chipText}>
                      {c.english.replace(/^the /, '')} <Text style={styles.chipTarget}>{c.target}</Text>
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Text style={styles.choiceHint}>You can change these any time in Settings › About you. They stay on this device.</Text>
          <Button label="Start learning" onPress={finish} />
        </ScrollArea>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
    dots: { flexDirection: 'row', gap: 6 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
    skip: { fontSize: 15, fontWeight: '700', color: colors.muted },
    body: { flexGrow: 1, justifyContent: 'center', gap: 16, paddingBottom: 24 },
    hello: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
    big: { fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center' },
    sub: { fontSize: 16, color: colors.muted, textAlign: 'center' },
    body1: { fontSize: 15, lineHeight: 22, color: colors.text, textAlign: 'center' },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      paddingVertical: 10,
      paddingHorizontal: 12,
    },
    choiceOn: { borderColor: colors.primary, backgroundColor: `${colors.primary}22` },
    choiceArt: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    choiceLabel: { fontSize: 16, fontWeight: '700', color: colors.text },
    choiceHint: { fontSize: 13, color: colors.muted },
    tick: { fontSize: 18, fontWeight: '900', color: colors.primaryText },
    label: { fontSize: 15, fontWeight: '700', color: colors.text },
    input: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      paddingVertical: 10,
      paddingHorizontal: 12,
      fontSize: 16,
      color: colors.text,
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    chip: { backgroundColor: colors.card, borderRadius: 999, borderWidth: 2, borderColor: colors.border, paddingVertical: 6, paddingHorizontal: 12 },
    chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
    chipTarget: { color: colors.muted, fontWeight: '400' },
  }),
);
