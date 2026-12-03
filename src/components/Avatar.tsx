import { Image } from 'expo-image';
import { View } from 'react-native';
import { useColors } from '@/state/theme';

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

export function Avatar({ id, username = '', size = 40, ring }: { id: string | null | undefined; username?: string; size?: number; /** A coloured ring round it, e.g. when chosen */ ring?: string }) {
  const colors = useColors();
  const a = AVATARS.find((x) => x.id === avatarFor(id, username))!;
  const border = ring ? 3 : 0;
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2, borderWidth: border, borderColor: ring, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}
    >
      <Image source={a.source} style={{ width: size - border * 2, height: size - border * 2, borderRadius: size / 2 }} contentFit="cover" />
    </View>
  );
}
