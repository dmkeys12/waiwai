import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Screen } from '@/components/ui';
import { Recognition, useRecognitionEvent } from '@/audio/recognition';
import { listenLangs } from '@/audio/listenLangs';
import { releaseAudioForMic } from '@/audio/speech';
import { learnReadings, matchSpoken, scoreSpeech, targetChars } from '@/audio/speechMatch';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/config/supabase';
import { supabase } from '@/data/cloud';
import { useAccount } from '@/state/Account';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Comparing two ways of hearing the learner (not linked from the app: open /speech-test). Pick a line and say it:
 * the same go is heard by the recogniser the app uses now (the browser's own, live) and, from a recording of it,
 * by ElevenLabs' speech to text (through the Supabase function supabase/functions/transcribe, which holds the
 * key). Each shows what it heard and whether the app would count it. Web only; you need to be signed in.
 */

type Any = any;

const LINES: [string, string][] = [
  ['我叫阿明。', 'ngo5 giu3 aa3 ming4.'],
  ['唔係，我叫阿明。', 'm4 hai6, ngo5 giu3 aa3 ming4.'],
  ['你好！', 'nei5 hou2!'],
  ['多謝！', 'do1 ze6!'],
  ['唔該。', 'm4 goi1.'],
  ['我要奶茶。', 'ngo5 jiu3 naai5 caa4.'],
  ['對唔住，我唔係阿芳。我叫阿明。', 'deoi3 m4 zyu6, ngo5 m4 hai6 aa3 fong1. ngo5 giu3 aa3 ming4.'],
];
const MODELS = ['scribe_v2', 'scribe_v1', 'scribe_v1_experimental'];

interface Heard {
  text: string;
  /** What ElevenLabs wrote before it was turned into Hong Kong characters, when different */
  raw?: string;
  ms?: number;
  error?: string;
}
interface Go {
  id: number;
  line: string;
  model: string;
  browser: Heard | null;
  eleven: Heard | 'waiting' | null;
}

const transcribeUrl = `${SUPABASE_URL}/functions/v1/transcribe`;

export default function SpeechTest() {
  const styles = useStyles();
  const colors = useColors();
  const { settings } = useApp();
  const { session } = useAccount();
  const [line, setLine] = useState(0);
  const [model, setModel] = useState(MODELS[0]);
  const [recording, setRecording] = useState(false);
  const [goes, setGoes] = useState<Go[]>([]);
  const recorder = useRef<Any>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const heard = useRef<{ text: string; final: boolean; at: number }>({ text: '', final: false, at: 0 });
  const started = useRef(0);
  const listening = useRef(false);

  useEffect(() => {
    for (const [t, r] of LINES) learnReadings(t, r);
  }, []);

  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((t) => t.stop());
      if (listening.current) Recognition.abort();
    },
    [],
  );

  // the recogniser the app uses now: keep what it last heard
  useRecognitionEvent('result', (e) => {
    if (!listening.current) return;
    const text = e.results[0]?.transcript ?? '';
    if (text) heard.current = { text, final: e.isFinal, at: Date.now() - started.current };
  });
  useRecognitionEvent('end', () => {
    listening.current = false;
  });
  useRecognitionEvent('error', () => {
    listening.current = false;
  });

  const update = (id: number, part: Partial<Go>) => setGoes((g) => g.map((go) => (go.id === id ? { ...go, ...part } : go)));

  const start = async () => {
    try {
      releaseAudioForMic();
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const R = (window as Any).MediaRecorder;
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => R.isTypeSupported?.(t));
      const rec = new R(s, type ? { mimeType: type } : undefined);
      chunks.current = [];
      rec.ondataavailable = (ev: Any) => ev.data?.size && chunks.current.push(ev.data);
      recorder.current = rec;
      heard.current = { text: '', final: false, at: 0 };
      started.current = Date.now();
      rec.start();
      listening.current = true;
      Recognition.start({
        lang: listenLangs()[0],
        interimResults: true,
        maxAlternatives: 5,
        continuous: true,
        contextualStrings: [targetChars(LINES[line][0]).join('')],
      });
      setRecording(true);
    } catch (e) {
      setGoes((g) => [{ id: Date.now(), line: LINES[line][0], model, browser: { text: '', error: `Couldn’t use the microphone (${String(e)})` }, eleven: null }, ...g]);
    }
  };

  const stop = () => {
    const rec = recorder.current;
    if (!rec) return;
    setRecording(false);
    if (listening.current) Recognition.stop();
    const go: Go = { id: Date.now(), line: LINES[line][0], model, browser: null, eleven: 'waiting' };
    setGoes((g) => [go, ...g]);
    rec.onstop = async () => {
      stream.current?.getTracks().forEach((t) => t.stop());
      // give the recogniser a moment to send its last words
      setTimeout(() => {
        const h = heard.current;
        update(go.id, { browser: { text: h.text, ms: h.at || undefined } });
      }, 600);
      const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' });
      const form = new FormData();
      form.append('file', blob, (rec.mimeType || '').includes('mp4') ? 'speech.mp4' : 'speech.webm');
      form.append('model', go.model);
      form.append('language', 'yue');
      try {
        const { data } = await supabase.auth.getSession();
        const t = Date.now();
        const res = await fetch(transcribeUrl, {
          method: 'POST',
          headers: { Authorization: `Bearer ${data.session?.access_token ?? ''}`, apikey: SUPABASE_PUBLISHABLE_KEY },
          body: form,
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) update(go.id, { eleven: { text: '', error: body.error ?? `HTTP ${res.status}` } });
        else update(go.id, { eleven: { text: body.text, raw: body.raw !== body.text ? body.raw : undefined, ms: Date.now() - t } });
      } catch (e) {
        update(go.id, { eleven: { text: '', error: `Couldn’t reach the function (${String(e)})` } });
      }
    };
    rec.stop();
  };

  if (Platform.OS !== 'web') {
    return (
      <Screen>
        <Text style={styles.text}>The speech test is for the web version.</Text>
      </Screen>
    );
  }

  const verdict = (text: string, target: string) => {
    if (!text) return null;
    const ok = !!matchSpoken([text], [{ target }], () => true, settings.speakingLevel).option;
    const s = scoreSpeech(text, target, settings.speakingLevel);
    return { ok, detail: `${Math.round(s.recall * 100)}% of the line heard` };
  };

  const Result = ({ title, h, target }: { title: string; h: Heard | 'waiting' | null; target: string }) => {
    const v = h && h !== 'waiting' ? verdict(h.text, target) : null;
    return (
      <View style={styles.result}>
        <Text style={styles.label}>{title}</Text>
        {h === 'waiting' || h === null ? (
          <Text style={styles.muted}>Listening back…</Text>
        ) : h.error ? (
          <Text style={[styles.text, { color: colors.wrong }]}>{h.error}</Text>
        ) : (
          <>
            <Text style={styles.heard}>{h.text || '(heard nothing)'}</Text>
            {!!h.raw && <Text style={styles.muted}>wrote: {h.raw}</Text>}
            {v && <Text style={[styles.text, { color: v.ok ? colors.correct : colors.wrong, fontWeight: '800' }]}>{v.ok ? '✓ Would count' : '✗ Wouldn’t count'} · {v.detail}</Text>}
            {!!h.ms && <Text style={styles.muted}>{title.startsWith('Eleven') ? `${(h.ms / 1000).toFixed(1)}s after you stopped` : `last words ${(h.ms / 1000).toFixed(1)}s in`}</Text>}
          </>
        )}
      </View>
    );
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 12, paddingVertical: 12 }}>
        <Text style={styles.title}>Speech test</Text>
        <Text style={styles.text}>
          Pick a line, tap Start, say it, then tap Stop. The same go is heard two ways: by the recogniser the app uses now, and by ElevenLabs. Speaking check: {settings.speakingLevel}.
        </Text>
        {!session && (
          <Text style={[styles.text, { color: colors.wrong }]}>
            Sign in first (ElevenLabs is only for signed-in players): <Link href="/account" style={{ color: colors.primary, fontWeight: '800' }}>Account</Link>
          </Text>
        )}
        <View style={styles.row}>
          {LINES.map(([t, r], i) => (
            <Pressable key={t} accessibilityRole="button" onPress={() => setLine(i)} style={[styles.chip, i === line && { backgroundColor: colors.primary }]}>
              <Text style={[styles.chipText, i === line && { color: '#fff' }]}>{t}</Text>
              <Text style={[styles.small, i === line && { color: '#fff' }]}>{r}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <Text style={styles.muted}>ElevenLabs model:</Text>
          {MODELS.map((m) => (
            <Pressable key={m} accessibilityRole="button" onPress={() => setModel(m)} style={[styles.chip, m === model && { backgroundColor: colors.primary }]}>
              <Text style={[styles.small, m === model && { color: '#fff' }]}>{m}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={recording ? stop : start} style={[styles.mic, { backgroundColor: recording ? colors.wrong : colors.primary }]}>
          <Text style={styles.micText}>{recording ? '■ Stop' : '● Start'}</Text>
        </Pressable>
        {goes.map((g) => (
          <View key={g.id} style={styles.go}>
            <Text style={styles.label}>
              {g.line} · {g.model}
            </Text>
            <View style={styles.pair}>
              <Result title="The app now" h={g.browser ?? 'waiting'} target={g.line} />
              <Result title="ElevenLabs" h={g.eleven} target={g.line} />
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    title: { fontSize: 24, fontWeight: '900', color: colors.text },
    text: { fontSize: 15, lineHeight: 21, color: colors.text },
    muted: { fontSize: 13, color: colors.muted },
    small: { fontSize: 12, color: colors.muted },
    label: { fontSize: 13, fontWeight: '800', color: colors.muted },
    heard: { fontSize: 24, fontWeight: '800', color: colors.text },
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
    chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, borderWidth: 2, borderColor: colors.primary },
    chipText: { fontSize: 17, fontWeight: '800', color: colors.text },
    mic: { alignSelf: 'center', paddingVertical: 16, paddingHorizontal: 34, borderRadius: 40 },
    micText: { color: '#fff', fontSize: 18, fontWeight: '900' },
    go: { backgroundColor: colors.card, borderRadius: 14, padding: 12, gap: 8, borderWidth: 1, borderColor: colors.border },
    pair: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    result: { flexGrow: 1, flexBasis: 240, gap: 4 },
  }),
);
