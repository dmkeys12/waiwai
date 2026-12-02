import { Image } from 'expo-image';
import { createContext } from 'react';
import { View } from 'react-native';
import { ChatAvatar } from '@/features/chat/components/ChatAvatar';
import { SCENES } from '@/features/world/data/scenes';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';
import { useColors } from '@/state/theme';

/** A unit host's waving cut-out (their happy one if they have no wave), if they have a place in World */
export function hostArt(characterId: string) {
  const place = LOCATIONS.find((l) => l.characterId === characterId);
  const art = place ? SCENES[place.id]?.character : undefined;
  return art ? { source: art.source, image: art.images.waving ?? art.images.happy } : undefined;
}

/**
 * A unit host in a circle, head to waist (the "Meet your guide" card, and the picture that flies to the
 * lesson header). Characters without a World cut-out fall back to their round chat picture.
 */
export function HostPicture({ characterId, size, ring }: { characterId: string; size: number; ring: string }) {
  const colors = useColors();
  const art = hostArt(characterId);
  if (!art) return <ChatAvatar characterId={characterId} size={size} ring={ring} />;
  // scale the cut-out so the waist line sits at the bottom of the circle, with a little room above the head
  const scale = (size * 0.97) / art.source.waist;
  const w = art.source.w * scale;
  const h = art.source.h * scale;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${CHARACTERS[characterId]?.name ?? 'Your guide'}, waving`}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: Math.max(2, size / 60),
        borderColor: ring,
        backgroundColor: colors.primarySoft,
        overflow: 'hidden',
      }}
    >
      <Image source={art.image} style={{ position: 'absolute', width: w, height: h, left: (size - w) / 2, top: size * 0.03 }} contentFit="contain" />
    </View>
  );
}

/** A rectangle on screen, from measureInWindow */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Lets the "Meet your guide" card hand its picture to the lesson screen, which flies it up into the
 * header corner. Resolves once it has landed (straight away when there's no header to fly to).
 */
export const HostFlyContext = createContext<((from: Rect) => Promise<void>) | null>(null);
