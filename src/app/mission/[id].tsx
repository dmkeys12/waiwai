import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { stopSpeaking } from '@/audio/speech';
import { Button, CantoText, Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { getWord } from '@/content';
import { useEntrance, useReducedMotion } from '@/features/world/components/anim';
import { Burst } from '@/features/world/components/Burst';
import { LocationScene } from '@/features/world/components/LocationScene';
import { ChoiceButton, PlayerBubble, SlideIn, SpeechBubble } from '@/features/world/components/Dialogue';
import { HintMode } from '@/features/world/components/MissionSheet';
import { SpeakPanel } from '@/features/world/components/SpeakPanel';
import { getMission } from '@/features/world/data/missions';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import {
  advance,
  choose,
  currentNode,
  MissionState,
  missionWordIds,
  recordHint,
  startMission,
} from '@/features/world/engine/dialogueEngine';
import { validateMission } from '@/features/world/engine/validateMission';
import { DialogueChoice, Expression, WorldMission } from '@/features/world/types';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/** The mission's place in lower case, e.g. "café" */
function placeName(m: WorldMission) {
  return (LOCATIONS.find((l) => l.id === m.locationId)?.name ?? 'map').toLowerCase();
}

/** The character you talk to at the mission's place */
function missionHost(m: WorldMission) {
  const id = LOCATIONS.find((l) => l.id === m.locationId)?.characterId;
  return id ? CHARACTERS[id] : undefined;
}

/** Your chosen line stays on screen at least this long */
const ECHO_MS = 1100;
/** Pause between your line finishing and the character replying */
const AFTER_ECHO_MS = 350;
/** Move on anyway if the device never says the audio finished */
const ECHO_MAX_MS = 10000;

const MODE_LABELS: Record<HintMode, { label: string; a11y: string }> = {
  guided: { label: 'Guided', a11y: 'Guided: English shown' },
  practice: { label: 'Practice', a11y: 'Practice: English hidden' },
  speakPractice: { label: '🎤 Speak practice', a11y: 'Speak practice: say your answers out loud, with English and Cantonese shown' },
  speak: { label: '🎤 Speak', a11y: 'Speak: say your answers out loud from the English' },
};

export default function MissionScreen() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: HintMode }>();
  const mission = getMission(id ?? '');
  const problems = useMemo(() => (mission ? validateMission(mission) : ['Mission not found']), [mission]);
  const goBack = useGoBack();
  const styles = useStyles();

  if (!mission || problems.length) {
    // A broken mission never crashes World: show a friendly message instead
    return (
      <Screen style={{ justifyContent: 'center', gap: 14 }}>
        <Text style={styles.bigTitle}>This conversation isn’t ready yet</Text>
        <Text style={styles.muted}>Something in the mission script needs fixing.</Text>
        {__DEV__ && problems.map((p) => <Text key={p} style={styles.devProblem}>• {p}</Text>)}
        <Button label="Back" onPress={goBack} />
      </Screen>
    );
  }
  return <MissionPlayer mission={mission} initialMode={mode && mode in MODE_LABELS ? mode : 'practice'} />;
}

function MissionPlayer({ mission, initialMode }: { mission: WorldMission; initialMode: HintMode }) {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const reduced = useReducedMotion();
  const { settings, speak, recordMissionAttempt } = useApp();

  const [mode, setMode] = useState<HintMode>(initialMode);
  const [state, setState] = useState<MissionState>(() => startMission(mission));
  const [echo, setEcho] = useState<DialogueChoice | null>(null);
  const [wrong, setWrong] = useState<DialogueChoice | null>(null);
  const [reveal, setReveal] = useState({ text: false, english: false });
  const [summary, setSummary] = useState<null | { xp: number; state: MissionState }>(null);
  const [attemptKey, setAttemptKey] = useState(0);
  // Speak mode: show the Cantonese under the English (stays on until turned off); tap the answers instead
  const [showCantonese, setShowCantonese] = useState(false);
  const [tapInstead, setTapInstead] = useState(false);
  // Speak mode: played an answer's audio on this step (counts as a hint)
  const [listened, setListened] = useState(false);
  const startedAt = useRef(new Date().toISOString());
  const echoTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearEchoTimers = () => {
    echoTimers.current.forEach(clearTimeout);
    echoTimers.current = [];
  };
  const mounted = useRef(true);
  const saved = useRef(false);

  const node = currentNode(mission, state);
  const speaker = CHARACTERS[node.speakerId];
  const host = missionHost(mission);
  const speaking = mode === 'speak' || mode === 'speakPractice';
  // Guided and Speak practice show everything
  const guided = mode === 'guided' || mode === 'speakPractice';
  const showText = guided || reveal.text || !node.line;
  const showEnglish = guided || reveal.english;

  // the character's face follows the script, but looks puzzled after a wrong answer
  const expression: Expression = wrong ? 'confused' : echo ? 'happy' : (node.expression ?? 'neutral');

  // speak each new line once it appears
  useEffect(() => {
    setReveal({ text: false, english: false });
    setWrong(null);
    setTapInstead(false);
    setListened(false);
    if (node.line && settings.autoPlayAudio) {
      const t = setTimeout(() => speak(node.line!.cantonese, { gender: speaker?.voice, who: node.speakerId }), 300);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nodeId, attemptKey]);

  useEffect(
    () => {
      mounted.current = true;
      return () => {
        mounted.current = false;
        echoTimers.current.forEach(clearTimeout);
        stopSpeaking();
      };
    },
    [],
  );

  const save = async (s: MissionState, completed: boolean) => {
    if (saved.current) return 0;
    saved.current = true;
    const { xpAwarded } = await recordMissionAttempt({
      missionId: mission.id,
      startedAt: startedAt.current,
      completedAt: completed ? new Date().toISOString() : undefined,
      completed,
      firstAttemptCorrect: s.firstTryCorrect,
      totalQuestions: s.questions,
      hintsUsed: s.hintsUsed,
      incorrectVocabularyIds: s.mistakeWordIds,
    });
    return xpAwarded;
  };

  const onChoose = (c: DialogueChoice) => {
    const out = choose(mission, state, c.id);
    // in Speak mode, answering with the Cantonese on screen, or after hearing it, counts as a hint
    // (counted once per step, when it's answered)
    if (out.kind === 'correct' && mode === 'speak' && (showCantonese || listened) && !tapInstead)
      out.next = recordHint(out.next);
    if (out.kind === 'wrong') {
      setWrong(c);
      setState(out.next);
      return;
    }
    setWrong(null);
    setEcho(c);
    // move on once your line has finished playing (and been on screen a moment),
    // with a fallback in case the device never reports the audio ending
    let spoken = false;
    let shown = false;
    let moved = false;
    const moveOn = () => {
      if (moved || !mounted.current) return;
      moved = true;
      clearEchoTimers();
      setEcho(null);
      setState(out.next);
    };
    clearEchoTimers();
    const minTimer = setTimeout(
      () => {
        shown = true;
        if (spoken) moveOn();
      },
      reduced ? 600 : ECHO_MS,
    );
    const maxTimer = setTimeout(moveOn, ECHO_MAX_MS);
    echoTimers.current = [minTimer, maxTimer];
    speak(c.cantonese, {
      onDone: () => {
        if (moved) return;
        // a short pause after your line before they reply
        echoTimers.current.push(
          setTimeout(() => {
            spoken = true;
            if (shown) moveOn();
          }, AFTER_ECHO_MS),
        );
      },
    });
  };

  const reveals = (which: 'text' | 'english') => {
    setReveal((r) => ({ ...r, [which]: true }));
    setState((s) => recordHint(s));
  };

  const finish = async () => {
    const xp = await save(state, true);
    setSummary({ xp, state });
  };

  const quit = () => {
    if (state.questions > 0 || state.mistakeWordIds.length > 0) void save(state, false);
    stopSpeaking();
    goBack();
  };

  const replay = () => {
    saved.current = false;
    startedAt.current = new Date().toISOString();
    setSummary(null);
    setEcho(null);
    setWrong(null);
    setState(startMission(mission));
    setAttemptKey((k) => k + 1);
  };

  if (summary) {
    return <MissionSummary mission={mission} result={summary} onReplay={replay} onDone={goBack} reduced={reduced} />;
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Leave conversation" onPress={quit} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
        <Text style={styles.missionTitle} numberOfLines={1}>
          {mission.title}
        </Text>
      </View>
      <View style={styles.modeToggle} accessibilityRole="radiogroup">
        {(['guided', 'practice', 'speakPractice', 'speak'] as const).map((m) => (
          <Pressable
            key={m}
            accessibilityRole="radio"
            accessibilityState={{ checked: mode === m }}
            accessibilityLabel={MODE_LABELS[m].a11y}
            onPress={() => setMode(m)}
            style={[styles.modeItem, mode === m && { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.modeText, mode === m && { color: '#fff' }]} numberOfLines={2}>
              {MODE_LABELS[m].label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollArea contentContainerStyle={{ gap: 12, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.sceneWrap}>
          <LocationScene
            locationId={mission.locationId}
            characterName={host?.description ?? ''}
            expression={expression}
            reaction={wrong ? '吓？' : null}
          />
        </View>

        <SlideIn key={`${attemptKey}-${state.nodeId}`} reduced={reduced}>
          <SpeechBubble
            speakerName={speaker ? `${speaker.nameCantonese} ${speaker.name}` : undefined}
            voice={speaker?.voice}
            who={node.speakerId}
            line={node.line}
            narration={node.narration}
            showText={showText}
            showEnglish={showEnglish}
            onRevealText={() => reveals('text')}
            onRevealEnglish={() => reveals('english')}
          />
        </SlideIn>

        {echo && (
          <SlideIn reduced={reduced}>
            <PlayerBubble choice={echo} />
          </SlideIn>
        )}

        {wrong && !echo && (
          <SlideIn key={wrong.id} reduced={reduced}>
            <View style={styles.wrongCard} accessibilityLiveRegion="polite">
              <Text style={styles.wrongTitle}>✗ Not quite. {host?.name ?? 'They'} look{host ? 's' : ''} puzzled.</Text>
              <Text style={styles.wrongBody}>{wrong.feedback}</Text>
              <Text style={styles.muted}>{speaking && !tapInstead ? 'Try saying something else.' : 'Try another answer.'}</Text>
            </View>
          </SlideIn>
        )}

        {!echo && node.choices && speaking && !tapInstead && (
          <SpeakPanel
            key={`${attemptKey}-${state.nodeId}-speak`}
            choices={node.choices}
            triedWrong={state.triedWrong}
            showCantonese={showCantonese}
            fullHelp={mode === 'speakPractice'}
            onToggleCantonese={() => setShowCantonese((v) => !v)}
            onListen={() => setListened(true)}
            onSaid={onChoose}
            onTapInstead={() => setTapInstead(true)}
          />
        )}

        {!echo && node.choices && (!speaking || tapInstead) && (
          <View style={{ gap: 10 }} key={`${attemptKey}-${state.nodeId}-choices`}>
            <View style={styles.promptRow}>
              <Text style={styles.prompt}>What do you say?</Text>
              {!showEnglish && (
                <Pressable accessibilityRole="button" onPress={() => reveals('english')} hitSlop={8}>
                  <Text style={styles.revealLink}>Show English</Text>
                </Pressable>
              )}
            </View>
            {node.choices.map((c, i) => (
              <SlideIn key={c.id} delay={120 + i * 90} reduced={reduced}>
                <ChoiceButton
                  choice={c}
                  showEnglish={showEnglish}
                  disabled={!!echo}
                  state={state.triedWrong.includes(c.id) ? 'wrong' : 'idle'}
                  onPress={() => onChoose(c)}
                />
              </SlideIn>
            ))}
          </View>
        )}

        {!echo && !node.choices && (
          <SlideIn key={`${attemptKey}-${state.nodeId}-next`} delay={250} reduced={reduced}>
            {node.isTerminal ? (
              <Button label="Finish" onPress={finish} />
            ) : (
              <Button label="Continue ▸" onPress={() => setState((s) => advance(mission, s))} />
            )}
          </SlideIn>
        )}
      </ScrollArea>
    </Screen>
  );
}

function MissionSummary({
  mission,
  result,
  onReplay,
  onDone,
  reduced,
}: {
  mission: WorldMission;
  result: { xp: number; state: MissionState };
  onReplay: () => void;
  onDone: () => void;
  reduced: boolean;
}) {
  const styles = useStyles();
  const enter = useEntrance(450, 0, reduced);
  const { state, xp } = result;
  const accuracy = state.questions ? Math.round((state.firstTryCorrect / state.questions) * 100) : 100;
  const words = missionWordIds(mission).map(getWord);

  return (
    <Screen>
      <ScrollArea contentContainerStyle={{ gap: 16, paddingVertical: 20 }} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            opacity: enter,
            transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
          }}
        >
          <View style={styles.sceneWrap}>
            <LocationScene locationId={mission.locationId} characterName={missionHost(mission)?.description ?? ''} expression="happy" />
            <Burst reduced={reduced} />
          </View>
        </Animated.View>
        <SlideIn delay={200} reduced={reduced}>
          <Text style={styles.bigTitle}>Mission complete! 🎉</Text>
          <Text style={styles.completeMsg}>{mission.completionMessage}</Text>
        </SlideIn>
        <SlideIn delay={320} reduced={reduced}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{accuracy}%</Text>
              <Text style={styles.statLabel}>First-try accuracy</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{state.hintsUsed}</Text>
              <Text style={styles.statLabel}>Hints used</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{xp ? `+${xp}` : '–'}</Text>
              <Text style={styles.statLabel}>{xp ? 'XP' : 'XP (first time only)'}</Text>
            </View>
          </View>
        </SlideIn>
        <SlideIn delay={440} reduced={reduced}>
          <Text style={styles.section}>Words you used</Text>
          <View style={styles.chips}>
            {words.map((w) => (
              <View key={w.id} style={styles.chip}>
                <CantoText hanzi={w.hanzi} jyutping={w.jyutping} size="sm" />
                <Text style={styles.chipEnglish}>{w.english}</Text>
              </View>
            ))}
          </View>
        </SlideIn>
        <SlideIn delay={560} reduced={reduced}>
          <View style={{ gap: 10 }}>
            <Button label={`Back to the ${placeName(mission)}`} onPress={onDone} />
            <Button label="Play again" variant="secondary" onPress={onReplay} />
          </View>
        </SlideIn>
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
    close: { fontSize: 24, color: colors.muted, fontWeight: '700' },
    missionTitle: { flex: 1, fontSize: 17, fontWeight: '800', color: colors.text },
    modeToggle: {
      flexDirection: 'row',
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: radius.md,
      overflow: 'hidden',
      marginBottom: 8,
    },
    modeItem: { flex: 1, paddingVertical: 6, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
    modeText: { fontSize: 12, fontWeight: '800', color: colors.text, textAlign: 'center' },
    // full width on phones; capped on wide screens so the dialogue stays in view
    sceneWrap: { width: '100%', maxWidth: 440, alignSelf: 'center' },
    prompt: { fontSize: 15, fontWeight: '800', color: colors.muted, marginTop: 2 },
    promptRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    revealLink: { fontSize: 14, fontWeight: '700', color: colors.primaryText },
    wrongCard: { backgroundColor: colors.wrongBg, borderRadius: radius.md, padding: 14, gap: 4 },
    wrongTitle: { fontSize: 16, fontWeight: '800', color: colors.wrong },
    wrongBody: { fontSize: 15, color: colors.text, lineHeight: 21 },
    muted: { fontSize: 14, color: colors.muted },
    devProblem: { fontSize: 13, color: colors.wrong },
    bigTitle: { fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center' },
    completeMsg: { fontSize: 17, color: colors.text, textAlign: 'center', marginTop: 6 },
    statsRow: { flexDirection: 'row', gap: 10 },
    stat: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      paddingVertical: 14,
      paddingHorizontal: 6,
      alignItems: 'center',
    },
    statValue: { fontSize: 24, fontWeight: '800', color: colors.primaryText },
    statLabel: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 2 },
    section: { fontSize: 13, fontWeight: '800', color: colors.muted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      paddingVertical: 8,
      paddingHorizontal: 12,
      alignItems: 'center',
    },
    chipEnglish: { fontSize: 12, color: colors.muted, marginTop: 2 },
  }),
);
