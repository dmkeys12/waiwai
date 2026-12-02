import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { lessonSound } from '@/audio/sfx';
import { stopSpeaking, VoiceGender } from '@/audio/speech';
import { Button, ProgressBar, Screen, ScrollArea, SpeakerButton } from '@/components/ui';
import { radius } from '@/config/brand';
import { aboutSlots } from '@/content';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { ChatBubble, HintChip, Meaning, ReplyOption, Shown } from '@/features/chat/components/ChatBubbles';
import { chatColour } from '@/features/chat/components/chatColour';
import { CONVERSATIONS, getConversation } from '@/features/chat/data';
import { daysBetween, localDate, pickRefresh, REFRESH, RefreshAnswer, RefreshQuestion, refreshQueue, reviewStateOf } from '@/features/chat/engine/refresh';
import { personalise } from '@/features/chat/engine/personalise';
import type { ChatReply, ChatReviewState, Conversation, RefreshResult } from '@/features/chat/types';
import { SpeakPanel } from '@/features/world/components/SpeakPanel';
import { CHARACTERS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { glassFor } from '@/features/world/components/glass';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Conversation Refresh: four quick questions from a conversation you've already passed, about two
 * minutes. Words are hidden at first; hearing a line again or slower is free, showing the words counts
 * as a hint. Nothing is saved until the end, so leaving part-way changes nothing.
 */
export default function RefreshScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ready } = useApp();
  // wait for saved progress, so the questions are picked from the real schedule
  if (!ready) return <Screen>{null}</Screen>;
  return <Refresh key={id} id={id} />;
}

type Outcome = { review: ChatReviewState; result: RefreshResult; scheduled: boolean };

function Refresh({ id }: { id: string }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  // back where you came from, or to the Chat tab when there's nothing to go back to (e.g. after a reload)
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/chat'));
  const { chat, settings, finishRefresh } = useApp();
  const conv = useMemo(() => {
    const raw = getConversation(id);
    return raw && personalise(raw, aboutSlots(settings.aboutYou));
  }, [id, settings.aboutYou]);
  const [state] = useState(() => reviewStateOf(chat.conversations[id]));
  // picked once: the schedule changes when it's saved, and the questions shouldn't change with it
  const [questions] = useState(() => (conv && state ? pickRefresh(conv, state) : []));
  const [refreshId] = useState(() => `${id}@${new Date().toISOString()}`);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<RefreshAnswer[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  if (!conv || !state || questions.length === 0) {
    return (
      <Screen page={glassFor(colors.scheme).page}>
        <View style={styles.center}>
          <Text style={styles.h1}>Nothing to refresh</Text>
          <Text style={[styles.body, { textAlign: 'center' }]}>
            {!conv ? 'This conversation may have been renamed or removed.' : !state ? 'Pass this conversation’s Challenge first, then it comes back here for a quick refresh.' : 'This conversation is too short to make a refresh from.'}
          </Text>
          <Button label="Back to Chat" onPress={goBack} />
        </View>
      </Screen>
    );
  }

  const save = async (all: RefreshAnswer[]) => {
    setSaveError(false);
    try {
      setOutcome(await finishRefresh(conv.id, all, refreshId));
      lessonSound('complete');
    } catch {
      setSaveError(true);
    }
  };

  if (outcome) return <Results conv={conv} questions={questions} answers={answers} outcome={outcome} onBack={goBack} />;

  const done = answers.length === questions.length;
  const q = questions[Math.min(index, questions.length - 1)];
  const color = chatColour(conv, colors.primary);
  const character = CHARACTERS[conv.characterId];

  return (
    <Screen page={glassFor(colors.scheme).page}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Stop the refresh" onPress={goBack} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
        <ChatAvatar characterId={conv.characterId} size={34} ring={color} />
        <View style={{ flex: 1 }}>
          <Text style={styles.topTitle} numberOfLines={1}>
            Refresh · {conv.title}
          </Text>
          <Text style={styles.muted}>
            {Math.min(answers.length + 1, questions.length)} of {questions.length} · about {REFRESH.minutes} min
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        <ProgressBar value={answers.length / questions.length} color={color} />
      </View>

      {done ? (
        <View style={styles.center}>
          {saveError ? (
            <>
              <Text style={styles.body}>Your refresh couldn’t be saved. Check there’s space on the phone and try again.</Text>
              <Button label="Try again" onPress={() => save(answers)} />
            </>
          ) : (
            <Text style={styles.muted}>Saving…</Text>
          )}
        </View>
      ) : (
        <Question
          key={q.key}
          q={q}
          conv={conv}
          name={character?.name ?? 'They'}
          onNext={(a) => {
            const all = [...answers, a];
            setAnswers(all);
            if (all.length === questions.length) void save(all);
            else setIndex(index + 1);
          }}
        />
      )}
    </Screen>
  );
}

// ── One question ──────────────────────────────────────────────────────

function Question({ q, conv, name, onNext }: { q: RefreshQuestion; conv: Conversation; name: string; onNext: (a: RefreshAnswer) => void }) {
  const styles = useStyles();
  const { speak } = useApp();
  const gender = CHARACTERS[conv.characterId]?.voice;
  const who = conv.characterId;
  const call = conv.kind === 'call';
  const prompt = q.kind === 'listen' ? [q.line] : q.prompt;
  const say = (slow?: boolean) => speak(prompt.map((l) => l.cantonese).join(''), { gender, who, slow });
  const [hinted, setHinted] = useState(false);
  const [answer, setAnswer] = useState<{ correct: boolean; picked: string } | null>(null);

  // play their line as the question opens
  useEffect(() => {
    const t = setTimeout(() => speak(prompt.map((l) => l.cantonese).join(''), { gender, who }), 250);
    return () => clearTimeout(t);
    // once per question (the screen gets a fresh Question for each one)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (picked: string, correct: boolean) => {
    if (answer) return;
    setAnswer({ picked, correct });
    lessonSound(correct ? 'correct' : 'wrong');
  };
  const next = () => {
    stopSpeaking();
    onNext({ key: q.key, correct: !!answer?.correct, hinted });
  };

  return (
    <ScrollArea contentContainerStyle={{ paddingBottom: 30, gap: 14 }} showsVerticalScrollIndicator={false}>
      {q.kind === 'listen' ? (
        <ListenBody q={q} name={name} hinted={hinted} onHint={() => setHinted(true)} say={say} answer={answer} onPick={(o) => choose(o, o === q.answer)} />
      ) : (
        <ReplyBody
          q={q}
          name={name}
          call={call}
          gender={gender}
          who={who}
          hinted={hinted}
          onHint={() => setHinted(true)}
          say={say}
          answer={answer}
          onPick={(r) => choose(r.id, r.valid)}
        />
      )}
      {answer && <Button label="Continue" onPress={next} />}
      {!answer && <Text style={[styles.muted, { textAlign: 'center' }]}>🔊 and 🐢 are free. Showing the words counts as a hint.</Text>}
    </ScrollArea>
  );
}

function PlayRow({ say }: { say: (slow?: boolean) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.playRow}>
      <Pressable accessibilityRole="button" accessibilityLabel="Hear it again" onPress={() => say()} style={styles.bigPlay}>
        <Text style={{ fontSize: 34 }}>🔊</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Hear it slower" onPress={() => say(true)} hitSlop={8} style={styles.slow}>
        <Text style={styles.link}>🐢 Slower</Text>
      </Pressable>
    </View>
  );
}

function ListenBody({
  q,
  name,
  hinted,
  onHint,
  say,
  answer,
  onPick,
}: {
  q: Extract<RefreshQuestion, { kind: 'listen' }>;
  name: string;
  hinted: boolean;
  onHint: () => void;
  say: (slow?: boolean) => void;
  answer: { correct: boolean; picked: string } | null;
  onPick: (option: string) => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <>
      <Text style={styles.ask}>What did {name} say?</Text>
      <PlayRow say={say} />
      {hinted || answer ? (
        <View style={styles.words}>
          <Text style={styles.canto}>{q.line.cantonese}</Text>
          <Text style={styles.jyutping}>{q.line.jyutping}</Text>
        </View>
      ) : (
        <View style={{ alignSelf: 'center' }}>
          <HintChip label="💡 Show the words" onPress={onHint} />
        </View>
      )}
      <View style={{ gap: 8 }}>
        {q.options.map((o) => {
          const right = !!answer && o === q.answer;
          const wrong = !!answer && o === answer.picked && !answer.correct;
          return (
            <Pressable
              key={o}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!answer, selected: answer?.picked === o }}
              disabled={!!answer}
              onPress={() => onPick(o)}
              style={({ pressed }) => [
                styles.option,
                right && { borderColor: colors.correct, backgroundColor: colors.correctBg },
                wrong && { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
                !!answer && !right && !wrong && { opacity: 0.5 },
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text style={styles.optionText}>{o}</Text>
            </Pressable>
          );
        })}
      </View>
      {answer && (
        <View style={[styles.feedback, { backgroundColor: answer.correct ? colors.correctBg : colors.noteBg }]}>
          <Text style={[styles.feedbackTitle, { color: answer.correct ? colors.correct : colors.text }]}>
            {answer.correct ? '✓ That’s it!' : 'Not quite. It means:'}
          </Text>
          <Text style={styles.body}>“{q.line.english}”</Text>
        </View>
      )}
    </>
  );
}

function ReplyBody({
  q,
  name,
  call,
  gender,
  who,
  hinted,
  onHint,
  say,
  answer,
  onPick,
}: {
  q: Extract<RefreshQuestion, { kind: 'reply' }>;
  name: string;
  call: boolean;
  gender?: VoiceGender;
  who: string;
  hinted: boolean;
  onHint: () => void;
  say: (slow?: boolean) => void;
  answer: { correct: boolean; picked: string } | null;
  onPick: (r: ChatReply) => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { speak } = useApp();
  // a text chat shows their message (Jyutping and English on request); a call is heard, words on request
  const [shown, setShown] = useState<Shown>({ jyutping: false, english: false });
  const [words, setWords] = useState(!call);
  const [optionJp, setOptionJp] = useState(false);
  const [tapping, setTapping] = useState(false);
  const [showCantonese, setShowCantonese] = useState(false);
  const all: Shown = { jyutping: true, english: true };
  const picked = answer ? q.replies.find((r) => r.id === answer.picked) : undefined;
  const fits = q.replies.find((r) => r.valid);
  const hint = () => {
    if (!hinted) onHint();
  };
  const pick = (r: ChatReply) => {
    if (answer) return;
    speak(r.cantonese);
    onPick(r);
  };

  return (
    <>
      <Text style={styles.ask}>{call ? `${name} says on the phone:` : `${name} sends:`}</Text>
      {call && <PlayRow say={say} />}
      {words || answer ? (
        <View style={{ gap: 6 }}>
          {q.prompt.map((l, i) => (
            <ChatBubble
              key={i}
              line={l}
              mine={false}
              shown={answer ? all : shown}
              gender={gender}
              who={who}
              onReveal={
                answer
                  ? undefined
                  : (part) => {
                      hint();
                      setShown((s) => ({ ...s, [part]: true }));
                    }
              }
            />
          ))}
        </View>
      ) : (
        <View style={{ alignSelf: 'center' }}>
          <HintChip
            label="💡 Show the words"
            onPress={() => {
              hint();
              setWords(true);
            }}
          />
        </View>
      )}

      <Text style={styles.ask}>{call && !tapping ? 'Your reply' : 'Pick a reply that fits'}</Text>
      {call && !tapping && !answer ? (
        <SpeakPanel
          choices={q.replies.map((r) => ({ id: r.id, cantonese: r.cantonese, jyutping: r.jyutping, english: r.english, isAppropriate: r.valid, feedback: r.feedback }))}
          triedWrong={[]}
          showCantonese={showCantonese}
          onToggleCantonese={() => {
            if (!showCantonese) hint();
            setShowCantonese(!showCantonese);
          }}
          onListen={hint}
          onSaid={(c) => {
            const r = q.replies.find((x) => x.id === c.id);
            if (r) onPick(r);
          }}
          onTapInstead={() => setTapping(true)}
        />
      ) : (
        <View style={{ gap: 8 }}>
          {q.replies.map((r) => (
            <View
              key={r.id}
              style={[
                answer && r.id === answer.picked && { borderRadius: radius.md, borderWidth: 2, borderColor: r.valid ? colors.correct : colors.wrong },
                answer && r.id !== answer.picked && { opacity: 0.55 },
              ]}
            >
              <ReplyOption reply={r} shown={answer ? all : { jyutping: optionJp, english: false }} state="idle" disabled={!!answer} onPress={() => pick(r)} />
            </View>
          ))}
          {!answer && !optionJp && (
            <View style={{ alignSelf: 'center' }}>
              <HintChip
                label="Jyutping for the replies"
                onPress={() => {
                  hint();
                  setOptionJp(true);
                }}
              />
            </View>
          )}
        </View>
      )}

      {answer && picked && (
        <View style={[styles.feedback, { backgroundColor: picked.valid ? colors.correctBg : colors.noteBg }]}>
          <Text style={[styles.feedbackTitle, { color: picked.valid ? colors.correct : colors.text }]}>
            {picked.valid ? '✓ That fits' : 'That doesn’t quite fit'}
          </Text>
          {picked.valid ? !!picked.note && <Text style={styles.body}>{picked.note}</Text> : !!picked.feedback && <Text style={styles.body}>{picked.feedback}</Text>}
          {!picked.valid && fits && (
            <View style={styles.fitsRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.muted}>A reply that fits:</Text>
                <Text style={styles.cantoSmall}>{fits.cantonese}</Text>
                <Text style={styles.muted}>
                  <Meaning jyutping={fits.jyutping} english={fits.english} />
                </Text>
              </View>
              <SpeakerButton text={fits.cantonese} label={`Hear ${fits.english}`} tint={glassFor(colors.scheme).icon} style={{ backgroundColor: glassFor(colors.scheme).button, borderWidth: 0 }} />
            </View>
          )}
        </View>
      )}
    </>
  );
}

// ── Results ───────────────────────────────────────────────────────────

function Results({
  conv,
  questions,
  answers,
  outcome,
  onBack,
}: {
  conv: Conversation;
  questions: RefreshQuestion[];
  answers: RefreshAnswer[];
  outcome: Outcome;
  onBack: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { chat, chatLockedBy } = useApp();
  const today = localDate();
  const right = answers.filter((a) => a.correct).length;
  const hints = answers.filter((a) => a.hinted).length;
  const { review, result, scheduled } = outcome;
  const days = daysBetween(today, review.nextDue);
  const when = days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
  const title = { strong: 'Great recall!', hints: 'Nicely remembered', practice: 'Good practice' }[result];
  const tone = result === 'practice' ? colors.gold : colors.correct;
  const toPractise = questions.filter((q) => answers.some((a) => a.key === q.key && (!a.correct || a.hinted)));
  // the next refresh waiting today, if any
  const open = CONVERSATIONS.filter((c) => !chatLockedBy(c)).map((c) => c.id);
  const next = scheduled ? refreshQueue(chat.conversations, open, today).ready.find((cid) => cid !== conv.id) : undefined;
  const nextConv = next ? CONVERSATIONS.find((c) => c.id === next) : undefined;

  return (
    <Screen page={glassFor(colors.scheme).page}>
      <ScrollArea contentContainerStyle={{ paddingVertical: 24, gap: 14 }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <ChatAvatar characterId={conv.characterId} size={72} ring={tone} />
          <Text style={[styles.h1, { color: tone }]}>{title}</Text>
          <Text style={styles.muted}>Refreshed: {conv.title}</Text>
        </View>
        <View style={[styles.card, { borderColor: tone }]}>
          <Text style={styles.big}>
            {right} of {answers.length} right first time
          </Text>
          <Text style={styles.muted}>{hints === 0 ? 'No hints used' : `${hints} with a hint`}</Text>
          <Text style={styles.body}>
            {!scheduled
              ? `An early refresh is extra practice, so the schedule stays the same. Next refresh ${when}.`
              : result === 'practice'
                ? `Worth another go soon. It comes back ${when}, starting with the ones you missed.`
                : result === 'hints'
                  ? `Next refresh ${when}. Without hints next time, the gap gets longer.`
                  : `Next refresh ${when}.`}
          </Text>
        </View>

        {toPractise.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.section}>Worth another look</Text>
            {toPractise.map((q) => {
              const lines = q.kind === 'listen' ? [q.line] : [...q.prompt, ...q.replies.filter((r) => r.valid).slice(0, 1)];
              return lines.map((l, i) => (
                <View key={`${q.key}-${i}`} style={styles.fitsRow}>
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={styles.cantoSmall}>{l.cantonese}</Text>
                    <Text style={styles.muted}>
                      <Meaning jyutping={l.jyutping} english={l.english} />
                    </Text>
                  </View>
                  <SpeakerButton text={l.cantonese} who={'id' in l ? undefined : conv.characterId} gender={'id' in l ? undefined : CHARACTERS[conv.characterId]?.voice} label={`Hear ${l.english}`} tint={glassFor(colors.scheme).icon} style={{ backgroundColor: glassFor(colors.scheme).button, borderWidth: 0 }} />
                </View>
              ));
            })}
          </View>
        )}

        {nextConv && <Button label={`Next refresh · ${nextConv.title}`} onPress={() => router.replace({ pathname: '/refresh/[id]', params: { id: nextConv.id } })} />}
        <Button label="Back to Chat" variant={nextConv ? 'secondary' : 'primary'} onPress={onBack} />
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 20 },
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
    close: { fontSize: 22, fontWeight: '700', color: colors.muted, paddingHorizontal: 4 },
    topTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
    h1: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
    big: { fontSize: 18, fontWeight: '800', color: colors.text },
    body: { fontSize: 15, lineHeight: 21, color: colors.text },
    muted: { fontSize: 13, color: colors.muted },
    link: { fontSize: 15, fontWeight: '700', color: colors.primaryText },
    ask: { fontSize: 18, fontWeight: '800', color: colors.text },
    section: { fontSize: 13, fontWeight: '800', letterSpacing: 0.8, color: colors.muted, textTransform: 'uppercase' },
    playRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
    bigPlay: {
      width: 84,
      height: 84,
      borderRadius: 42,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    slow: { paddingVertical: 8 },
    words: { alignItems: 'center', gap: 2 },
    canto: { fontSize: 26, fontWeight: '700', color: colors.text, textAlign: 'center' },
    cantoSmall: { fontSize: 19, fontWeight: '700', color: colors.text },
    jyutping: { fontSize: 15, color: colors.primaryText },
    option: { borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card, borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: 14 },
    optionText: { fontSize: 16, fontWeight: '700', color: colors.text },
    feedback: { borderRadius: radius.md, padding: 12, gap: 6 },
    feedbackTitle: { fontSize: 16, fontWeight: '800' },
    fitsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    card: { backgroundColor: glassFor(colors.scheme).card, borderRadius: radius.lg, borderWidth: 1.2, borderColor: glassFor(colors.scheme).edge, padding: 14, gap: 8 },
  }),
);
