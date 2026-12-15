import { useRouter } from 'expo-router';
import { lang } from '@/languages';
import { useGoBack } from '@/navigation';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { getVoices, pickVoice, speakTarget, Voice } from '@/audio/speech';
import { Button, Screen, ScrollArea } from '@/components/ui';
import { APP_NAME, radius } from '@/config/brand';
import { AboutOption, AboutYou, ABOUT_DEFAULTS, COUNTRIES, COURSE, getWord, JOBS, PLACES } from '@/content';
import { useAccount } from '@/state/Account';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

function confirmAction(title: string, message: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Reset', style: 'destructive', onPress: onYes },
  ]);
}

function Row({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        {hint && <Text style={styles.rowHint}>{hint}</Text>}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.locked }} thumbColor="#fff" />
    </View>
  );
}

type AboutField = 'countryId' | 'placeId' | 'jobId';

/** One "About you" choice: shows the current pick, and opens a list of options to tap */
function AboutPicker({
  label,
  options,
  value,
  fallbackId,
  open,
  onToggle,
  onPick,
}: {
  label: string;
  options: AboutOption[];
  value: string | null;
  fallbackId: string;
  open: boolean;
  onToggle: () => void;
  onPick: (id: string | null) => void;
}) {
  const styles = useStyles();
  const chosen = options.find((o) => o.id === value);
  const fallback = options.find((o) => o.id === fallbackId);
  return (
    <View style={{ gap: 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${label}: ${chosen ? chosen.english : 'not set'}`}
        onPress={onToggle}
        style={styles.pickRow}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.rowLabel}>{label}</Text>
          <Text style={[styles.rowHint, chosen && styles.pickValue]}>
            {chosen ? `${chosen.english.replace(/^(the|an?) /, '')} · ${chosen.target}` : `Not set (practises ${fallback?.target})`}
          </Text>
        </View>
        <Text style={styles.chevron}>{open ? '▴' : '▾'}</Text>
      </Pressable>
      {open && (
        <View style={styles.optionGrid}>
          {options.map((o) => (
            <Pressable
              key={o.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: o.id === value }}
              onPress={() => onPick(o.id)}
              style={[styles.option, o.id === value && styles.voiceActive]}
            >
              <Text style={styles.optionText}>
                {o.english.replace(/^(the|an?) /, '')} <Text style={styles.optionTarget}>{o.target}</Text>
              </Text>
            </Pressable>
          ))}
          {value && (
            <Pressable accessibilityRole="button" onPress={() => onPick(null)} style={styles.option}>
              <Text style={styles.rowHint}>✕ Clear</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

/** Which language you're learning (shown once there's more than one). Each keeps its own progress. */
/** Optional details so practice uses your own introduction */
function AboutYouCard() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { settings, updateSettings } = useApp();
  const about = settings.aboutYou;
  const [open, setOpen] = useState<AboutField | null>(null);
  const set = (patch: Partial<AboutYou>) => updateSettings({ aboutYou: { ...about, ...patch } });
  const pick = (field: AboutField) => (id: string | null) => {
    set({ [field]: id });
    setOpen(null);
  };
  const toggle = (field: AboutField) => () => setOpen(open === field ? null : field);
  return (
    <View style={styles.card}>
      <Text style={styles.section}>About you</Text>
      <Text style={styles.rowHint}>
        Optional. Lets you practise introducing yourself: your name, where you’re from and what you do. Anything you leave blank uses the
        app’s example. Saved only on this device, and it doesn’t have to be true!
      </Text>
      <View style={{ gap: 6 }}>
        <Text style={styles.rowLabel}>Your name</Text>
        <TextInput
          value={about.name}
          onChangeText={(name) => set({ name })}
          placeholder={`e.g. Dale (blank: ${ABOUT_DEFAULTS.name.target})`}
          placeholderTextColor={colors.muted}
          maxLength={30}
          autoCorrect={false}
          accessibilityLabel="Your name"
          style={styles.input}
        />
        <Text style={styles.rowHint}>{lang().nameHint('Dale')}</Text>
      </View>
      <AboutPicker
        label="Where you’re from"
        options={COUNTRIES}
        value={about.countryId}
        fallbackId={ABOUT_DEFAULTS.countryId}
        open={open === 'countryId'}
        onToggle={toggle('countryId')}
        onPick={pick('countryId')}
      />
      <AboutPicker
        label="Where you live"
        options={PLACES}
        value={about.placeId}
        fallbackId={ABOUT_DEFAULTS.placeId}
        open={open === 'placeId'}
        onToggle={toggle('placeId')}
        onPick={pick('placeId')}
      />
      <AboutPicker
        label="What you do"
        options={JOBS}
        value={about.jobId}
        fallbackId={ABOUT_DEFAULTS.jobId}
        open={open === 'jobId'}
        onToggle={toggle('jobId')}
        onPick={pick('jobId')}
      />
      <Text style={styles.rowHint}>Job not listed? Pick the closest, or leave it blank.</Text>
      <Button label="🗣️ Hear my introduction" onPress={() => router.push('/introduction')} />
      <Button label="👋 Replay the welcome" variant="secondary" onPress={() => router.push('/welcome')} />
    </View>
  );
}

export default function SettingsScreen() {
  const styles = useStyles();
  const goBack = useGoBack();
  const { settings, updateSettings } = useApp();
  const colors = useColors();
  const account = useAccount();
  const [resetFailed, setResetFailed] = useState(false);
  const [voices, setVoices] = useState<Voice[] | null>(null);

  useEffect(() => {
    getVoices().then(setVoices);
  }, []);

  const activeVoice = voices?.find((v) => v.identifier === settings.voiceId) ?? voices?.[0];
  // what male characters (e.g. Kit) will sound like
  const maleChoice = voices ? pickVoice(voices, { voiceId: settings.voiceId, gender: 'male', maleVoiceId: settings.maleVoiceId }) : null;
  const autoMaleText = !maleChoice
    ? ''
    : maleChoice.pitch < 1
      ? 'Men use a deeper version of the voice above. If your phone has a male voice, tap each voice below to hear it and pick that one.'
      : `Uses ${maleChoice.voice?.name}.`;
  /** Pick a voice for men and hear it straight away */
  const chooseMaleVoice = (id: string | null) => {
    updateSettings({ maleVoiceId: id });
    void speakTarget('我叫阿傑。', { rate: settings.speechRate, voiceId: settings.voiceId, gender: 'male', maleVoiceId: id, deviceVoice: true });
  };
  /** The voice pickers below are for the device's own voice, so test that (not the recordings) */
  const testDeviceVoice = (text: string, gender?: 'male') =>
    void speakTarget(text, { rate: settings.speechRate, voiceId: settings.voiceId, gender, maleVoiceId: settings.maleVoiceId, deviceVoice: true });

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 18 }} keyboardShouldPersistTaps="handled">
        <AboutYouCard />

        <View style={styles.card}>
          <Text style={styles.section}>Display</Text>
          <Text style={styles.rowLabel}>Theme</Text>
          <View style={styles.segment}>
            {(
              [
                { label: '🌙 Dark', value: 'dark' },
                { label: '☀️ Light', value: 'light' },
                { label: 'Match device', value: 'system' },
              ] as const
            ).map((o) => (
              <Pressable
                key={o.value}
                accessibilityRole="button"
                accessibilityLabel={`Theme: ${o.label}`}
                onPress={() => updateSettings({ theme: o.value })}
                style={[styles.segmentItem, settings.theme === o.value && styles.segmentActive]}
              >
                <Text style={[styles.segmentText, settings.theme === o.value && { color: '#fff' }]}>{o.label}</Text>
              </Pressable>
            ))}
          </View>
          <Row
            label="Show characters"
            hint={lang().scriptHint}
            value={settings.showCharacters}
            onChange={(v) => updateSettings({ showCharacters: v })}
          />
          <Row
            label={`Show ${lang().romanName}`}
            hint={lang().romanHint}
            value={settings.showRoman}
            onChange={(v) => updateSettings({ showRoman: v })}
          />
          <Text style={styles.rowHint}>At least one of these always stays on.</Text>
          <Row
            label="Colour the parts of sentences"
            hint={`The doing word (${lang()
              .roles.doing.slice(0, 3)
              .map((id) => getWord(id).target)
              .join(', ')}…) in orange, who and how many in quieter colours: in the sentence, its sounds and its English`}
            value={settings.colourParts !== false}
            onChange={(v) => updateSettings({ colourParts: v })}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Audio</Text>
          <Row label="Play audio automatically" value={settings.autoPlayAudio} onChange={(v) => updateSettings({ autoPlayAudio: v })} />
          <Row
            label="Sound effects"
            hint="Chimes for right and wrong answers, the chat ping and the cat’s meow"
            value={settings.soundEffects}
            onChange={(v) => updateSettings({ soundEffects: v })}
          />
          <Text style={styles.rowLabel}>Speaking speed</Text>
          <View style={styles.segment}>
            {[
              { label: 'Slow', value: 0.6 },
              { label: 'Normal', value: 0.85 },
              { label: 'Fast', value: 1.0 },
            ].map((o) => (
              <Pressable
                key={o.label}
                onPress={() => updateSettings({ speechRate: o.value })}
                style={[styles.segmentItem, settings.speechRate === o.value && styles.segmentActive]}
              >
                <Text style={[styles.segmentText, settings.speechRate === o.value && { color: '#fff' }]}>{o.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.rowHint}>
            Lessons, World and Chat use recorded native {lang().name} voices. Slow plays them at 75% speed.
          </Text>

          <Text style={[styles.rowLabel, { marginTop: 8 }]}>Speaking check</Text>
          <View style={styles.segment}>
            {(
              [
                { label: 'Relaxed', value: 'relaxed' },
                { label: 'Normal', value: 'normal' },
                { label: 'Strict', value: 'strict' },
              ] as const
            ).map((o) => (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: settings.speakingLevel === o.value }}
                onPress={() => updateSettings({ speakingLevel: o.value })}
                style={[styles.segmentItem, settings.speakingLevel === o.value && styles.segmentActive]}
              >
                <Text style={[styles.segmentText, settings.speakingLevel === o.value && { color: '#fff' }]}>{o.label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.rowHint}>
            {
              {
                relaxed: 'How closely your spoken answers must match. Relaxed: a tone slip or a missed ending like 喇 still counts, as a native speaker would understand you.',
                normal: 'How closely your spoken answers must match. Normal: most of the line, in the right tones.',
                strict: 'How closely your spoken answers must match. Strict: nearly every word, in the right tones, nothing left out.',
              }[settings.speakingLevel]
            }
          </Text>
          <Text style={[styles.rowLabel, { marginTop: 8 }]}>Device voice (backup)</Text>
          <Text style={styles.rowHint}>Used only for lines without a recording, such as your own name.</Text>
          {voices === null && <Text style={styles.rowHint}>Looking for voices…</Text>}
          {voices?.length === 0 && (
            <View style={styles.warn}>
              <Text style={styles.warnText}>
                No {lang().name} voice found on this device, so audio may be silent or sound wrong.{'\n\n'}
                {lang().voices.missingHelp.join('\n')}
              </Text>
            </View>
          )}
          {voices?.map((v) => (
            <Pressable
              key={v.identifier}
              onPress={() => updateSettings({ voiceId: v.identifier })}
              style={[styles.voice, activeVoice?.identifier === v.identifier && styles.voiceActive]}
            >
              <Text style={styles.voiceName}>{v.name}</Text>
              <Text style={styles.rowHint}>{v.language}</Text>
            </Pressable>
          ))}
          <Button label="🔊 Test voice" variant="secondary" onPress={() => testDeviceVoice(lang().greetings.voiceTest)} />

          {!!voices?.length && (
            <>
              <Text style={[styles.rowLabel, { marginTop: 8 }]}>Voice for men (Kit, Chan Baak, Ho Saang, Wong Saang)</Text>
              <Text style={styles.rowHint}>Tap a voice to hear it.</Text>
              <Pressable
                onPress={() => chooseMaleVoice(null)}
                style={[styles.voice, !settings.maleVoiceId && styles.voiceActive]}
              >
                <Text style={styles.voiceName}>Automatic</Text>
                <Text style={styles.rowHint}>{autoMaleText}</Text>
              </Pressable>
              {voices.map((v) => (
                <Pressable
                  key={`male-${v.identifier}`}
                  onPress={() => chooseMaleVoice(v.identifier)}
                  style={[styles.voice, settings.maleVoiceId === v.identifier && styles.voiceActive]}
                >
                  <Text style={styles.voiceName}>{v.name}</Text>
                  <Text style={styles.rowHint}>{v.language}</Text>
                </Pressable>
              ))}
              <Button label="🔊 Test men's voice" variant="secondary" onPress={() => testDeviceVoice('我叫阿傑。', 'male')} />
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Testing</Text>
          <Row
            label="Unlock all lessons"
            hint="For checking content. Lets you jump to any lesson."
            value={settings.unlockAll}
            onChange={(v) => updateSettings({ unlockAll: v })}
          />
          {/* or open just some units (these used to be buttons on the Learn screen's unit banners) */}
          {!settings.unlockAll && (
            <>
              <Text style={styles.rowLabel}>Unlock single units</Text>
              {COURSE.map((unit, i) =>
                unit.comingSoon || !unit.lessons.length ? null : (
                  <Row
                    key={unit.id}
                    label={`Unit ${i + 1} · ${unit.title}`}
                    value={settings.unlockedUnits.includes(unit.id)}
                    onChange={(on) =>
                      updateSettings({
                        unlockedUnits: on
                          ? [...settings.unlockedUnits, unit.id]
                          : settings.unlockedUnits.filter((u) => u !== unit.id),
                      })
                    }
                  />
                ),
              )}
            </>
          )}
          <Button
            label="Reset my progress"
            variant="secondary"
            onPress={() =>
              confirmAction(
                'Reset progress?',
                account.session
                  ? `This clears XP, streak, completed lessons and World missions in ${lang().name}, on this device and in your account. Badges and medals already on the leaderboard stay. It cannot be undone.`
                  : 'This clears XP, streak, completed lessons and World missions on this device. It cannot be undone.',
                () => {
                  setResetFailed(false);
                  account.resetProgress().catch(() => setResetFailed(true));
                },
              )
            }
          />
          {resetFailed && <Text style={[styles.rowHint, { color: colors.wrong }]}>Couldn’t reach your account, so nothing was reset. Check your connection and try again.</Text>}
        </View>

        <Text style={[styles.rowHint, { textAlign: 'center' }]}>{APP_NAME} · prototype · content is a draft</Text>
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
  back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 16, gap: 12 },
  section: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: colors.muted, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowLabel: { fontSize: 16, fontWeight: '600', color: colors.text },
  rowHint: { fontSize: 13, color: colors.muted, marginTop: 2 },
  segment: { flexDirection: 'row', borderRadius: radius.sm, borderWidth: 2, borderColor: colors.border, overflow: 'hidden' },
  segmentItem: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.primary },
  segmentText: { fontWeight: '700', color: colors.text },
  voice: { borderWidth: 2, borderColor: colors.border, borderRadius: radius.sm, padding: 10 },
  voiceActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  voiceName: { fontSize: 15, fontWeight: '600', color: colors.text },
  input: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  pickValue: { color: colors.primaryText, fontWeight: '600' },
  chevron: { fontSize: 16, color: colors.muted },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  option: { borderWidth: 2, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 7 },
  optionText: { fontSize: 14, color: colors.text, fontWeight: '600' },
  optionTarget: { color: colors.muted, fontWeight: '400' },
  warn: { backgroundColor: colors.noteBg, borderRadius: radius.sm, padding: 12 },
  warnText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  }),
);
