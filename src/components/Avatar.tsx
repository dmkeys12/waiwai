import { Image } from 'expo-image';

/**
 * Profile pictures: an animal chosen from a fixed set (no photo uploads, so nothing to check and nothing
 * personal on show). WaiWai herself isn't one of them. The ids match the database's check on profiles.avatar.
 */
export const AVATARS = [
  { id: 'shiba', name: 'Shiba', source: require('../../assets/avatars/shiba.png') },
  { id: 'bunny', name: 'Bunny', source: require('../../assets/avatars/bunny.png') },
  { id: 'panda', name: 'Panda', source: require('../../assets/avatars/panda.png') },
  { id: 'red-panda', name: 'Red panda', source: require('../../assets/avatars/red-panda.png') },
  { id: 'otter', name: 'Otter', source: require('../../assets/avatars/otter.png') },
  { id: 'penguin', name: 'Penguin', source: require('../../assets/avatars/penguin.png') },
  { id: 'hedgehog', name: 'Hedgehog', source: require('../../assets/avatars/hedgehog.png') },
  { id: 'owl', name: 'Owl', source: require('../../assets/avatars/owl.png') },
] as const;

export type AvatarId = (typeof AVATARS)[number]['id'];

export const isAvatarId = (x: unknown): x is AvatarId => AVATARS.some((a) => a.id === x);

export const randomAvatar = (): AvatarId => AVATARS[Math.floor(Math.random() * AVATARS.length)].id;

/** Someone who hasn't chosen yet still gets an animal, always the same one for the same name */
export function avatarFor(id: string | null | undefined, username: string): AvatarId {
  if (isAvatarId(id)) return id;
  let h = 0;
  for (const c of username.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) | 0;
  return AVATARS[Math.abs(h) % AVATARS.length].id;
}

/**
 * The animal as a cut-out: head and shoulders with a straight cut at the chest, no circle or background.
 * A thin cream outline keeps dark fur (panda ears, the penguin's head) clear on the dark theme.
 */
export function Avatar({ id, username = '', size = 40 }: { id: string | null | undefined; username?: string; size?: number }) {
  const a = AVATARS.find((x) => x.id === avatarFor(id, username))!;
  return <Image accessible={false} source={a.source} style={{ width: size, height: size }} contentFit="contain" />;
}
