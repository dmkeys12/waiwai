import { useIsFocused, useRouter } from 'expo-router';
import { createContext, Fragment, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, ViewInstance } from 'react-native';
import { CHAT_MEDALS } from '@/config/flags';
import { chatMedals, chatStartMode, nextChatMedal } from '@/features/chat/engine/medals';
import { MedalPair } from '@/features/world/components/Medal';
import { ModeChoices } from '@/features/world/components/MissionList';
import { lang } from '@/languages';
import { LevelBadge } from '@/components/LevelBadge';
import { LevelCorner } from '@/components/LevelCorner';
import { ChatScenery, FADE_MS, glassTrip, glassTint, useChatTime, useSceneLayout } from '@/features/chat/components/ChatScenery';
import { useReducedMotion } from '@/features/world/components/anim';
import { MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { COURSE, LEVELS, sectionOfUnit } from '@/content';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { chatColour } from '@/features/chat/components/chatColour';
import { CONVERSATIONS, PREVIEWS } from '@/features/chat/data';
import { daysBetween, localDate, refreshStatus, reviewStateOf } from '@/features/chat/engine/refresh';
import type { Conversation } from '@/features/chat/types';
import { CHARACTERS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { levelStatuses } from '@/state/levels';
import { makeStyles, useColors } from '@/state/theme';

type Status = 'locked' | 'available' | 'progress' | 'completed';

/** Opens a chat from its card, the list's glass rising to hold it */
const OpenChat = createContext<(params: { id: string; mode?: string }) => void>(() => {});

/** A colour as see-through glass */
function glass(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** The badge level (A1.1, A1.2…) whose units unlock a conversation */
function levelIdOf(conv: Conversation): string | undefined {
  const section = conv.requiredUnitId ? sectionOfUnit(conv.requiredUnitId) : undefined;
  return section && LEVELS.find((l) => l.sectionIds.includes(section.id))?.id;
}

/** Whether a conversation's ready to play (its Learn unit's done, or both medals won), and its unit */
function chatReadiness(conv: Conversation, progress: ReturnType<typeof useApp>['progress'], chat: ReturnType<typeof useApp>['chat']) {
  const index = conv.requiredUnitId ? COURSE.findIndex((u) => u.id === conv.requiredUnitId) : -1;
  const unit = index >= 0 ? COURSE[index] : undefined;
  const unitDone = !unit || unit.lessons.every((l) => progress.lessons[l.id]);
  const record = chat.conversations[conv.id];
  const ready = unitDone || (!!record && !nextChatMedal(record));
  return { ready, index, unit, nextLesson: unit?.lessons.find((l) => !progress.lessons[l.id]) };
}

/** Where a card stands: ready to play (green), the next to unlock (orange), or later (grey) */
type Tone = 'ready' | 'next' | 'later';

/**
 * The Chat tab: the conversations you can play, grouped under the badge level that unlocks them and in
 * the order Learn unlocks them. Each card takes the colour of the Learn section that unlocks it, and
 * keeps to two lines: title and a one-line description, with its status on the right. Planned ones are
 * just counted at the bottom.
 */
export default function ChatHome() {
  const styles = useStyles();
  const { chat, chatLockedBy, progress, world } = useApp();
  const levels = levelStatuses(progress, world, chat);

  const statusOf = (c: Conversation): Status => {
    if (chat.sessions[c.id]) return 'progress';
    if (chat.conversations[c.id]) return 'completed';
    return chatLockedBy(c) ? 'locked' : 'available';
  };
  // with medals: how many of the medals there are (a silver and a gold each) you've won; practising doesn't count
  const medalsWon = (convs: Conversation[]) => convs.reduce((n, c) => { const m = chatMedals(chat.conversations[c.id]); return n + (m.silver ? 1 : 0) + (m.gold ? 1 : 0); }, 0);
  const tally = (convs: Conversation[]) =>
    CHAT_MEDALS ? `${medalsWon(convs)}/${convs.length * 2} medals` : `${convs.filter((c) => chat.conversations[c.id]).length}/${convs.length} done`;
  // the first conversation you can't play yet: the line goes above it, and it's the one marked next
  const firstLocked = CHAT_MEDALS ? CONVERSATIONS.find((c) => !chatReadiness(c, progress, chat).ready) : undefined;
  const toneOf = (c: Conversation): Tone => (c === firstLocked ? 'next' : chatReadiness(c, progress, chat).ready ? 'ready' : 'later');
  const card = (c: Conversation) =>
    CHAT_MEDALS ? (
      <Fragment key={c.id}>
        {c === firstLocked && <ReadyLine conv={c} />}
        <MedalCard conv={c} tone={toneOf(c)} />
      </Fragment>
    ) : (
      <ConversationCard key={c.id} conv={c} status={statusOf(c)} />
    );
  const time = useChatTime();
  const colors = useColors();
  const { skyline } = useSceneLayout();
  const router = useRouter();
  const reduced = useReducedMotion();
  // opening a chat: the list fades off the glass, then the chat's glass rises from where this one is (see ChatGlass)
  const sheetRef = useRef<ViewInstance>(null);
  const shown = useState(() => new Animated.Value(1))[0];
  const opening = useRef(false);
  const openChat = (params: { id: string; mode?: string }) => {
    if (opening.current) return;
    opening.current = true;
    const go = (from: number | null) => {
      glassTrip.from = from;
      glassTrip.animate = true;
      Animated.timing(shown, { toValue: 0, duration: FADE_MS, easing: Easing.in(Easing.quad), useNativeDriver: false }).start(() => {
        opening.current = false;
        router.push({ pathname: '/chat/[id]', params });
      });
    };
    if (sheetRef.current) sheetRef.current.measureInWindow((_x, y) => go(y));
    else go(null);
  };
  // back from a chat: the glass has dropped back, so the list fades in again (at once if it went some other way)
  const focused = useIsFocused();
  useEffect(() => {
    if (!focused) return;
    glassTrip.from = null;
    if (glassTrip.returning && !reduced) Animated.timing(shown, { toValue: 1, duration: FADE_MS, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    else shown.setValue(1);
    glassTrip.returning = false;
  }, [focused, reduced, shown]);
  return (
    <OpenChat.Provider value={openChat}>
    {/* a chat opens over it, see-through (so it can rise out of it): hidden from screen readers meanwhile */}
    <ChatScenery time={time} hidden={!focused}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: skyline, paddingBottom: 40 }}>
        <View ref={sheetRef} style={[styles.sheet, { backgroundColor: glassTint(colors.scheme === 'dark' ? 'dark' : 'light', time) }]}>
          <Animated.View style={{ opacity: shown }}>
          <View style={styles.header}>
            <View style={{ flex: 1, paddingRight: 64 }}>
              <Text style={styles.title}>Chat</Text>
              <Text style={styles.tagline}>Put your {lang().name} into conversation</Text>
            </View>
            {/* the badge hangs in the corner without making the header taller */}
            <View style={styles.corner}>
              <LevelCorner onPicture />
            </View>
          </View>
          <View style={{ gap: 10 }}>
            {levels.map((st) => {
              const convs = CONVERSATIONS.filter((c) => levelIdOf(c) === st.level.id);
              if (!convs.length) return null;
              return (
                <View key={st.level.id} style={{ gap: 8 }}>
                  <View style={styles.levelHead}>
                    <LevelBadge label={st.level.label} color={st.level.color} progress={st.progress} earned={st.earned} size="xs" />
                    <Text style={styles.levelTitle} numberOfLines={1}>
                      {st.level.label} · {st.level.name}
                    </Text>
                    <Text style={styles.levelCount}>{tally(convs)}</Text>
                  </View>
                  {convs.map(card)}
                </View>
              );
            })}
            {CONVERSATIONS.filter((c) => !levelIdOf(c)).map(card)}
            {PREVIEWS.length > 0 && <Text style={styles.more}>💬 {PREVIEWS.length} more conversations on the way</Text>}
          </View>
          </Animated.View>
        </View>
      </ScrollView>
    </ChatScenery>
    </OpenChat.Provider>
  );
}

function Stars({ n, size = 15 }: { n: number; size?: number }) {
  const colors = useColors();
  return (
    <Text accessibilityLabel={`${n} of 3 stars`} style={{ fontSize: size, letterSpacing: 1 }}>
      {[1, 2, 3].map((i) => (
        <Text key={i} style={{ color: i <= n ? colors.gold : colors.locked }}>
          ★
        </Text>
      ))}
    </Text>
  );
}

/**
 * The line between the conversations you can play and the ones still to unlock: "Ready to practise" above,
 * and the unit to do next, which opens its next lesson.
 */
function ReadyLine({ conv }: { conv: Conversation }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { progress, chat } = useApp();
  const { index, unit, nextLesson } = chatReadiness(conv, progress, chat);
  const todo = colors.scheme === 'dark' ? '#F2A93B' : '#B05F0C';
  return (
    <View style={styles.readyLine}>
      <View style={[styles.readyRule, { backgroundColor: colors.correct }]} />
      <Text style={[styles.status, { color: colors.correct }]} accessibilityRole="header">
        ↑ Ready to practise
      </Text>
      {unit && (
        <>
          <Text style={[styles.status, { color: colors.correct }]}>·</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Unit ${index + 1} next: ${unit.title}. Open the lesson`}
            onPress={() => nextLesson && router.push({ pathname: '/lesson/[id]', params: { id: nextLesson.id } })}
            hitSlop={{ top: 10, bottom: 10, left: 6, right: 10 }}
          >
            <Text style={[styles.status, { color: todo }]}>Unit {index + 1} next ›</Text>
          </Pressable>
        </>
      )}
      <View style={[styles.readyRule, { backgroundColor: todo }]} />
    </View>
  );
}

/**
 * With medals, a conversation's card is like World's: what it is and its two medals, kept to two lines. Its
 * edge says where it stands (green ready, orange next to unlock, grey later); the line above the first one
 * still to unlock says which unit opens it. Tapping it pops up the four ways to play, the one to do next
 * marked. A refresh that's due has its own line.
 */
function MedalCard({ conv, tone }: { conv: Conversation; tone: Tone }) {
  const styles = useStyles();
  const openChat = useContext(OpenChat);
  const colors = useColors();
  const router = useRouter();
  const { chat, progress } = useApp();
  const [open, setOpen] = useState<null | { x: number; y: number; w: number; h: number }>(null);
  const cardRef = useRef<ViewInstance>(null);
  const record = chat.conversations[conv.id];
  const medals = chatMedals(record);
  const color = chatColour(conv, colors.primary);
  const { ready, index, unit } = chatReadiness(conv, progress, chat);
  const review = reviewStateOf(record);
  const refresh = review ? refreshStatus(review, localDate()) : 'none';
  const due = refresh === 'due' || refresh === 'practice';
  const playing = chat.sessions[conv.id];
  const todo = colors.scheme === 'dark' ? '#F2A93B' : '#B05F0C';
  const edge = tone === 'ready' ? colors.correct : tone === 'next' ? todo : colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.22)' : colors.locked;
  const status = ready ? 'Ready to chat' : unit ? `Unlocks after Unit ${index + 1}, ${unit.title}` : '';
  return (
    <View ref={cardRef} style={[styles.card, { borderLeftColor: edge, flexDirection: 'column', alignItems: 'stretch', gap: 0 }]}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={!!open}
        accessibilityLabel={`${conv.kind === 'call' ? 'Phone call: ' : ''}${conv.title}. ${conv.description}${unit ? ` Unit ${index + 1}.` : ""} ${status}. Silver medal ${medals.silver ? 'won' : 'not won yet'}, gold medal ${medals.gold ? 'won' : 'not won yet'}. Choose how to play it`}
        onPress={() => cardRef.current?.measureInWindow((x, y, w, h) => setOpen({ x, y, w, h }))}
        style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12 }, pressed && { opacity: 0.8 }]}
      >
        {/* the unit that unlocks it, as a faint watermark just left of the medals, centred on the row */}
        {unit && (
          <View pointerEvents="none" style={styles.unitMarkBox}>
            <Text style={styles.unitMark}>{index + 1}</Text>
            <Text style={styles.unitMarkLabel}>UNIT</Text>
          </View>
        )}
        <ChatAvatar characterId={conv.characterId} size={44} ring={color} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {conv.kind === 'call' ? '📞 ' : ''}
            {conv.title}
          </Text>
          <Text style={styles.cardDesc} numberOfLines={1}>
            {conv.description}
          </Text>
          {/* the refresh link below isn't part of the button that opens it */}
          {ready && due && <View style={{ height: 21 }} />}
        </View>
        <MedalPair silver={medals.silver} gold={medals.gold} size={32} />
      </Pressable>
      {ready && due && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Due for a refresh. Start it"
          onPress={() => router.push({ pathname: '/refresh/[id]', params: { id: conv.id } })}
          hitSlop={{ top: 4, bottom: 8, left: 8, right: 12 }}
          style={styles.link}
        >
          <Text style={[styles.status, { color: todo }]}>⏰ Refresh due ›</Text>
        </Pressable>
      )}
      <Modal visible={!!open} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
        {open && (
          <ModeChoices
            suggested={playing && playing.mode !== 'challenge' ? playing.mode : chatStartMode(record)}
            medals={medals}
            at={open}
            onClose={() => setOpen(null)}
            onPick={(mode) => {
              setOpen(null);
              openChat({ id: conv.id, mode });
            }}
          />
        )}
      </Modal>
    </View>
  );
}

function ConversationCard({ conv, status }: { conv: Conversation; status: Status }) {
  const styles = useStyles();
  const openChat = useContext(OpenChat);
  const colors = useColors();
  const { chat, chatLockedBy } = useApp();
  const record = chat.conversations[conv.id];
  const best = Math.max(record?.best.guided?.stars ?? 0, record?.best.challenge?.stars ?? 0);
  const lock = chatLockedBy(conv);
  const character = CHARACTERS[conv.characterId];
  const color = chatColour(conv, colors.primary);
  const locked = status === 'locked';
  const today = localDate();
  const review = reviewStateOf(record);
  const refresh = status === 'completed' ? refreshStatus(review, today) : 'none';
  const inDays = review ? daysBetween(today, review.nextDue) : 0;
  // the full status, read out by screen readers; the card shows a short version on the right
  const label =
    refresh === 'due'
      ? 'Due for a refresh'
      : refresh === 'practice'
        ? 'Needs a little practice, refresh ready'
        : refresh === 'fresh'
          ? `Passed, next refresh in ${inDays} day${inDays === 1 ? '' : 's'}`
          : {
              locked: `Locked. Finish Unit ${lock?.unitNumber}, ${lock?.unitTitle}`,
              available: conv.kind === 'call' ? 'Ready to call' : 'Ready to play',
              progress: 'In progress, tap to continue',
              completed: conv.kind === 'call' ? 'Completed, tap to replay' : 'Guided done, try Challenge',
            }[status];
  // the short status on the right: a button-like pill, or stars with when the next refresh is
  const pill: { text: string; tone: 'solid' | 'outline' | 'gold' } | null =
    refresh === 'due'
      ? { text: '⏰ Refresh', tone: 'gold' }
      : refresh === 'practice'
        ? { text: '↻ Practise', tone: 'gold' }
        : status === 'available'
          ? { text: conv.kind === 'call' ? 'Call' : 'Play', tone: 'solid' }
          : status === 'progress'
            ? { text: 'Continue', tone: 'outline' }
            : status === 'completed' && refresh === 'none'
              ? { text: conv.kind === 'call' ? 'Replay' : 'Challenge', tone: 'outline' }
              : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${conv.title}, with ${character?.name}. ${conv.description} ${best ? `${best} of 3 stars. ` : ''}${label}`}
      onPress={() => openChat({ id: conv.id })}
      style={({ pressed }) => [styles.card, { borderLeftColor: color }, pressed && { opacity: 0.85 }]}
    >
      <View style={{ opacity: locked ? 0.55 : 1 }}>
        <ChatAvatar characterId={conv.characterId} size={44} ring={color} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.cardTitle, locked && { color: colors.muted }]} numberOfLines={1}>
          {conv.kind === 'call' ? '📞 ' : ''}
          {conv.title}
        </Text>
        {locked ? (
          <Text style={[styles.cardDesc, { color, fontWeight: '700' }]} numberOfLines={1}>
            🔒 Finish Unit {lock?.unitNumber} · {lock?.unitTitle}
          </Text>
        ) : (
          <Text style={styles.cardDesc} numberOfLines={1}>
            {conv.description}
          </Text>
        )}
      </View>
      {(best > 0 || pill) && (
        <View style={styles.side}>
          {best > 0 && <Stars n={best} size={13} />}
          {pill ? (
            <View
              style={[
                styles.pill,
                pill.tone === 'solid' && { backgroundColor: color, borderColor: color },
                pill.tone === 'outline' && { borderColor: color },
                pill.tone === 'gold' && { backgroundColor: colors.noteBg, borderColor: colors.gold },
              ]}
            >
              <Text style={[styles.pillText, { color: pill.tone === 'solid' ? '#FFFFFF' : pill.tone === 'gold' ? colors.text : color }]}>{pill.text}</Text>
            </View>
          ) : refresh === 'fresh' ? (
            <Text style={styles.next}>↻ {inDays}d</Text>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    // the glass the title and list sit on, rising over the water: only lightly tinted
    sheet: {
      marginTop: 0,
      marginHorizontal: 8,
      paddingTop: 14,
      paddingHorizontal: 8,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.5)',
      paddingBottom: 12,
      ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(3px)' } as object) : null),
    },
    // the title and tagline set its height; 12 under it plus the section heading's 4 makes 16 to the first section
    header: { flexDirection: 'row', marginBottom: 12, width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center' },
    corner: { position: 'absolute', top: -9, right: 0 },
    title: { fontSize: 30, lineHeight: 36, fontWeight: '900', color: '#5ED3C3', textShadowColor: 'rgba(0, 0, 0, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
    tagline: { fontSize: 14, fontWeight: '600', color: '#FFFFFF', textShadowColor: 'rgba(0, 0, 0, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      // frosted: a little see-through, with a fine light edge and a soft shadow
      // dark: a cool charcoal blue, so the sunset doesn't turn the cards brown
      backgroundColor: colors.scheme === 'dark' ? 'rgba(20, 32, 42, 0.78)' : glass(colors.card, 0.78),
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.6)',
      // a slightly brighter top edge, like light catching glass
      borderTopColor: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.85)',
      shadowColor: '#000',
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
      ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : null),
      borderLeftWidth: 6,
      paddingVertical: 8,
      paddingHorizontal: 10,
    },
    cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
    cardDesc: { fontSize: 13, lineHeight: 18, color: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.88)' : colors.muted },
    side: { alignItems: 'flex-end', gap: 4 },
    pill: { borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, paddingVertical: 4, paddingHorizontal: 10, minWidth: 58, alignItems: 'center' },
    pillText: { fontSize: 13, fontWeight: '800' },
    next: { fontSize: 12, fontWeight: '700', color: colors.correct },
    levelHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 4, paddingHorizontal: 2 },
    levelTitle: { flex: 1, fontSize: 14, fontWeight: '900', letterSpacing: 0.3, color: '#FFFFFF', textShadowColor: 'rgba(0, 0, 0, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
    levelCount: { fontSize: 12, fontWeight: '800', color: '#FFFFFF', textShadowColor: 'rgba(0, 0, 0, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
    unitMarkBox: { position: 'absolute', right: 66, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
    unitMarkLabel: { position: 'absolute', top: -7, alignSelf: 'center', fontSize: 8, lineHeight: 10, fontWeight: '900', letterSpacing: 1.5, color: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.14)' },
    unitMark: { fontSize: 44, lineHeight: 44, fontWeight: '900', color: colors.scheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)', fontVariant: ['tabular-nums'] },
    readyLine: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2, paddingHorizontal: 2 },
    readyRule: { flex: 1, height: 2, borderRadius: 1, opacity: 0.8 },
    status: { fontSize: 13, fontWeight: '700' },
    link: { position: 'absolute', left: 66, bottom: 7, height: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
    more: { fontSize: 13, fontWeight: '600', color: '#FFFFFF', textAlign: 'center', marginTop: 6, textShadowColor: 'rgba(0, 0, 0, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  }),
);
