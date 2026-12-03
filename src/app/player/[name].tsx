import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Avatar } from "@/components/Avatar";
import { SkillBadge } from "@/components/SkillBadge";
import { Screen, ScrollArea } from "@/components/ui";
import { radius } from "@/config/brand";
import { SKILL_INFO, SKILLS } from "@/content";
import {
  getLeaderboard,
  getPlayer,
  Period,
  PlayerAchievement,
  startOfWeek,
} from "@/data/cloud";
import { Medal } from "@/features/world/components/Medal";
import { PLACE_ORDER, placeIn } from "@/features/world/data/world";
import { LANGUAGES, LanguageId } from "@/languages";
import { useGoBack } from "@/navigation";
import { useAccount } from "@/state/Account";
import { makeStyles, useColors } from "@/state/theme";

/** YYYY-MM-DD for a date, on this device's calendar */
const dayOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function lastWon(day: string) {
  const days = Math.round(
    (Date.parse(`${dayOf(new Date())}T00:00:00Z`) -
      Date.parse(`${day}T00:00:00Z`)) /
      86400000,
  );
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "last week";
  if (days < 60) return `${Math.floor(days / 7)} weeks ago`;
  return "a while ago";
}

/**
 * One learner's badges and medals in a language, from tapping their name on the leaderboard: which sections'
 * skill challenges they've passed, and which conversations they've medalled in, place by place.
 */
export default function PlayerScreen() {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const account = useAccount();
  const params = useLocalSearchParams<{
    name: string;
    language?: string;
    period?: string;
    avatar?: string;
  }>();
  const name = String(params.name ?? "");
  const language: LanguageId =
    params.language && params.language in LANGUAGES
      ? (params.language as LanguageId)
      : "yue";
  const [period, setPeriod] = useState<Period>(
    params.period === "all" ? "all" : "week",
  );
  const [all, setAll] = useState<PlayerAchievement[] | null>(null);
  const [isMe, setIsMe] = useState(false);
  const [rank, setRank] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const syncedAt = account.lastSyncedAt?.getTime();

  useEffect(() => {
    let live = true;
    getPlayer(language, name)
      .then((p) => {
        if (!live) return;
        setAll(p.achievements);
        setIsMe(p.isMe);
        setFailed(false);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [language, name, tries, syncedAt]);

  // their place on the leaderboard for the period shown
  useEffect(() => {
    let live = true;
    getLeaderboard(language, period === "week" ? startOfWeek() : null)
      .then(
        (rows) =>
          live &&
          setRank(
            rows.find((r) => r.username.toLowerCase() === name.toLowerCase())
              ?.rank ?? null,
          ),
      )
      .catch(() => live && setRank(null));
    return () => {
      live = false;
    };
  }, [language, name, period, syncedAt]);

  const shown = useMemo(() => {
    if (!all) return null;
    if (period === "all") return all;
    // won on or after Monday (days are UTC on the server, so this is to the day)
    const monday = dayOf(startOfWeek());
    return all.filter((a) => a.wonOn >= monday);
  }, [all, period]);

  const content = LANGUAGES[language].content;
  // the sections with skill challenges (those with lessons), as on the You page
  const sections = content.sections.filter((s) =>
    content.course.some(
      (u) => s.unitIds.includes(u.id) && !u.comingSoon && u.lessons.length > 0,
    ),
  );
  const has = (kind: PlayerAchievement["kind"], item: string) =>
    !!shown?.some((a) => a.kind === kind && a.item === item);
  const count = (kind: PlayerAchievement["kind"]) =>
    shown?.filter((a) => a.kind === kind).length ?? 0;
  const badgeTotal = SKILLS.reduce((n, k) => n + count(k), 0);

  // medalled conversations, grouped by place in World's order
  const byPlace = useMemo(() => {
    const missions = content.missions;
    const won = new Set(
      (shown ?? [])
        .filter((a) => a.kind === "silver" || a.kind === "gold")
        .map((a) => a.item),
    );
    return PLACE_ORDER.map((placeId) => {
      const here = missions.filter((m) => m.locationId === placeId);
      return {
        placeId,
        place: placeIn(language, placeId),
        total: here.length,
        missions: here.filter((m) => won.has(m.id)),
      };
    }).filter((g) => g.missions.length > 0);
  }, [content.missions, shown, language]);

  const latest =
    all && all.length
      ? all.reduce((d, a) => (a.wonOn > d ? a.wonOn : d), "")
      : null;
  const sectionsWon = sections.filter((s) => SKILLS.some((k) => has(k, s.id)));

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
      </View>
      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <Avatar id={params.avatar} username={name} size={72} />
          <View style={{ gap: 4, flex: 1 }}>
            <Text style={styles.title} numberOfLines={1}>
              {name}
              {isMe ? <Text style={styles.you}> (you)</Text> : null}
            </Text>
            <Text style={styles.muted}>
              {LANGUAGES[language].name} {LANGUAGES[language].nativeName}
              {latest ? ` · Last won something ${lastWon(latest)}` : ""}
            </Text>
          </View>
        </View>

        <View accessibilityRole="tablist" style={styles.segments}>
          {(["week", "all"] as Period[]).map((p) => (
            <Pressable
              key={p}
              accessibilityRole="tab"
              accessibilityState={{ selected: period === p }}
              onPress={() => setPeriod(p)}
              style={[styles.segment, period === p && styles.segmentOn]}
            >
              <Text
                style={[
                  styles.segmentText,
                  period === p && styles.segmentTextOn,
                ]}
              >
                {p === "week" ? "This week" : "All time"}
              </Text>
            </Pressable>
          ))}
        </View>

        {failed ? (
          <View style={styles.card}>
            <Text style={styles.text}>
              Couldn’t load this. Check your connection.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => (setFailed(false), setTries((t) => t + 1))}
            >
              <Text style={styles.link}>Try again</Text>
            </Pressable>
          </View>
        ) : !shown ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
        ) : all!.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.text}>
              {isMe
                ? "Nothing won yet. Your badges and medals will show here."
                : "Nothing to show: they may have chosen not to be on the leaderboard."}
            </Text>
          </View>
        ) : (
          <>
            <View
              style={[styles.card, styles.summary]}
              accessible
              accessibilityLabel={`${rank ? `Rank ${rank}. ` : ""}${badgeTotal} skill badges, ${count("silver")} silver and ${count("gold")} gold medals`}
            >
              {rank !== null && (
                <View style={styles.stat}>
                  <Text style={styles.statBig}>
                    {["🥇", "🥈", "🥉"][rank - 1] ?? `#${rank}`}
                  </Text>
                  <Text style={styles.muted}>Rank</Text>
                </View>
              )}
              <View style={styles.stat}>
                <View style={styles.statRow}>
                  <SkillBadge
                    skill="listening"
                    won={badgeTotal > 0}
                    size={26}
                  />
                  <Text style={styles.statBig}>{badgeTotal}</Text>
                </View>
                <Text style={styles.muted}>Skill badges</Text>
              </View>
              <View style={styles.stat}>
                <View style={styles.statRow}>
                  <Medal kind="silver" won={count("silver") > 0} size={26} />
                  <Text style={styles.statBig}>{count("silver")}</Text>
                </View>
                <Text style={styles.muted}>Silver</Text>
              </View>
              <View style={styles.stat}>
                <View style={styles.statRow}>
                  <Medal kind="gold" won={count("gold") > 0} size={26} />
                  <Text style={styles.statBig}>{count("gold")}</Text>
                </View>
                <Text style={styles.muted}>Gold</Text>
              </View>
            </View>

            <Text style={styles.heading} accessibilityRole="header">
              Skill badges
            </Text>
            <View style={styles.card}>
              <View style={styles.skills}>
                {SKILLS.map((k) => (
                  <View key={k} style={styles.skill}>
                    <SkillBadge skill={k} won={count(k) > 0} size={44} />
                    <Text style={styles.countText}>
                      {count(k)}/{sections.length}
                    </Text>
                    <Text style={styles.muted}>{SKILL_INFO[k].label}</Text>
                  </View>
                ))}
              </View>
              {sectionsWon.length > 0 && <View style={styles.rule} />}
              {sectionsWon.map((s) => (
                <View
                  key={s.id}
                  style={styles.line}
                  accessible
                  accessibilityLabel={`${s.title}: ${SKILLS.filter((k) =>
                    has(k, s.id),
                  )
                    .map((k) => SKILL_INFO[k].label)
                    .join(", ")}`}
                >
                  <Text style={styles.icon}>{s.icon}</Text>
                  <Text style={styles.lineText} numberOfLines={1}>
                    {s.title}
                  </Text>
                  {SKILLS.map((k) => (
                    <SkillBadge
                      key={k}
                      skill={k}
                      won={has(k, s.id)}
                      size={22}
                      fade={0.2}
                    />
                  ))}
                </View>
              ))}
              {sectionsWon.length === 0 && (
                <Text style={styles.muted}>
                  {period === "week" ? "None won this week." : "None won yet."}
                </Text>
              )}
            </View>

            <Text style={styles.heading} accessibilityRole="header">
              Conversation medals
            </Text>
            <View style={styles.card}>
              {byPlace.length === 0 && (
                <Text style={styles.muted}>
                  {period === "week" ? "None won this week." : "None won yet."}
                </Text>
              )}
              {byPlace.map((g, i) => (
                <View key={g.placeId} style={{ gap: 6 }}>
                  {i > 0 && <View style={styles.rule} />}
                  <View style={styles.line}>
                    <Text style={styles.icon}>{g.place?.icon ?? "📍"}</Text>
                    <Text style={[styles.lineText, { fontWeight: "800" }]}>
                      {g.place?.name ?? g.placeId}
                    </Text>
                    <Text style={styles.muted}>
                      {g.missions.length}/{g.total}
                    </Text>
                  </View>
                  {g.missions.map((m) => (
                    <View
                      key={m.id}
                      style={[styles.line, { paddingLeft: 34 }]}
                      accessible
                      accessibilityLabel={`${m.title}: ${[has("silver", m.id) && "silver", has("gold", m.id) && "gold"].filter(Boolean).join(" and ")} medal`}
                    >
                      <Text
                        style={[styles.lineText, { fontWeight: "500" }]}
                        numberOfLines={1}
                      >
                        {m.title}
                      </Text>
                      <Medal
                        kind="silver"
                        won={has("silver", m.id)}
                        size={22}
                        fade={0.2}
                      />
                      <Medal
                        kind="gold"
                        won={has("gold", m.id)}
                        size={22}
                        fade={0.2}
                      />
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollArea>
    </Screen>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      paddingVertical: 12,
    },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: "600" },
    title: { fontSize: 26, fontWeight: "800", color: colors.text },
    you: { fontSize: 18, fontWeight: "700", color: colors.primaryText },
    heading: {
      fontSize: 18,
      fontWeight: "800",
      color: colors.text,
      marginTop: 4,
    },
    segments: {
      flexDirection: "row",
      gap: 4,
      padding: 4,
      borderRadius: radius.md,
      backgroundColor: colors.card,
    },
    segment: {
      flex: 1,
      minHeight: 40,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radius.sm,
    },
    segmentOn: { backgroundColor: colors.primary },
    segmentText: { fontSize: 15, fontWeight: "700", color: colors.muted },
    segmentTextOn: { color: "#fff" },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 14,
      gap: 8,
    },
    summary: {
      flexDirection: "row",
      justifyContent: "space-around",
      alignItems: "flex-end",
    },
    stat: { alignItems: "center", gap: 2 },
    statRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    statBig: { fontSize: 22, fontWeight: "800", color: colors.text },
    skills: { flexDirection: "row", justifyContent: "space-around" },
    skill: { alignItems: "center", gap: 2 },
    countText: { fontSize: 16, fontWeight: "800", color: colors.text },
    rule: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
    line: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 30 },
    icon: { fontSize: 18, width: 26, textAlign: "center" },
    lineText: { flex: 1, fontSize: 15, fontWeight: "700", color: colors.text },
    text: { fontSize: 15, color: colors.text },
    link: { fontSize: 15, fontWeight: "700", color: colors.primaryText },
    muted: { fontSize: 13, color: colors.muted },
  }),
);
