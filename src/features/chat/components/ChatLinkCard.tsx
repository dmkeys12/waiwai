import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui';
import { radius } from '@/config/brand';
import { CHARACTERS } from '@/features/world/data/world';
import { makeStyles } from '@/state/theme';
import type { Conversation } from '../types';
import { ChatAvatar } from './ChatAvatar';

/** Invites you from Learn to a Chat conversation that the finished unit has just opened */
export function ChatLinkCard({ conv, done, onGo }: { conv: Conversation; done?: boolean; onGo: () => void }) {
  const styles = useStyles();
  const who = CHARACTERS[conv.characterId];
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <ChatAvatar characterId={conv.characterId} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>{done ? 'Chat again' : 'Ready to use what you’ve learned?'}</Text>
          <Text style={styles.title}>
            Try “{conv.title}” in Chat
          </Text>
          <Text style={styles.sub}>{who ? `Message ${who.name} ${who.nameCantonese}. ` : ''}{conv.description}</Text>
        </View>
      </View>
      <Button label="💬 Open the chat" variant={done ? 'secondary' : undefined} onPress={onGo} />
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    card: { backgroundColor: colors.noteBg, borderRadius: radius.lg, padding: 14, gap: 12 },
    row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
    heading: { fontSize: 13, fontWeight: '800', color: colors.primaryText, textTransform: 'uppercase', letterSpacing: 0.5 },
    title: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 2 },
    sub: { fontSize: 14, color: colors.muted, marginTop: 2, lineHeight: 20 },
  }),
);
