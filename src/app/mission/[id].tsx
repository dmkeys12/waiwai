import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { lang, onLanguageChange } from '@/languages';
import { stopSpeaking } from '@/audio/speech';
import { Button, TargetText, Screen } from '@/components/ui';
import { radius } from '@/config/brand';
import { ALL_LESSONS, getWord } from '@/content';
import { useEntrance, useReducedMotion } from '@/features/world/components/anim';
import { Burst } from '@/features/world/components/Burst';
import { LocationScene } from '@/features/world/components/LocationScene';
import { ChoiceButton, PlayerBubble, PopIn, SlideIn, SpeechBubble } from '@/features/world/components/Dialogue';
import { ScenePage, ScenePill } from '@/features/world/components/ScenePage';
import { HintMode, MODE_NAMES, nextMode } from '@/features/world/components/MissionList';
import { Medal, MedalPair, medalsOf, type MedalKind } from '@/features/world/components/Medal';
import { MedalWon } from '@/features/world/components/MedalWon';
import { MISSION_MODES, missionModesDone } from '@/data';
import { NightPalette } from '@/features/world/components/NightPalette';
import { isReady, nextConversation } from '@/features/world/components/nextConversation';
import { useNight } from '@/features/world/components/useNight';
import { glassFor } from '@/features/world/components/glass';
import { SpeakPanel } from '@/features/world/components/SpeakPanel';
import { forTime } from '@/features/world/data/evening';
import { getMission } from '@/features/world/data/missions';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { sceneFor, STRANGERS } from '@/features/world/data/strangers';
import {
  advance,
  choose,
  currentNode,
  hasOtherEnding,
  MissionState,
  recordHint,
  repliesLeft,
  startMission,
} from '@/features/world/engine/dialogueEngine';
import { validateMission } from '@/features/world/engine/validateMission';
import { DialogueChoice, Expression, WorldMission } from '@/features/world/types';
import { useGoBack } from '@/navigation';
import { useApp } from '@/state/AppState';
import { COLOURS_ALL, COLOURS_NONE, ColourLevelProvider, makeStyles, useColors } from '@/state/theme';

/** The mission's place in lower case, e.g. "café" */
function placeName(m: WorldMission) {
  return (LOCATIONS.find((l) => l.id === m.locationId)?.name ?? 'map').toLowerCase();
}

/** The character you talk to at the mission's place (or the walker you stopped in the street) */
function missionHost(m: WorldMission, walker?: string) {
  const stranger = walker ? STRANGERS[walker]?.character : undefined;
  const id = stranger ?? LOCATIONS.find((l) => l.id === m.locationId)?.characterId;
  return id ? CHARACTERS[id] : undefined;
}

/** Where a character's bubble starts below the counter's top: lower where there's something there worth seeing */
const bubbleStart = (locationId: string) => (['market', 'electronics', 'family', 'park'].includes(locationId) ? 40 : 24);
/** The bubble's gap to the end of the picture, which has melted into the page by then */
const UNDER_BUBBLE = 14;

/** Set by day, but not first thing */
const LATER_IN_THE_DAY = ['office-lunch-plans', 'beach-hot-day', 'bikes-rent-a-bike'];

/** Your chosen line stays on screen at least this long */
const ECHO_MS = 1100;
/** Pause between your line finishing and the character replying */
const AFTER_ECHO_MS = 350;
/** Move on anyway if the device never says the audio finished */
const ECHO_MAX_MS = 10000;
/** After a line with nothing to answer has been said, the pause before the conversation moves on */
const AFTER_LINE_MS = 1200;
/** ...or this long after it appeared, if the device never says it's finished */
const LINE_MAX_MS = 12000;

/** Help that gives away an answer: in Practice or Speak it's asked for twice, and costs the medal */
type HelpKind = 'listen' | 'target' | 'tap' | 'text' | 'english' | 'look';
const HELP_AGAIN: Record<HelpKind, string> = {
  listen: 'Tap 🔊 again to hear the answer.',
  get target() {
    return `Tap Show ${lang().name} again to see the answers.`;
  },
  tap: 'Tap again to answer by tapping instead of speaking.',
  text: 'Tap again to show the words.',
  english: 'Tap EN again to show the English.',
  look: 'Tap 🔍 again to see the answer word by word.',
};

/** The medal each unguided way of playing wins */
const MODE_MEDAL: Partial<Record<HintMode, MedalKind>> = { practice: 'silver', speak: 'gold' };

const MODE_LABELS: Record<HintMode, { label: string; short?: string; a11y: string }> = {
  guided: { label: MODE_NAMES.guided, a11y: 'Reading practice: tap your replies, English shown' },
  practice: { label: MODE_NAMES.practice, a11y: 'Reading test: tap your replies, English hidden' },
  speakPractice: {
    label: MODE_NAMES.speakPractice,
    get a11y() {
      return `Speaking practice: say your replies out loud, with English and ${lang().name} shown`;
    },
  },
  speak: { label: MODE_NAMES.speak, a11y: 'Speaking test: say your replies out loud from the English' },
};

export default function MissionScreen() {
  // `walker`: someone you stopped in the street, who plays the passer-by in a conversation on the pavement
  const { id, mode, from, walker } = useLocalSearchParams<{ id: string; mode?: HintMode; from?: string; walker?: string }>();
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
  return <TimedMission key={mission.id} mission={mission} from={from} walker={walker} initialMode={mode && mode in MODE_LABELS ? mode : 'practice'} doneLabel={from === 'place' ? `Back to the ${placeName(mission)}` : from === 'street' ? 'Back to the street' : 'Done'} />;
}

/** As it is at the time you start it, which it stays to the end */
function TimedMission({ mission: any, ...rest }: { mission: WorldMission; initialMode: HintMode; doneLabel: string; from?: string; walker?: string }) {
  const [night] = useNight();
  const [mission] = useState(() => forTime(any, night));
  return (
    <NightPalette locationId={mission.locationId} daytime={mission.daytime}>
      <MissionPlayer {...rest} mission={mission} />
    </NightPalette>
  );
}

function MissionPlayer({ mission, initialMode, doneLabel, from, walker }: { mission: WorldMission; initialMode: HintMode; doneLabel: string; from?: string; walker?: string }) {
  const styles = useStyles();
  const goBack = useGoBack();
  const reduced = useReducedMotion();
  const { scheme } = useColors();
  // some conversations are set by day: they say good morning
  const dark = useNight()[0];
  // coming in from the dark, the picture fades to day
  const [arriving, setArriving] = useState(from === 'place');
  useEffect(() => {
    const timer = setTimeout(() => setArriving(false), 250);
    return () => clearTimeout(timer);
  }, []);
  const night = dark && (!mission.daytime || arriving);
  // which is explained
  const [setByDay] = useState(dark && !!mission.daytime);
  const { settings, speak, recordMissionAttempt } = useApp();

  const [mode, setModeState] = useState<HintMode>(initialMode);
  // how this play-through counts: the most help it's had, if the mode's been changed part-way
  const easiest = useRef<HintMode>(initialMode);
  // help used in a medal mode (hearing or showing the answer, tapping instead of speaking, showing the words
  // or the English): this play-through counts as the guided version, which wins no medal
  const [lostMedal, setLostMedal] = useState<MedalKind | null>(null);
  // the help pressed once (warned, not used yet): pressing it again uses it
  const [armed, setArmed] = useState<HelpKind | null>(null);
  const helpUsed = () => {
    const medal = MODE_MEDAL[mode];
    if (!medal) return;
    const guided: HintMode = mode === 'speak' ? 'speakPractice' : 'guided';
    if (MISSION_MODES.indexOf(guided) < MISSION_MODES.indexOf(easiest.current)) easiest.current = guided;
    setLostMedal(medal);
  };
  /**
   * Help in a medal mode is asked for twice: the first press only says the medal's at stake; the second
   * uses it (and the medal's gone for this play-through). Returns whether to go ahead.
   */
  const askHelp = (kind: HelpKind): boolean => {
    if (!MODE_MEDAL[mode] || lostMedal) return true;
    if (armed !== kind) {
      setArmed(kind);
      return false;
    }
    setArmed(null);
    helpUsed();
    return true;
  };
  const [state, setState] = useState<MissionState>(() => startMission(mission));
  const [echo, setEcho] = useState<DialogueChoice | null>(null);
  const [wrong, setWrong] = useState<DialogueChoice | null>(null);
  const [reveal, setReveal] = useState({ text: false, english: false });
  const [summary, setSummary] = useState<null | { xp: number; state: MissionState; played: HintMode }>(null);
  const [attemptKey, setAttemptKey] = useState(0);
  // Speak mode: show the Cantonese under the English (stays on until turned off); tap the answers instead
  const [showTarget, setShowTarget] = useState(false);
  const [tapInstead, setTapInstead] = useState(false);
  // Speak mode: played an answer's audio on this step (counts as a hint)
  const [listened, setListened] = useState(false);
  const [bubbleHeight, setBubbleHeight] = useState(100);
  const startedAt = useRef(new Date().toISOString());
  const echoTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearEchoTimers = () => {
    echoTimers.current.forEach(clearTimeout);
    echoTimers.current = [];
  };
  const mounted = useRef(true);
  const saved = useRef(false);
  /** Finishing the conversation, as of the latest render (see `finish`) */
  const finishRef = useRef<() => Promise<void>>(async () => {});

  const node = currentNode(mission, state);
  // for the play-through check (scripts/play-through.js), which picks a fitting reply: dev builds only
  if (__DEV__ && typeof window !== 'undefined')
    Object.assign(window, { __mission: { nodeId: state.nodeId, choices: node.choices?.map((c) => ({ id: c.id, target: c.target, ok: c.isAppropriate })), done: !!summary, echo: !!echo, wrong: wrong?.id, feedback: wrong?.feedback } });
  const speaker = CHARACTERS[node.speakerId];
  const host = missionHost(mission, walker);
  const left = repliesLeft(mission, state.nodeId);
  // a reply you've just given counts straight away
  const given = state.questions + (echo ? 1 : 0);
  const soFar = given / Math.max(1, given + (echo ? (echo.nextNodeId ? repliesLeft(mission, echo.nextNodeId) : 0) : left));
  const speaking = mode === 'speak' || mode === 'speakPractice';
  // Guided and Speak practice show everything
  const guided = mode === 'guided' || mode === 'speakPractice';
  const showText = guided || reveal.text || !node.line;
  const showEnglish = guided || reveal.english;

  // the character's face follows the script, but looks puzzled after a wrong answer
  const expression: Expression = echo ? 'happy' : wrong ? 'confused' : (node.expression ?? 'neutral');

  // each new line starts with nothing revealed or chosen (reset while rendering, before it's shown)
  const lineKey = `${state.nodeId}|${attemptKey}`;
  const [shownLine, setShownLine] = useState(lineKey);
  if (shownLine !== lineKey) {
    setShownLine(lineKey);
    setReveal({ text: false, english: false });
    setArmed(null);
    setWrong(null);
    setTapInstead(false);
    setListened(false);
  }

  // speak each new line once it appears
  useEffect(() => {
    // a line with nothing to answer moves on by itself (no Continue button): once it's been said and
    // there's been a moment to read it, or after a reading time when it isn't played
    const timers: ReturnType<typeof setTimeout>[] = [];
    let moved = false;
    const auto = !node.choices;
    const moveOn = () => {
      if (moved || !mounted.current) return;
      moved = true;
      timers.forEach(clearTimeout);
      if (node.isTerminal) void finishRef.current();
      else setState((s) => advance(mission, s));
    };
    const text = node.line?.english ?? node.narration ?? '';
    const readMs = Math.min(7000, 1600 + text.length * 45);
    if (node.line && settings.autoPlayAudio) {
      timers.push(
        setTimeout(
          () =>
            speak(node.line!.target, {
              gender: speaker?.voice,
              who: node.speakerId,
              onDone: auto ? () => timers.push(setTimeout(moveOn, AFTER_LINE_MS)) : undefined,
            }),
          300,
        ),
      );
      // in case the device never says the line has ended
      if (auto) timers.push(setTimeout(moveOn, LINE_MAX_MS));
    } else if (auto) timers.push(setTimeout(moveOn, readMs));
    return () => {
      moved = true;
      timers.forEach(clearTimeout);
    };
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
      mode: easiest.current,
      startedAt: startedAt.current,
      completedAt: completed ? new Date().toISOString() : undefined,
      completed,
      firstAttemptCorrect: s.firstTryCorrect,
      totalQuestions: s.questions,
      hintsUsed: s.hintsUsed,
      incorrectVocabularyIds: s.mistakeWordIds,
      correctVocabularyIds: s.usedWordIds,
    });
    return xpAwarded;
  };

  const onChoose = (c: DialogueChoice) => {
    const out = choose(mission, state, c.id);
    // in Speak mode, answering with the Cantonese on screen, or after hearing it, counts as a hint
    // (counted once per step, when it's answered)
    if (out.kind === 'correct' && mode === 'speak' && (showTarget || listened) && !tapInstead)
      out.next = recordHint(out.next);
    if (out.kind === 'wrong') {
      setWrong(c);
      setState(out.next);
      return;
    }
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
    speak(c.target, {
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
    helpUsed();
    setReveal((r) => ({ ...r, [which]: true }));
    setState((s) => recordHint(s));
  };

  const finish = async () => {
    const xp = await save(state, true);
    setSummary({ xp, state, played: easiest.current });
  };
  // the line that ends a conversation finishes it by itself, from a timer set when it appeared
  useEffect(() => {
    finishRef.current = finish;
  });

  const quit = () => {
    if (state.questions > 0 || state.mistakeWordIds.length > 0) void save(state, false);
    stopSpeaking();
    goBack();
  };

  /** Again, in another mode if one's given (the next way of playing it) */
  const replay = (next?: HintMode) => {
    if (next) setModeState(next);
    easiest.current = next ?? mode;
    setLostMedal(null);
    saved.current = false;
    startedAt.current = new Date().toISOString();
    setSummary(null);
    setEcho(null);
    setWrong(null);
    setState(startMission(mission));
    setAttemptKey((k) => k + 1);
  };

  if (summary) {
    return <MissionSummary mission={mission} walker={walker} result={summary} played={summary.played} onReplay={replay} onDone={goBack} doneLabel={doneLabel} reduced={reduced} />;
  }

  return (
    // colours are help: the practices colour the parts of sentences, the tests don’t
    <ColourLevelProvider value={guided ? COLOURS_ALL : COLOURS_NONE}>
    <ScenePage
      enter={from !== 'place'}
      gap={8}
      top={`${attemptKey}-${state.nodeId}-${wrong?.id ?? ''}`}
      floating={
        <>
          <ScenePill label={`Leave conversation: ${mission.title}${host ? `, with ${host.name}` : ''}`} progress={soFar} lead="✕" text={mission.title} sub={host && `${host.targetName} ${host.name}`} onPress={quit} shrink />
          {/* how you're playing it: chosen before you start (on the place's list), and kept to the end */}
          <ScenePill label={MODE_LABELS[mode].a11y} text={`${MODE_LABELS[mode].label}${MODE_MEDAL[mode] ? (MODE_MEDAL[mode] === 'gold' ? ' 🥇' : ' 🥈') : ''}`} />
        </>
      }
      scene={
        <LocationScene
          locationId={mission.scene ?? sceneFor(mission.locationId, walker)}
          characterName={host?.description ?? ''}
          expression={expression}
          reaction={wrong && !echo ? (lang().huh ?? '吓？') : null}
          listening={!!node.choices && !echo}
          nod={!!echo}
          night={night}
          cinematic
          floor={bubbleStart(mission.locationId) + bubbleHeight + UNDER_BUBBLE}
          speechStart={bubbleStart(mission.locationId)}
          caption={setByDay ? (LATER_IN_THE_DAY.includes(mission.id) ? '☀️  The next day' : '☀️  The next morning') : undefined}
          // what they say is on the picture, under them: the page below is all yours
          speech={
            <View style={styles.speech} pointerEvents="box-none" onLayout={(e) => setBubbleHeight(e.nativeEvent.layout.height)}>
              <PopIn key={`${attemptKey}-${state.nodeId}`} reduced={reduced}>
                <SpeechBubble
                  speakerName={speaker ? `${speaker.targetName} ${speaker.name}` : undefined}
                  voice={speaker?.voice}
                  who={node.speakerId}
                  line={node.line}
                  narration={node.narration}
                  showText={showText}
                  showEnglish={showEnglish}
                  onRevealText={() => askHelp('text') && reveals('text')}
                  onRevealEnglish={() => askHelp('english') && reveals('english')}
                />
              </PopIn>
            </View>
          }
        />
      }
    >
      {echo && speaking && !tapInstead && (
        <SlideIn reduced={reduced}>
          <PlayerBubble choice={echo} />
        </SlideIn>
      )}

      {/* it stays until you move on, so nothing jumps */}
      {armed && MODE_MEDAL[mode] && !lostMedal && (
        <View style={[styles.lostMedal, styles.armed]} accessibilityLiveRegion="polite">
          <Medal kind={MODE_MEDAL[mode]!} won size={22} />
          <Text style={styles.armedText}>
            {HELP_AGAIN[armed]} It’s help, so this time won’t win {MODE_MEDAL[mode]}.
          </Text>
        </View>
      )}
      {lostMedal && (
        <View style={styles.lostMedal} accessibilityLiveRegion="polite">
          <Medal kind={lostMedal} won={false} size={22} />
          <Text style={styles.lostMedalText}>Help used: this one won’t win {lostMedal}. Finish without help for the medal.</Text>
        </View>
      )}

      {wrong && (!echo || !speaking || tapInstead) && (
        <SlideIn key={wrong.id} reduced={reduced}>
          <View style={[styles.wrongCard, !!echo && { opacity: 0.22 }]} accessibilityLiveRegion="polite">
            <Text style={styles.wrongBody}>
              <Text style={styles.wrongTitle}>✗ Not quite. </Text>
              {wrong.feedback}
            </Text>
          </View>
        </SlideIn>
      )}

      {!echo && node.choices && speaking && !tapInstead && (
        <SpeakPanel
          key={`${attemptKey}-${state.nodeId}-speak`}
          choices={node.choices}
          triedWrong={state.triedWrong}
          showTarget={showTarget}
          fullHelp={mode === 'speakPractice'}
          glass={glassFor(scheme)}
          onToggleTarget={() => {
            if (!showTarget && !askHelp('target')) return;
            setShowTarget((v) => !v);
          }}
          allowListen={() => askHelp('listen')}
          allowLook={() => askHelp('look')}
          onListen={() => {
            helpUsed();
            setListened(true);
          }}
          onSaid={onChoose}
          onTapInstead={() => askHelp('tap') && setTapInstead(true)}
        />
      )}

      {node.choices && (!speaking || tapInstead) && (
        <View style={{ gap: 8 }} key={`${attemptKey}-${state.nodeId}-choices`} accessibilityLabel="What do you say?">
          {node.choices.map((c, i) => (
            <SlideIn key={c.id} delay={60 + i * 50} reduced={reduced}>
              <ChoiceButton
                choice={c}
                showEnglish={showEnglish}
                disabled={!!echo}
                state={echo ? (echo.id === c.id ? 'said' : 'aside') : state.triedWrong.includes(c.id) ? 'wrong' : 'idle'}
                onPress={() => onChoose(c)}
                allowLook={() => askHelp('look')}
              />
            </SlideIn>
          ))}
        </View>
      )}

    </ScenePage>
    </ColourLevelProvider>
  );
}

function MissionSummary({
  mission,
  walker,
  result,
  played,
  onReplay,
  onDone,
  doneLabel,
  reduced,
}: {
  mission: WorldMission;
  walker?: string;
  result: { xp: number; state: MissionState };
  /** The way it was played */
  played: HintMode;
  onReplay: (mode?: HintMode) => void;
  onDone: () => void;
  doneLabel: string;
  reduced: boolean;
}) {
  const dark = useNight()[0];
  const styles = useStyles();
  const router = useRouter();
  const { progress, world } = useApp();
  const enter = useEntrance(450, 0, reduced);
  const { state, xp } = result;
  const accuracy = state.questions ? Math.round((state.firstTryCorrect / state.questions) * 100) : 100;
  // the ones you learned most recently first
  const words = [...state.usedWordIds].sort((a, b) => taughtAt(b) - taughtAt(a)).map(getWord);
  const [all, setAll] = useState(words.length <= FEW_WORDS + 1);
  const next = nextConversation(progress, world);
  const ready = !walker && next && next.id !== mission.id && isReady(next, progress) ? next : undefined;
  // its medals now, the one this play-through won (if it's new), and the way to win the next
  const modesDone = missionModesDone(world.missions[mission.id]);
  const medals = medalsOf(modesDone);
  const won: MedalKind | undefined = played === 'speak' ? 'gold' : played === 'practice' ? 'silver' : undefined;
  // won for the first time just now (this is the first time it's been finished that way)
  const newMedal = won && modesDone[played]?.completions === 1 ? won : undefined;
  const after = nextMode(mission, world);
  const stats = [`${accuracy}% first try`, xp ? `+${xp} XP` : '', state.hintsUsed ? `${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}` : ''].filter(Boolean).join('  ·  ');
  return (
    <ScenePage
      gap={14}
      scene={
        <Animated.View style={{ opacity: enter }}>
          <LocationScene locationId={mission.scene ?? sceneFor(mission.locationId, walker)} characterName={missionHost(mission, walker)?.description ?? ''} expression="happy" night={dark && !mission.daytime} cinematic />
          <Burst reduced={reduced} />
        </Animated.View>
      }
    >
      <SlideIn delay={200} reduced={reduced}>
        <Text style={styles.bigTitle}>Mission complete! 🎉</Text>
        <Text style={styles.completeMsg}>{mission.completionMessage}</Text>
        <Text style={styles.stats}>{stats}</Text>
        {/* a medal won just now: only that one, big, with a show */}
        {newMedal ? (
          <MedalWon kind={newMedal} reduced={reduced} />
        ) : (
          <View style={styles.ways} accessible accessibilityLabel={`Silver ${medals.silver ? 'won' : 'not yet'}, gold ${medals.gold ? 'won' : 'not yet'}`}>
            <MedalPair silver={medals.silver} gold={medals.gold} size={30} />
            <Text style={styles.waysText}>{`${MODE_NAMES[played]} done`}</Text>
          </View>
        )}
      </SlideIn>
      {words.length > 0 && (
        <SlideIn delay={320} reduced={reduced}>
          <View style={styles.wordsHead}>
            <Text style={styles.section}>Words you used</Text>
            {!all && (
              <Pressable accessibilityRole="button" onPress={() => setAll(true)} hitSlop={10}>
                <Text style={styles.link}>Show all {words.length}</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.chips}>
            {(all ? words : words.slice(0, FEW_WORDS)).map((w) => (
              <View key={w.id} style={styles.chip}>
                <TargetText target={w.target} roman={w.roman} size="sm" tight />
                <Text style={styles.chipEnglish} numberOfLines={1}>
                  {w.english}
                </Text>
              </View>
            ))}
          </View>
        </SlideIn>
      )}
      <SlideIn delay={440} reduced={reduced}>
        <View style={{ gap: 10 }}>
          {ready && <Button label={`Next: ${forTime(ready, dark).title}`} onPress={() => router.replace({ pathname: '/mission/[id]', params: { id: ready.id, mode: 'practice' } })} />}
          {/* going back is the likely next step, so it's the bigger button; playing again is the link */}
          <Button label={doneLabel} variant={ready ? 'secondary' : undefined} onPress={onDone} />
          <Pressable accessibilityRole="button" onPress={() => onReplay(after && !hasOtherEnding(mission) ? after : undefined)} style={styles.leave}>
            <Text style={styles.link}>{hasOtherEnding(mission) ? 'Try the other ending' : after ? `Next: ${MODE_NAMES[after]} for ${after === 'speak' ? 'gold' : 'silver'}` : 'Play again'}</Text>
          </Pressable>
        </View>
      </SlideIn>
    </ScenePage>
  );
}

/** Where in the course a word is taught */
let taught: Map<string, number> | null = null;
onLanguageChange(() => (taught = null));
const taughtAt = (id: string) => (taught ??= new Map(ALL_LESSONS.flatMap((l, i) => l.newWords.map((w) => [w, i] as const)))).get(id) ?? -1;
/** How many words the finish screen shows to begin with */
const FEW_WORDS = 6;

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    speech: { paddingHorizontal: 12, alignItems: 'center' },
    modes: { position: 'absolute', top: 46, right: 0, width: 244, padding: 6, gap: 2, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
    away: { position: 'absolute', top: -200, right: -1500, width: 4000, height: 4000 },
    modeItem: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 14, borderRadius: radius.md },
    modesNote: { fontSize: 12, fontWeight: '700', color: colors.muted, paddingHorizontal: 14, paddingTop: 6, paddingBottom: 4 },
    modeText: { fontSize: 15, fontWeight: '800', color: colors.text },
    wrongCard: { backgroundColor: colors.wrongBg, borderRadius: radius.md, paddingVertical: 8, paddingHorizontal: 12 },
    wrongTitle: { fontSize: 15, fontWeight: '800', color: colors.wrong },
    wrongBody: { fontSize: 15, color: colors.text, lineHeight: 20 },
    muted: { fontSize: 14, color: colors.muted },
    devProblem: { fontSize: 13, color: colors.wrong },
    bigTitle: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
    completeMsg: { fontSize: 16, lineHeight: 21, color: colors.text, textAlign: 'center', marginTop: 4 },
    lostMedal: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, borderRadius: radius.md, paddingVertical: 6, paddingHorizontal: 10, opacity: 0.92 },
    armed: { backgroundColor: colors.noteBg, opacity: 1 },
    armedText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text, lineHeight: 19 },
    lostMedalText: { flex: 1, fontSize: 13, color: colors.muted, lineHeight: 17 },
    ways: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 },
    waysText: { fontSize: 14, fontWeight: '700', color: colors.muted },
    stats: { fontSize: 16, fontWeight: '800', color: colors.primaryText, textAlign: 'center', marginTop: 10 },
    wordsHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    link: { fontSize: 15, fontWeight: '700', color: colors.primaryText },
    leave: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 20 },
    section: { fontSize: 13, fontWeight: '800', color: colors.muted, letterSpacing: 1, textTransform: 'uppercase' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
      backgroundColor: glassFor(colors.scheme).card,
      borderRadius: radius.md,
      borderWidth: 1.2,
      borderColor: glassFor(colors.scheme).edge,
      paddingVertical: 6,
      paddingHorizontal: 12,
      // wide enough for a long word (ありがとうございます) on its own line
      maxWidth: '100%',
      alignItems: 'center',
    },
    chipEnglish: { fontSize: 12, color: colors.muted, marginTop: 1 },
  }),
);
