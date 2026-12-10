import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar, avatarFor } from '@/components/Avatar';
import { SkillBadge } from '@/components/SkillBadge';
import { Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { BoardLanguage, getLeaderboard, LeaderboardRow, Period, POINTS, startOfWeek } from '@/data/cloud';
import { Medal } from '@/features/world/components/Medal';
import { LANGUAGES, LanguageId } from '@/languages';
import { useGoBack } from '@/navigation';
import { useAccount } from '@/state/Account';
import { makeStyles, useColors } from '@/state/theme';


/**
 * Who has the most points from skill badges (1 each) and conversation medals (silver 2, gold 3), in one language or all of them added up (so
 * people learning different languages can still compare): this week or all time. Only usernames are shown,
 * and only for people who chose to be on it.
 */
export default function LeaderboardScreen() {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const router = useRouter();
  const account = useAccount();
  const [language, setLanguage] = useState<BoardLanguage>('all');
  const [period, setPeriod] = useState<Period>('week');
  const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  // refreshed after a sync, so your own row includes what you've just won
  const syncedAt = account.lastSyncedAt?.getTime();

  useEffect(() => {
    let live = true;
    getLeaderboard(language, period === 'week' ? startOfWeek() : null)
      .then((r) => {
        if (!live) return;
        setRows(r);
        setFailed(false);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [language, period, tries, syncedAt]);

  const choose = useCallback((change: () => void) => {
    setRows(null);
    setFailed(false);
    change();
  }, []);

  const me = rows?.find((r) => r.isMe);

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Leaderboard</Text>
      </View>
      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 14 }}>
        <View accessibilityRole="tablist" style={styles.segments}>
          <Segment on={language === 'all'} label="All" onPress={() => choose(() => setLanguage('all'))} />
          {(Object.keys(LANGUAGES) as LanguageId[]).map((id) => (
            <Segment key={id} on={language === id} label={LANGUAGES[id].name} onPress={() => choose(() => setLanguage(id))} />
          ))}
        </View>
        <View accessibilityRole="tablist" style={styles.segments}>
          <Segment on={period === 'week'} label="This week" onPress={() => choose(() => setPeriod('week'))} />
          <Segment on={period === 'all'} label="All time" onPress={() => choose(() => setPeriod('all'))} />
        </View>

        <View style={styles.legend}>
          <SkillBadge won size={20} />
          <Text style={styles.muted}>Skill badges</Text>
          <View style={{ width: 8 }} />
          <Medal kind="silver" won size={20} />
          <Medal kind="gold" won size={20} />
          <Text style={styles.muted}>Conversation medals</Text>
        </View>
        <Text style={[styles.muted, { textAlign: 'center', marginTop: -4 }]}>
          Points: skill badge {POINTS.badge} · silver {POINTS.silver} · gold {POINTS.gold}
        </Text>

        {!account.session ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/account')} style={({ pressed }) => [styles.join, pressed && { opacity: 0.85 }]}>
            <Text style={styles.joinTitle}>Join the leaderboard</Text>
            <Text style={styles.joinText}>Sign in and choose a username. Your badges and medals so far count. ›</Text>
          </Pressable>
        ) : account.profile && !account.profile.showOnLeaderboard ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/account')}>
            <Text style={[styles.muted, { textAlign: 'center' }]}>You’ve chosen not to be shown here. Change it in your account ›</Text>
          </Pressable>
        ) : null}

        {failed ? (
          <View style={styles.card}>
            <Text style={styles.text}>Couldn’t load the leaderboard. Check your connection.</Text>
            <Pressable accessibilityRole="button" onPress={() => choose(() => setTries((t) => t + 1))}>
              <Text style={styles.link}>Try again</Text>
            </Pressable>
          </View>
        ) : !rows ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
        ) : rows.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.text}>
              {period === 'week'
                ? 'No badges or medals won this week yet. Be the first!'
                : `No one’s on the ${language === 'all' ? '' : `${LANGUAGES[language as LanguageId]?.name ?? ''} `}leaderboard yet. Be the first!`}
            </Text>
          </View>
        ) : (
          <View style={styles.card}>
            {rows.map((r, i) => (
              <Row key={r.username} row={r} showLanguages={language === 'all'} last={i === rows.length - 1} onPress={() => router.push({ pathname: '/player/[name]', params: { name: r.username, language, period, avatar: avatarFor(r.avatar, r.username) } })} />
            ))}
          </View>
        )}

        {account.session && account.profile?.showOnLeaderboard && rows && rows.length > 0 && !me && (
          <Text style={[styles.muted, { textAlign: 'center' }]}>
            {period === 'week' ? 'Win a badge or medal this week to show up here.' : 'Win a badge or medal to show up here.'}
          </Text>
        )}
      </ScrollArea>
    </Screen>
  );
}

function Segment({ on, label, onPress, grow = 1 }: { on: boolean; label: string; onPress: () => void; grow?: number }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={onPress} style={[styles.segment, { flex: grow }, on && styles.segmentOn]}>
      <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{label}</Text>
    </Pressable>
  );
}

/** The top three's rank chips: gold, silver, bronze */
const PODIUM = ['#E8B423', '#A9B4C0', '#C98A4B'];

/** The languages someone is learning, by name: "Cantonese · Japanese" */
const languageNames = (ids: string[]) =>
  (Object.keys(LANGUAGES) as LanguageId[])
    .filter((id) => ids.includes(id))
    .map((id) => LANGUAGES[id].name)
    .join(' · ');

function Row({ row, showLanguages, last, onPress }: { row: LeaderboardRow; showLanguages: boolean; last: boolean; onPress: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const badges = row.listening + row.speaking + row.reading;
  const learning = showLanguages ? languageNames(row.languages) : '';
  const podium = PODIUM[row.rank - 1];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${row.rank}. ${row.username}${row.isMe ? ' (you)' : ''}${learning ? `, learning ${learning.replace(' · ', ' and ')}` : ''}: ${badges} skill badges, ${row.silver} silver and ${row.gold} gold medals, ${row.total} points. See the breakdown`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !last && styles.divider, row.isMe && styles.mine, pressed && { opacity: 0.7 }]}
    >
      {/* the rank sits on the picture's corner */}
      <View>
        <Avatar id={row.avatar} username={row.username} size={40} />
        <View style={[styles.rankChip, { backgroundColor: podium ?? colors.border }]}>
          <Text style={[styles.rankText, { color: podium ? '#1F1F1F' : colors.text }]}>{row.rank}</Text>
        </View>
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={[styles.name, row.isMe && styles.nameMine]} numberOfLines={1}>
          {row.username}
        </Text>
        {(row.isMe || !!learning) && (
          <Text style={styles.subText} numberOfLines={1}>
            {row.isMe && <Text style={styles.youText}>You</Text>}
            {row.isMe && learning ? ' · ' : ''}
            {learning}
          </Text>
        )}
      </View>
      <View style={styles.count}>
        <SkillBadge won size={22} />
        <Text style={styles.countText}>{badges}</Text>
      </View>
      <View style={styles.count}>
        <Medal kind="silver" won size={22} />
        <Text style={styles.countText}>{row.silver}</Text>
      </View>
      <View style={styles.count}>
        <Medal kind="gold" won size={22} />
        <Text style={styles.countText}>{row.gold}</Text>
      </View>
      <View style={styles.points}>
        <Text style={[styles.pointsText, row.isMe && styles.nameMine]}>{row.total}</Text>
        <Text style={styles.pointsLabel}>pts</Text>
      </View>
      <Text style={{ color: colors.muted, fontSize: 16 }}>›</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    title: { fontSize: 22, fontWeight: '800', color: colors.text },
    segments: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.md, backgroundColor: colors.card },
    segment: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, paddingHorizontal: 8 },
    segmentOn: { backgroundColor: colors.primary },
    segmentText: { fontSize: 15, fontWeight: '700', color: colors.muted },
    segmentTextOn: { color: '#fff' },
    points: { alignItems: 'center', minWidth: 38 },
    pointsText: { fontSize: 18, fontWeight: '900', color: colors.text },
    pointsLabel: { fontSize: 11, color: colors.muted, marginTop: -2 },
    legend: { flexDirection: 'row', alignItems: 'center', gap: 4, justifyContent: 'center', flexWrap: 'wrap' },
    card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 8, gap: 8 },
    join: { backgroundColor: `${colors.primary}1F`, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.primary, padding: 14, gap: 4 },
    joinTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    joinText: { fontSize: 14, color: colors.text },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 8, borderRadius: radius.sm },
    divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
    mine: { backgroundColor: `${colors.primary}26` },
    rankChip: { position: 'absolute', right: -4, bottom: -3, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.card },
    rankText: { fontSize: 10, fontWeight: '900' },
    youText: { fontSize: 12, fontWeight: '700', color: colors.primaryText },
    subText: { fontSize: 12, color: colors.muted },
    name: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text },
    nameMine: { color: colors.primaryText, fontWeight: '800' },
    count: { alignItems: 'center', gap: 1, width: 30 },
    countText: { fontSize: 13, fontWeight: '800', color: colors.text },
    text: { fontSize: 15, color: colors.text, padding: 8 },
    link: { fontSize: 15, fontWeight: '700', color: colors.primaryText, paddingHorizontal: 8, paddingBottom: 8 },
    muted: { fontSize: 13, color: colors.muted },
  }),
);
