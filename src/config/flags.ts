/**
 * Features being tried out. Each is switched on for a build with an EXPO_PUBLIC_ variable, so a preview can
 * have one while the live app doesn't (Expo puts the value in when it builds).
 */

/** Chat plays like World: four ways to play, silver and gold medals, no screen before the chat. Live; '0' turns it off. */
export const CHAT_MEDALS = process.env.EXPO_PUBLIC_CHAT_MEDALS !== '0';
