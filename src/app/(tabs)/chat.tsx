import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { CONVERSATIONS, DIFFICULTIES, PREVIEWS } from '@/features/chat/data';
import { exchangeCount } from '@/features/chat/engine/chatEngine';
import type { ChatDifficulty, Conversation, ConversationPreview } from '@/features/chat/types';
import { CHARACTERS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

type Filter = 'all' | 'available' | 'progress' | 'completed';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'Available' },
  { id: 'progress', label: 'In progress' },
  { id: 'completed', label: 'Completed' },
];

type Status = 'locked' | 'available' | 'progress' | 'completed';

export default function ChatHome() {
  const styles = useStyles();
  const { chat, chatLockedBy, progress } = useApp();
  const [filter, setFilter] = useState<Filter>('all');

  const statusOf = (c: Conversation): Status => {
    if (chat.sessions[c.id]) return 'progress';
    if (chat.conversations[c.id]) return 'completed';
    return chatLockedBy(c) ? 'locked' : 'available';
  };
  const shown = (c: Conversation) => filter === 'all' || statusOf(c) === filter;
  const completed = CONVERSATIONS.filter((c) => chat.conversations[c.id]).length;

  return (
    <Screen withBottomInset={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Chat</Text>
          <Text style={styles.tagline}>Put your Cantonese into conversation.</Text>
        </View>
        <Text style={styles.stat}>⭐ {progress.xp}</Text>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 14 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.summary}>
          {completed} of {CONVERSATIONS.length} conversations completed · more on the way
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} accessibilityRole="tablist">
          {FILTERS.map((f) => (
            <Pressable
              key={f.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === f.id }}
              onPress={() => setFilter(f.id)}
              style={[styles.filter, filter === f.id && styles.filterOn]}
            >
              <Text style={[styles.filterText, filter === f.id && styles.filterTextOn]}>{f.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {DIFFICULTIES.map((d) => {
          const convs = CONVERSATIONS.filter((c) => c.difficulty === d.id && shown(c));
          const previews = filter === 'all' ? PREVIEWS.filter((p) => p.difficulty === d.id) : [];
          if (!convs.length && !previews.length) return null;
          return (
            <View key={d.id} style={{ gap: 10 }}>
              <View style={styles.levelRow}>
                <View style={[styles.levelDot, { backgroundColor: d.color }]} />
                <Text style={[styles.levelText, { color: d.color }]}>{d.label}</Text>
              </View>
              {convs.map((c) => (
                <ConversationCard key={c.id} conv={c} status={statusOf(c)} />
              ))}
              {previews.map((p) => (
                <PreviewCard key={p.id} preview={p} />
              ))}
            </View>
          );
        })}
        {filter !== 'all' && !CONVERSATIONS.some(shown) && <Text style={styles.empty}>Nothing here yet.</Text>}
      </ScrollArea>
    </Screen>
  );
}

function levelColor(d: ChatDifficulty) {
  return DIFFICULTIES.find((x) => x.id === d)?.color ?? '#159F92';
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

function ConversationCard({ conv, status }: { conv: Conversation; status: Status }) {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { chat, chatLockedBy } = useApp();
  const record = chat.conversations[conv.id];
  const best = Math.max(record?.best.guided?.stars ?? 0, record?.best.challenge?.stars ?? 0);
  const lock = chatLockedBy(conv);
  const character = CHARACTERS[conv.characterId];
  const color = levelColor(conv.difficulty);
  const label = {
    locked: `🔒 Finish Unit ${lock?.unitNumber} · ${lock?.unitTitle} to unlock`,
    available: 'Available',
    progress: 'In progress · tap to continue',
    completed: 'Completed · tap to replay',
  }[status];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${conv.title}. ${conv.description} ${label}`}
      onPress={() => router.push({ pathname: '/chat/[id]', params: { id: conv.id } })}
      style={({ pressed }) => [styles.card, { borderLeftColor: color }, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.cardTop}>
        <View style={{ opacity: status === 'locked' ? 0.55 : 1 }}>
          <ChatAvatar characterId={conv.characterId} size={52} ring={color} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.cardTitle}>{conv.title}</Text>
          <Text style={styles.cardWho}>
            {character?.name} {character?.nameCantonese}
          </Text>
        </View>
        {best > 0 && <Stars n={best} />}
      </View>
      <Text style={styles.cardDesc}>{conv.description}</Text>
      <Text style={styles.cardMeta}>
        {DIFFICULTIES.find((d) => d.id === conv.difficulty)?.label} · {conv.estimatedMinutes} min · about {exchangeCount(conv)} replies
      </Text>
      <Text
        style={[
          styles.cardStatus,
          status === 'completed' && { color: colors.correct },
          status === 'progress' && { color: colors.primaryText },
          status === 'locked' && { color: colors.muted },
        ]}
      >
        {status === 'completed' ? '✓ ' : status === 'progress' ? '● ' : ''}
        {label}
      </Text>
    </Pressable>
  );
}

function PreviewCard({ preview }: { preview: ConversationPreview }) {
  const styles = useStyles();
  const character = preview.characterId ? CHARACTERS[preview.characterId] : undefined;
  return (
    <View
      accessible
      accessibilityLabel={`${preview.title}. Coming soon. ${preview.description}`}
      style={[styles.card, styles.preview, { borderLeftColor: levelColor(preview.difficulty) }]}
    >
      <View style={styles.cardTop}>
        <View style={{ opacity: 0.5 }}>
          <ChatAvatar characterId={preview.characterId} size={40} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.cardTitle, { fontSize: 16 }]}>{preview.title}</Text>
          {character && <Text style={styles.cardWho}>{character.name}</Text>}
        </View>
        <View style={styles.soonPill}>
          <Text style={styles.soonText}>SOON</Text>
        </View>
      </View>
      <Text style={styles.cardDesc}>{preview.description}</Text>
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
    title: { fontSize: 26, fontWeight: '800', color: colors.primaryText },
    tagline: { fontSize: 13, color: colors.muted },
    stat: { fontSize: 17, fontWeight: '700', color: colors.text },
    summary: { fontSize: 14, color: colors.muted },
    filters: { flexDirection: 'row', gap: 6 },
    filter: {
      paddingHorizontal: 11,
      paddingVertical: 8,
      minHeight: 36,
      justifyContent: 'center',
      borderRadius: 18,
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    filterOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
    filterText: { fontSize: 13, fontWeight: '700', color: colors.muted },
    filterTextOn: { color: colors.primaryText },
    levelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
    levelDot: { width: 10, height: 10, borderRadius: 5 },
    levelText: { fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      borderLeftWidth: 6,
      padding: 14,
      gap: 8,
    },
    preview: { opacity: 0.75, gap: 6 },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    cardTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
    cardWho: { fontSize: 13, color: colors.muted },
    cardDesc: { fontSize: 15, color: colors.text, lineHeight: 21 },
    cardMeta: { fontSize: 13, color: colors.muted },
    cardStatus: { fontSize: 14, fontWeight: '700', color: colors.primaryText },
    soonPill: { backgroundColor: colors.border, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
    soonText: { fontSize: 11, fontWeight: '800', color: colors.muted, letterSpacing: 0.5 },
    empty: { textAlign: 'center', color: colors.muted, marginTop: 30 },
  }),
);
