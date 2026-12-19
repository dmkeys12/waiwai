import type { ExpoSpeechRecognitionErrorCode } from 'expo-speech-recognition';
import { Recognition, recognitionLog, releaseRecognition, useRecognitionEvent } from '@/audio/recognition';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { listenLangs } from '@/audio/listenLangs';
import { offlineAfterError, offlineMessage, onDeviceOptions } from '@/audio/offlineListen';
import { OfflineSpeechDownload } from '@/components/OfflineSpeechDownload';
import { releaseAudioForMic } from '@/audio/speech';
import { targetChars, learnReadings, matchSpoken, matchSpokenSoFar, soundsLikeStartOf, closestOption } from '@/audio/speechMatch';
import { SpokenFeedback } from '@/components/SpokenFeedback';
import { TargetText, SpeakerButton } from '@/components/ui';
import { BreakdownButton } from '@/components/WordBreakdown';
import { radius } from '@/config/brand';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { DialogueChoice } from '../types';
import type { Glass } from './glass';


/** After a pause part-way through a line: how long to wait for the rest */
const CARRY_WAIT_MS = 2000;
/** How long a right answer stays on screen, in green, before it's sent */
const SHOW_CORRECT_MS = 2000;
/**
 * Speak mode: shows in English what to say, listens, and works out which answer the learner said.
 * The recogniser runs on the phone (Google on Android, Apple on iPhone, Chrome on the web).
 */

/** 'correct': said a right answer, shown in green for a moment before it's sent */
type Status = 'idle' | 'listening' | 'unclear' | 'error' | 'correct';

const ERROR_TEXT: Partial<Record<ExpoSpeechRecognitionErrorCode, string>> = {
  'not-allowed': 'WaiWai needs the microphone to hear you. Allow microphone access for WaiWai, or tap your answer instead.',
  get 'language-not-supported'() {
    return lang().listen.notSupported;
  },
  'service-not-allowed': 'Speech recognition isn’t available on this device. Tap your answer instead.',
  network: 'Speech recognition needs an internet connection. Check your connection and try again.',
  'audio-capture': 'Couldn’t use the microphone. Is another app using it?',
  busy: 'The speech recogniser is busy. Try again in a moment.',
};

export function SpeakPanel({
  choices,
  triedWrong,
  showTarget: showTargetSetting,
  fullHelp = false,
  glass,
  onToggleTarget,
  onListen,
  onSaid,
  onTapInstead,
  allowListen,
  allowLook,
}: {
  /** Asked before an answer's 🔍 opens */
  allowLook?: () => boolean;
  choices: DialogueChoice[];
  /** Asked before an answer's audio plays: it plays only if this says yes */
  allowListen?: () => boolean;
  triedWrong: string[];
  showTarget: boolean;
  /** Speak practice: Cantonese always shown, no toggle */
  fullHelp?: boolean;
  /** On one of World's inside pages */
  glass?: Glass;
  onToggleTarget: () => void;
  /** Called when the learner plays an answer's audio */
  onListen: () => void;
  /** Called with the option the learner said (right or wrong) */
  onSaid: (c: DialogueChoice) => void;
  onTapInstead: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { settings } = useApp();
  const showTarget = fullHelp || showTargetSetting;
  const [status, setStatus] = useState<Status>('idle');
  const [heard, setHeard] = useState('');
  const [message, setMessage] = useState('');
  /** No internet and offline listening didn't work: offer to download the language */
  const [offline, setOffline] = useState(false);
  const langIndex = useRef(0);
  const active = useRef(false);
  const gotFinal = useRef(false);
  /** The right answer just said, while it's shown before sending */
  const [said, setSaid] = useState<DialogueChoice | null>(null);
  const sendTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(sendTimer.current), []);
  /** What was heard before a pause the recogniser took for the end (see soundsLikeStartOf), and how many times */
  const carry = useRef('');
  const carries = useRef(0);
  /** Listen on once this go has ended */
  const resume = useRef(false);
  /** Listening on: if they don't carry on within a moment, that's all they said */
  const carryWait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const targets = choices.filter((c) => c.isAppropriate);
  // what the learner might say: every option not already ruled out
  const candidates = choices.filter((c) => !triedWrong.includes(c.id));

  useEffect(() => {
    // help the matcher with the readings in this conversation
    for (const c of choices) learnReadings(c.target, c.roman);
  }, [choices]);

  // leaving (the conversation's over, or you've gone): let go of the mic altogether
  useEffect(
    () => () => {
      if (active.current) Recognition.abort();
      releaseRecognition();
    },
    [],
  );

  const listenOptions = () => ({
    lang: listenLangs()[langIndex.current],
    interimResults: true,
    maxAlternatives: 5,
    continuous: false,
    // nudges the recogniser towards the phrases we expect
    contextualStrings: candidates.map((c) => targetChars(c.target).join('')),
    ...onDeviceOptions(),
  });

  const start = async () => {
    setHeard('');
    setMessage('');
    setOffline(false);
    gotFinal.current = false;
    carry.current = '';
    carries.current = 0;
    resume.current = false;
    clearTimeout(carryWait.current);
    try {
      if (!Recognition.isRecognitionAvailable()) {
        setStatus('error');
        setMessage('Speech recognition isn’t available here. On a phone it uses the built-in recogniser; in a browser, use Chrome.');
        return;
      }
      const perm = await Recognition.requestPermissionsAsync();
      if (!perm.granted) {
        setStatus('error');
        setMessage(ERROR_TEXT['not-allowed']!);
        return;
      }
      releaseAudioForMic();
      // the last one still running (Safari on an iPhone doesn't always stop by itself): close it first, or the new one hears nothing
      if (active.current) {
        active.current = false;
        Recognition.abort();
        await new Promise((done) => setTimeout(done, 350));
      }
      active.current = true;
      setStatus('listening');
      Recognition.start(listenOptions());
    } catch (e) {
      active.current = false;
      setStatus('error');
      setMessage(`Couldn’t start listening (${String(e)}).`);
    }
  };

  const stop = () => Recognition.stop();

  useRecognitionEvent('result', (e) => {
    if (!active.current) return;
    clearTimeout(carryWait.current);
    const alternatives = e.results.map((r) => r.transcript).filter(Boolean).map((t) => carry.current + t);
    setHeard(alternatives[0] ?? '');
    // they've already said all of one: count it now, without waiting for the recogniser to notice they've stopped
    const soFar = e.isFinal ? null : matchSpokenSoFar(alternatives, candidates, (c) => c.isAppropriate, settings.speakingLevel);
    if (!e.isFinal && !soFar) return;
    // only the start of one, then a pause it took for the end (a comma): keep what's been heard and listen on
    if (
      !soFar &&
      carries.current < 2 &&
      !matchSpoken(alternatives, candidates, (c) => c.isAppropriate, settings.speakingLevel).option &&
      soundsLikeStartOf(alternatives[0] ?? '', candidates, settings.speakingLevel)
    ) {
      carry.current = alternatives[0] ?? '';
      carries.current += 1;
      resume.current = true;
      return;
    }
    gotFinal.current = true;
    // done with it: close it now (Safari on an iPhone can keep listening after the last word, holding the microphone)
    active.current = false;
    Recognition.abort();
    const { option, heard: matched } = soFar ?? matchSpoken(alternatives, candidates, (c) => c.isAppropriate, settings.speakingLevel);
    if (option?.isAppropriate) {
      // a right answer: the line in green for a moment, so you see what you got right, then it's sent
      setHeard(matched);
      setSaid(option);
      setStatus('correct');
      sendTimer.current = setTimeout(() => onSaid(option), SHOW_CORRECT_MS);
    } else if (option) {
      setHeard(matched);
      setStatus('idle');
      onSaid(option);
    } else {
      setStatus('unclear');
    }
  });

  useRecognitionEvent('nomatch', () => {
    if (!active.current) return;
    gotFinal.current = true;
    setStatus('unclear');
  });

  useRecognitionEvent('error', (e) => {
    if (!active.current) return;
    if (e.error === 'aborted') {
      // Safari stopped the microphone itself, and trying again didn't help
      gotFinal.current = true;
      setStatus('unclear');
      setMessage('The microphone cut out before it heard you. Tap it and try again.');
      return;
    }
    const moreLangs = langIndex.current < listenLangs().length - 1;
    const offlineStep = offlineAfterError(e.error, moreLangs);
    if (offlineStep === 'retry') {
      // no internet: try again with the phone's own recogniser, after the failed one has ended
      langIndex.current = 0;
      active.current = false;
      setTimeout(() => void start(), 300);
      return;
    }
    if (offlineStep === 'offline') {
      gotFinal.current = true;
      langIndex.current = 0;
      setStatus('error');
      setOffline(true);
      setMessage(offlineMessage());
      return;
    }
    if (e.error === 'language-not-supported' && moreLangs) {
      // try the language's other code
      langIndex.current += 1;
      active.current = false;
      void start();
      return;
    }
    gotFinal.current = true;
    if (e.error === 'no-speech' || e.error === 'speech-timeout') {
      setStatus('unclear');
      // listened on after a pause and they'd stopped: what they said before it was all there was
      if (carry.current) return;
      setMessage('I didn’t hear anything. Tap the microphone and speak after the beep.');
      return;
    }
    setStatus('error');
    setMessage(ERROR_TEXT[e.error] ?? `Something went wrong with speech recognition (${e.error}).`);
  });

  useRecognitionEvent('end', () => {
    if (!active.current) return;
    if (resume.current) {
      resume.current = false;
      Recognition.start(listenOptions());
      // not the recogniser's own wait for quiet (5 to 8 seconds): if nothing more comes soon, judge what was said
      carryWait.current = setTimeout(() => {
        if (!active.current) return;
        gotFinal.current = true;
        active.current = false;
        Recognition.abort();
        setStatus('unclear');
      }, CARRY_WAIT_MS);
      return;
    }
    active.current = false;
    setStatus((s) => (s === 'listening' ? (gotFinal.current ? 'idle' : 'unclear') : s));
  });

  const listening = status === 'listening';

  // listening a while and heard nothing: show testers what the recogniser's doing (kept up to date each second)
  const [quietFor, setQuietFor] = useState(0);
  useEffect(() => {
    if (!listening || heard) return;
    const since = Date.now();
    const tick = setInterval(() => setQuietFor(Date.now() - since), 1000);
    return () => {
      clearInterval(tick);
      setQuietFor(0);
    };
  }, [listening, heard]);
  // a go that didn't count: the answer it was nearest, to show which part was off
  const missed = status === 'unclear' && heard ? closestOption(heard, targets, settings.speakingLevel) : null;
  const showQuietLog = listening && !heard && quietFor >= 6000 && !!recognitionLog();

  return (
    <View style={styles.wrap}>
      <View style={styles.headRow}>
        <Text style={styles.prompt}>{targets.length > 1 ? `Say one of these in ${lang().name}:` : `Say this in ${lang().name}:`}</Text>
        {!fullHelp && (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: showTarget }}
            onPress={onToggleTarget}
            hitSlop={8}
          >
            <Text style={styles.link}>{showTarget ? `Hide ${lang().name}` : `Show ${lang().name}`}</Text>
          </Pressable>
        )}
      </View>

      {targets.map((c) => (
        <View key={c.id} style={[styles.target, glass && { backgroundColor: glass.card, borderColor: glass.edge, borderWidth: 1.2, borderRadius: radius.lg, paddingLeft: 18 }]}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.english, glass && { color: glass.english }]}>“{c.english}”</Text>
            {showTarget && <TargetText target={c.target} roman={c.roman} size="sm" align="left" tight ink={glass && { text: glass.text, muted: glass.roman, roles: glass.scheme }} />}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <SpeakerButton text={c.target} label={`Hear how to say “${c.english}”`} onPlay={onListen} allow={allowListen} {...(glass && { style: { backgroundColor: glass.button, borderWidth: 0 }, tint: glass.roman })} />
            {showTarget && <BreakdownButton line={c} tint={glass?.icon} allow={allowLook} />}
          </View>
        </View>
      ))}

      <View style={styles.micArea}>
        <MicButton listening={listening} onPress={status === 'correct' ? () => {} : listening ? stop : start} />
        <Text style={styles.micHint}>{listening ? 'Listening… tap when you’ve finished' : 'Tap the microphone and speak'}</Text>
      </View>

      {/* what was heard and how it went, in a space kept for it, so the microphone doesn't move as words come in */}
      <View style={styles.zone}>
        {status === 'correct' && said ? (
          <SpokenFeedback heard={heard} target={said.target} roman={said.roman} passed ink={glass && { text: glass.text, muted: glass.roman }} />
        ) : status === 'unclear' && missed && showTarget ? (
          <SpokenFeedback heard={heard} target={missed.target} roman={missed.roman} ink={glass && { text: glass.text, muted: glass.roman }} />
        ) : (
          !!heard && (
            <View style={styles.heardBox}>
              <Text style={styles.heardLabel}>I heard</Text>
              <Text style={styles.heardText} numberOfLines={2}>
                {heard}
              </Text>
            </View>
          )
        )}
        {status === 'unclear' && !(missed && showTarget) && (
          <Text style={[styles.note, { color: colors.wrong }]}>
            {message || (missed ? `That didn’t count. Tap Show ${lang().name} to see which part was off.` : 'That didn’t sound like any of the answers. Try again, a little slower.')}
          </Text>
        )}
        {status === 'error' && <Text style={[styles.note, { color: colors.wrong }]}>{message}</Text>}
        {status === 'error' && offline && <OfflineSpeechDownload />}
        {/* what the recogniser did, for testers to send us when it doesn't hear them */}
        {((status === 'unclear' && !missed) || status === 'error' || showQuietLog) && !!recognitionLog() && <Text style={styles.diag}>{recognitionLog()}</Text>}
      </View>

      <Pressable accessibilityRole="button" onPress={onTapInstead} hitSlop={8} style={{ alignSelf: 'center' }}>
        <Text style={styles.link}>Can’t speak right now? Tap instead</Text>
      </Pressable>
    </View>
  );
}

export function MicButton({ listening, onPress }: { listening: boolean; onPress: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!listening) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
    );
    loop.start();
    return () => loop.stop();
  }, [listening, pulse]);

  return (
    <View style={styles.micWrap}>
      {listening && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.micRing,
            {
              borderColor: colors.accent,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }],
            },
          ]}
        />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={listening ? 'Stop listening' : 'Start speaking'}
        onPress={onPress}
        style={({ pressed }) => [
          styles.mic,
          { backgroundColor: listening ? colors.accent : colors.primary, transform: [{ scale: pressed ? 0.94 : 1 }] },
        ]}
      >
        <Text style={styles.micIcon}>{listening ? '■' : '🎤'}</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    wrap: { gap: 8 },
    headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    prompt: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.muted },
    link: { fontSize: 14, fontWeight: '700', color: colors.primaryText },
    target: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderWidth: 2,
      borderRadius: radius.md,
      paddingVertical: 8,
      paddingHorizontal: 12,
      gap: 10,
      flexDirection: 'row',
      alignItems: 'center',
    },
    english: { fontSize: 16, fontWeight: '700', color: colors.text },
    micArea: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
    micWrap: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center' },
    micRing: { position: 'absolute', width: 84, height: 84, borderRadius: 42, borderWidth: 4 },
    mic: {
      width: 76,
      height: 76,
      borderRadius: 38,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 3 },
      elevation: 4,
    },
    micIcon: { fontSize: 32, color: '#fff' },
    // a set width, so the microphone stays put when the words change
    micHint: { fontSize: 14, color: colors.muted, width: 150 },
    // room for what was heard and how it went (a line and its Jyutping, and a line of advice)
    zone: { minHeight: 112, justifyContent: 'center', gap: 4 },
    heardBox: { alignItems: 'center', gap: 2 },
    heardLabel: { fontSize: 12, fontWeight: '800', color: colors.muted, letterSpacing: 1, textTransform: 'uppercase' },
    heardText: { fontSize: 22, color: colors.text },
    note: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
    diag: { fontSize: 10, textAlign: 'center', color: colors.muted, opacity: 0.7 },
  }),
);
