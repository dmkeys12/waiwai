import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/ui';
import { useGoBack } from '@/navigation';
import { Recognition, recognitionLog, useRecognitionEvent } from '@/audio/recognition';
import { clipsFor, playEffect, playSound, releaseAudioForMic } from '@/audio/speech';
import { Asset } from 'expo-asset';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * A page for finding out why the microphone stops on someone's phone (not linked from the app: open
 * /mic-test). Each test is on its own, away from the rest of the app's audio, and logs every event with how
 * long after the start it came, so the log can be copied and sent:
 * - the plain microphone (does sound reach the page at all?)
 * - the speech recogniser in Japanese, Cantonese or English, fresh each go
 * - the same, straight after a sound has played (as after a voice message in a lesson)
 * - with Safari's audio session set for recording first (navigator.audioSession, where there is one)
 * - the app's own listener (recognition.web.ts), on its own and after the app's own player has played a sound,
 *   with and without letting go of that sound first (releaseAudioForMic), as a lesson does
 */

type Any = any;
const PING = require('../../assets/sounds/ping.mp3');
const LANGS = ['ja-JP', 'zh-HK', 'yue-Hant-HK', 'en-US'];
/** Test 10: your line and their answer, from Haruka's chat (both recorded, in Japanese) */
const CHAT_LINES: [string, string][] = [
  ['こんにちは！ケンです。', 'ケンさん、おいくつですか？'],
  ['十九歳です。', '私は十九歳です！コーヒーが好きですか？'],
  ['はい、好きです！', '私もコーヒーが好きです！さくらさんのコーヒーはとてもおいしいです。'],
];

export default function MicTest() {
  const styles = useStyles();
  const goBack = useGoBack();
  const { speak } = useApp();
  const [lines, setLines] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [langIndex, setLangIndex] = useState(0);
  const [session, setSession] = useState(false);
  const t0 = useRef(0);
  const rec = useRef<Any>(null);

  const add = (s: string) => setLines((l) => [...l, `${t0.current ? `${Date.now() - t0.current}ms ` : ''}${s}`]);
  const header = () => {
    const nav: Any = typeof navigator === 'undefined' ? {} : navigator;
    return [
      `app ${process.env.EXPO_PUBLIC_BUILD ?? 'dev'}`,
      `${nav.userAgent ?? '?'}`,
      `home-screen app: ${nav.standalone ? 'yes' : 'no'} · audioSession: ${nav.audioSession ? nav.audioSession.type : 'none'}`,
      `recogniser: ${(window as Any).SpeechRecognition ? 'SpeechRecognition' : (window as Any).webkitSpeechRecognition ? 'webkitSpeechRecognition' : 'none'}`,
    ];
  };
  const startTest = (name: string) => {
    t0.current = 0;
    setLines([...header(), `— ${name}`]);
    t0.current = Date.now();
    setBusy(true);
  };

  const setAudioSession = () => {
    const s = (navigator as Any).audioSession;
    if (!session || !s) return;
    try {
      s.type = 'play-and-record';
      add(`audioSession → ${s.type}`);
    } catch (e) {
      add(`audioSession failed: ${String(e)}`);
    }
  };

  /** Just the microphone: how loud it hears, for 5 seconds */
  const micOnly = async () => {
    startTest('microphone only (say something for 5s)');
    setAudioSession();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      add(`mic open: ${stream.getAudioTracks()[0]?.label || 'track'}`);
      const ctx = new ((window as Any).AudioContext ?? (window as Any).webkitAudioContext)();
      const an = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      let peak = 0;
      const timer = setInterval(() => {
        an.getByteTimeDomainData(buf);
        let p = 0;
        for (const v of buf) p = Math.max(p, Math.abs(v - 128));
        peak = Math.max(peak, p);
      }, 50);
      for (let i = 1; i <= 5; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        add(`level ${peak}/128${peak < 3 ? ' (silence)' : ''}`);
        peak = 0;
      }
      clearInterval(timer);
      stream.getTracks().forEach((t) => t.stop());
      ctx.close();
      add('done');
    } catch (e) {
      add(`mic failed: ${(e as Error)?.name} ${(e as Error)?.message}`);
    }
    setBusy(false);
  };

  /** The recogniser on its own, fresh, listening once */
  const recognise = async (afterSound: boolean) => {
    const lang = LANGS[langIndex];
    startTest(`recogniser ${lang}${afterSound ? ' after a sound' : ''}${session ? ' with audioSession' : ''}: say something`);
    setAudioSession();
    if (afterSound) {
      await new Promise<void>((done) => {
        const a = new Audio(typeof PING === 'string' ? PING : PING?.uri ?? PING?.default ?? '');
        a.onended = () => done();
        a.onerror = () => done();
        a.play().then(() => add('sound playing'), (e) => (add(`sound failed: ${String(e)}`), done()));
        setTimeout(done, 3000);
      });
      add('sound ended');
    }
    const C = (window as Any).SpeechRecognition ?? (window as Any).webkitSpeechRecognition;
    if (!C) {
      add('no speech recogniser in this browser');
      setBusy(false);
      return;
    }
    try {
      rec.current?.abort();
    } catch {}
    const r = new C();
    rec.current = r;
    r.lang = lang;
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 3;
    for (const ev of ['start', 'audiostart', 'soundstart', 'speechstart', 'speechend', 'soundend', 'audioend', 'nomatch']) r[`on${ev}`] = () => add(ev);
    r.onresult = (e: Any) => {
      const list = e.results[e.resultIndex];
      add(`${list?.isFinal ? 'FINAL' : 'heard'}: ${list?.[0]?.transcript ?? ''}`);
    };
    r.onerror = (e: Any) => add(`ERROR ${e.error}${e.message ? ` (${e.message})` : ''}`);
    r.onend = () => {
      add('end');
      setBusy(false);
    };
    try {
      r.start();
      add('start() called');
    } catch (e) {
      add(`start() threw: ${String(e)}`);
      setBusy(false);
    }
  };

  const appRun = useRef(false);
  // the conversation test: which round it's on (0: not running), and how it gets from one round to the next
  const round = useRef(0);
  const ROUNDS = 3;
  type Mode = 'app' | 'wait' | 'silent' | 'chat' | 'noEcho' | 'noPing' | 'held' | 'webSuspend' | 'webClose';
  /** Tests 14 and 15: their line played with Web Audio, which is suspended (14) or closed (15) before listening */
  const ctx = useRef<AudioContext | null>(null);
  const newContext = () => {
    const C = (window as Any).AudioContext ?? (window as Any).webkitAudioContext;
    ctx.current = new C();
    void ctx.current!.resume();
  };
  const playWeb = async (text: string) => {
    const clips = clipsFor('ahkei', text);
    if (!clips) return add('no recording for that line');
    if (!ctx.current) {
      newContext();
      add('new Web Audio context (no tap: may stay silent)');
    }
    const c = ctx.current!;
    await c.resume().catch(() => {});
    add(`Web Audio: ${c.state}`);
    for (const clip of clips) {
      const data = await (await fetch(Asset.fromModule(clip).uri)).arrayBuffer();
      const buffer = await c.decodeAudioData(data);
      await new Promise<void>((done) => {
        const src = c.createBufferSource();
        src.buffer = buffer;
        src.connect(c.destination);
        src.onended = () => done();
        src.start();
        setTimeout(done, buffer.duration * 1000 + 1000);
      });
    }
    if (mode.current === 'webClose') {
      await c.close().catch(() => {});
      ctx.current = null;
      add('their line done, Web Audio closed');
    } else {
      await c.suspend().catch(() => {});
      add(`their line done, Web Audio ${c.state}`);
    }
  };
  /** Test 13: the microphone kept open (getUserMedia) for the whole conversation */
  const heldMic = useRef<MediaStream | null>(null);
  const letGoMic = () => {
    heldMic.current?.getTracks().forEach((t) => t.stop());
    heldMic.current = null;
  };
  const mode = useRef<Mode>('app');
  const watchdog = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const listen = () => {
    releaseAudioForMic();
    appRun.current = true;
    Recognition.start({ lang: LANGS[langIndex], interimResults: true, maxAlternatives: 5, continuous: false });
    add(`round ${round.current}: listening, say something`);
    const r = round.current;
    clearTimeout(watchdog.current);
    // heard nothing for a while: show what the app's listener has seen so far
    watchdog.current = setTimeout(() => round.current === r && add(`round ${r}: nothing after 10s · app log: ${recognitionLog()}`), 10000);
  };
  /** Once it's heard you: stop the mic, play your line back, then their reply, then listen again (how depends on the mode) */
  const nextRound = async () => {
    clearTimeout(watchdog.current);
    appRun.current = false;
    Recognition.abort();
    add('mic stopped');
    if (mode.current === 'wait') {
      // wait for the recogniser to really finish, then a moment more, before any sound
      const t = Date.now();
      while (!/ end$/.test(` ${recognitionLog()}`) && Date.now() - t < 2000) await wait(50);
      add(`recogniser finished after ${Date.now() - t}ms`);
      await wait(400);
    }
    if (mode.current === 'webSuspend' || mode.current === 'webClose') {
      const theirs = CHAT_LINES[(round.current - 1) % CHAT_LINES.length][1];
      await wait(1100);
      add(`their line (Web Audio) ${theirs}`);
      try {
        await playWeb(theirs);
      } catch (e) {
        add(`Web Audio failed: ${String(e)}`);
      }
      await wait(600);
    } else if (mode.current === 'chat' || mode.current === 'noEcho' || mode.current === 'noPing' || mode.current === 'held') {
      // as Chat does it (Haruka's chat): your line on the voice player (test 10 only); when it ends, typing, then the
      // ping on the second player (not test 12) and their line just after; listen again once they've finished
      const echo = mode.current === 'chat';
      const ping = mode.current !== 'noPing';
      const [mine, theirs] = CHAT_LINES[(round.current - 1) % CHAT_LINES.length];
      await new Promise<void>((done) => {
        let over = false;
        const finish = () => !over && ((over = true), done());
        const reply = () => {
          add('typing…');
          setTimeout(() => {
            if (ping) {
              playEffect(PING);
              add('ping (second player)');
            }
            setTimeout(() => {
              add(`voice: their line ${theirs}`);
              speak(theirs, { who: 'ahkei', onDone: () => setTimeout(finish, 600) });
            }, 350);
          }, 850);
        };
        if (echo) {
          add(`voice: your line ${mine}`);
          let replied = false;
          const once = () => !replied && ((replied = true), reply());
          speak(mine, { onDone: () => setTimeout(once, 250) });
          // as Chat does: don't wait longer than this for your line to finish
          setTimeout(once, 6000);
        } else setTimeout(reply, 250);
        setTimeout(finish, 20000);
      });
    } else if (mode.current === 'silent') {
      add('no sounds this time, just a pause');
      await wait(2700);
    } else {
      playSound(PING);
      add('playing your line back');
      await wait(1200);
      playSound(PING);
      add('playing their reply');
      await wait(1500);
    }
    if (round.current >= ROUNDS) {
      round.current = 0;
      letGoMic();
      add(`all ${ROUNDS} rounds done`);
      add(`app log: ${recognitionLog()}`);
      setBusy(false);
      return;
    }
    round.current += 1;
    if (mode.current === 'wait') {
      releaseAudioForMic();
      await wait(400);
    }
    listen();
  };
  const conversation = async (m: Mode) => {
    mode.current = m;
    const how = {
      webSuspend: 'their line with Web Audio, paused before listening',
      webClose: 'their line with Web Audio, closed before listening',
      noEcho: 'Chat without your line played back',
      noPing: 'Chat without your line or the ping',
      held: 'Chat without your line, mic kept open',
      chat: 'with Chat’s own voices and ping', app: 'as the app does it', wait: 'waiting for the mic to finish before sounds', silent: 'no sounds between rounds' }[m];
    startTest(`conversation ${LANGS[langIndex]}, ${how}: ${ROUNDS} rounds`);
    setAudioSession();
    // made on the tap, so an iPhone lets it play
    if (m === 'webSuspend' || m === 'webClose') newContext();
    if (m === 'held') {
      try {
        heldMic.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        add('mic held open');
      } catch (e) {
        add(`couldn’t hold the mic open: ${String(e)}`);
      }
    }
    round.current = 1;
    listen();
  };

  // what else happens to the page while a test runs: hidden or shown, focus, Safari's audio session changing
  const addRef = useRef(add);
  useEffect(() => {
    addRef.current = add;
  });
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const say = (s: string) => t0.current && addRef.current(s);
    const vis = () => say(`page ${document.visibilityState}`);
    const focus = () => say('page focused');
    const blur = () => say('page lost focus');
    const s = (navigator as Any).audioSession;
    const state = () => say(`audioSession state: ${s?.state}`);
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('focus', focus);
    window.addEventListener('blur', blur);
    s?.addEventListener?.('statechange', state);
    return () => {
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('focus', focus);
      window.removeEventListener('blur', blur);
      s?.removeEventListener?.('statechange', state);
    };
  }, []);

  // the app's own listener: what it passes on, while one of its tests is running
  useRecognitionEvent('result', (e) => {
    if (!appRun.current) return;
    add(`${e.isFinal ? 'FINAL' : 'heard'}: ${e.results[0]?.transcript ?? ''}`);
    if (e.isFinal && round.current > 0) void nextRound();
  });
  useRecognitionEvent('error', (e) => {
    if (!appRun.current) return;
    add(`ERROR ${e.error}`);
    add(`app log: ${recognitionLog()}`);
  });
  useRecognitionEvent('nomatch', () => appRun.current && add('nomatch'));
  useRecognitionEvent('end', () => {
    if (!appRun.current) return;
    appRun.current = false;
    add('end');
    // in the conversation test, ending without a final answer is where it went wrong
    if (round.current) add(`round ${round.current} ended without hearing you`);
    round.current = 0;
    letGoMic();
    clearTimeout(watchdog.current);
    add(`app log: ${recognitionLog()}`);
    setBusy(false);
  });

  /** The app's listener, as a lesson uses it: after the app's player (optionally), letting go of its sound (optionally) */
  const appListen = async (sound: boolean, release: boolean) => {
    const lang = LANGS[langIndex];
    startTest(`app listener ${lang}${sound ? ' after the app’s player' : ''}${sound ? (release ? ', sound let go' : ', sound kept') : ''}: say something`);
    setAudioSession();
    if (sound) {
      playSound(PING);
      add('app player: ping');
      await new Promise((r) => setTimeout(r, 1500));
    }
    if (release) {
      releaseAudioForMic();
      add('released audio');
    }
    appRun.current = true;
    Recognition.start({ lang, interimResults: true, maxAlternatives: 5, continuous: false });
    add('start() called');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      add('(copied)');
    } catch {
      add('(couldn’t copy: take a screenshot instead)');
    }
  };

  if (Platform.OS !== 'web') {
    return (
      <Screen>
        <Text style={styles.text}>The mic test is for the web version.</Text>
      </Screen>
    );
  }
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 10, paddingVertical: 12 }}>
        <Text style={styles.title}>Microphone test</Text>
        <Text style={styles.text}>Run each test, speaking when it says. Then tap Copy log (or screenshot) and send it.</Text>
        <Btn busy={busy} label="1. Microphone only" onPress={micOnly} />
        <View style={styles.row}>
          {LANGS.map((l, i) => (
            <Btn busy={busy} key={l} label={l} on={i === langIndex} onPress={() => setLangIndex(i)} />
          ))}
        </View>
        <Btn busy={busy} label="2. Speech recogniser" onPress={() => recognise(false)} />
        <Btn busy={busy} label="3. Recogniser after a sound" onPress={() => recognise(true)} />
        <Text style={styles.text}>The app’s own way of listening:</Text>
        <Btn busy={busy} label="4. App listener" onPress={() => appListen(false, true)} />
        <Btn busy={busy} label="5. App listener after app sound" onPress={() => appListen(true, true)} />
        <Btn busy={busy} label="6. Same, sound not let go" onPress={() => appListen(true, false)} />
        <Text style={styles.text}>Conversations (3 rounds each):</Text>
        <Btn busy={busy} label="7. As the app does it" onPress={() => conversation('app')} />
        <Btn busy={busy} label="8. Wait for the mic before sounds" onPress={() => conversation('wait')} />
        <Btn busy={busy} label="9. No sounds between rounds" onPress={() => conversation('silent')} />
        <Btn busy={busy} label="10. With Chat’s voices and ping" onPress={() => conversation('chat')} />
        <Btn busy={busy} label="11. Chat, no line played back" onPress={() => conversation('noEcho')} />
        <Btn busy={busy} label="12. Chat, no line played back, no ping" onPress={() => conversation('noPing')} />
        <Btn busy={busy} label="13. Chat, no line played back, mic kept open" onPress={() => conversation('held')} />
        <Btn busy={busy} label="14. Their line with Web Audio (paused)" onPress={() => conversation('webSuspend')} />
        <Btn busy={busy} label="15. Their line with Web Audio (closed)" onPress={() => conversation('webClose')} />
        <Btn busy={busy} label={`Safari audio session for recording: ${session ? 'ON' : 'off'}`} on={session} onPress={() => setSession((s) => !s)} />
        <View style={styles.log}>
          {lines.map((l, i) => (
            <Text key={i} selectable style={styles.mono}>
              {l}
            </Text>
          ))}
        </View>
        <View style={styles.row}>
          <Btn busy={busy} label="Copy log" onPress={copy} on />
          <Btn
            busy={busy}
            label="Stop"
            on
            onPress={() => {
              try {
                rec.current?.abort();
              } catch {}
              if (appRun.current) Recognition.abort();
              appRun.current = false;
              round.current = 0;
              letGoMic();
              setBusy(false);
            }}
          />
          <Btn busy={busy} label="Back" on onPress={goBack} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    title: { fontSize: 24, fontWeight: '900', color: colors.text },
    text: { fontSize: 15, lineHeight: 21, color: colors.text },
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    btn: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, borderWidth: 2, borderColor: colors.primary },
    btnText: { fontSize: 15, fontWeight: '800', color: colors.primaryText },
    log: { backgroundColor: colors.card, borderRadius: 12, padding: 10, minHeight: 120, gap: 2 },
    mono: { fontFamily: Platform.select({ web: 'ui-monospace, Menlo, monospace', default: undefined }), fontSize: 12, color: colors.text },
  }),
);

function Btn({ label, onPress, on, busy }: { label: string; onPress: () => void; on?: boolean; busy: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" disabled={busy && !on} onPress={onPress} style={[styles.btn, on && { backgroundColor: colors.primary }, busy && !on && { opacity: 0.4 }]}>
      <Text style={[styles.btnText, on && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}
