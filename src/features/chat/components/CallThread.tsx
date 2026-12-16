import { lang, liveList } from '@/languages';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { playEffect, stopEffect, stopSpeaking } from '@/audio/speech';
import { Screen, ScrollArea } from '@/components/ui';
import { BreakdownButton, TappableTarget } from '@/components/WordBreakdown';
import { radius } from '@/config/brand';
import { glassFor } from '@/features/world/components/glass';
import { NATIVE, useReducedMotion } from '@/features/world/components/anim';
import { SpeakPanel } from '@/features/world/components/SpeakPanel';
import type { DialogueChoice } from '@/features/world/types';
import { CHARACTERS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { chooseReply, currentReplies, recordHint } from '../engine/chatEngine';
import { isPractice, isSpeaking } from '../engine/medals';
import { linesWithNewWords } from '../engine/newWords';
import { getConversation } from '../data';
import { CHAT_MEDALS } from '@/config/flags';
import { CALL_HELP_PHRASES, CALLER_REPLIES, CallHelp } from '../data/callPhrases';
import type { ChatReply, ChatSession, Conversation } from '../types';
import { ChatAvatar } from './ChatAvatar';
import { Meaning } from './ChatBubbles';
import { chatColour } from './chatColour';

const RING = require('../../../../assets/sounds/ringtone.mp3');
/** The ringtone is about 4 seconds; ring again after a short gap, a few times */
const RING_EVERY_MS = 4600;
const RINGS = 3;
/** A beat before the caller answers you */
const THEIR_TURN_MS = 600;

/** How you answer the phone (喂？ in Hong Kong, which is also how WaiWai got its name; もしもし in Japan) */
const answerChoice = (): DialogueChoice => ({ id: 'answer', ...lang().content.calls.answer, isAppropriate: true });

/** The short ways to ask for it again and slower, for the hint under the call */
const helpSaying = (help: CallHelp) => CALL_HELP_PHRASES.find((p) => p.help === help)?.target.replace(/。$/, '') ?? '';

type FinishResult = Awaited<ReturnType<ReturnType<typeof useApp>['finishChat']>>;

function toChoice(r: ChatReply): DialogueChoice {
  return { id: r.id, target: r.target, roman: r.roman, english: r.english, isAppropriate: r.valid, feedback: r.feedback };
}

/** Replies are written best-first; mix them (the same way each time) so position gives nothing away */
function mixed<T extends { id: string }>(items: T[], seed: string): T[] {
  const h = (t: string) => {
    let x = 2166136261;
    for (let i = 0; i < t.length; i++) x = Math.imul(x ^ t.charCodeAt(i), 16777619);
    return x >>> 0;
  };
  return [...items].sort((a, b) => h(seed + a.id) - h(seed + b.id));
}

/** Asking to hear it again: listened for on every turn, never shown as an answer, never marked wrong */
const HELP_CHOICES: DialogueChoice[] = liveList(() =>
  CALL_HELP_PHRASES.map((p) => ({
  id: p.id,
  target: p.target,
  roman: p.roman,
  english: p.english,
  isAppropriate: false,
})),
);

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * A phone call: it rings, you pick up by saying 喂 (or the language's 'hello' on the phone), then it's all listening and speaking. You hear each
 * line (the words stay hidden until you ask for them, which counts as a hint) and reply by saying it.
 */
export function CallThread({
  conv,
  initial,
  onQuit,
  onFinished,
}: {
  conv: Conversation;
  initial: ChatSession;
  onQuit: () => void;
  onFinished: (r: FinishResult, s: ChatSession) => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const reduced = useReducedMotion();
  const { speak, saveChatSession, finishChat } = useApp();
  const character = CHARACTERS[conv.characterId];
  const gender = character?.voice;
  const color = chatColour(conv, colors.primary);
  const resumed = initial.turns.some((t) => t.speaker === 'me');

  const [phase, setPhase] = useState<'ringing' | 'call' | 'ended'>(resumed ? 'call' : 'ringing');
  const [session, setSession] = useState(initial);
  // with medals, calls have World's four ways: the reading ways are tapped, the practices show the words
  const mode = initial.mode;
  const reading = CHAT_MEDALS && !isSpeaking(mode) && mode !== 'challenge';
  const allWords = CHAT_MEDALS && isPractice(mode);
  const test = CHAT_MEDALS && (mode === 'practice' || mode === 'speak');
  const [wordsAsked, setWords] = useState(false);
  const words = wordsAsked || allWords;
  const newWordLines = useMemo(() => {
    const raw = getConversation(conv.id);
    return raw ? linesWithNewWords(raw) : new Set<string>();
  }, [conv.id]);
  const [showTarget, setShowTarget] = useState(false);
  const [tappingAsked, setTapping] = useState(false);
  const tapping = tappingAsked || reading;
  const [wrong, setWrong] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  // what they've just said: their lines since your last reply
  const lastMine = session.turns.map((t) => t.speaker).lastIndexOf('me');
  const theirLines = session.turns.slice(lastMine + 1).filter((t) => t.speaker === 'them');
  const replies = useMemo(() => mixed(currentReplies(conv, session), session.startedAt + session.nodeId), [conv, session]);
  // for the play-through check (scripts/play-through.js), which picks a fitting reply: dev builds only (like a chat's)
  if (__DEV__ && typeof window !== 'undefined')
    Object.assign(window, {
      __chat: {
        nodeId: phase === 'ringing' ? 'ringing' : session.nodeId,
        replies: phase === 'call' && tapping ? replies.map((r) => ({ id: r.id, target: r.target, ok: r.valid })) : [],
        status: phase === 'ended' ? 'completed' : session.status,
        step: speaking ? 'typing' : 'idle',
        saving: phase === 'ended' ? 'saved' : 'idle',
        wrong: wrong ?? undefined,
        feedback: wrong ?? undefined,
        sayIt: phase === 'call' && !tapping,
        ringing: phase === 'ringing',
      },
    });

  /** Say what they last said; `slow` for the Slower button, `first` for what they say before repeating */
  const say = (s: ChatSession, then?: () => void, opts: { slow?: boolean; first?: string } = {}) => {
    const mine = s.turns.map((t) => t.speaker).lastIndexOf('me');
    const lines = s.turns.slice(mine + 1).filter((t) => t.speaker === 'them');
    if (!lines.length) return then?.();
    setSpeaking(true);
    speak((opts.first ?? '') + lines.map((t) => t.line.target).join(''), {
      gender,
      who: conv.characterId,
      slow: opts.slow,
      onDone: () => {
        setSpeaking(false);
        then?.();
      },
    });
  };

  // ring, ring
  useEffect(() => {
    if (phase !== 'ringing') return;
    // its own timer, so answering stops the ringing without cancelling anything else
    let n = 0;
    let t: ReturnType<typeof setTimeout> | undefined;
    const ring = () => {
      if (n++ >= RINGS) return;
      playEffect(RING, 0.8, { always: true });
      t = setTimeout(ring, RING_EVERY_MS);
    };
    ring();
    return () => {
      clearTimeout(t);
      stopEffect();
    };
  }, [phase]);

  // the call timer
  useEffect(() => {
    if (phase !== 'call') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // leaving the screen ends everything
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      stopEffect();
      stopSpeaking();
    },
    [],
  );

  // a resumed call carries on with what they last said
  useEffect(() => {
    if (resumed) later(300, () => say(initial));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answer = () => {
    if (phase !== 'ringing') return;
    stopEffect();
    setPhase('call');
    later(THEIR_TURN_MS, () => say(session));
  };

  const hangUp = () => {
    stopEffect();
    stopSpeaking();
    onQuit();
  };

  const finish = (s: ChatSession) => {
    setPhase('ended');
    finishChat(s)
      .then((r) => later(1200, () => onFinished(r, s)))
      .catch(() => later(1200, onQuit));
  };

  /** You asked them to say it again (吓？ 唔該講多次) or more slowly (唔該講慢啲): they agree, then repeat */
  const askAgain = (help: CallHelp) => {
    if (speaking || phase !== 'call') return;
    setWrong(null);
    say(session, undefined, { slow: help === 'slow', first: CALLER_REPLIES[help].target });
  };

  const reply = (replyId: string) => {
    const res = chooseReply(conv, session, replyId);
    if (res.kind === 'ignored') return;
    setSession(res.session);
    saveChatSession(conv.id, res.session);
    if (res.kind === 'wrong') {
      setWrong(res.feedback);
      return;
    }
    setWrong(null);
    setWords(false);
    setTapping(false);
    const next = res.session;
    later(THEIR_TURN_MS, () => say(next, next.status === 'completed' ? () => finish(next) : undefined));
  };

  /** Help in a test (the words, tapping instead of speaking): this call counts as practice */
  const hint = () => {
    const s = recordHint(session, -1);
    setSession(s);
    saveChatSession(conv.id, s);
  };

  const showWords = () => {
    if (words) return setWords(false);
    setWords(true);
    if (allWords) return;
    let s = session;
    for (const t of theirLines) s = recordHint(s, t.seq);
    if (s !== session) {
      setSession(s);
      saveChatSession(conv.id, s);
    }
  };

  if (phase === 'ringing') {
    return (
      <Screen page={glassFor(colors.scheme).page}>
        <ScrollArea contentContainerStyle={styles.ringWrap} showsVerticalScrollIndicator={false}>
          <Text style={styles.incoming}>Incoming call</Text>
          <Pulse color={color} reduced={reduced} size={168}>
            <ChatAvatar characterId={conv.characterId} size={168} ring={color} />
          </Pulse>
          <Text style={styles.caller}>
            {character?.name} {character?.targetName}
          </Text>
          <Text style={styles.muted}>is calling you…</Text>
          <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
            <SpeakPanel
              choices={[answerChoice()]}
              triedWrong={[]}
              showTarget
              fullHelp
              onToggleTarget={() => {}}
              onListen={stopEffect}
              onSaid={answer}
              onTapInstead={answer}
            />
          </View>
          <View style={styles.ringButtons}>
            <Pressable accessibilityRole="button" accessibilityLabel="Decline the call" onPress={hangUp} style={[styles.roundBtn, { backgroundColor: colors.wrong }]}>
              <Text style={styles.roundIcon}>✕</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Answer the call" onPress={answer} style={[styles.roundBtn, { backgroundColor: colors.correct }]}>
              <Text style={styles.roundIcon}>📞</Text>
            </Pressable>
          </View>
        </ScrollArea>
      </Screen>
    );
  }

  return (
    <Screen page={glassFor(colors.scheme).page}>
      {/* like a phone call: their photo big in the middle, pulsing while they talk */}
      <View style={styles.callTop}>
        <Pulse color={color} reduced={reduced || !speaking || phase === 'ended'} size={116}>
          <ChatAvatar characterId={conv.characterId} size={116} ring={color} />
        </Pulse>
        <Text style={styles.callName}>
          {character?.name} {character?.targetName}
        </Text>
        <Text style={styles.muted}>{phase === 'ended' ? 'Call ended' : `📞 ${clock(seconds)}`}</Text>
        {phase === 'call' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hang up"
            onPress={hangUp}
            hitSlop={6}
            style={[styles.hangUp, { backgroundColor: colors.wrong }]}
          >
            <Text style={styles.hangUpText}>✕</Text>
          </Pressable>
        )}
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 30, gap: 12 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.theySaid, { borderColor: color }]}>
          <Text style={styles.theySaidLabel}>{speaking ? `🔊 ${character?.name} is speaking…` : `${character?.name} said`}</Text>
          {words ? (
            theirLines.map((t) => (
              <View key={t.seq} style={{ gap: 1 }}>
                <TappableTarget line={{ ...t.line, who: conv.characterId, gender }}>
                  <Text style={styles.target}>{t.line.target}</Text>
                </TappableTarget>
                <Text style={styles.muted}>
                  <Meaning roman={t.line.roman} english={t.line.english} />
                </Text>
              </View>
            ))
          ) : (
            <>
              <Text style={styles.hidden}>{reading ? 'Listen, then pick your reply.' : 'Listen, then reply out loud.'}</Text>
              {/* in the tests, lines with words Learn hasn't taught yet come with the English, free */}
              {test &&
                theirLines
                  .filter((t) => newWordLines.has(`${t.nodeId}:${conv.nodes[t.nodeId]?.messages.findIndex((m) => m.target === t.line.target)}`))
                  .map((t) => (
                    <Text key={t.seq} style={styles.muted}>
                      “{t.line.english}”
                    </Text>
                  ))}
            </>
          )}
          <View style={styles.theySaidButtons}>
            <Pressable accessibilityRole="button" onPress={() => say(session)} hitSlop={8} disabled={speaking || phase === 'ended'}>
              <Text style={[styles.link, (speaking || phase === 'ended') && { opacity: 0.4 }]}>🔁 Again</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Say it again, more slowly"
              onPress={() => say(session, undefined, { slow: true })}
              hitSlop={8}
              disabled={speaking || phase === 'ended'}
            >
              <Text style={[styles.link, (speaking || phase === 'ended') && { opacity: 0.4 }]}>🐢 Slower</Text>
            </Pressable>
            {!allWords && (
              <Pressable accessibilityRole="button" onPress={showWords} hitSlop={8}>
                <Text style={styles.link}>{words ? 'Hide words' : '💡 Show words'}</Text>
              </Pressable>
            )}
          </View>
        </View>

        {!!wrong && (
          <View style={styles.wrongBox} accessibilityLiveRegion="polite">
            <Text style={styles.body}>
              <Text style={{ fontWeight: '800' }}>✗ Not quite. </Text>
              {wrong}
            </Text>
          </View>
        )}

        {phase === 'ended' ? (
          <Text style={[styles.muted, { textAlign: 'center' }]}>Call ended. Well done!</Text>
        ) : tapping ? (
          <View style={{ gap: 8 }}>
            {replies.map((r) => (
              <View key={r.id} style={[styles.tapReply, session.wrongOnNode.includes(r.id) && { opacity: 0.4 }]}>
                <Pressable
                  accessibilityRole="button"
                  disabled={session.wrongOnNode.includes(r.id)}
                  onPress={() => reply(r.id)}
                  style={{ flex: 1, gap: 2 }}
                >
                  <Text style={styles.target}>{r.target}</Text>
                  {/* a Reading Test shows the characters and Jyutping, like World's; the English waits till you ask for the words */}
                  <Text style={styles.muted}>{!reading || words ? <Meaning roman={r.roman} english={r.english} /> : r.roman}</Text>
                </Pressable>
                <BreakdownButton
                  line={r}
                  tint={glassFor(colors.scheme).icon}
                  // looking a reply up in a test is help
                  allow={() => {
                    if (test && !words) hint();
                    return true;
                  }}
                />
              </View>
            ))}
            {!reading && (
              <Pressable accessibilityRole="button" onPress={() => setTapping(false)} hitSlop={8} style={{ alignSelf: 'center' }}>
                <Text style={styles.link}>🎤 Speak instead</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <>
            <SpeakPanel
              key={session.nodeId}
              // your answers, plus asking them to repeat: those are listened for but not shown as answers
              choices={[...replies.map(toChoice), ...HELP_CHOICES]}
              triedWrong={session.wrongOnNode}
              showTarget={showTarget}
              fullHelp={CHAT_MEDALS && mode === 'speakPractice'}
              onToggleTarget={() => {
                if (test && !showTarget) hint();
                setShowTarget(!showTarget);
              }}
              onListen={() => test && hint()}
              onSaid={(c) => {
                const help = CALL_HELP_PHRASES.find((p) => p.id === c.id);
                if (help) askAgain(help.help);
                else reply(c.id);
              }}
              onTapInstead={() => {
                if (test) hint();
                setTapping(true);
              }}
            />
            <Text style={styles.helpHint}>
              Didn’t catch it? Say {helpSaying('again')} to hear it again, or {helpSaying('slow')} for slower.
            </Text>
          </>
        )}
      </ScrollArea>
    </Screen>
  );
}

/** The caller's picture pulses while it rings, and while they're talking on the call */
function Pulse({ color, reduced, size, children }: { color: string; reduced: boolean; size: number; children: React.ReactNode }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }));
    loop.start();
    return () => {
      loop.stop();
      v.setValue(0);
    };
  }, [reduced, v]);
  const ring = size + 16;
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: ring * 1.3, height: ring * 1.3, marginVertical: -ring * 0.12 }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: ring,
          height: ring,
          borderRadius: ring / 2,
          borderWidth: 3,
          borderColor: color,
          opacity: reduced ? 0 : v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) }],
        }}
      />
      {children}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    ringWrap: { alignItems: 'center', paddingTop: 24, paddingBottom: 30, gap: 4 },
    incoming: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: colors.muted, textTransform: 'uppercase' },
    caller: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 4 },
    muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
    body: { fontSize: 15, lineHeight: 21, color: colors.text },
    ringButtons: { flexDirection: 'row', gap: 64, marginTop: 18 },
    roundBtn: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
    roundIcon: { fontSize: 28, color: '#FFFFFF', fontWeight: '800' },
    callTop: { alignItems: 'center', paddingTop: 6, paddingBottom: 10 },
    callName: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 2 },
    // on the left, where a chat's back button is
    hangUp: { position: 'absolute', top: 8, left: 0, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
    hangUpText: { color: '#FFFFFF', fontWeight: '900', fontSize: 18 },
    theySaid: { backgroundColor: glassFor(colors.scheme).card, borderRadius: radius.lg, borderWidth: 2, padding: 14, gap: 8 },
    theySaidLabel: { fontSize: 13, fontWeight: '800', color: colors.muted },
    hidden: { fontSize: 15, color: colors.muted, fontStyle: 'italic' },
    target: { fontSize: 20, fontWeight: '700', color: colors.text },
    theySaidButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
    link: { fontSize: 14, fontWeight: '700', color: colors.primaryText },
    wrongBox: { backgroundColor: colors.noteBg, borderRadius: radius.md, padding: 12 },
    tapReply: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: glassFor(colors.scheme).card, borderRadius: radius.md, borderWidth: 1.2, borderColor: glassFor(colors.scheme).edge, padding: 12 },
    helpHint: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: -4 },
  }),
);
