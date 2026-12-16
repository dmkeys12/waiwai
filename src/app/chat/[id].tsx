import { useLocalSearchParams, useRouter } from 'expo-router';
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { lang } from '@/languages';
import { playEffect, stopSpeaking } from '@/audio/speech';
import { Button, ProgressBar, Screen, ScrollArea, SpeakerButton } from '@/components/ui';
import { radius } from '@/config/brand';
import { aboutSlots } from '@/content';
import { CallThread } from '@/features/chat/components/CallThread';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { ChatBubble, HintChip, Meaning, ReplyOption, Shown, TypingBubble, VoiceNote } from '@/features/chat/components/ChatBubbles';
import { CONVERSATIONS, getConversation } from '@/features/chat/data';
import { chatColour } from '@/features/chat/components/chatColour';
import { CALL_HELP_PHRASES, CALL_HELP_SHOWN } from '@/features/chat/data/callPhrases';
import { chooseReply, currentReplies, recordHint, sessionProgress, startSession } from '@/features/chat/engine/chatEngine';
import { personalise } from '@/features/chat/engine/personalise';
import { linesWithNewWords } from '@/features/chat/engine/newWords';
import { daysBetween, localDate, REFRESH, refreshStatus, reviewStateOf } from '@/features/chat/engine/refresh';
import { accuracy } from '@/features/chat/engine/scoring';
import type { ChatMode, ChatReply, ChatSession, Conversation } from '@/features/chat/types';
import { CHAT_MODE_NAMES, CHAT_MODES, chatMedals, chatStartMode, isPractice, isSpeaking, MEDAL_TEST, nextChatMedal } from '@/features/chat/engine/medals';
import { CHAT_MEDALS } from '@/config/flags';
import { SpeakPanel } from '@/features/world/components/SpeakPanel';
import type { DialogueChoice } from '@/features/world/types';
import { MedalPair } from '@/features/world/components/Medal';
import { MedalWon } from '@/features/world/components/MedalWon';
import { useReducedMotion } from '@/features/world/components/anim';
import { CHARACTERS } from '@/features/world/data/world';
import { ChatGlass, useLeaveChat } from '@/features/chat/components/ChatScenery';
import { useApp } from '@/state/AppState';
import { glassFor } from '@/features/world/components/glass';
import { COLOURS_ALL, COLOURS_NONE, ColourLevelProvider, makeStyles, useColors } from '@/state/theme';

const PING = require('../../../assets/sounds/ping.mp3');
/** How long the message ping plays before the character's voice starts */
const PING_MS = 350;

/** Pause after your reply is spoken before the character starts typing, and how long they "type" */
const AFTER_ECHO_MS = 250;
const TYPING_MS = 850;
/** If speech never reports that it finished, carry on after this long */
const ECHO_MAX_MS = 6000;

const MODE_LABEL: Record<ChatMode, string> = CHAT_MEDALS ? CHAT_MODE_NAMES : { ...CHAT_MODE_NAMES, guided: 'Guided' };
/** Calls had one way to play, so they were just called a phone call; with medals they have World's four */
const modeLabel = (conv: Conversation, mode: ChatMode) => (conv.kind === 'call' && !CHAT_MEDALS ? 'Phone call' : MODE_LABEL[mode]);

const MODES: readonly ChatMode[] = CHAT_MODES;
const ALL_SHOWN: Shown = { roman: true, english: true };
const NONE_SHOWN: Shown = { roman: false, english: false };

type FinishResult = Awaited<ReturnType<ReturnType<typeof useApp>['finishChat']>>;
type Phase = 'intro' | 'chat' | 'done' | 'transcript';

/** Small stable hash, so replies get a mixed-up order that stays put for a whole play-through */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Replies are written with the best one first; show them in a mixed order so position gives nothing away */
function mixed<T extends { id: string }>(items: T[], seed: string): T[] {
  return [...items].sort((a, b) => hash(seed + a.id) - hash(seed + b.id));
}

/** A saved unfinished session that still matches the current content */
function resumable(conv: Conversation, s: ChatSession | undefined): ChatSession | undefined {
  return s && s.contentVersion === conv.contentVersion && conv.nodes[s.nodeId] ? s : undefined;
}

/** A chat or call, in the Chat tab's glass */
export default function ChatScreen() {
  return (
    <ChatGlass>
      <ChatPlay />
    </ChatGlass>
  );
}

function ChatPlay() {
  const { id, view, mode: modeParam } = useLocalSearchParams<{ id: string; view?: string; mode?: string }>();
  // back to the list, the glass dropping back down to it if that's where it came from
  const goBack = useLeaveChat();
  const router = useRouter();
  const styles = useStyles();
  const colors = useColors();
  const { chat, saveChatSession, settings } = useApp();
  // filled in with the learner's name, country and job from Settings › About you (or the examples)
  const conv = useMemo(() => {
    const raw = getConversation(id);
    return raw && personalise(raw, aboutSlots(settings.aboutYou));
  }, [id, settings.aboutYou]);
  // with medals there's no screen before the chat: it starts in the way picked on the Chat page (or the suggested one),
  // and always from the start: they're short, and the earlier messages are what the later ones make sense with
  const [boot] = useState(() => {
    if (!CHAT_MEDALS || !conv || view === 'transcript') return null;
    const picked = MODES.includes(modeParam as ChatMode) ? (modeParam as ChatMode) : chatStartMode(chat.conversations[conv.id]);
    return { session: startSession(conv, picked), fresh: true };
  });
  const [phase, setPhase] = useState<Phase>(boot ? 'chat' : view === 'transcript' && chat.conversations[id]?.lastTranscript ? 'transcript' : 'intro');
  const [session, setSession] = useState<ChatSession | null>(boot?.session ?? null);
  const [result, setResult] = useState<FinishResult | null>(null);
  const begin = (mode: ChatMode, resume?: ChatSession) => {
    if (!conv) return;
    const s = resume ?? startSession(conv, mode);
    if (!resume) saveChatSession(conv.id, s);
    setSession(s);
    setResult(null);
    setPhase('chat');
  };
  // with medals the chat is saved as soon as it opens (see `boot`)
  useEffect(() => {
    if (conv && boot?.fresh) saveChatSession(conv.id, boot.session);
    // once, when the screen opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!conv) {
    return (
      <Screen page={glassFor(colors.scheme).page}>
        <View style={styles.center}>
          <Text style={styles.h1}>Conversation not found</Text>
          <Text style={styles.body}>It may have been renamed or removed.</Text>
          <Button label="Back to Chat" onPress={() => router.replace('/chat')} />
        </View>
      </Screen>
    );
  }


  if (phase === 'chat' && session) {
    const Thread = conv.kind === 'call' ? CallThread : ChatThread;
    return (
      <Thread
        // a fresh screen for each play-through
        key={session.startedAt}
        conv={conv}
        initial={session}
        onQuit={goBack}
        onFinished={(r, s) => {
          setResult(r);
          setSession(s);
          setPhase('done');
        }}
      />
    );
  }
  if (phase === 'done' && session && result) {
    return (
      <Results
        conv={conv}
        session={session}
        result={result}
        onReview={() => setPhase('transcript')}
        onPlay={(mode) => begin(mode)}
        // the next one opens in the glass already risen, and drops back to the list as this one would
        onNext={(next) => router.replace({ pathname: '/chat/[id]', params: { id: next } })}
        onBack={goBack}
      />
    );
  }
  const transcript = session?.status === 'completed' ? session : chat.conversations[conv.id]?.lastTranscript;
  if (phase === 'transcript' && transcript) {
    return <Transcript conv={conv} session={transcript} onBack={() => (result ? setPhase('done') : goBack())} />;
  }
  return <Intro conv={conv} onBack={goBack} onStart={begin} onReview={() => setPhase('transcript')} />;
}

// ── Intro ──────────────────────────────────────────────────────────────

function Intro({
  conv,
  onBack,
  onStart,
  onReview,
}: {
  conv: Conversation;
  onBack: () => void;
  onStart: (mode: ChatMode, resume?: ChatSession) => void;
  onReview: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { chat, chatLockedBy } = useApp();
  const record = chat.conversations[conv.id];
  const saved = chat.sessions[conv.id];
  const open = resumable(conv, saved);
  const [mode, setMode] = useState<ChatMode>(open?.mode ?? (record?.best.guided ? 'challenge' : 'guided'));
  const lock = chatLockedBy(conv);
  const character = CHARACTERS[conv.characterId];
  const color = chatColour(conv, colors.primary);

  return (
    <Screen page={glassFor(colors.scheme).page}>
      <TopBar onBack={onBack} title="Chat" />
      <ScrollArea contentContainerStyle={{ paddingBottom: 24, gap: 12 }} showsVerticalScrollIndicator={false}>
        <View style={styles.introHead}>
          <ChatAvatar characterId={conv.characterId} size={72} ring={color} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.h1}>{conv.title}</Text>
            <Text style={styles.muted}>
              With {character?.name} {character?.targetName} · {character?.role}
            </Text>
          </View>
        </View>
        <Text style={styles.scenario}>{conv.scenario}</Text>
        <Text style={styles.practise}>
          <Text style={styles.practiseLabel}>You’ll practise: </Text>
          {conv.learningObjectives.join(' · ')}
        </Text>
        {conv.kind === 'call' && (
          <View style={styles.handy}>
            <Text style={styles.practiseLabel}>Handy on a call: you can say these any time</Text>
            {CALL_HELP_PHRASES.filter((p) => CALL_HELP_SHOWN.includes(p.id)).map((p) => (
              <View key={p.id} style={styles.handyRow}>
                {/* the phrase over its meaning, so a long one (もう一度お願いします) leaves its meaning room */}
                <View style={{ flex: 1 }}>
                  <Text style={styles.handyTarget}>{p.target}</Text>
                  <Text style={styles.muted}>
                    <Meaning roman={p.roman} english={p.english} />
                  </Text>
                </View>
                <SpeakerButton text={p.target} label={`Hear ${p.english}`} tint={glassFor(colors.scheme).icon} style={{ backgroundColor: glassFor(colors.scheme).button, borderWidth: 0 }} />
              </View>
            ))}
          </View>
        )}

        {record && (
          <View style={styles.bestRow}>
            <Text style={styles.muted}>
              {conv.kind === 'call' ? (
                <>Best: {record.best.challenge ? <StarsText n={record.best.challenge.stars} /> : '–'}</>
              ) : (
                <>
                  Best: Guided {record.best.guided ? <StarsText n={record.best.guided.stars} /> : '–'} · Challenge{' '}
                  {record.best.challenge ? <StarsText n={record.best.challenge.stars} /> : '–'}
                </>
              )}
            </Text>
            <Pressable accessibilityRole="button" onPress={onReview} hitSlop={8}>
              <Text style={styles.link}>Last chat ›</Text>
            </Pressable>
          </View>
        )}

        {lock ? (
          <View style={styles.lockBox}>
            <Text style={styles.body}>
              🔒 Finish Unit {lock.unitNumber} · {lock.unitTitle} in Learn to unlock this conversation.
            </Text>
          </View>
        ) : (
          <>
            {open && (
              <View style={[styles.card, { borderColor: colors.primary }]}>
                <Text style={styles.body}>
                  You’re part-way through ({modeLabel(conv, open.mode)}, {open.turns.filter((t) => t.speaker === 'me').length} replies so far).
                </Text>
                <Button label="Continue conversation" onPress={() => onStart(open.mode, open)} />
              </View>
            )}
            <RefreshButton conv={conv} />
            {saved && !open && (
              <Text style={styles.muted}>This conversation has been updated since you last played it, so it starts from the beginning.</Text>
            )}
            {conv.kind === 'call' ? (
              <Button label={open ? '📞 Call again' : '📞 Start the call'} variant={open ? 'secondary' : undefined} onPress={() => onStart('challenge')} />
            ) : (
              <>
            <View style={styles.modes} accessibilityRole="radiogroup">
              {(['guided', 'challenge'] as const).map((m) => (
                <Pressable
                  key={m}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: mode === m }}
                  onPress={() => setMode(m)}
                  style={[styles.modeTab, mode === m && { backgroundColor: color }]}
                >
                  <Text style={[styles.modeTabText, mode === m && styles.modeTabTextOn]}>{MODE_LABEL[m]}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.modeDesc}>
              {mode === 'guided'
                ? `${lang().romanName} and English on everything. Take your time and learn the conversation.`
                : `Characters only. Tap for ${lang().romanName} or English when you need it (hints cost a little of your stars).`}
            </Text>
            <Button
              label={open ? `Start again · ${MODE_LABEL[mode]}` : `${record ? 'Replay' : 'Start'} · ${MODE_LABEL[mode]}`}
              variant={open ? 'secondary' : undefined}
              onPress={() => onStart(mode)}
            />
              </>
            )}
          </>
        )}
        {conv.review === 'draft' && <Text style={styles.draft}>Draft content: still to be checked by a native speaker.</Text>}
      </ScrollArea>
    </Screen>
  );
}

/** A passed conversation can be refreshed here: when it's due, or early for practice */
function RefreshButton({ conv }: { conv: Conversation }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { chat } = useApp();
  const review = reviewStateOf(chat.conversations[conv.id]);
  if (!review) return null;
  const today = localDate();
  const status = refreshStatus(review, today);
  const days = daysBetween(today, review.nextDue);
  const due = status === 'due' || status === 'practice';
  return (
    <View style={[styles.card, { borderColor: due ? colors.gold : colors.border, gap: 8 }]}>
      <Text style={styles.body}>
        {due
          ? `⏰ Due for a refresh: ${REFRESH.questions} quick questions, about ${REFRESH.minutes} minutes.`
          : `Next refresh in ${days} day${days === 1 ? '' : 's'}. You can refresh early for practice; it won’t change the schedule.`}
      </Text>
      <Button
        label={due ? '↻ Start the refresh' : '↻ Quick refresh'}
        variant={due ? 'primary' : 'secondary'}
        onPress={() => router.push({ pathname: '/refresh/[id]', params: { id: conv.id } })}
      />
    </View>
  );
}

function StarsText({ n }: { n: number }) {
  const colors = useColors();
  return (
    <Text accessibilityLabel={`${n} of 3 stars`}>
      {[1, 2, 3].map((i) => (
        <Text key={i} style={{ color: i <= n ? colors.gold : colors.locked }}>
          ★
        </Text>
      ))}
    </Text>
  );
}

function TopBar({ onBack, title, children }: { onBack: () => void; title?: string; children?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.topBar}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} hitSlop={8} style={styles.backButton}>
        <Text style={styles.back}>‹</Text>
      </Pressable>
      {children ?? (
        <Text style={styles.topTitle} numberOfLines={1}>
          {title}
        </Text>
      )}
    </View>
  );
}

// ── The conversation ──────────────────────────────────────────────────

function ChatThread({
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
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const { settings, speak, saveChatSession, finishChat } = useApp();
  const character = CHARACTERS[conv.characterId];
  const gender = character?.voice;
  // the tests (and Challenge) hide the words until you ask; the practices show everything
  const challenge = !isPractice(initial.mode);
  // the speaking ways: you say your reply (or tap it, if you can't speak just now)
  const speaking = isSpeaking(initial.mode);
  const test = CHAT_MEDALS && challenge && initial.mode !== 'challenge';
  const newWordLines = useMemo(() => {
    const raw = getConversation(conv.id);
    return raw ? linesWithNewWords(raw) : new Set<string>();
  }, [conv.id]);
  const isNewWordsLine = (t: { nodeId: string; line: { target: string } }) =>
    newWordLines.has(`${t.nodeId}:${conv.nodes[t.nodeId]?.messages.findIndex((m) => m.target === t.line.target)}`);
  const [tapNode, setTapNode] = useState<string | null>(null);
  // voice messages play as they arrive, whatever the auto-play setting
  const autoPlay = settings.autoPlayAudio || (CHAT_MEDALS && speaking);
  const [showSaying, setShowSaying] = useState(false);
  // the help pressed once in a test (warned, not used yet)
  const [armed, setArmed] = useState<string | null>(null);

  const [session, setSession] = useState(initial);
  /** Bubbles on screen; the rest appear after the character has "typed" */
  const [visible, setVisible] = useState(initial.turns.length);
  const [step, setStep] = useState<'idle' | 'echo' | 'typing'>('idle');
  const [wrong, setWrong] = useState<{ id: string; feedback: string } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  /** Challenge: hints revealed per bubble, and for the reply options per node */
  const [revealed, setRevealed] = useState<Record<number, Shown>>({});
  const [optionHints, setOptionHints] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'error'>(initial.status === 'completed' ? 'error' : 'idle');
  const [result, setResult] = useState<FinishResult | null>(null);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scroller = useRef<ScrollViewInstance>(null);
  /** Follow new messages unless the learner has scrolled up to reread */
  const atBottom = useRef(true);
  /** While the app is scrolling itself, ignore the scroll events that produces */
  const followUntil = useRef(0);
  const scrollDown = useCallback(() => {
    if (!atBottom.current) return;
    followUntil.current = Date.now() + 800;
    scroller.current?.scrollToEnd({ animated: !reduced });
  }, [reduced]);

  const later = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };

  // say what's waiting on screen when the conversation opens (or reopens)
  useEffect(() => {
    if (autoPlay && initial.status === 'awaiting') {
      const waiting = initial.turns.filter((t) => t.speaker === 'them' && t.nodeId === initial.nodeId);
      const say = () => speak(waiting.map((t) => t.line.target).join(''), { gender, who: conv.characterId });
      // a brand-new conversation: their first message arrives with a ping
      if (!initial.turns.some((t) => t.speaker === 'me')) {
        playEffect(PING);
        later(PING_MS, say);
      } else say();
    }
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      stopSpeaking();
    };
    // only when the screen opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = (s: ChatSession) => {
    setSession(s);
    saveChatSession(conv.id, s);
  };

  const finish = (s: ChatSession) => {
    setSaving('saving');
    finishChat(s)
      .then((r) => {
        setResult(r);
        setSaving('saved');
      })
      .catch(() => setSaving('error'));
  };

  /** `said`: you said it out loud, so it isn't played back to you (like a real conversation, they just answer) */
  const choose = (replyId: string, said = false) => {
    if (step !== 'idle' || session.status === 'completed') return;
    const res = chooseReply(conv, session, replyId);
    if (res.kind === 'ignored') return;
    if (res.kind === 'wrong') {
      commit(res.session);
      setWrong({ id: replyId, feedback: res.feedback });
      return;
    }
    const next = res.session;
    commit(next);
    atBottom.current = true;
    setWrong(null);
    setNote(res.reply.note ?? null);
    setVisible(session.turns.length + 1);
    setStep('echo');

    let moved = false;
    const reply = () => {
      if (moved) return;
      moved = true;
      setStep('typing');
      later(TYPING_MS, () => {
        setVisible(next.turns.length);
        setStep('idle');
        const theirs = next.turns.slice(session.turns.length + 1);
        if (autoPlay && theirs.length) {
          // a soft ping as their message lands, then they speak
          playEffect(PING);
          later(PING_MS, () => speak(theirs.map((t) => t.line.target).join(''), { gender, who: conv.characterId }));
        }
        if (next.status === 'completed') finish(next);
      });
    };
    if (autoPlay && !said) {
      // the character waits for your line to finish
      speak(res.reply.target, { onDone: () => later(AFTER_ECHO_MS, reply) });
      later(ECHO_MAX_MS, reply);
    } else later(AFTER_ECHO_MS, reply);
  };

  const reveal = (seq: number, part: keyof Shown) => {
    const was = revealed[seq] ?? NONE_SHOWN;
    if (was[part]) return;
    if (!askHelp(`reveal-${seq}-${part}`)) return;
    setRevealed({ ...revealed, [seq]: { ...was, [part]: true } });
    commit(recordHint(session, seq));
  };

  const revealOptions = () => {
    if (!askHelp('options')) return;
    setOptionHints({ ...optionHints, [session.nodeId]: true });
    commit(recordHint(session, -1));
  };

  // after every step (your reply, typing, their answer, feedback), once the screen has settled
  useEffect(() => {
    const t = setTimeout(scrollDown, 80);
    return () => clearTimeout(t);
  }, [visible, step, wrong, note, session.status, scrollDown]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    if (Date.now() < followUntil.current) return;
    atBottom.current = contentSize.height - layoutMeasurement.height - contentOffset.y < 80;
  };

  const replies = step === 'idle' ? mixed(currentReplies(conv, session), session.startedAt + session.nodeId) : [];
  const sayIt = speaking && tapNode !== session.nodeId;
  // for the play-through check (scripts/play-through.js), which picks a fitting reply: dev builds only
  if (__DEV__ && typeof window !== 'undefined')
    Object.assign(window, { __chat: { nodeId: session.nodeId, replies: replies.map((r) => ({ id: r.id, target: r.target, ok: r.valid })), status: session.status, step, saving, wrong: wrong?.id, feedback: wrong?.feedback, sayIt } });
  /** Help in a test: counted, so this play-through counts as practice */
  const helped = () => commit(recordHint(session, -1));
  /**
   * Help in a test is asked for twice, like World: the first press only says the medal's at stake; the second
   * uses it. Once help's been used the medal's gone, so after that it's straight away. Returns whether to go ahead.
   */
  const askHelp = (kind: string): boolean => {
    if (!test || session.hintsUsed > 0) return true;
    if (armed !== kind) {
      setArmed(kind);
      return false;
    }
    setArmed(null);
    return true;
  };
  // a test shows the characters and Jyutping and keeps the English back, like World's; Challenge kept both back
  const optionShown = !challenge || optionHints[session.nodeId] ? ALL_SHOWN : test ? { roman: true, english: false } : NONE_SHOWN;
  const turns = session.turns.slice(0, visible);
  const progress = step === 'idle' ? sessionProgress(conv, session) : sessionProgress(conv, { ...session, status: 'awaiting' });

  return (
    // colours are help: the practices colour the parts of sentences, the tests don’t
    <ColourLevelProvider value={challenge ? COLOURS_NONE : COLOURS_ALL}>
    <Screen page={glassFor(colors.scheme).page}>
      <TopBar onBack={onQuit}>
        <ChatAvatar characterId={conv.characterId} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={styles.chatName} numberOfLines={1}>
            {character?.name} {character?.targetName}
          </Text>
          <Text style={styles.chatSub} numberOfLines={1}>
            {conv.title} · {modeLabel(conv, session.mode)}
          </Text>
        </View>
      </TopBar>
      <View style={styles.progressRow} accessibilityLabel={`About ${Math.round(progress * 100)} percent through`}>
        <ProgressBar value={progress} thin />
      </View>

      <ScrollView
        ref={scroller}
        style={{ flex: 1 }}
        contentContainerStyle={styles.thread}
        onScroll={onScroll}
        scrollEventThrottle={100}
        onContentSizeChange={scrollDown}
        // the thread gets shorter when the reply panel below it grows
        onLayout={scrollDown}
      >
        {CHAT_MEDALS && (
          <View style={styles.setting}>
            {/* just the scene, in two lines: the chat's the thing */}
            <Text style={styles.scenario} numberOfLines={2}>
              {conv.scenario}
            </Text>
          </View>
        )}
        {turns.map((t) => {
          const mine = t.speaker === 'me';
          // in the tests, their lines with words Learn hasn't taught yet come with the English, free
          const free = test && !mine && isNewWordsLine(t);
          const asked = free ? { ...(revealed[t.seq] ?? NONE_SHOWN), english: true } : (revealed[t.seq] ?? NONE_SHOWN);
          // the speaking ways are voice messages: theirs with the words hidden in the test, yours with what you said
          if (CHAT_MEDALS && speaking) {
            const practice = initial.mode === 'speakPractice';
            return (
              <VoiceNote
                key={t.seq}
                line={t.line}
                mine={mine}
                shown={mine || practice ? { roman: true, english: practice || mine } : asked}
                who={mine ? undefined : conv.characterId}
                gender={mine ? undefined : gender}
                onReveal={!mine && !practice ? (part) => reveal(t.seq, part) : undefined}
              />
            );
          }
          const shown = !challenge ? ALL_SHOWN : mine ? { roman: true, english: true } : test ? { roman: true, english: asked.english } : asked;
          return (
            <ChatBubble
              key={t.seq}
              line={t.line}
              mine={mine}
              shown={shown}
              gender={mine ? undefined : gender}
              who={mine ? undefined : conv.characterId}
              onReveal={challenge && !mine ? (part) => reveal(t.seq, part) : undefined}
              allowLook={test && !mine ? () => askHelp(`look-${t.seq}`) : undefined}
            />
          );
        })}
        {step === 'typing' && <TypingBubble name={character?.name ?? 'They'} reduced={reduced} />}
      </ScrollView>

      <View style={[styles.panel, { maxHeight: height * 0.5 }]}>
        {/* feedback stays in view above the replies, wherever they're scrolled to */}
        {wrong && (
          <View style={styles.feedback} accessibilityLiveRegion="polite">
            <Text style={styles.feedbackTitle}>✗ Not quite</Text>
            <Text style={styles.feedbackText}>{wrong.feedback} Try another reply.</Text>
          </View>
        )}
        {test && armed && session.hintsUsed === 0 && session.status === 'awaiting' && (
          <Text style={styles.armed}>That’s help, so this time won’t win the {initial.mode === 'speak' ? 'gold' : 'silver'} medal. Tap it again to use it.</Text>
        )}
        {test && session.hintsUsed > 0 && session.status === 'awaiting' && (
          <Text style={styles.helpUsed}>Help used, so this time counts as {MODE_LABEL[initial.mode === 'speak' ? 'speakPractice' : 'guided']} (no medal).</Text>
        )}
        {note && !wrong && step === 'idle' && session.status === 'awaiting' && (
          <View style={styles.note}>
            <Text style={styles.noteText}>💡 {note}</Text>
          </View>
        )}
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 8, paddingBottom: 4 }} keyboardShouldPersistTaps="handled">
          {session.status === 'completed' && step === 'idle' && (
            <View style={{ gap: 10 }}>
              <Text style={[styles.h2, { textAlign: 'center' }]}>Conversation finished! 🎉</Text>
              {saving === 'error' ? (
                <>
                  <Text style={[styles.body, { textAlign: 'center' }]}>Your result couldn’t be saved yet.</Text>
                  <Button label="Try saving again" onPress={() => finish(session)} />
                </>
              ) : (
                <Button
                  label={saving === 'saved' ? 'See my results' : 'Saving…'}
                  disabled={saving !== 'saved'}
                  onPress={() => result && onFinished(result, session)}
                />
              )}
            </View>
          )}
          {replies.length > 0 && sayIt && (
            <SpeakPanel
              key={session.nodeId}
              choices={replies.map(toChoice)}
              triedWrong={session.wrongOnNode}
              showTarget={showSaying}
              fullHelp={initial.mode === 'speakPractice'}
              onToggleTarget={() => {
                if (!showSaying && !askHelp('target')) return;
                if (!showSaying && test) helped();
                setShowSaying(!showSaying);
              }}
              allowListen={() => askHelp('listen')}
              onListen={() => test && helped()}
              allowLook={() => {
                if (!askHelp('look')) return false;
                if (test) helped();
                return true;
              }}
              onSaid={(c) => choose(c.id, true)}
              onTapInstead={() => {
                if (!askHelp('tap')) return;
                if (test) helped();
                setTapNode(session.nodeId);
              }}
            />
          )}
          {replies.length > 0 && !sayIt && (
            <>
              <View style={styles.replyHead}>
                <Text style={styles.section}>Your reply</Text>
                {challenge && !optionHints[session.nodeId] && <HintChip label={test ? '💡 English' : `💡 ${lang().romanName} + English`} onPress={revealOptions} />}
              </View>
              {replies.map((r) => (
                <ReplyOption
                  key={r.id}
                  reply={r}
                  shown={optionShown}
                  state={session.wrongOnNode.includes(r.id) ? 'wrong' : 'idle'}
                  onPress={() => choose(r.id)}
                  allowHelp={
                    test
                      ? (kind) => {
                          if (!askHelp(`${kind}-${r.id}`)) return false;
                          helped();
                          return true;
                        }
                      : undefined
                  }
                />
              ))}
            </>
          )}
          {step !== 'idle' && <Text style={[styles.muted, { textAlign: 'center', paddingVertical: 6 }]}>{character?.name} is {CHAT_MEDALS && speaking ? 'recording a voice message' : 'replying'}…</Text>}
        </ScrollView>
      </View>
    </Screen>
    </ColourLevelProvider>
  );
}

function toChoice(r: ChatReply): DialogueChoice {
  return { id: r.id, target: r.target, roman: r.roman, english: r.english, isAppropriate: r.valid, feedback: r.feedback };
}

// ── Results ───────────────────────────────────────────────────────────

function Results({
  conv,
  session,
  result,
  onReview,
  onPlay,
  onNext,
  onBack,
}: {
  conv: Conversation;
  session: ChatSession;
  result: FinishResult;
  onReview: () => void;
  onPlay: (mode: ChatMode) => void;
  onNext: (id: string) => void;
  onBack: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { chat, chatLockedBy } = useApp();
  const reduced = useReducedMotion();
  const character = CHARACTERS[conv.characterId];
  const others = CONVERSATIONS.filter((c) => c.id !== conv.id && !chatLockedBy(c));
  const next = others.find((c) => !chat.conversations[c.id]) ?? others[0];
  const medals = chatMedals(chat.conversations[conv.id]);
  const goFor = nextChatMedal(chat.conversations[conv.id]);

  return (
    <Screen page={glassFor(colors.scheme).page}>
      <ScrollArea contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', gap: 16, paddingVertical: 20 }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <ChatAvatar characterId={conv.characterId} size={96} ring={colors.gold} />
          <Text style={styles.h1}>Conversation complete!</Text>
          <Text style={styles.muted}>
            {conv.title} with {character?.name} · {modeLabel(conv, session.mode)}
          </Text>
          {CHAT_MEDALS ? (
            <>
              {result.newMedal ? (
                <MedalWon kind={result.newMedal} reduced={reduced} />
              ) : (
                <MedalPair silver={medals.silver} gold={medals.gold} size={60} />
              )}
              {result.played !== session.mode && (
                <Text style={[styles.muted, { textAlign: 'center' }]}>You used help, so this time counted as {MODE_LABEL[result.played]}.</Text>
              )}
            </>
          ) : (
            <>
              <Text style={{ fontSize: 44, letterSpacing: 4 }}>
                <StarsText n={result.stars} />
              </Text>
              {result.newBest && <Text style={[styles.body, { color: colors.gold, fontWeight: '800' }]}>New personal best!</Text>}
            </>
          )}
        </View>
        {CHAT_MEDALS ? (
          // with medals, just how it went in a line: the medals say the rest
          <Text style={[styles.muted, { textAlign: 'center' }]}>
            {session.firstTry}/{session.graded} right first time{session.hintsUsed ? ` · ${session.hintsUsed} hint${session.hintsUsed === 1 ? '' : 's'}` : ''}
            {result.xpAwarded ? ` · +${result.xpAwarded} XP` : ''}
          </Text>
        ) : (
          <View style={styles.statsRow}>
            <Stat value={`${session.firstTry}/${session.graded}`} label="Right first time" />
            <Stat value={String(session.hintsUsed)} label="Hints used" />
            <Stat value={`+${result.xpAwarded}`} label="XP" />
          </View>
        )}
        {!CHAT_MEDALS && result.xpAwarded === 0 && (
          <Text style={[styles.muted, { textAlign: 'center' }]}>XP is given the first time you finish each mode. Replays can still beat your best stars.</Text>
        )}
        {!CHAT_MEDALS && session.mode === 'guided' && accuracy(session) < 1 && (
          <Text style={[styles.muted, { textAlign: 'center' }]}>Guided is for learning: mistakes only cost stars, never the conversation.</Text>
        )}

        <View style={styles.card}>
          <Text style={styles.section}>Phrases to remember</Text>
          {conv.keyPhrases.map((k) => (
            <View key={k.target} style={styles.phrase}>
              <View style={{ flex: 1 }}>
                <Text style={styles.phraseTarget}>{k.target}</Text>
                <Text style={styles.muted}>
                  <Meaning roman={k.roman} english={k.english} />
                </Text>
              </View>
              <SpeakerButton text={k.target} label={`Play: ${k.target}`} gender={character?.voice} who={conv.characterId} tint={glassFor(colors.scheme).icon} style={{ backgroundColor: glassFor(colors.scheme).button, borderWidth: 0 }} />
            </View>
          ))}
        </View>

        {CHAT_MEDALS ? (
          // just two ways on: the test for the next medal, or back to the phone's list
          <>
            {goFor && <Button label={`Take the ${MODE_LABEL[MEDAL_TEST[goFor]]} · ${goFor === 'gold' ? 'Gold' : 'Silver'}`} onPress={() => onPlay(MEDAL_TEST[goFor])} />}
            <Button label="Back to Chat" variant={goFor ? 'secondary' : 'primary'} onPress={onBack} />
          </>
        ) : (
          <ClassicButtons conv={conv} session={session} onReview={onReview} onPlay={onPlay} onNext={onNext} onBack={onBack} next={next} />
        )}
      </ScrollArea>
    </Screen>
  );
}

/** Without medals: the ways on from the stars version */
function ClassicButtons({
  conv,
  session,
  onReview,
  onPlay,
  onNext,
  onBack,
  next,
}: {
  conv: Conversation;
  session: ChatSession;
  onReview: () => void;
  onPlay: (mode: ChatMode) => void;
  onNext: (id: string) => void;
  onBack: () => void;
  next?: Conversation;
}) {
  return (
    <>
        <Button label="Review conversation" variant="secondary" onPress={onReview} />
        {conv.kind === 'call' ? (
          <Button label="📞 Call again" variant="secondary" onPress={() => onPlay('challenge')} />
        ) : session.mode === 'guided' ? (
          <Button label="Try Challenge mode" onPress={() => onPlay('challenge')} />
        ) : (
          <Button label="Retry Challenge" variant="secondary" onPress={() => onPlay('challenge')} />
        )}
        {!CHAT_MEDALS && session.mode === 'guided' && <Button label="Retry Guided" variant="secondary" onPress={() => onPlay('guided')} />}
        {next && <Button label={`Next: ${next.title}`} variant="secondary" onPress={() => onNext(next.id)} />}
        <Button label="Back to Chat" variant="secondary" onPress={onBack} />
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const styles = useStyles();
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ── Transcript ────────────────────────────────────────────────────────

function Transcript({ conv, session, onBack }: { conv: Conversation; session: ChatSession; onBack: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const [shown, setShown] = useState<Shown>(ALL_SHOWN);
  const gender = CHARACTERS[conv.characterId]?.voice;
  const when = session.completedAt ? new Date(session.completedAt).toLocaleDateString() : '';
  return (
    <Screen page={glassFor(colors.scheme).page}>
      <TopBar onBack={onBack} title="Your conversation" />
      <Text style={styles.muted}>
        {conv.title} · {modeLabel(conv, session.mode)}
        {when ? ` · ${when}` : ''}
      </Text>
      <View style={[styles.replyHead, { justifyContent: 'flex-start', marginVertical: 8 }]}>
        <HintChip label={lang().romanName} on={shown.roman} onPress={() => setShown({ ...shown, roman: !shown.roman })} />
        <HintChip label="English" on={shown.english} onPress={() => setShown({ ...shown, english: !shown.english })} />
      </View>
      {session.contentVersion !== conv.contentVersion && (
        <Text style={styles.muted}>This conversation has changed since you played it; this is what you saw at the time.</Text>
      )}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.thread}>
        {session.turns.map((t) => {
          const mine = t.speaker === 'me';
          const notes = [mine && t.wrongTries ? `↺ right after ${t.wrongTries} wrong ${t.wrongTries === 1 ? 'try' : 'tries'}` : '', t.hinted ? '💡 hint used' : '']
            .filter(Boolean)
            .join(' · ');
          return <ChatBubble key={t.seq} line={t.line} mine={mine} shown={shown} gender={mine ? undefined : gender}
              who={mine ? undefined : conv.characterId} footnote={notes} />;
        })}
      </ScrollView>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', gap: 12 },
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
    // big enough to find with a thumb
    backButton: { width: 44, height: 44, marginLeft: -6, alignItems: 'center', justifyContent: 'center' },
    back: { fontSize: 50, lineHeight: 50, marginTop: -6, color: colors.primaryText, fontWeight: '500' },
    topTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: colors.text },
    h1: { fontSize: 21, lineHeight: 26, fontWeight: '800', color: colors.text },
    h2: { fontSize: 19, fontWeight: '800', color: colors.text },
    body: { fontSize: 16, lineHeight: 23, color: colors.text },
    muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
    link: { fontSize: 15, fontWeight: '700', color: colors.primaryText, marginTop: 4 },
    draft: { fontSize: 12, color: colors.muted, textAlign: 'center' },
    section: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: colors.muted, textTransform: 'uppercase' },
    setting: { gap: 6, paddingBottom: 6, marginBottom: 2, borderBottomWidth: 1, borderBottomColor: colors.border },
    armed: { fontSize: 14, fontWeight: '700', color: colors.gold, textAlign: 'center', marginBottom: 6 },
    helpUsed: { fontSize: 13, color: colors.muted, textAlign: 'center', marginBottom: 6 },
    introHead: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 2 },
    scenario: { fontSize: 15, lineHeight: 21, color: colors.text },
    practise: { fontSize: 14, lineHeight: 20, color: colors.text },
    practiseLabel: { fontWeight: '800', color: colors.muted },
    handy: { backgroundColor: glassFor(colors.scheme).card, borderRadius: radius.md, borderWidth: 1.2, borderColor: glassFor(colors.scheme).edge, padding: 12, gap: 6 },
    handyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    handyTarget: { fontSize: 18, fontWeight: '700', color: colors.text, minWidth: 70 },
    bestRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    modes: { flexDirection: 'row', gap: 6, padding: 4, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border, marginTop: 4 },
    modeTab: { flex: 1, paddingVertical: 9, borderRadius: radius.md - 4, alignItems: 'center' },
    modeTabText: { fontSize: 15, fontWeight: '800', color: colors.muted },
    modeTabTextOn: { color: '#FFFFFF' },
    modeDesc: { fontSize: 14, lineHeight: 20, color: colors.muted, minHeight: 40 },
    card: { backgroundColor: glassFor(colors.scheme).card, borderRadius: radius.lg, borderWidth: 1.2, borderColor: glassFor(colors.scheme).edge, padding: 14, gap: 8 },
    lockBox: { backgroundColor: colors.noteBg, borderRadius: radius.md, padding: 14 },
    phrase: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    phraseTarget: { fontSize: 20, fontWeight: '600', color: colors.text },
    chatName: { fontSize: 17, fontWeight: '800', color: colors.text },
    chatSub: { fontSize: 13, color: colors.muted },
    progressRow: { flexDirection: 'row', marginBottom: 2 },
    thread: { gap: 10, paddingTop: 6, paddingBottom: 10 },
    panel: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, paddingBottom: 6 },
    replyHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    feedback: { borderWidth: 2, borderColor: colors.wrong, backgroundColor: colors.wrongBg, borderRadius: radius.md, padding: 10, gap: 2, marginBottom: 8 },
    feedbackText: { fontSize: 15, lineHeight: 21, color: colors.text },
    feedbackTitle: { fontSize: 16, fontWeight: '800', color: colors.wrong },
    note: { backgroundColor: colors.noteBg, borderRadius: radius.md, padding: 10, marginBottom: 8 },
    noteText: { fontSize: 14, color: colors.text, lineHeight: 20 },
    statsRow: { flexDirection: 'row', gap: 10 },
    stat: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, padding: 12, alignItems: 'center' },
    statValue: { fontSize: 22, fontWeight: '800', color: colors.primaryText },
    statLabel: { fontSize: 12, color: colors.muted, textAlign: 'center' },
  }),
);
