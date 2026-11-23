import { useGoBack } from '@/navigation';
import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { getCantoneseVoices, pickVoice, speakCantonese, Voice } from '@/audio/speech';
import { Button, Screen, ScrollArea } from '@/components/ui';
import { APP_NAME, radius } from '@/config/brand';
import { COURSE } from '@/content';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

const TEST_PHRASE = '你好！一齊學廣東話啦！';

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

export default function SettingsScreen() {
  const styles = useStyles();
  const goBack = useGoBack();
  const { settings, updateSettings, speak, resetProgress } = useApp();
  const [voices, setVoices] = useState<Voice[] | null>(null);

  useEffect(() => {
    getCantoneseVoices().then(setVoices);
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
    void speakCantonese('我叫阿傑。', { rate: settings.speechRate, voiceId: settings.voiceId, gender: 'male', maleVoiceId: id });
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 18 }}>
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
            hint="Traditional characters, e.g. 你好"
            value={settings.showCharacters}
            onChange={(v) => updateSettings({ showCharacters: v })}
          />
          <Row
            label="Show Jyutping"
            hint="Romanisation with tone numbers, e.g. nei5 hou2"
            value={settings.showJyutping}
            onChange={(v) => updateSettings({ showJyutping: v })}
          />
          <Text style={styles.rowHint}>At least one of these always stays on.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Audio</Text>
          <Row label="Play audio automatically" value={settings.autoPlayAudio} onChange={(v) => updateSettings({ autoPlayAudio: v })} />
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

          <Text style={[styles.rowLabel, { marginTop: 8 }]}>Cantonese voice</Text>
          {voices === null && <Text style={styles.rowHint}>Looking for voices…</Text>}
          {voices?.length === 0 && (
            <View style={styles.warn}>
              <Text style={styles.warnText}>
                No Cantonese voice found on this device, so audio may be silent or sound like Mandarin.{'\n\n'}
                Android / Samsung: Settings › General management › Text-to-speech › choose Google’s engine › install voice data
                for Chinese (Hong Kong) / Cantonese.{'\n'}
                iPhone: Settings › Accessibility › Spoken Content › Voices › Chinese (Hong Kong).{'\n'}
                Web: Microsoft Edge and Chrome include Cantonese voices.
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
          <Button label="🔊 Test voice" variant="secondary" onPress={() => speak(TEST_PHRASE)} />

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
              <Button label="🔊 Test men's voice" variant="secondary" onPress={() => speak('我叫阿傑。', { gender: 'male' })} />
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
              confirmAction('Reset progress?', 'This clears XP, streak, completed lessons and World missions on this device. It cannot be undone.', () => {
                void resetProgress();
              })
            }
          />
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
  warn: { backgroundColor: colors.noteBg, borderRadius: radius.sm, padding: 12 },
  warnText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  }),
);
