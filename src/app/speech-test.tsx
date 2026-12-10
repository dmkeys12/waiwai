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
  const { settings, speak } = useApp();
  const { session } = useAccount();
  const [line, setLine] = useState(0);
  const [model, setModel] = useState(MODELS[0]);
  /**
   * Together: one go heard both ways at once (fine on a laptop). Apart: say it twice, first for the app's
   * recogniser, then for ElevenLabs. On an Android phone only one thing can use the microphone at a time, so
   * recording for ElevenLabs leaves the recogniser hearing nothing.
   */
  const [mode, setMode] = useState<'together' | 'apart'>(() =>
    typeof navigator !== 'undefined' && /Android|iPhone|iPad/i.test(navigator.userAgent) ? 'apart' : 'together',
  );
  /** Where a go is up to: the recogniser listening (apart), waiting for the second say, or recording */
  const [phase, setPhase] = useState<'idle' | 'app' | 'next' | 'recording'>('idle');
  const [goes, setGoes] = useState<Go[]>([]);
  const recorder = useRef<Any>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const heard = useRef<{ text: string; final: boolean; at: number }>({ text: '', final: false, at: 0 });
  const started = useRef(0);
  const listening = useRef(false);
  const current = useRef<Go | null>(null);
  const waitingForApp = useRef(false);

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

  const update = (id: number, part: Partial<Go>) => setGoes((g) => g.map((go) => (go.id === id ? { ...go, ...part } : go)));

  // apart: the recogniser has finished (it stops by itself, as in the app), so on to ElevenLabs
  const appDone = (error?: string) => {
    const go = current.current;
    if (!go || !waitingForApp.current) return;
    waitingForApp.current = false;
    const h = heard.current;
    update(go.id, { browser: error && !h.text ? { text: '', error } : { text: h.text, ms: h.at || undefined } });
    setPhase('next');
  };

  // the recogniser the app uses now: keep what it last heard
  useRecognitionEvent('result', (e) => {
    if (!listening.current) return;
    const text = e.results[0]?.transcript ?? '';
    if (text) heard.current = { text, final: e.isFinal, at: Date.now() - started.current };
  });
  useRecognitionEvent('end', () => {
    listening.current = false;
    appDone();
  });
  useRecognitionEvent('error', (e) => {
    listening.current = false;
    appDone(e.error === 'no-speech' ? undefined : `Recogniser error: ${e.error}`);
  });

  const listen = (continuous: boolean) => {
    heard.current = { text: '', final: false, at: 0 };
    started.current = Date.now();
    listening.current = true;
    Recognition.start({
      lang: listenLangs()[0],
      interimResults: true,
      maxAlternatives: 5,
      continuous,
      contextualStrings: [targetChars(LINES[line][0]).join('')],
    });
  };

  const record = async () => {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.current = s;
    const R = (window as Any).MediaRecorder;
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => R.isTypeSupported?.(t));
    const rec = new R(s, type ? { mimeType: type } : undefined);
    chunks.current = [];
    rec.ondataavailable = (ev: Any) => ev.data?.size && chunks.current.push(ev.data);
    recorder.current = rec;
    rec.start();
    setPhase('recording');
  };

  const failed = (e: unknown) => {
    const go = current.current;
    const error = { text: '', error: `Couldn’t use the microphone (${String(e)})` };
    if (go) update(go.id, { eleven: error, browser: go.browser ?? { text: '', error: 'Not tried' } });
    else setGoes((g) => [{ id: Date.now(), line: LINES[line][0], model, browser: null, eleven: error }, ...g]);
    setPhase('idle');
  };

  const start = async () => {
    releaseAudioForMic();
    const go: Go = { id: Date.now(), line: LINES[line][0], model, browser: null, eleven: null };
    current.current = go;
    setGoes((g) => [go, ...g]);
    if (mode === 'apart') {
      setPhase('app');
      waitingForApp.current = true;
      listen(false);
      return;
    }
    try {
      await record();
      listen(true);
    } catch (e) {
      failed(e);
    }
  };

  const second = async () => {
    try {
      await record();
    } catch (e) {
      failed(e);
    }
  };

  const stop = () => {
    const rec = recorder.current;
    const go = current.current;
    if (!rec || !go) return;
    setPhase('idle');
    const together = mode === 'together';
    if (together && listening.current) Recognition.stop();
    update(go.id, { eleven: 'waiting' });
    rec.onstop = async () => {
      stream.current?.getTracks().forEach((t) => t.stop());
      // give the recogniser a moment to send its last words
      if (together)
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
        {h === null ? (
          <Text style={styles.muted}>Not yet</Text>
        ) : h === 'waiting' ? (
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
          Pick a line (tap it to hear how it’s said), tap Start, say it, then tap Stop. The same go is heard two ways: by the recogniser the app uses now, and by ElevenLabs. Speaking check: {settings.speakingLevel}.
        </Text>
        {!session && (
          <Text style={[styles.text, { color: colors.wrong }]}>
            Sign in first (ElevenLabs is only for signed-in players): <Link href="/account" style={{ color: colors.primary, fontWeight: '800' }}>Account</Link>
          </Text>
        )}
        <View style={styles.row}>
          {LINES.map(([t, r], i) => (
            <Pressable key={t} accessibilityRole="button" onPress={() => {
                setLine(i);
                // a reminder of how it's said, every tap (even on the one already picked)
                if (phase === 'idle' || phase === 'next') speak(t);
              }}
              accessibilityHint="Picks this line and says it" style={[styles.chip, i === line && { backgroundColor: colors.primary }]}>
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
        <View style={styles.row}>
          <Text style={styles.muted}>Hear it:</Text>
          {(['together', 'apart'] as const).map((m) => (
            <Pressable key={m} accessibilityRole="button" disabled={phase !== 'idle'} onPress={() => setMode(m)} style={[styles.chip, m === mode && { backgroundColor: colors.primary }]}>
              <Text style={[styles.small, m === mode && { color: '#fff' }]}>{m === 'together' ? 'Both from one go (laptop)' : 'Say it twice (phone)'}</Text>
            </Pressable>
          ))}
        </View>
        {phase === 'app' ? (
          <Text style={[styles.text, { textAlign: 'center', fontWeight: '800' }]}>1 of 2 · Say it now. The app is listening, and stops by itself.</Text>
        ) : phase === 'next' ? (
          <Pressable accessibilityRole="button" onPress={second} style={[styles.mic, { backgroundColor: colors.primary }]}>
            <Text style={styles.micText}>● 2 of 2 · Say it again for ElevenLabs</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" onPress={phase === 'recording' ? stop : start} style={[styles.mic, { backgroundColor: phase === 'recording' ? colors.wrong : colors.primary }]}>
            <Text style={styles.micText}>{phase === 'recording' ? '■ Stop' : mode === 'apart' ? '● Start (1 of 2)' : '● Start'}</Text>
          </Pressable>
        )}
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
