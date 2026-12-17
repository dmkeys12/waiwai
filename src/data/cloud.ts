// React Native's URL can't read a web address's parts (hostname and so on), which Supabase does as it starts: without
// this, the Android and iOS apps closed as soon as they opened
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/config/supabase';

/**
 * Accounts (Supabase): signing in with an emailed link or code, the username, and the leaderboard.
 * Saved progress itself goes up and down in sync.ts. Everything here needs a connection; the app works without.
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    // on the web, the emailed link comes back to the site with the sign-in in the address
    detectSessionInUrl: Platform.OS === 'web',
    flowType: 'implicit',
  },
});

export type { Session };

/**
 * Where the emailed link brings you back to: the site's account page, or on a phone the app's (waiwai://account), so
 * tapping it on the phone signs the app in rather than the website. (Supabase only sends you to an address on its
 * list of redirect URLs, in Authentication → URL Configuration; one that isn't there goes to the website.)
 */
function returnAddress() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `${window.location.origin}/account`;
  return Linking.createURL('account');
}

/**
 * Signs in from the emailed link, when it opens the app: the sign-in comes in the address, after # (or ?), as
 * access_token and refresh_token. True if this address was one.
 */
export async function signInFromLink(url: string | null): Promise<boolean> {
  if (!url || !/access_token=/.test(url)) return false;
  const params = new URLSearchParams(url.split(/[#?]/).slice(1).join('&'));
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) return false;
  const { error } = await supabase.auth.setSession({ access_token, refresh_token });
  if (error) throw error;
  return true;
}

/** Sends the sign-in email (a link, and a code once the email has one). Makes the account if it's new. */
export async function sendSignInEmail(email: string) {
  const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, emailRedirectTo: returnAddress() } });
  if (error) throw error;
}

/** Signs in with the code from the email */
export async function verifySignInCode(email: string, code: string) {
  const { data, error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.replace(/\s/g, ''), type: 'email' });
  if (error) throw error;
  return data.session;
}

/**
 * Signs in with Google: off to Google's page and back to /account, signed in. Web only for now (the phone
 * apps need their own Google set-up, done with the App Store builds).
 */
export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: returnAddress() } });
  if (error) throw error;
}

/** Sign-in buttons that work on this platform so far */
export const GOOGLE_SIGN_IN = Platform.OS === 'web';

export async function signOut() {
  await supabase.auth.signOut();
}

/** Removes the account and everything saved with it (the copy on this device stays) */
export async function deleteAccount() {
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
  await supabase.auth.signOut();
}

export interface Profile {
  username: string;
  showOnLeaderboard: boolean;
  /** The animal picture chosen (components/Avatar.tsx), or null before one is */
  avatar: string | null;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('username, show_on_leaderboard, avatar').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data ? { username: data.username, showOnLeaderboard: data.show_on_leaderboard, avatar: data.avatar ?? null } : null;
}

export async function saveProfile(userId: string, profile: Profile) {
  const { error } = await supabase
    .from('profiles')
    .upsert({ user_id: userId, username: profile.username, show_on_leaderboard: profile.showOnLeaderboard, avatar: profile.avatar, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function usernameAvailable(name: string) {
  const { data, error } = await supabase.rpc('username_available', { name });
  if (error) throw error;
  return !!data;
}

export type Period = 'week' | 'all';

/** Monday 00:00 this week, on this device's clock */
export function startOfWeek() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export interface LeaderboardRow {
  rank: number;
  username: string;
  listening: number;
  speaking: number;
  reading: number;
  silver: number;
  gold: number;
  /** Points: a skill badge 1, a silver medal 2, a gold medal 3 */
  total: number;
  isMe: boolean;
  avatar: string | null;
  /** The languages their badges and medals here are in (one, unless the board is "all") */
  languages: string[];
}

/** A leaderboard is for one language, or 'all' of them added up */
export type BoardLanguage = string | 'all';

/** The leaderboard for one language, or 'all' added up: all time, or since `since` (the start of this week) */
export async function getLeaderboard(language: BoardLanguage, since: Date | null): Promise<LeaderboardRow[]> {
  const { data, error } = await supabase.rpc('leaderboard', { lang: language, since: since?.toISOString() ?? null, max_rows: 50 });
  if (error) throw error;
  const rows: LeaderboardRow[] = (data as Record<string, unknown>[]).map((r) => ({
    rank: Number(r.rank),
    username: String(r.username),
    listening: Number(r.listening),
    speaking: Number(r.speaking),
    reading: Number(r.reading),
    silver: Number(r.silver),
    gold: Number(r.gold),
    total: Number(r.total),
    isMe: !!r.is_me,
    avatar: (r.avatar as string | null) ?? null,
    languages: Array.isArray(r.languages) ? (r.languages as string[]) : language === 'all' ? [] : [language],
  }));
  return byPoints(rows);
}

/** A skill badge is 1 point, a silver medal 2, a gold medal 3 (Mastery, when it comes, 4) */
export const POINTS = { badge: 1, silver: 2, gold: 3 };
export const pointsOf = (r: Pick<LeaderboardRow, 'listening' | 'speaking' | 'reading' | 'silver' | 'gold'>) =>
  (r.listening + r.speaking + r.reading) * POINTS.badge + r.silver * POINTS.silver + r.gold * POINTS.gold;

/**
 * Ranked by points, then gold medals (supabase/migrations/0005_points.sql does the same on the server; this
 * keeps the order right before that's been run, for the rows we have). Ties keep the server's order, which puts
 * whoever got there first ahead, and share a rank.
 */
function byPoints(rows: LeaderboardRow[]): LeaderboardRow[] {
  // your own row comes as well when you're below the top: it keeps the server's rank, at the end
  const top = rows.filter((r) => r.rank <= rows.length);
  const below = rows.filter((r) => r.rank > rows.length);
  const sorted = top
    .map((r, i) => ({ r: { ...r, total: pointsOf(r) }, i }))
    .sort((a, b) => b.r.total - a.r.total || b.r.gold - a.r.gold || a.i - b.i)
    .map((x) => x.r);
  let rank = 0;
  sorted.forEach((r, i) => {
    const prev = sorted[i - 1];
    if (!prev || prev.total !== r.total || prev.gold !== r.gold) rank = i + 1;
    r.rank = rank;
  });
  return [...sorted, ...below.map((r) => ({ ...r, total: pointsOf(r) }))];
}

export interface PlayerAchievement {
  kind: 'listening' | 'speaking' | 'reading' | 'silver' | 'gold';
  /** The section (badges) or mission (medals) */
  item: string;
  /** The day it was won (UTC), YYYY-MM-DD */
  wonOn: string;
  language: string;
}

/** One learner's badges and medals in a language (or 'all'): empty if they don't exist or have chosen not to be shown */
export async function getPlayer(language: BoardLanguage, username: string): Promise<{ achievements: PlayerAchievement[]; isMe: boolean }> {
  const { data, error } = await supabase.rpc('player_achievements', { lang: language, name: username });
  if (error) throw error;
  const rows = data as { kind: PlayerAchievement['kind']; item: string; won_on: string; is_me: boolean | null; language?: string }[];
  return { achievements: rows.map((r) => ({ kind: r.kind, item: r.item, wonOn: r.won_on, language: r.language ?? language })), isMe: rows.some((r) => !!r.is_me) };
}

// ── Usernames ───────────────────────────────────────────────────────────────────────────────────

/** Letters, numbers and underscores, 3 to 20 of them (the database checks the same) */
export const USERNAME_RULE = /^[A-Za-z0-9_]{3,20}$/;

// Kept short and obvious; the point is to stop the worst, not to police spelling
const BLOCKED = ['fuck', 'shit', 'cunt', 'bitch', 'nigg', 'fag', 'whore', 'slut', 'rape', 'nazi', 'hitler', 'pussy', 'penis', 'vagina', 'porn', 'admin', 'waiwai'];

/** Why a username can't be used, or null if it can */
export function usernameProblem(name: string): string | null {
  if (name.length < 3) return 'At least 3 letters or numbers';
  if (name.length > 20) return 'No more than 20 letters or numbers';
  if (!USERNAME_RULE.test(name)) return 'Only letters, numbers and _';
  const plain = name.toLowerCase().replace(/[_0-9]/g, (c) => ({ '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', _: '' })[c] ?? c);
  if (BLOCKED.some((w) => plain.includes(w))) return 'Please choose another name';
  return null;
}

const FIRST = ['Happy', 'Sunny', 'Brave', 'Clever', 'Lucky', 'Jolly', 'Cosy', 'Bouncy', 'Sleepy', 'Speedy', 'Cheery', 'Mighty'];
const SECOND = ['Dumpling', 'Bao', 'Mochi', 'Panda', 'Tiger', 'Lantern', 'Noodle', 'Teapot', 'Kitten', 'Dragon', 'Onigiri', 'Mango'];

/** A friendly name to start from, e.g. "HappyDumpling42" */
export function suggestUsername() {
  const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
  return `${pick(FIRST)}${pick(SECOND)}${10 + Math.floor(Math.random() * 90)}`;
}
