import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { canDownloadOffline, downloadOfflineSpeech } from '@/audio/offlineListen';
import { lang } from '@/languages';
import { useColors } from '@/state/theme';
import { Button } from './ui';

/** Under "no internet" in speaking practice: download the language so the phone can listen offline (Android) */
export function OfflineSpeechDownload() {
  const colors = useColors();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  if (!canDownloadOffline()) return null;
  const download = async () => {
    setBusy(true);
    setNote(await downloadOfflineSpeech());
    setBusy(false);
  };
  return (
    <View style={styles.wrap}>
      {note ? (
        <Text style={[styles.note, { color: colors.text }]}>{note}</Text>
      ) : (
        <Button variant="secondary" label={busy ? 'Asking the phone…' : `Download ${lang().name} for offline speech`} disabled={busy} onPress={() => void download()} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 10, alignSelf: 'stretch' },
  note: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
