import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image } from 'expo-image';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, ViewInstance } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { CHAT_MEDALS } from '@/config/flags';
import { CHAT_MODE_NAMES, chatMedals, chatStartMode, nextChatMedal } from '@/features/chat/engine/medals';
import { MedalPair } from '@/features/world/components/Medal';
import { ModeChoices } from '@/features/world/components/MissionList';
import { lang } from '@/languages';
import { LevelBadge } from '@/components/LevelBadge';
import { LevelCorner } from '@/components/LevelCorner';
import { timeOfDay } from '@/components/learn/SceneBanner';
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

/**
 * Chat's scene, by language: a tall painting of the harbour, skyline at the top and water below, at the time of
 * day it is (morning, afternoon, sunset, night, as Learn's pictures). The four are the same picture in different
 * light, so the layout below fits them all.
 */
const SCENES: Record<string, { pictures: number[]; aspect: number; peak: number; middle: number }> = {
  // middle: what's kept in the middle when the sides are cut off (Hong Kong: between the Bank of China and the IFC)
  // peak: how far down the painting the top of its tallest building is (the IFC; Tokyo Tower's tip)
  yue: {
    pictures: [
      require('../../../assets/chat/hongkong-morning.webp'),
      require('../../../assets/chat/hongkong-afternoon.webp'),
      require('../../../assets/chat/hongkong-sunset.webp'),
      require('../../../assets/chat/hongkong-night.webp'),
    ],
    aspect: 1536 / 1024,
    peak: 0.15,
    middle: 0.6,
  },
  ja: {
    pictures: [
      require('../../../assets/chat/tokyo-morning.webp'),
      require('../../../assets/chat/tokyo-afternoon.webp'),
      require('../../../assets/chat/tokyo-sunset.webp'),
      require('../../../assets/chat/tokyo-night.webp'),
    ],
    aspect: 1386 / 1024,
    peak: 0.115,
    middle: 0.5,
  },
};
/**
 * How dark the glass is over each painting (morning, afternoon, sunset, night), so the white headings read:
 * darkest over the pale morning and bright afternoon, lightest at night, when the picture's already dark
 */
const GLASS = { dark: [0.42, 0.4, 0.36, 0.28], light: [0.32, 0.3, 0.26, 0.2] };

/** How far down the paintings their water starts (both about the same), plus a strip of it to show */
const SHORE = 0.42;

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
  const { width, height } = useWindowDimensions();
  const scene = SCENES[lang().id] ?? SCENES.yue;
  // the time of day, looked at again every minute while you're here
  const [time, setTime] = useState(() => timeOfDay());
  const focused = useIsFocused();
  useEffect(() => {
    if (!focused) return;
    setTime(timeOfDay());
    const timer = setInterval(() => setTime(timeOfDay()), 60000);
    return () => clearInterval(timer);
  }, [focused]);
  const picture = scene.pictures[time];
  const colors = useColors();
  // the painting stays put behind the page: the skyline at the top, the harbour below, and the list
  // scrolls up over the water. On a laptop it's a column down the middle, with a blurred copy either side
  const column = Math.min(width, MAX_CONTENT_WIDTH);
  const wide = width > MAX_CONTENT_WIDTH;
  // the glass starts under the city: the painting's drawn big enough, and lifted, that the city and a strip
  // of water fill the space above it and the rest of the harbour reaches the bottom of the screen
  // the column's real height (the screen less the tab bar), once it's laid out
  const [viewH, setViewH] = useState(0);
  const view = viewH || height;
  const first = Math.round(Math.min(height * 0.3, 280));
  const paintH = Math.max((view - first) / (1 - SHORE), column * scene.aspect);
  // and the glass starts low enough that the tops of the tallest buildings stay on the screen
  const skyline = Math.round(Math.max(first, 16 + (SHORE - scene.peak) * paintH));
  const paintW = paintH / scene.aspect;
  const painting = { position: 'absolute' as const, top: skyline - SHORE * paintH, left: Math.min(0, Math.max(column - paintW, column / 2 - scene.middle * paintW)), width: paintW, height: paintH };
  return (
    <View style={styles.page}>
      {wide && (
        <>
          <Image source={picture} style={StyleSheet.absoluteFill} contentFit="cover" blurRadius={30} accessible={false} />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.sides]} />
        </>
      )}
      <View style={[styles.column, { width: column }]} onLayout={(e) => setViewH(e.nativeEvent.layout.height)}>
        <Image source={picture} style={painting} contentFit="cover" transition={800} accessible={false} />
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.tint]} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: skyline, paddingBottom: 40 }}>
        <View style={[styles.sheet, { backgroundColor: `rgba(18, 28, 38, ${GLASS[colors.scheme === 'dark' ? 'dark' : 'light'][time]})` }]}>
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
                  {convs.map((c) => (CHAT_MEDALS ? <MedalCard key={c.id} conv={c} /> : <ConversationCard key={c.id} conv={c} status={statusOf(c)} />))}
                </View>
              );
            })}
            {CONVERSATIONS.filter((c) => !levelIdOf(c)).map((c) => (CHAT_MEDALS ? <MedalCard key={c.id} conv={c} /> : <ConversationCard key={c.id} conv={c} status={statusOf(c)} />))}
            {PREVIEWS.length > 0 && <Text style={styles.more}>💬 {PREVIEWS.length} more conversations on the way</Text>}
          </View>
        </View>
      </ScrollView>
      </View>
    </View>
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
 * With medals, a conversation's card is like World's: what it is, the unit it goes with (ticked once you've done
 * that unit, orange if not yet, and that opens the lesson), and its two medals. Tapping it pops up the four ways
 * to play, the one to do next marked. A refresh that's due has its own line.
 */
function MedalCard({ conv }: { conv: Conversation }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { chat, progress } = useApp();
  const [open, setOpen] = useState<null | { x: number; y: number; w: number; h: number }>(null);
  const cardRef = useRef<ViewInstance>(null);
  const record = chat.conversations[conv.id];
  const medals = chatMedals(record);
  const goFor = record ? nextChatMedal(record) : undefined;
  const color = chatColour(conv, colors.primary);
  const index = conv.requiredUnitId ? COURSE.findIndex((u) => u.id === conv.requiredUnitId) : -1;
  const unit = index >= 0 ? COURSE[index] : undefined;
  const unitDone = !unit || unit.lessons.every((l) => progress.lessons[l.id]);
  const nextLesson = unit?.lessons.find((l) => !progress.lessons[l.id]);
  const review = reviewStateOf(record);
  const refresh = review ? refreshStatus(review, localDate()) : 'none';
  const due = refresh === 'due' || refresh === 'practice';
  const playing = chat.sessions[conv.id];
  const said = record
    ? goFor
      ? `Next: ${CHAT_MODE_NAMES[goFor === 'silver' ? 'practice' : 'speak']} ›`
      : 'Completed'
    : playing
      ? 'Part-way through ›'
      : unitDone
        ? 'Ready to chat'
        : '';
  // ready once its unit's done (playing it with help doesn't count; both medals do)
  const ready = unitDone || (!!record && !goFor);
  const status = said && unit ? `Unit ${index + 1} · ${said}` : said;
  const todo = colors.scheme === 'dark' ? '#F2A93B' : '#B05F0C';
  return (
    <View ref={cardRef} style={[styles.card, { borderLeftColor: color, flexDirection: 'column', alignItems: 'stretch', gap: 0 }]}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={!!open}
        accessibilityLabel={`${conv.kind === 'call' ? 'Phone call: ' : ''}${conv.title}. ${conv.description} ${status}. Silver medal ${medals.silver ? 'won' : 'not won yet'}, gold medal ${medals.gold ? 'won' : 'not won yet'}. Choose how to play it`}
        onPress={() => cardRef.current?.measureInWindow((x, y, w, h) => setOpen({ x, y, w, h }))}
        style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12 }, pressed && { opacity: 0.8 }]}
      >
        <ChatAvatar characterId={conv.characterId} size={44} ring={color} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {conv.kind === 'call' ? '📞 ' : ''}
            {conv.title}
          </Text>
          <Text style={styles.cardDesc} numberOfLines={1}>
            {conv.description}
          </Text>
          {ready && !!status && (
            <View style={styles.statusRow}>
              <Svg width={15} height={15} viewBox="0 0 16 16">
                <Circle cx={8} cy={8} r={6.6} stroke={colors.correct} strokeWidth={1.6} fill="none" />
                <Path d="M5 8.2l2.1 2.1L11.2 6" stroke={colors.correct} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </Svg>
              <Text numberOfLines={1} style={[styles.status, { color: colors.correct }]}>
                {status}
              </Text>
            </View>
          )}
          {/* the links below aren't part of the button that opens it */}
          {(!ready || due) && <View style={{ height: 21 }} />}
        </View>
        <MedalPair silver={medals.silver} gold={medals.gold} size={32} />
      </Pressable>
      {!ready && unit && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Not ready yet. Unit ${index + 1} first: ${unit.title}`}
          onPress={() => nextLesson && router.push({ pathname: '/lesson/[id]', params: { id: nextLesson.id } })}
          hitSlop={{ top: 4, bottom: 8, left: 8, right: 12 }}
          style={styles.link}
        >
          <Svg width={16} height={16} viewBox="0 0 24 24">
            <Path d="M12 6.500C10 5 7 4.500 3.500 4.500v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500Zm0 0v13" stroke={todo} strokeWidth={2} strokeLinejoin="round" fill="none" />
          </Svg>
          <Text style={[styles.status, { color: todo }]}>Unit {index + 1} first ›</Text>
        </Pressable>
      )}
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
              router.push({ pathname: '/chat/[id]', params: { id: conv.id, mode } });
            }}
          />
        )}
      </Modal>
    </View>
  );
}

function ConversationCard({ conv, status }: { conv: Conversation; status: Status }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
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
      onPress={() => router.push({ pathname: '/chat/[id]', params: { id: conv.id } })}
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
    page: { flex: 1, backgroundColor: colors.bg },
    // a laptop's sides: the blurred painting, dimmed
    sides: { backgroundColor: colors.bg, opacity: colors.scheme === 'dark' ? 0.55 : 0.45 },
    column: { flex: 1, alignSelf: 'center', overflow: 'hidden' },
    // only a light tint over the painting, so it stays bright
    tint: { backgroundColor: colors.scheme === 'dark' ? '#000' : '#FFF', opacity: colors.scheme === 'dark' ? 0.12 : 0.08 },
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
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
    status: { fontSize: 13, fontWeight: '700' },
    link: { position: 'absolute', left: 66, bottom: 7, height: 20, flexDirection: 'row', alignItems: 'center', gap: 6 },
    more: { fontSize: 13, fontWeight: '600', color: '#FFFFFF', textAlign: 'center', marginTop: 6, textShadowColor: 'rgba(0, 0, 0, 0.55)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
  }),
);
