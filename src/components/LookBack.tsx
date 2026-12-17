import { ReactNode, useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { lang } from '@/languages';
import { radius } from '@/config/brand';
import { Item } from '@/content';
import { Exercise } from '@/engine/buildLesson';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { CHARACTERS } from '@/features/world/data/world';
import { makeStyles, useColors } from '@/state/theme';
import { GuideRow, SpeechBubble } from './Guide';
import { HostPicture } from './HostPicture';
import { WordPicture } from './IconArt';
import { Button, RoleEnglish, TargetText, ScrollArea, SpeakerButton, Tile, TintContext, VoiceContext } from './ui';
import { BreakdownButton, TappableTarget } from './WordBreakdown';

/**
 * Looking back at an earlier step of a lesson: the step as it was, with the right answer showing. It's only
 * for reading and listening: nothing here is scored or saved, and the question you're on waits underneath.
 */
export function LookBack({ ex, step, total, onBack, onNext, onReturn }: { ex: Exercise; step: number; total: number; /** missing on the first step */ onBack?: () => void; onNext: () => void; onReturn: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.fill}>
      <View style={styles.banner} accessible accessibilityLiveRegion="polite">
        <Text style={styles.bannerText}>
          👀 Looking back · {step} of {total}
        </Text>
      </View>
      <ScrollArea key={ex.id} contentContainerStyle={styles.body}>
        <Step ex={ex} />
      </ScrollArea>
      <View style={styles.buttons}>
        <Button label="‹ Back" variant="secondary" onPress={onBack ?? (() => {})} disabled={!onBack} style={{ flex: 1 }} />
        <Button label="Next ›" variant="secondary" onPress={onNext} style={{ flex: 1 }} />
      </View>
      <Button label="Back to where I was" onPress={onReturn} style={{ marginBottom: 12 }} />
    </View>
  );
}

function Step({ ex }: { ex: Exercise }) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  switch (ex.type) {
    case 'intro':
      return (
        <>
          <Line item={ex.item} badge={ex.item.kind === 'sentence' ? 'NEW SENTENCE' : 'NEW WORD'} />
          {ex.item.note && (
            <View style={styles.note}>
              <Text style={styles.noteText}>💡 {ex.item.note}</Text>
            </View>
          )}
        </>
      );
    case 'pattern':
      return (
        <>
          <Line item={ex.example} badge="PATTERN" prompt={ex.title} />
          {ex.note && (
            <View style={styles.note}>
              <Text style={styles.noteText}>💡 {ex.note}</Text>
            </View>
          )}
          {ex.drills.map((d) => (
            <View key={d.key} style={[styles.card, { borderColor: colors.border }]}>
              <TargetText target={d.target} roman={d.roman} size="sm" align="left" />
              <Text style={styles.muted}><RoleEnglish english={d.english} target={d.target} roman={d.roman} /></Text>
            </View>
          ))}
        </>
      );
    case 'meet': {
      const c = CHARACTERS[ex.host.id];
      return (
        <>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <HostPicture characterId={ex.host.id} size={150} ring={tint} />
            <Text style={styles.name}>
              {c?.name} <Text style={styles.muted}>{c?.targetName}</Text>
            </Text>
            <Text style={styles.muted}>{c?.role}</Text>
          </View>
          <View style={[styles.card, { borderColor: tint }]}>
            <Said target={ex.host.greeting.target} roman={ex.host.greeting.roman} english={ex.host.greeting.english} who={ex.host.id} />
          </View>
          <Text style={styles.noteText}>{ex.host.about}</Text>
        </>
      );
    }
    case 'pick-meaning':
      return (
        <>
          <Line item={ex.item} prompt={ex.listen ? 'What did you hear?' : 'What does this mean?'} hideEnglish />
          <Choices options={ex.options} answer={ex.item.english} />
        </>
      );
    case 'pick-cantonese':
      return (
        <>
          <GuideRow prompt="How do you say this?" />
          <Text style={styles.english}>“<RoleEnglish english={ex.item.english} target={ex.item.target} roman={ex.item.roman} />”</Text>
          <ItemChoices options={ex.options} answer={ex.item} />
        </>
      );
    case 'listen-pick':
      return (
        <>
          <Line item={ex.item} prompt="Tap what you hear" />
          <ItemChoices options={ex.options} answer={ex.item} />
        </>
      );
    case 'pick-picture':
      return (
        <>
          <Line item={ex.item} prompt="Tap the right picture" hidePicture />
          <View style={styles.grid}>
            {ex.options.map((o) => (
              <Tile key={o.key} style={styles.gridTile} state={o.key === ex.item.key ? 'correct' : 'idle'} disabled>
                <WordPicture wordId={o.wordIds[0]} emoji={o.picture ?? ''} size={42} />
                <Text style={styles.muted}>{o.english}</Text>
              </Tile>
            ))}
          </View>
        </>
      );
    case 'tone-pick':
      return (
        <>
          <Line item={ex.item} prompt="Which tones are right?" />
          <Choices options={ex.options} answer={ex.item.roman} />
        </>
      );
    case 'match-pairs':
      return (
        <>
          <GuideRow prompt="Matching pairs" />
          {ex.pairs.map((p) => (
            <View key={p.key} style={styles.card}>
              <Said target={p.target} roman={p.roman} english={p.english} />
            </View>
          ))}
        </>
      );
    case 'fill-gap':
      return (
        <>
          <Line item={ex.item} prompt="Fill the gap" />
          <ItemChoices options={ex.options} answer={ex.answer} />
        </>
      );
    case 'reply':
      return (
        <>
          <GuideRow who={ex.characterId} prompt="What would you say?" />
          {ex.line && (
            <SpeechBubble>
              <Said target={ex.line.target} roman={ex.line.roman} english={ex.line.english} who={ex.characterId} />
            </SpeechBubble>
          )}
          {ex.situation && (
            <View style={styles.note}>
              <Text style={[styles.noteText, { fontStyle: 'italic' }]}>{ex.situation}</Text>
            </View>
          )}
          <Text style={styles.heading}>You say…</Text>
          <View style={[styles.card, { borderColor: colors.correct, backgroundColor: colors.correctBg }]}>
            <Said target={ex.answer.target} roman={ex.answer.roman} english={ex.answer.english} who="you" />
          </View>
        </>
      );
    case 'build-sentence':
      return <Line item={ex.item} prompt={`Build this sentence in ${lang().name}`} />;
    case 'listen-build':
      return <Line item={ex.item} prompt="Build what you hear" />;
    case 'picture-build':
      return <Line item={ex.item} prompt="Say what the picture shows" />;
    case 'sort-parts':
      return <Line item={ex.item} prompt="Sort the parts" />;
    case 'translate-english':
      return <Line item={ex.item} prompt="Translate this sentence" who={ex.characterId} />;
    case 'repeat-audio':
      return <Line item={ex.item} prompt="Repeat what you hear" who={ex.characterId} />;
    case 'speak-sentence':
    case 'say-it':
      return <Line item={ex.item} prompt="Say this sentence" />;
    case 'dialogue':
      return (
        <>
          <Text style={styles.heading}>Conversation</Text>
          {ex.lines.map((l, i) => {
            const character = l.who && l.who !== 'you' ? CHARACTERS[l.who] : undefined;
            return (
              <View key={i} style={styles.turn}>
                {character ? (
                  <ChatAvatar characterId={l.who!} size={40} />
                ) : (
                  <View style={[styles.dot, { backgroundColor: l.who === 'you' ? tint : colors.border }]}>
                    <Text style={[styles.dotText, l.who !== 'you' && { color: colors.text }]}>{l.who === 'you' ? 'You' : l.speaker}</Text>
                  </View>
                )}
                <View style={[styles.card, { flex: 1 }]}>
                  <Said target={l.item.target} roman={l.item.roman} english={l.item.english} who={l.who} />
                </View>
              </View>
            );
          })}
          <Text style={styles.heading}>{ex.prompt}</Text>
          <Choices options={ex.options} answer={ex.options[ex.answerIndex]} />
        </>
      );
  }
}

/** The step's Cantonese, in its guide's speech bubble: tap it for word by word */
function Line({ item, prompt, badge, who, hideEnglish, hidePicture }: { item: Item; prompt?: string; badge?: string; who?: string; hideEnglish?: boolean; hidePicture?: boolean }) {
  const styles = useStyles();
  const colors = useColors();
  const tint = useContext(TintContext) ?? colors.primary;
  const teacher = useContext(VoiceContext);
  const speaker = who ?? teacher?.(item.target);
  const gender = speaker ? CHARACTERS[speaker]?.voice : undefined;
  const inside: ReactNode = (
    <>
      {item.picture && !hidePicture && <WordPicture wordId={item.wordIds[0]} emoji={item.picture} size={52} />}
      <TappableTarget line={{ target: item.target, roman: item.roman, english: item.english, who: speaker, gender }}>
        <TargetText target={item.target} roman={item.roman} size={item.kind === 'word' ? 'xl' : 'md'} />
      </TappableTarget>
      {!hideEnglish && <Text style={styles.lineEnglish}><RoleEnglish english={item.english} target={item.target} roman={item.roman} /></Text>}
      <SpeakerButton text={item.target} who={speaker} gender={gender} />
    </>
  );
  const look = [styles.lineCard, { borderTopColor: tint }];
  return (
    <>
      <GuideRow who={speaker} prompt={prompt} badge={badge} />
      {speaker ? (
        <SpeechBubble style={[look, { borderColor: colors.border, borderTopColor: tint }]} edge={5}>
          {inside}
        </SpeechBubble>
      ) : (
        <View style={look}>{inside}</View>
      )}
    </>
  );
}

/** A line with its speaker button, meaning and word by word */
function Said({ target, roman, english, who }: { target: string; roman: string; english: string; who?: string }) {
  const styles = useStyles();
  const gender = who ? CHARACTERS[who]?.voice : undefined;
  return (
    <View style={styles.said}>
      <SpeakerButton text={target} who={who} gender={gender} />
      <View style={{ flex: 1 }}>
        <TargetText target={target} roman={roman} size="sm" align="left" />
        <Text style={styles.muted}>{english}</Text>
      </View>
      <BreakdownButton line={{ target: target, roman, english, who, gender }} />
    </View>
  );
}

function Choices({ options, answer }: { options: string[]; answer: string }) {
  const styles = useStyles();
  return (
    <View style={{ gap: 10 }}>
      {options.map((o) => (
        <Tile key={o} state={o === answer ? 'correct' : 'idle'} disabled>
          <Text style={styles.option}>{o}</Text>
        </Tile>
      ))}
    </View>
  );
}

function ItemChoices({ options, answer }: { options: Item[]; answer: Item }) {
  const styles = useStyles();
  return (
    <>
      <View style={styles.grid}>
        {options.map((o) => (
          <Tile key={o.key} style={styles.gridTile} state={o.key === answer.key ? 'correct' : 'idle'} disabled>
            <TargetText target={o.target} roman={o.roman} size="md" />
          </Tile>
        ))}
      </View>
      <View style={styles.card}>
        <Said target={answer.target} roman={answer.roman} english={answer.english} />
      </View>
    </>
  );
}

/** Words as chips to tap and hear: what you've met so far, when you come back to a lesson */
export function WordChips({ words, onHear }: { words: { id: string; target: string; roman: string; english: string }[]; onHear: (target: string) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.chips}>
      {words.map((w) => (
        <Pressable
          key={w.id}
          accessibilityRole="button"
          accessibilityLabel={`${w.target}, ${w.english}. Tap to hear it`}
          onPress={() => onHear(w.target)}
          style={({ pressed }) => [styles.chip, pressed && { opacity: 0.7 }]}
        >
          <TargetText target={w.target} roman={w.roman} size="sm" />
          <Text style={styles.chipEnglish} numberOfLines={1}>
            🔊 {w.english}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    fill: { flex: 1 },
    banner: { alignSelf: 'stretch', backgroundColor: colors.noteBg, borderRadius: radius.sm, paddingVertical: 8, alignItems: 'center' },
    bannerText: { fontSize: 15, fontWeight: '800', color: colors.text },
    body: { paddingVertical: 14, gap: 12 },
    buttons: { flexDirection: 'row', gap: 10, marginTop: 8, marginBottom: 10 },
    lineCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderTopWidth: 5, borderColor: colors.border, paddingVertical: 20, paddingHorizontal: 16, alignItems: 'center', gap: 10 },
    lineEnglish: { fontSize: 20, color: colors.text, textAlign: 'center' },
    english: { fontSize: 22, fontWeight: '600', color: colors.text, textAlign: 'center', paddingVertical: 6 },
    card: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, padding: 12 },
    said: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    gridTile: { flexGrow: 1, flexBasis: '45%', minHeight: 84 },
    option: { fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'center' },
    heading: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 4 },
    name: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 6 },
    muted: { fontSize: 15, color: colors.muted },
    note: { backgroundColor: colors.noteBg, borderRadius: radius.md, padding: 14 },
    noteText: { fontSize: 16, lineHeight: 22, color: colors.text },
    turn: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dot: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    dotText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
    chip: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, paddingVertical: 6, paddingHorizontal: 12, alignItems: 'center', maxWidth: 170, minHeight: 44 },
    chipEnglish: { fontSize: 13, color: colors.muted },
  }),
);
