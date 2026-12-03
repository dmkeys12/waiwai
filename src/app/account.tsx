import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Avatar, AVATARS, avatarFor, randomAvatar } from '@/components/Avatar';
import { Button, Screen, ScrollArea } from '@/components/ui';
import { radius } from '@/config/brand';
import { GOOGLE_SIGN_IN, signInWithGoogle, suggestUsername, usernameAvailable, usernameProblem } from '@/data/cloud';
import { useGoBack } from '@/navigation';
import { useAccount } from '@/state/Account';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';

/**
 * Your account: signing in with your email (no password), choosing the username others see on the
 * leaderboard, and signing out or deleting it. Progress on this device goes up the first time you sign in.
 */
export default function AccountScreen() {
  const styles = useStyles();
  const colors = useColors();
  const goBack = useGoBack();
  const account = useAccount();

  let body;
  if (account.checking) body = <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />;
  else if (!account.session) body = <SignIn />;
  else if (!account.profile) body = <ChooseUsername first />;
  else body = <SignedIn />;

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={goBack} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Your account</Text>
      </View>
      <ScrollArea contentContainerStyle={{ paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled">
        {body}
      </ScrollArea>
    </Screen>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Your email, then the link (or code) it sends */
function SignIn() {
  const styles = useStyles();
  const colors = useColors();
  const { sendEmail, verifyCode } = useAccount();
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const send = async () => {
    if (!EMAIL.test(email.trim())) return setProblem('That doesn’t look like an email address');
    setBusy(true);
    setProblem(null);
    try {
      await sendEmail(email);
      setSentTo(email.trim());
    } catch (e) {
      setProblem(/rate|seconds/i.test(String(e)) ? 'Too many emails just now. Please wait a few minutes and try again.' : 'Couldn’t send the email. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const [googleProblem, setGoogleProblem] = useState(false);
  const google = async () => {
    setBusy(true);
    setProblem(null);
    setGoogleProblem(false);
    try {
      await signInWithGoogle(); // the page goes off to Google from here
    } catch {
      setGoogleProblem(true);
      setBusy(false);
    }
  };

  const verify = async () => {
    if (!sentTo) return;
    setBusy(true);
    setProblem(null);
    try {
      await verifyCode(sentTo, code);
    } catch {
      setProblem('That code didn’t work. Check it, or send a new email.');
    } finally {
      setBusy(false);
    }
  };

  if (sentTo)
    return (
      <View style={styles.card}>
        <Text style={styles.big}>📬 Check your email</Text>
        <Text style={styles.text}>
          We’ve sent an email to <Text style={styles.strong}>{sentTo}</Text>. Tap <Text style={styles.strong}>Sign in</Text> in it
          {Platform.OS === 'web' ? ', in this same browser,' : ''} and you’ll come straight back here, signed in.
        </Text>
        <Text style={styles.hint}>It can take a minute to arrive. Have a look in your spam folder too.</Text>
        {showCode ? (
          <>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="Code from the email"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              style={styles.input}
              accessibilityLabel="Code from the email"
            />
            <Button label={busy ? 'Checking…' : 'Sign in'} onPress={verify} disabled={busy || code.replace(/\s/g, '').length < 6} />
          </>
        ) : (
          <Pressable onPress={() => setShowCode(true)} accessibilityRole="button">
            <Text style={styles.link}>The email has a code instead?</Text>
          </Pressable>
        )}
        {problem && <Text style={styles.problem}>{problem}</Text>}
        <Pressable onPress={() => (setSentTo(null), setCode(''), setProblem(null))} accessibilityRole="button">
          <Text style={styles.link}>Use a different email</Text>
        </Pressable>
      </View>
    );

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.big}>Save your progress</Text>
        <Text style={styles.text}>Sign in to keep your lessons, badges and medals safe, use them on any device, and join the leaderboard.</Text>
        <Text style={styles.text}>Everything you’ve done on this device comes with you.</Text>
      </View>
      {GOOGLE_SIGN_IN && (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
            disabled={busy}
            onPress={google}
            style={({ pressed }) => [styles.google, pressed && { opacity: 0.85 }]}
          >
            <GoogleG />
            <Text style={styles.googleText}>Continue with Google</Text>
          </Pressable>
          {googleProblem && <Text style={styles.problem}>Couldn’t open Google sign-in. Try again, or use your email.</Text>}
          <View style={styles.or}>
            <View style={styles.orLine} />
            <Text style={styles.hint}>or use your email</Text>
            <View style={styles.orLine} />
          </View>
        </>
      )}
      <View style={styles.card}>
        <Text style={styles.label}>Your email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor={colors.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          onSubmitEditing={send}
          style={styles.input}
          accessibilityLabel="Your email"
        />
        <Button label={busy ? 'Sending…' : 'Email me a sign-in link'} onPress={send} disabled={busy || !email.trim()} />
        {problem && !googleProblem && <Text style={styles.problem}>{problem}</Text>}
        <Text style={styles.hint}>No password needed. We only use your email to sign you in.</Text>
      </View>
      <Text style={[styles.hint, { textAlign: 'center' }]}>{GOOGLE_SIGN_IN ? 'Sign in with Apple is coming soon.' : 'Sign in with Apple and Google are coming soon.'}</Text>
    </>
  );
}

/** The name others see on the leaderboard */
function ChooseUsername({ first, onDone }: { first?: boolean; onDone?: () => void }) {
  const styles = useStyles();
  const colors = useColors();
  const { profile, saveProfile } = useAccount();
  const [name, setName] = useState(() => profile?.username ?? suggestUsername());
  const [avatar, setAvatar] = useState<string>(() => (profile ? avatarFor(profile.avatar, profile.username) : randomAvatar()));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const save = async () => {
    const wrong = usernameProblem(name);
    if (wrong) return setProblem(wrong);
    setBusy(true);
    try {
      if (!(await usernameAvailable(name))) return setProblem('Someone already has that name. Try another.');
      await saveProfile({ username: name, showOnLeaderboard: profile?.showOnLeaderboard ?? true, avatar });
      onDone?.();
    } catch {
      setProblem('Couldn’t save it. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.card}>
      {first && <Text style={styles.big}>🎉 You’re signed in</Text>}
      <Text style={styles.label}>{first ? 'Choose a username' : 'Your username'}</Text>
      <Text style={styles.hint}>It’s what others see on the leaderboard. Never your email.</Text>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={name}
          onChangeText={(t) => (setName(t.replace(/\s/g, '')), setProblem(null))}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={20}
          style={[styles.input, { flex: 1 }]}
          accessibilityLabel="Username"
          placeholderTextColor={colors.muted}
        />
        <Pressable onPress={() => (setName(suggestUsername()), setProblem(null))} accessibilityRole="button" accessibilityLabel="Suggest another name" style={styles.dice} hitSlop={6}>
          <Text style={{ fontSize: 22 }}>🎲</Text>
        </Pressable>
      </View>
      <Text style={styles.hint}>3 to 20 letters, numbers or _</Text>
      {first && (
        <>
          <Text style={[styles.label, { marginTop: 6 }]}>Choose your animal</Text>
          <AvatarGrid chosen={avatar} onChoose={setAvatar} />
        </>
      )}
      <Button label={busy ? 'Saving…' : first ? 'That’s me' : 'Save'} onPress={save} disabled={busy || !name} />
      {problem && <Text style={styles.problem}>{problem}</Text>}
    </View>
  );
}

/** The animals to choose from, the chosen one on a highlighted tile */
function AvatarGrid({ chosen, onChoose }: { chosen: string; onChoose: (id: string) => void }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View accessibilityRole="radiogroup" style={styles.avatars}>
      {AVATARS.map((a) => {
        const on = a.id === chosen;
        return (
          <Pressable
            key={a.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={a.name}
            onPress={() => onChoose(a.id)}
            style={({ pressed }) => [styles.avatarOption, on && { backgroundColor: colors.primarySoft, borderColor: colors.primary }, pressed && { opacity: 0.8 }]}
          >
            <Avatar id={a.id} size={64} />
            <Text style={[styles.hint, on && { color: colors.primaryText, fontWeight: '700' }]}>{a.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function confirm(title: string, message: string, yes: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: yes, style: 'destructive', onPress: onYes },
  ]);
}

const STATUS = { syncing: 'Saving…', saved: 'All saved', offline: 'Not connected: we’ll save when you’re back online', signedOut: '' };

function SignedIn() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { language } = useApp();
  const account = useAccount();
  const profile = account.profile!;
  const [renaming, setRenaming] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  return (
    <>
      <View style={styles.card}>
        <View style={styles.row}>
          <Avatar id={profile.avatar} username={profile.username} size={64} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.big} numberOfLines={1}>
              {profile.username}
            </Text>
            <Text style={styles.text} numberOfLines={1}>
              {account.email}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {account.status === 'syncing' ? <ActivityIndicator size="small" color={colors.primary} /> : <Text style={{ color: account.status === 'saved' ? colors.correct : colors.muted }}>{account.status === 'saved' ? '✓' : '•'}</Text>}
          <Text style={styles.hint}>{STATUS[account.status]}</Text>
        </View>
        <Text style={styles.hint}>Your progress in every language is saved to your account, and follows you to any device you sign in on.</Text>
      </View>

      <Pressable
        onPress={() => router.push({ pathname: '/player/[name]', params: { name: profile.username, language, period: 'all', avatar: avatarFor(profile.avatar, profile.username) } })}
        accessibilityRole="button"
        style={[styles.card, styles.row]}
      >
        <Text style={[styles.label, { flex: 1 }]}>See your badges and medals</Text>
        <Text style={styles.link}>›</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.label}>Your animal</Text>
        <AvatarGrid
          chosen={avatarFor(profile.avatar, profile.username)}
          onChoose={(id) => account.saveProfile({ ...profile, avatar: id }).catch(() => setProblem('Couldn’t change it. Check your connection.'))}
        />
      </View>

      {renaming ? (
        <ChooseUsername onDone={() => setRenaming(false)} />
      ) : (
        <Pressable onPress={() => setRenaming(true)} accessibilityRole="button" style={[styles.card, styles.row]}>
          <Text style={[styles.label, { flex: 1 }]}>Change username</Text>
          <Text style={styles.link}>›</Text>
        </Pressable>
      )}

      <View style={[styles.card, styles.row]}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.label}>Show me on the leaderboard</Text>
          <Text style={styles.hint}>Off hides you completely.</Text>
        </View>
        <Switch
          accessibilityLabel="Show me on the leaderboard"
          value={profile.showOnLeaderboard}
          onValueChange={(v) => account.saveProfile({ ...profile, showOnLeaderboard: v }).catch(() => setProblem('Couldn’t change it. Check your connection.'))}
          trackColor={{ true: colors.primary, false: colors.locked }}
          thumbColor="#fff"
        />
      </View>

      <Button label="Sign out" variant="secondary" onPress={() => confirm('Sign out?', 'Your progress stays saved to your account, and on this device.', 'Sign out', () => void account.signOut())} />
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          confirm('Delete your account?', 'This removes your account, username and saved progress from our servers for good. The copy on this device stays.', 'Delete', () =>
            account.deleteAccount().catch(() => setProblem('Couldn’t delete it. Check your connection and try again.')),
          )
        }
        style={{ alignSelf: 'center', padding: 8 }}
      >
        <Text style={[styles.link, { color: colors.wrong }]}>Delete my account</Text>
      </Pressable>
      {problem && <Text style={styles.problem}>{problem}</Text>}
    </>
  );
}

/** Google's "G", in its own colours (as their sign-in button guidelines ask) */
function GoogleG() {
  return (
    <Svg width={20} height={20} viewBox="0 0 48 48">
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 },
    back: { fontSize: 17, color: colors.primaryText, fontWeight: '600' },
    title: { fontSize: 22, fontWeight: '800', color: colors.text },
    card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: 16, gap: 10 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    big: { fontSize: 20, fontWeight: '800', color: colors.text },
    label: { fontSize: 16, fontWeight: '700', color: colors.text },
    text: { fontSize: 15, lineHeight: 21, color: colors.text },
    strong: { fontWeight: '800' },
    hint: { fontSize: 13, color: colors.muted },
    link: { fontSize: 15, fontWeight: '700', color: colors.primaryText },
    problem: { fontSize: 14, fontWeight: '600', color: colors.wrong },
    input: { borderWidth: 2, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 17, color: colors.text, backgroundColor: colors.bg },
    google: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 52, borderRadius: radius.md, backgroundColor: '#fff', borderWidth: 1, borderColor: '#747775' },
    googleText: { fontSize: 17, fontWeight: '600', color: '#1F1F1F' },
    or: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    orLine: { flex: 1, height: 1, backgroundColor: colors.border },
    avatars: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
    avatarOption: { width: '24%', alignItems: 'center', gap: 4, paddingTop: 6, paddingBottom: 4, borderRadius: radius.md, borderWidth: 2, borderColor: 'transparent' },
    dice: { width: 48, height: 48, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  }),
);
