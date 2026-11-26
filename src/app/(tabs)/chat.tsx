import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { chatColour } from '@/features/chat/components/chatColour';
import { CONVERSATIONS, PREVIEWS } from '@/features/chat/data';
import type { Conversation } from '@/features/chat/types';
import { CHARACTERS } from '@/features/world/data/world';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

type Status = 'locked' | 'available' | 'progress' | 'completed';

/**
 * The Chat tab: the conversations you can play, in the order Learn unlocks them. Each card takes the
 * colour of the Learn section that unlocks it. Planned ones are just counted at the bottom.
 */
export default function ChatHome() {
  const styles = useStyles();
  const { chat, chatLockedBy, progress } = useApp();

  const statusOf = (c: Conversation): Status => {
    if (chat.sessions[c.id]) return 'progress';
    if (chat.conversations[c.id]) return 'completed';
    return chatLockedBy(c) ? 'locked' : 'available';
  };
  const completed = CONVERSATIONS.filter((c) => chat.conversations[c.id]).length;

  return (
    <Screen withBottomInset={false}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Chat</Text>
          <Text style={styles.tagline}>
            Put your Cantonese into conversation · {completed}/{CONVERSATIONS.length} done
          </Text>
        </View>
        <Text style={styles.stat}>⭐ {progress.xp}</Text>
      </View>

      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 10 }} showsVerticalScrollIndicator={false}>
        {CONVERSATIONS.map((c) => (
          <ConversationCard key={c.id} conv={c} status={statusOf(c)} />
        ))}
        {PREVIEWS.length > 0 && <Text style={styles.more}>💬 {PREVIEWS.length} more conversations on the way</Text>}
      </ScrollArea>
    </Screen>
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
  const label = {
    locked: `🔒 Finish Unit ${lock?.unitNumber} · ${lock?.unitTitle}`,
    available: conv.kind === 'call' ? 'Ready to call' : 'Ready to play',
    progress: '● In progress · tap to continue',
    completed: '✓ Completed · tap to replay',
  }[status];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${conv.title}, with ${character?.name}. ${conv.description} ${label}`}
      onPress={() => router.push({ pathname: '/chat/[id]', params: { id: conv.id } })}
      style={({ pressed }) => [styles.card, { borderLeftColor: color }, pressed && { opacity: 0.85 }]}
    >
      <View style={{ opacity: locked ? 0.55 : 1 }}>
        <ChatAvatar characterId={conv.characterId} size={52} ring={color} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.titleRow}>
          <Text style={[styles.cardTitle, locked && { color: colors.muted }]} numberOfLines={1}>
            {conv.kind === 'call' ? '📞 ' : ''}
            {conv.title}
          </Text>
          {best > 0 && <Stars n={best} size={13} />}
        </View>
        <Text style={styles.cardDesc} numberOfLines={2}>
          {conv.description}
        </Text>
        <Text
          style={[
            styles.cardStatus,
            { color: locked ? color : colors.primaryText },
            status === 'completed' && { color: colors.correct },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 8, paddingBottom: 10 },
    title: { fontSize: 22, lineHeight: 26, fontWeight: '800', color: colors.primaryText },
    tagline: { fontSize: 13, color: colors.muted },
    stat: { fontSize: 15, fontWeight: '700', color: colors.text },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.border,
      borderLeftWidth: 6,
      paddingVertical: 10,
      paddingHorizontal: 12,
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    cardTitle: { flexShrink: 1, fontSize: 16, fontWeight: '800', color: colors.text },
    cardDesc: { fontSize: 13, lineHeight: 18, color: colors.text },
    cardStatus: { fontSize: 13, fontWeight: '700', marginTop: 2 },
    more: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 6 },
  }),
);
