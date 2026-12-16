import { useLocalSearchParams, useRouter } from 'expo-router';
import { lang } from '@/languages';
import { LEARN, useGoBack } from '@/navigation';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View, ViewInstance } from 'react-native';
import { ExerciseResult, ExerciseView, PatternTitle } from '@/components/exercises';
import { GuideContext, GuideLandingContext, KEEP_VIEW, ShowPromptsContext } from '@/components/Guide';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { LookBack, WordChips } from '@/components/LookBack';
import { Mascot } from '@/components/Mascot';
import { RiseIn } from '@/components/motion';
import { ColourPartsButton } from '@/components/ColourParts';
import { Button, ProgressBar, RoleLine, Screen, ScrollArea, TintContext, VoiceContext } from '@/components/ui';
import { radius } from '@/config/brand';
import { ALL_LESSONS, CHECKPOINT_PASS, furthestLessonFrom, COURSE, getLesson, getSentence, sentenceItem, getWord, hasWord, Lesson, levelOfCheckpoint, parseSkillChallenge, sectionOfUnit, SECTIONS, SKILL_INFO, SKILL_PASS, teacherOf, unitOfLesson } from '@/content';
import { lessonSound } from '@/audio/sfx';
import { stopSpeaking } from '@/audio/speech';
import { LessonSession, WordResult, xpForAttempt } from '@/data';
import { buildCheckpoint, buildLesson, buildPatternPractice, buildReview, duePattern, PATTERN_PRACTICE_PREFIX, patternOfPractice, patternRecap, patternState, buildSkillChallenge, REVIEW_SIZE, Exercise, exerciseWordIds, isGraded, LessonPart, PART_LABELS, retryCopy, REVIEW_LESSON_ID } from '@/engine/buildLesson';
import { metWordIds, reviewWordIds } from '@/engine/review';
import { dailyWords, strengthenWordIds } from '@/engine/words';
import { ChatLinkCard } from '@/features/chat/components/ChatLinkCard';
import { conversationsForUnit } from '@/features/chat/data';
import { useReducedMotion } from '@/features/world/components/anim';
import { Burst } from '@/features/world/components/Burst';
import { MissionLinkCard } from '@/features/world/components/MissionLinkCard';
import { missionsForLesson } from '@/features/world/data/missions';
import { useApp } from '@/state/AppState';
import { HostFlyContext, HostPicture, Rect } from '@/components/HostPicture';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { sectionSkills } from '@/state/levels';
import { COLOURS_ALL, COLOURS_NONE, ColourLevelProvider, makeStyles, useColors } from '@/state/theme';

/** The mistakes review, shown like a lesson (its exercises come from buildReview) */
const REVIEW_LESSON: Lesson = { id: REVIEW_LESSON_ID, title: 'Mistakes review', newWords: [], sentences: [], isReview: true };

export default function LessonRoute() {
  return (
    <RiseIn>
      <LessonScreen />
    </RiseIn>
  );
}

function LessonScreen() {
  const styles = useStyles();
  const { id, words: wordsParam } = useLocalSearchParams<{ id: string; words?: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  // /lesson/review is the mistakes review: built from the words you've got wrong
  const isReview = id === REVIEW_LESSON_ID;
  // /lesson/review?words=… practises chosen words (from My Words) instead of the mistakes list
  const [picked] = useState(() => (isReview && wordsParam ? wordsParam.split(',').filter(hasWord) : null));
  // /lesson/exam-a1-1 is a level's checkpoint: an exam over the whole level
  const level = levelOfCheckpoint(id ?? '');
  const levelUnits = level ? SECTIONS.filter((sec) => level.sectionIds.includes(sec.id)).flatMap((sec) => sec.unitIds) : [];
  // /lesson/skill-s1-listening is a section's skill challenge (Listening, Speaking or Reading)
  const challenge = parseSkillChallenge(id ?? '');
  const challengeSection = challenge ? SECTIONS.find((sec) => sec.id === challenge.sectionId) : undefined;
  const skill = challenge && challengeSection ? SKILL_INFO[challenge.skill] : undefined;
  // /lesson/pattern-pat-jiu practises one pattern (from My Patterns): its card, then drills on sentences in its frame
  const practised = patternOfPractice(id ?? '');
  const practisedUnit = practised ? unitOfLesson(practised.lessonId) : undefined;
  const { recordAttempt, saveLessonSession, world, progress, chat, speak } = useApp();
  // daily practice: your mistakes first, then words to make stronger (read once, like the exercises)
  const [daily] = useState(() => (isReview && !picked ? dailyWords(progress) : null));
  const strengthenOnly = !!daily && !daily.mistakes.length;
  const lesson: Lesson | undefined = isReview
    ? picked || strengthenOnly
      ? { ...REVIEW_LESSON, title: 'Word practice' }
      : REVIEW_LESSON
    : level
      ? { id: id!, title: `${level.label} checkpoint`, newWords: [], sentences: [] }
      : skill && challengeSection
        ? { id: id!, title: `${skill.label} challenge · ${challengeSection.title}`, newWords: [], sentences: [] }
        : practised
          ? { id: id!, title: `🧩 Pattern practice`, newWords: [], sentences: [] }
          : getLesson(id ?? '');
  // World missions this lesson prepares you for, offered when it's finished
  const linkedMissions = lesson ? missionsForLesson(lesson.id) : [];
  // Chat conversations that open when this lesson finishes its unit
  const unit = lesson && !isReview && !level && !skill ? unitOfLesson(lesson.id) : undefined;
  const finishesUnit = !!unit && unit.lessons.every((l) => l.id === lesson?.id || progress.lessons[l.id]);
  const linkedChats = unit && finishesUnit ? conversationsForUnit(unit.id) : [];

  // Normal lessons remember where you got to; tests (checkpoints, challenges) and the mistakes review
  // always start fresh
  const resumable = !!lesson && !isReview && !level && !challenge && !practised;
  // reviews, checkpoints and challenges test what you know: no colours to lean on
  const plainColours = !!lesson?.isReview || !!level || !!challenge;
  const contentKey = resumable && lesson ? lessonContentKey(lesson) : '';
  // read once when the screen opens: a save for an older version of the lesson is ignored
  const [saved] = useState<LessonSession | undefined>(() => {
    const s = resumable && lesson ? progress.sessions?.[lesson.id] : undefined;
    return s && s.contentKey === contentKey && s.index > 0 && s.index < s.queue.length ? s : undefined;
  });
  const [resumeAsked, setResumeAsked] = useState(!saved);
  // the mistakes review opens with a screen saying what it is (it's easy to land in from the 🔁 icon)
  const [reviewStarted, setReviewStarted] = useState(!isReview || !!picked);
  const [reviewWords] = useState(() => (isReview ? picked ?? daily?.all ?? [] : []));
  // daily practice also brings back a pattern you haven't practised for a day (not when practising chosen words)
  const [dailyPattern] = useState(() => (isReview && !picked ? duePattern(progress.lessons) : undefined));

  // built once when the screen opens (progress changes as you finish, which mustn't rebuild it)
  const [queue, setQueueState] = useState<Exercise[]>(() =>
    isReview
      ? [...buildReview(reviewWords, metWordIds(progress)), ...(dailyPattern ? patternRecap(dailyPattern, furthestLessonFrom(dailyPattern.lessonId, progress.lessons), patternState(dailyPattern, progress.lessons)) : [])]
      : level
        ? buildCheckpoint(levelUnits, ALL_LESSONS)
        : challenge && challengeSection
          ? buildSkillChallenge(challenge.skill, challengeSection.unitIds, ALL_LESSONS)
          : practised
          ? buildPatternPractice(practised, furthestLessonFrom(practised.lessonId, progress.lessons), patternState(practised, progress.lessons))
          : lesson
          ? buildLesson(lesson)
          : [],
  );
  // kept in a ref too, so a save made straight after a change sees it
  const queueRef = useRef(queue);
  const setQueue = (q: Exercise[]) => {
    queueRef.current = q;
    setQueueState(q);
  };
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<ExerciseResult | null>(null);
  // looking back at an earlier step (not in tests): which one, or null when you're on your own question
  const [lookAt, setLookAt] = useState<number | null>(null);
  const canLook = !level && !challenge;
  const look = (to: number) => {
    stopSpeaking();
    setLookAt(to < index ? Math.max(0, to) : null);
  };
  const [finished, setFinished] = useState<null | { xp: number; accuracy: number }>(null);

  const startedAt = useRef(new Date().toISOString());
  const firstTry = useRef({ correct: 0, graded: 0 });
  const retried = useRef(new Set<string>());
  const wordResults = useRef<Record<string, WordResult>>({});
  /** Right answers in a row, for the streak chime and "🔥 3 in a row!" */
  const streak = useRef(0);
  const [shownStreak, setShownStreak] = useState(0);
  const colors = useColors();
  const reduced = useReducedMotion();
  // the "Meet your guide" picture flies to the guide's spot in the first question (see HostFlyContext)
  const anchorRef = useRef<ViewInstance>(null);
  const landing = useRef(false);
  const [flyAnim] = useState(() => new Animated.Value(0));
  // "✓ New words done" for a moment when you finish a part of the lesson
  const [partDone, setPartDone] = useState<LessonPart | null>(null);
  const partTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flight, setFlight] = useState<null | { from: Rect; to?: Rect; hostId: string }>(null);
  // the lesson wears its unit's colour, like its banner on Learn
  const tint = level?.color ?? challengeSection?.color ?? unit?.color ?? practisedUnit?.color ?? colors.primary;
  const unitNumber = unit ? COURSE.indexOf(unit) + 1 : 0;
  // who you're learning with: the unit's guide, at the top of each question
  const hostId = (unit ?? practisedUnit)?.host?.id;
  /** "Nice to meet you!": a copy of the guide's picture takes off from the card, and the lesson moves on */
  const flyHost = (from: Rect) =>
    new Promise<void>((resolve) => {
      const anchor = anchorRef.current;
      if (!anchor || !hostId || reduced) return resolve();
      anchor.measureInWindow((ax, ay) => {
        flyAnim.setValue(0);
        landing.current = false;
        // positions relative to the screen column, where the flying copy is drawn
        setFlight({ from: { ...from, x: from.x - ax, y: from.y - ay }, hostId });
        resolve();
      });
    });
  /** ...and lands on the guide's spot in the next question, once that's laid out */
  const land = (spot: ViewInstance) => {
    const anchor = anchorRef.current;
    if (!flight || landing.current || !anchor) return;
    landing.current = true;
    anchor.measureInWindow((ax, ay) => {
      spot.measureInWindow((x, y, w, h) => {
        // the new question is still sliding in from the right: aim for where the spot will end up
        setFlight({ ...flight, to: { x: x - ax - FADE_SHIFT, y: y - ay, w, h } });
        Animated.timing(flyAnim, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(() =>
          setFlight(null),
        );
      });
    });
  };

  if (lesson && queue.length === 0) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <Mascot mood="cheer" size={130} />
        </View>
        <Text style={styles.big}>{isReview ? 'Nothing to practise' : 'Nothing here yet'}</Text>
        <Text style={styles.sub}>{isReview ? 'Words you get wrong, and words you’ve met that aren’t green yet, show up here for practice.' : 'There isn’t enough in this section to make this yet.'}</Text>
        <Button label="Back" onPress={goBack} />
      </Screen>
    );
  }

  if (!lesson) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Text style={styles.big}>Lesson not found</Text>
        <Button label="Back to course" onPress={() => router.replace(LEARN)} />
      </Screen>
    );
  }

  const current = queue[index];
  // for the play-through check (scripts/play-through.js), which reads the answer: dev builds only
  if (__DEV__ && typeof window !== 'undefined') Object.assign(window, { __lessonStep: current, __lessonFeedback: feedback, __lessonIndex: index, __lessonLength: queue.length, __lessonDone: !!finished });

  const finish = async () => {
    const { correct, graded } = firstTry.current;
    const xp = xpForAttempt(correct, graded);
    await recordAttempt({
      lessonId: lesson.id,
      startedAt: startedAt.current,
      finishedAt: new Date().toISOString(),
      xpEarned: xp,
      correctFirstTry: correct,
      totalGraded: graded,
      wordResults: wordResults.current,
    });
    // the pattern counts as practised (for My Patterns, and so daily practice moves on to another)
    if (dailyPattern)
      await recordAttempt({ lessonId: `${PATTERN_PRACTICE_PREFIX}${dailyPattern.id}`, startedAt: startedAt.current, finishedAt: new Date().toISOString(), xpEarned: 0, correctFirstTry: 0, totalGraded: 0, wordResults: {} });
    lessonSound('complete');
    setFinished({ xp, accuracy: graded ? correct / graded : 1 });
  };

  /** Saves your place: the next question to show, and everything scored so far */
  const savePlace = (next: number) => {
    if (!resumable || !lesson) return;
    saveLessonSession(lesson.id, {
      lessonId: lesson.id,
      contentKey,
      startedAt: startedAt.current,
      savedAt: new Date().toISOString(),
      queue: queueRef.current,
      index: next,
      firstTry: { ...firstTry.current },
      retried: [...retried.current],
      wordResults: { ...wordResults.current },
      streak: streak.current,
    });
  };

  const advance = () => {
    setFeedback(null);
    setLookAt(null);
    const was = queueRef.current[index]?.part;
    const next = queueRef.current[index + 1]?.part;
    if (was && next && was !== next && was !== 'retry') {
      setPartDone(was);
      if (partTimer.current) clearTimeout(partTimer.current);
      partTimer.current = setTimeout(() => setPartDone(null), 1800);
    }
    if (index + 1 >= queueRef.current.length) void finish();
    else {
      setIndex(index + 1);
      savePlace(index + 1);
    }
  };

  /** Carries on from the saved place */
  const resume = () => {
    if (!saved) return;
    setQueue(saved.queue as Exercise[]);
    setIndex(saved.index);
    startedAt.current = saved.startedAt;
    firstTry.current = { ...saved.firstTry };
    retried.current = new Set(saved.retried);
    wordResults.current = { ...saved.wordResults };
    streak.current = saved.streak;
    setShownStreak(saved.streak);
    setResumeAsked(true);
  };

  /** Throws the saved place away and starts the freshly built lesson */
  const startOver = () => {
    if (lesson) saveLessonSession(lesson.id, null);
    setResumeAsked(true);
  };

  const handleResult = (r: ExerciseResult) => {
    // can't speak now: practice moves on as if it wasn't asked; a test counts it as missed (below)
    if (r.skipped && !challenge && !level) return advance();
    const isRetry = retried.current.has(current.id);
    if (isGraded(current)) {
      if (!isRetry) {
        firstTry.current.graded += 1;
        // right with a hint shows as right, but a challenge only scores what you managed on your own
        if (r.correct && !r.assisted) firstTry.current.correct += 1;
      }
      for (const w of exerciseWordIds(current)) {
        const prev = wordResults.current[w] ?? { correct: 0, wrong: 0 };
        wordResults.current[w] = r.correct ? { ...prev, correct: prev.correct + 1 } : { ...prev, wrong: prev.wrong + 1 };
      }
    }
    // a challenge is a short test: what you miss goes on the mistakes list instead of being asked again
    if (!r.correct && !isRetry && !challenge) {
      // Ask it again at the end, like a real tutor would
      const copy = retryCopy(current);
      retried.current.add(copy.id);
      setQueue([...queueRef.current, copy]);
    }
    if (r.silent) return advance();
    // a chime (brighter on a streak) or a soft bonk
    streak.current = r.correct ? streak.current + 1 : 0;
    setShownStreak(streak.current);
    lessonSound(!r.correct ? 'wrong' : STREAK_AT.includes(streak.current) ? 'streak' : 'correct');
    setFeedback(r);
  };

  // your place is saved after every question, so leaving never loses anything
  const quit = () => {
    stopSpeaking();
    goBack();
  };

  /** A skill challenge again, with a fresh set of questions */
  const restart = () => {
    if (!challenge || !challengeSection) return;
    startedAt.current = new Date().toISOString();
    firstTry.current = { correct: 0, graded: 0 };
    retried.current = new Set();
    wordResults.current = {};
    streak.current = 0;
    setShownStreak(0);
    setQueue(buildSkillChallenge(challenge.skill, challengeSection.unitIds, ALL_LESSONS));
    setIndex(0);
    setLookAt(null);
    setFeedback(null);
    setFinished(null);
  };

  if (!reviewStarted && queue.length > 0) {
    const now = reviewWords.slice(0, REVIEW_SIZE).map((w) => getWord(w));
    const more = reviewWords.length - now.length;
    return (
      <Screen>
        <ScrollArea contentContainerStyle={styles.introBody} showsVerticalScrollIndicator={false}>
          <View style={styles.introIcon}>
            <Text style={{ fontSize: 46 }}>{!now.length ? '🧩' : strengthenOnly ? '🌱' : '🔁'}</Text>
          </View>
          <Text style={styles.big}>{!now.length ? 'Practise a pattern' : strengthenOnly ? 'Make words stronger' : 'Mistakes review'}</Text>
          <Text style={styles.sub}>
            {!now.length
              ? 'Your words are all strong today. Keep a sentence pattern fresh: three quick sentences in its frame.'
              : strengthenOnly
              ? 'Words you’ve met but don’t know for sure yet. Get each one right on a few different days and it turns green in My Words.'
              : 'Words you got wrong in lessons and World collect here. Get each one right a couple of times and it comes off the list.'}
          </Text>
          {now.length > 0 && (
          <View style={styles.introCard}>
            <Text style={styles.introHead}>
              {now.length === 1 ? 'This word' : `These ${now.length} words`} now
              {more > 0 ? <Text style={styles.introMore}>{`  · ${more} more after`}</Text> : null}
            </Text>
            <View style={styles.chips}>
              {now.map((w) => (
                <View key={w.id} style={styles.chip}>
                  <Text style={styles.chipTarget}>{w.target}</Text>
                  <Text style={styles.chipEnglish} numberOfLines={1}>
                    {w.english}
                  </Text>
                </View>
              ))}
            </View>
          </View>
          )}
          {dailyPattern && (
            <View style={styles.introCard}>
              <Text style={styles.introHead}>{now.length ? 'And a pattern' : 'A pattern to keep fresh'}</Text>
              <PatternTitle slots={dailyPattern.slots} title={dailyPattern.title} style={styles.introPattern} />
              <Text style={styles.chipTarget}>
                <RoleLine target={sentenceItem(getSentence(dailyPattern.example)).target} roman={sentenceItem(getSentence(dailyPattern.example)).roman} />
              </Text>
            </View>
          )}
          <Button label={!now.length || strengthenOnly ? "Start practice" : "Start review"} onPress={() => setReviewStarted(true)} />
          <Pressable accessibilityRole="button" onPress={goBack} hitSlop={10} style={{ alignSelf: 'center' }}>
            <Text style={styles.backLink}>‹ Not now</Text>
          </Pressable>
        </ScrollArea>
      </Screen>
    );
  }

  if (!resumeAsked && saved) {
    const done = saved.index;
    const so = wordsSoFar(lesson, (saved.queue as Exercise[]).slice(0, saved.index));
    const total = saved.queue.length;
    return (
      <Screen>
        <ScrollArea contentContainerStyle={styles.introBody} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center' }}>
            <Mascot mood="wave" size={so.length ? 110 : 140} />
          </View>
          <Text style={styles.big}>Welcome back!</Text>
          <Text style={styles.sub}>{unit ? `Unit ${unitNumber} · ${lesson.title}` : lesson.title}</Text>
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row' }}>
              <ProgressBar value={done / total} color={tint} />
            </View>
            <Text style={[styles.sub, { fontSize: 15 }]}>
              You’re {done} of {total} questions in
            </Text>
          </View>
          {so.length > 0 && (
            <View style={{ gap: 8 }}>
              <Text style={styles.soFar}>Words so far</Text>
              <WordChips words={so} onHear={(target) => speak(target, { who: teacherOf(target) })} />
            </View>
          )}
          <Button label="Pick up where you left off" onPress={resume} />
          <Button label="Start over" variant="secondary" onPress={startOver} />
          <Pressable accessibilityRole="button" onPress={goBack} hitSlop={10} style={{ alignSelf: 'center' }}>
            <Text style={styles.backLink}>‹ Back</Text>
          </Pressable>
        </ScrollArea>
      </Screen>
    );
  }

  if (finished) {
    return (
      <Screen>
        <ScrollArea contentContainerStyle={styles.doneBody} showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center' }}>
            <Mascot mood="cheer" size={linkedMissions.length || linkedChats.length ? 110 : 140} />
            {/* a burst of sparkles in the unit's colours */}
            <Burst reduced={reduced} count={18} radius={140} colors={[tint, colors.gold, colors.correct, tint, '#FFFFFF']} />
          </View>
          <Text style={styles.big}>
            {skill
              ? finished.accuracy >= SKILL_PASS
                ? `${skill.icon} ${skill.label} passed!`
                : 'Good practice!'
              : level
              ? finished.accuracy >= CHECKPOINT_PASS
                ? `${level.label} badge earned!`
                : 'Nearly there!'
              : isReview
                ? strengthenOnly || picked
                  ? 'Practice complete!'
                  : 'Review complete!'
                : practised
                  ? 'Pattern practised!'
                  : 'Lesson complete!'}
          </Text>
          {level && (
            <Text style={styles.sub}>
              {finished.accuracy >= CHECKPOINT_PASS
                ? `You passed the ${level.label} checkpoint. Your ${lang().name} is coming along!`
                : `You need ${Math.round(CHECKPOINT_PASS * 100)}% to earn the ${level.label} badge. Have another look at the lessons, then try again.`}
            </Text>
          )}
          {skill && challenge && challengeSection && (
            <ChallengeSummary
              skill={challenge.skill}
              label={skill.label}
              passed={finished.accuracy >= SKILL_PASS}
              mastered={sectionSkills(progress, challengeSection.id).mastered}
              all={sectionSkills(progress, challengeSection.id).all}
            />
          )}
          <Text style={styles.sub}>{lesson.title}</Text>
          {isReview && !picked && <Text style={styles.sub}>{reviewLeftText(reviewWordIds(progress).length, strengthenWordIds(progress).length)}</Text>}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>+{finished.xp}</Text>
              <Text style={styles.statLabel}>XP</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{Math.round(finished.accuracy * 100)}%</Text>
              <Text style={styles.statLabel}>{skill ? (challenge?.skill === 'speaking' ? 'Said on your own' : 'Right on your own') : 'First-try accuracy'}</Text>
            </View>
          </View>
          {linkedMissions.map((m) => (
            <MissionLinkCard
              key={m.id}
              mission={m}
              heading="New conversation ready"
              done={!!world.missions[m.id]}
              onGo={() => router.replace({ pathname: '/mission/[id]', params: { id: m.id, mode: 'practice' } })}
            />
          ))}
          {linkedChats.map((c) => (
            <ChatLinkCard
              key={c.id}
              conv={c}
              done={!!chat.conversations[c.id]}
              onGo={() => router.replace({ pathname: '/chat/[id]', params: { id: c.id } })}
            />
          ))}
          {skill && finished.accuracy < SKILL_PASS && (
            <Button label="Try again" onPress={restart} />
          )}
          <Button
            label="Continue"
            variant={linkedMissions.length || linkedChats.length || (skill && finished.accuracy < SKILL_PASS) ? 'secondary' : undefined}
            onPress={goBack}
          />
        </ScrollArea>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={resumable ? 'Leave the lesson. Your place is saved' : 'Leave'}
          onPress={quit}
          hitSlop={8}
          style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.close}>✕</Text>
        </Pressable>
        {canLook && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Look back at the step before"
            // not while an answer is being shown (a right one moves on by itself)
            disabled={(lookAt ?? index) === 0 || (!!feedback && lookAt === null)}
            onPress={() => look((lookAt ?? index) - 1)}
            hitSlop={4}
            style={({ pressed }) => [styles.closeBtn, styles.lookBtn, ((lookAt ?? index) === 0 || (!!feedback && lookAt === null)) && { opacity: 0.35 }, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.lookBack}>‹</Text>
          </Pressable>
        )}
        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.topLabels}>
            <Text style={[styles.unitLabel, { color: tint }]} numberOfLines={1}>
              {unit ? (current.part ? `Unit ${unitNumber}` : `Unit ${unitNumber} · ${unit.title}`) : level ? `${level.label} checkpoint · ${level.name}` : skill ? `${skill.icon} ${lesson.title}` : isReview ? `🔁 ${lesson.title}` : lesson.title}
            </Text>
            <Text style={[styles.count, partDone && { color: colors.correct }]} numberOfLines={1}>
              {partDone ? `✓ ${PART_LABELS[partDone]} done` : current.part ? `${PART_LABELS[current.part]} · ` : ''}
              {partDone ? '' : `${Math.min(index + 1, queue.length)} / ${queue.length}`}
            </Text>
          </View>
          <LessonBar queue={queue} index={index} tint={tint} />
        </View>
        <ColourPartsButton style={styles.closeBtn} />
      </View>

      <TintContext.Provider value={tint}>
        <HostFlyContext.Provider value={hostId ? flyHost : null}>
          {/* each word and sentence is said by whoever taught it (its unit's guide) */}
          <VoiceContext.Provider value={teacherOf}>
            <GuideContext.Provider value={hostId}>
              <GuideLandingContext.Provider value={flight ? { waiting: true, land } : null}>
                {/* simple questions explain themselves in the first section only */}
                <ShowPromptsContext.Provider value={!unit || sectionOfUnit(unit.id)?.id === SECTIONS[0].id}>
                  {/* your question stays as you left it while you look back */}
                  <View style={lookAt === null ? styles.fill : styles.away}>
                    {/* colours fade as you go: all on what's new, the practised part in practice, none in reviews and tests */}
                    <ColourLevelProvider value={plainColours ? COLOURS_NONE : current.focus ? { level: 'focus', focus: current.focus } : COLOURS_ALL}>
                      <FadeIn key={current.id}>
                        <ExerciseView ex={current} locked={!!feedback} onResult={handleResult} />
                      </FadeIn>
                    </ColourLevelProvider>
                  </View>
                  {lookAt !== null && (
                    <LookBack
                      ex={queue[lookAt]}
                      step={lookAt + 1}
                      total={queue.length}
                      onBack={lookAt > 0 ? () => look(lookAt - 1) : undefined}
                      onNext={() => look(lookAt + 1)}
                      onReturn={() => look(index)}
                    />
                  )}
                </ShowPromptsContext.Provider>
              </GuideLandingContext.Provider>
            </GuideContext.Provider>
          </VoiceContext.Provider>
        </HostFlyContext.Provider>
      </TintContext.Provider>

      {/* where the screen column starts, for placing the flying guide */}
      <View ref={anchorRef} {...KEEP_VIEW} pointerEvents="none" style={styles.anchor} />
      {flight && <FlyingHost flight={flight} progress={flyAnim} tint={tint} />}

      {feedback && lookAt === null && (
        <FeedbackSheet
          result={feedback}
          extraNote={feedback.note ?? (feedback.correct && current.type === 'match-pairs' ? feedback.solution : undefined)}
          streak={shownStreak}
          onContinue={advance}
          autoAdvanceMs={AUTO_ADVANCE_MS}
        />
      )}
    </Screen>
  );
}

/**
 * The progress bar, in stretches for the parts of the lesson (new words, practice, sentences…) so you can
 * see what's coming and when a part is done. Checkpoints and challenges are one stretch.
 */
function LessonBar({ queue, index, tint }: { queue: Exercise[]; index: number; tint: string }) {
  const done = useColors().correct;
  const runs: { part: string; start: number; len: number }[] = [];
  queue.forEach((e, i) => {
    const part = e.part ?? 'all';
    const last = runs[runs.length - 1];
    if (last && last.part === part) last.len += 1;
    else runs.push({ part, start: i, len: 1 });
  });
  return (
    // each stretch fills a row, so the bar gets one of its own under the labels
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {runs.map((r, i) => (
        <View key={r.start} style={{ flex: r.len, flexDirection: 'row' }}>
          <ProgressBar
            value={(index - r.start) / r.len}
            // finished parts turn green (like "✓ New words done"), so the part you're in stands out
            color={runs.length > 1 && index >= r.start + r.len ? done : tint}
            ends={runs.length === 1 ? 'both' : i === 0 ? 'left' : i === runs.length - 1 ? 'right' : 'none'}
          />
        </View>
      ))}
    </View>
  );
}

/** The guide's picture shrinking from the middle of the "Meet your guide" card into the header corner */
function FlyingHost({ flight, progress, tint }: { flight: { from: Rect; to?: Rect; hostId: string }; progress: Animated.Value; tint: string }) {
  // until the next question is laid out, it waits where it took off
  const { from, hostId } = flight;
  const to = flight.to ?? from;
  const dx = to.x + to.w / 2 - (from.x + from.w / 2);
  const dy = to.y + to.h / 2 - (from.y + from.h / 2);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: from.x,
        top: from.y,
        width: from.w,
        height: from.h,
        zIndex: 10,
        transform: [
          { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
          { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
          { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, to.w / from.w] }) },
        ],
      }}
    >
      <HostPicture characterId={hostId} size={from.w} ring={tint} />
      {/* turns into the header's close-up of their face on the way */}
      <Animated.View
        style={{ position: 'absolute', inset: 0, opacity: progress.interpolate({ inputRange: [0.35, 0.9], outputRange: [0, 1], extrapolate: 'clamp' }) }}
      >
        <ChatAvatar characterId={hostId} size={from.w} ring={tint} />
      </Animated.View>
    </Animated.View>
  );
}

/** Under a skill challenge's result: the pass mark, what the score means, and section mastery */
function ChallengeSummary({ skill, label, passed, mastered, all }: { skill: string; label: string; passed: boolean; mastered: boolean; all: boolean }) {
  const styles = useStyles();
  return (
    <>
      <Text style={styles.sub}>
        {passed
          ? `You passed the ${label} challenge for this section.`
          : `You need ${Math.round(SKILL_PASS * 100)}% to pass. Anything you missed is now on your mistakes review.`}
      </Text>
      {skill === 'speaking' && (
        <Text style={styles.small}>This is an automatic check that your {lang().name} was recognised, not a pronunciation score.</Text>
      )}
    </>
  );
}

/**
 * The words you'd met when you left a lesson: its new words first, or in a conversation (which has none)
 * the ones it had used.
 */
function wordsSoFar(lesson: Lesson, steps: Exercise[]) {
  const met = new Set(steps.flatMap(exerciseWordIds));
  const fresh = lesson.newWords.filter((id) => met.has(id));
  return (fresh.length ? fresh : [...met].slice(0, 6)).map((id) => getWord(id));
}

/** After a mistakes review: what's left on the list */
function reviewLeftText(left: number, toStrengthen: number): string {
  if (!left && toStrengthen) return `Your review list is clear. ${toStrengthen} more word${toStrengthen === 1 ? '' : 's'} to make stronger today.`;
  if (!left) return `All done for today. ${lang().cheers[0].target}`;
  return `${left} word${left === 1 ? '' : 's'} still to review. Words leave the list after two good sessions.`;
}

/** Right answers in a row that get the brighter streak chime */
const STREAK_AT = [3, 5, 10, 15, 20];

/** How long a correct answer's "Well done!" shows before moving on */
const AUTO_ADVANCE_MS = 2000;

/** How far a new exercise starts to the right before sliding into place */
const FADE_SHIFT = 24;

/** Each new exercise fades and slides in gently */
function FadeIn({ children }: { children: ReactNode }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [v]);
  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: v,
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [FADE_SHIFT, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  topLabels: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  anchor: { position: 'absolute', left: 0, top: 0, width: 0, height: 0 },
  unitLabel: { flex: 1, fontSize: 13, fontWeight: '800' },
  count: { fontSize: 13, fontWeight: '700', color: colors.muted },
  doneBody: { flexGrow: 1, justifyContent: 'center', gap: 18, paddingVertical: 20 },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // beside the ✕, a little closer than the rest of the bar
  lookBtn: { marginLeft: -6 },
  lookBack: { fontSize: 24, lineHeight: 26, marginTop: -3, color: colors.text, fontWeight: '800' },
  fill: { flex: 1 },
  away: { display: 'none' },
  close: { fontSize: 18, color: colors.text, fontWeight: '800' },
  soFar: { fontSize: 14, fontWeight: '800', color: colors.muted, textAlign: 'center' },
  backLink: { fontSize: 16, fontWeight: '700', color: colors.muted },
  introBody: { flexGrow: 1, justifyContent: 'center', gap: 14, paddingVertical: 20 },
  introIcon: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#E8822E33',
    borderWidth: 3,
    borderColor: '#E8822E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  introCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 14, gap: 10 },
  introPattern: { fontSize: 14, fontWeight: '800' },
  introHead: { fontSize: 13, fontWeight: '800', letterSpacing: 0.6, color: colors.muted, textTransform: 'uppercase' },
  introMore: { fontSize: 12, fontWeight: '700', textTransform: 'none', letterSpacing: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
    maxWidth: 150,
  },
  chipTarget: { fontSize: 18, fontWeight: '700', color: colors.text },
  chipEnglish: { fontSize: 12, color: colors.muted },
  big: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center' },
  sub: { fontSize: 17, color: colors.muted, textAlign: 'center' },
  small: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  mastered: { fontSize: 17, fontWeight: '800', color: colors.gold, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 26, fontWeight: '800', color: colors.primaryText },
  statLabel: { fontSize: 13, color: colors.muted, marginTop: 2 },
  }),
);

/**
 * A short fingerprint of a lesson's words and sentences: when an update changes them, an old saved
 * place no longer matches and the lesson starts fresh instead of resuming into old questions.
 */
function lessonContentKey(lesson: Lesson): string {
  const text = JSON.stringify([lesson.newWords.map((id) => getWord(id)), lesson.sentences.map((id) => getSentence(id))]);
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${lesson.id}:${h.toString(36)}:${text.length}`;
}
