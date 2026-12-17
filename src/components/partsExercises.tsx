import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Item } from '@/content';
import { ROLE_NAMES, type Role } from '@/content/roles';
import type { Cast, Exercise, PictureCue } from '@/engine/buildLesson';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { GuideRow } from './Guide';
import { Image } from 'expo-image';
import { SCENES } from '@/features/world/data/scenes';
import { WordPicture } from './IconArt';
import { Button, ScrollArea, TargetText, useSpeak } from './ui';
import type { ExerciseResult } from './exercises';

/**
 * Exercises built on the coloured parts of a sentence: sort its words into their parts' boxes, and the heads of two
 * ways to build a sentence from tiles (heard only, or shown as pictures). See sort-parts, listen-build and
 * picture-build in buildLesson.
 */

/** Listen-build's head: the sentence is only heard (again, or slowly), never shown until it's answered */
export function ListenHead({ item }: { item: Item }) {
  const styles = useStyles();
  const speak = useSpeak();
  useEffect(() => {
    // a listening question always plays: there's nothing else to go on
    speak(item.target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <GuideRow prompt="Build what you hear" />
      <View style={styles.playRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Play again" onPress={() => speak(item.target)} style={({ pressed }) => [styles.playBig, pressed && { opacity: 0.8 }]}>
          <Text style={styles.playIcon}>🔊</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Play slowly" onPress={() => speak(item.target, { slow: true })} style={({ pressed }) => [styles.playSmall, pressed && { opacity: 0.8 }]}>
          <Text style={styles.playIconSmall}>🐢</Text>
        </Pressable>
      </View>
    </>
  );
}

/**
 * The people who can stand in a picture: you (cut from the frame of your turn-round sheet where you face out) and
 * World's people, each in its full-length cut-out. `w` and `h` are the picture's size, `x` and `cut` the part of it
 * that's the person (all of it, unless given); the figure fills its height.
 */
const PEOPLE: Record<Cast, { image: number; w: number; h: number; x?: number; cut?: number; name: string }> = {
  player: { image: require('../../assets/world/walk/you-turn.webp'), w: 1120, h: 420, x: 364, cut: 111, name: 'you' },
  friend: { image: require('../../assets/world/walk/ahsi.webp'), w: 118, h: 480, name: 'Ah Si' },
  kit: { image: require('../../assets/world/walk/kit.webp'), w: 118, h: 480, name: 'Kit' },
  mum: { image: require('../../assets/world/walk/ahyan.webp'), w: 107, h: 480, name: 'Mum' },
  dad: { image: require('../../assets/world/walk/laisifu.webp'), w: 119, h: 480, name: 'Dad' },
  grandma: { image: require('../../assets/world/walk/grandma.webp'), w: 108, h: 480, name: 'Grandma' },
};

/** How tall people are in a scene, against its height: close up, so the picture's edge cuts them off at the hips */
const PERSON_SIZE = 1.55;

/** One person standing in a scene, `height` tall */
function Person({ who, height }: { who: Cast; height: number }) {
  const p = PEOPLE[who];
  const scale = height / p.h;
  return (
    <View style={{ width: (p.cut ?? p.w) * scale, height, overflow: 'hidden' }}>
      <Image source={p.image} style={{ width: p.w * scale, height, marginLeft: -(p.x ?? 0) * scale }} contentFit="fill" accessible={false} />
    </View>
  );
}

/** What a cue is called under it: its part, or “Describe” for a word that says how someone or something is */
const cueName = (c: PictureCue) => (c.role ? ROLE_NAMES[c.role] : 'Describe');

/**
 * Picture-build's head: each part of the sentence as a picture or a sign, in its colour. With a scene, the thing sits
 * on the counter of the World place you'd find it in (a milk tea in the café), with no one there: who it is says the Who part.
 */
export function PictureHead({ cues, plain, scene, cast = [] }: { cues: PictureCue[]; plain?: boolean; scene?: string; cast?: Cast[] }) {
  const styles = useStyles();
  const colors = useColors();
  const place = scene ? SCENES[scene] : undefined;
  const [width, setWidth] = useState(0);
  // a strong pattern's picture has no colours to lean on
  const inkOf = (c: PictureCue) => (plain || !c.role ? colors.text : colors.roles[c.role]);
  const thing = place ? cues.find((c) => c.pictures && !c.place) : undefined;

  const things = (c: PictureCue, size: number) => {
    const ink = inkOf(c);
    const times = c.times ?? 1;
    return (
      <View style={styles.things}>
        {c.count ? <Text style={[styles.countBadge, { color: ink, borderColor: ink, backgroundColor: colors.card }]}>{c.count}</Text> : null}
        {Array.from({ length: times }, (_, k) => (
          <View key={k} style={styles.thing}>
            {c.pictures!.map((p) => (
              <WordPicture key={p.wordId} wordId={p.wordId} emoji={p.emoji} size={times > 2 ? size * 0.75 : size} />
            ))}
          </View>
        ))}
      </View>
    );
  };

  const chips = cues.map((c, i) => {
    if (c === thing) return null;
    const ink = inkOf(c);
    return (
      <View key={i} style={[styles.cue, plain || !c.role ? { borderColor: colors.border } : { borderColor: ink, backgroundColor: `${ink}12` }]}>
        {c.pictures ? (
          things(c, 38)
        ) : (
          <>
            {c.sign ? <Text style={styles.sign}>{c.sign}</Text> : null}
            {c.text ? <Text style={[c.sign ? styles.cueSmall : styles.cueText, { color: ink }]}>{c.text}</Text> : null}
          </>
        )}
        <Text style={[styles.cueLabel, { color: ink }]}>{cueName(c)}</Text>
      </View>
    );
  });

  // where the counter's top is, down the scene (its whole picture, filling the width)
  const sceneHeight = place ? (width * place.imageSize.h) / place.imageSize.w : 0;
  const counter = place ? (place.counterTop / place.imageSize.h) * sceneHeight : 0;
  const size = Math.max(30, Math.min(52, width / 8));
  return (
    <>
      <GuideRow prompt="Say what the picture shows" />
      <View style={styles.pictureCard} accessibilityLabel={cues.map(cueName).join(', ')}>
        {place ? (
          <View style={styles.scene} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
            {/* the place only: a person in it would read as the one doing it (granny “having” the baby) */}
            <Image source={place.image} style={{ width: '100%', aspectRatio: place.imageSize.w / place.imageSize.h }} contentFit="cover" accessible={false} />
            {width > 0 && cast.length > 0 && (
              <View style={styles.people} pointerEvents="none" accessibilityLabel={cast.map((c) => PEOPLE[c].name).join(' and ')}>
                {cast.map((c) => (
                  <Person key={c} who={c} height={sceneHeight * PERSON_SIZE} />
                ))}
              </View>
            )}
            {width > 0 && thing && (
              <View style={[styles.onCounter, cast.length > 0 && styles.besidePeople, { top: counter - size * 0.55 }]} pointerEvents="none">
                <View style={[styles.thingTray, { borderColor: inkOf(thing), backgroundColor: `${colors.card}d9` }]}>{things(thing, size)}</View>
              </View>
            )}
          </View>
        ) : null}
        <View style={styles.chips}>{chips}</View>
      </View>
    </>
  );
}

type SortEx = Extract<Exercise, { type: 'sort-parts' }>;

/** Sort the parts: tap a word, then the coloured box for the part it plays. The sentence's colours show once it's checked. */
export function SortParts({ ex, locked, onResult }: { ex: SortEx; locked: boolean; onResult: (r: ExerciseResult) => void }) {
  const styles = useStyles();
  const colors = useColors();
  const speak = useSpeak();
  const { settings } = useApp();
  const [sel, setSel] = useState<number | null>(null);
  const [placed, setPlaced] = useState<Record<number, Role>>({});
  const all = ex.parts.every((_, i) => placed[i]);
  const place = (role: Role) => {
    if (sel === null || locked) return;
    setPlaced((x) => ({ ...x, [sel]: role }));
    setSel(null);
  };
  const tileStyle = (i: number) => {
    if (locked) return placed[i] === ex.parts[i].role ? { borderColor: colors.correct, backgroundColor: colors.correctBg } : { borderColor: colors.wrong, backgroundColor: colors.wrongBg };
    return sel === i ? { borderColor: colors.primary, backgroundColor: colors.primarySoft } : undefined;
  };
  const word = (i: number, onPress?: () => void, ink?: string) => {
    const p = ex.parts[i];
    const face = (
      <>
        <Text style={[styles.wordText, ink && { color: ink }]}>{p.target}</Text>
        {settings.showRoman && <Text style={[styles.wordRoman, ink && { color: ink }]}>{p.roman}</Text>}
      </>
    );
    return onPress ? (
      <Pressable key={i} accessibilityRole="button" accessibilityLabel={p.target} accessibilityState={{ selected: sel === i }} onPress={onPress} style={({ pressed }) => [styles.word, tileStyle(i), pressed && { opacity: 0.7 }]}>
        {face}
      </Pressable>
    ) : (
      <View key={i} style={[styles.word, tileStyle(i), ink && { borderColor: ink }]}>
        {face}
      </View>
    );
  };
  return (
    <View style={styles.fill}>
      <ScrollArea contentContainerStyle={styles.body}>
        <GuideRow prompt="Which part is each word? Tap a word, then its box" />
        <View style={styles.sentence}>
          {/* its colours would give the answers away: they show once it's checked */}
          <TargetText target={ex.item.target} roman={ex.item.roman} size="md" plain={!locked} />
          <Text style={styles.english}>{ex.item.english}</Text>
        </View>
        <View style={styles.bank}>
          {ex.parts.map((_, i) => (placed[i] && !locked ? <View key={i} style={[styles.word, styles.wordGone]} /> : word(i, locked ? undefined : () => setSel(i))))}
        </View>
        <View style={styles.boxes}>
          {ex.boxes.map((r) => {
            const ink = colors.roles[r];
            const inside = ex.parts.map((_, i) => i).filter((i) => placed[i] === r);
            return (
              <View key={r} style={[styles.box, { borderColor: ink, backgroundColor: `${ink}14` }, sel !== null && styles.boxReady]}>
                <Pressable accessibilityRole="button" accessibilityLabel={`${ROLE_NAMES[r]} box`} disabled={locked} onPress={() => place(r)} style={StyleSheet.absoluteFill} />
                <Text style={[styles.boxLabel, { color: ink }]} pointerEvents="none">
                  {ROLE_NAMES[r]}
                </Text>
                <View style={styles.boxInside} pointerEvents="box-none">
                  {/* tap one to take it back out */}
                  {inside.map((i) => word(i, locked ? undefined : () => setPlaced(({ [i]: _, ...rest }) => rest), locked ? undefined : ink))}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollArea>
      {!locked && (
        <Button
          label="Check"
          disabled={!all}
          style={styles.footer}
          onPress={() => {
            const correct = ex.parts.every((p, i) => placed[i] === p.role);
            speak(ex.item.target);
            onResult({
              correct,
              solution: `${ex.item.target}  (${ex.item.roman})`,
              note: correct ? undefined : ex.parts.map((p) => `${p.target}: ${ROLE_NAMES[p.role]}`).join(' · '),
            });
          }}
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    fill: { flex: 1 },
    body: { paddingVertical: 16, gap: 12 },
    footer: { marginVertical: 12 },
    english: { fontSize: 15, color: colors.muted, textAlign: 'center' },
    sentence: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6, alignItems: 'center' },
    bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', minHeight: 58 },
    word: { borderWidth: 2, borderBottomWidth: 4, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.card, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', minWidth: 44 },
    wordGone: { backgroundColor: colors.border, borderColor: colors.border, opacity: 0.4, minHeight: 50 },
    wordText: { fontSize: 21, fontWeight: '700', color: colors.text },
    wordRoman: { fontSize: 12, color: colors.muted, marginTop: 1 },
    boxes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    box: { flexBasis: '47%', flexGrow: 1, minHeight: 88, borderWidth: 2, borderRadius: 14, padding: 8, gap: 6 },
    boxReady: { borderStyle: 'dashed' },
    boxLabel: { fontSize: 14, fontWeight: '800' },
    boxInside: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    playRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 14, marginVertical: 8 },
    playBig: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
    playIcon: { fontSize: 38 },
    playSmall: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    playIconSmall: { fontSize: 24 },
    pictureCard: { gap: 10, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
    scene: { borderRadius: 12, overflow: 'hidden' },
    onCounter: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
    // with people standing on the left, the thing is on the counter beside them
    besidePeople: { left: '42%', right: 0, alignItems: 'flex-start' },
    people: { position: 'absolute', left: '8%', top: '7%', flexDirection: 'row', alignItems: 'flex-start', gap: 0 },
    thingTray: { borderWidth: 2, borderRadius: 14, paddingHorizontal: 6, paddingVertical: 2 },
    cue: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: 12, padding: 8, minWidth: 72, gap: 4 },
    cueLabel: { fontSize: 12, fontWeight: '800' },
    cueText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
    cueSmall: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
    countBadge: { fontSize: 20, fontWeight: '900', borderWidth: 2, borderRadius: 14, minWidth: 28, height: 28, lineHeight: 24, textAlign: 'center', alignSelf: 'center', marginRight: 4, overflow: 'hidden' },
    sign: { fontSize: 36 },
    things: { flexDirection: 'row', gap: 2, alignItems: 'center' },
    thing: { flexDirection: 'row' },
  }),
);
