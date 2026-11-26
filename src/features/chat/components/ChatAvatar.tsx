import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { useColors } from '@/state/theme';
import { SCENES } from '@/features/world/data/scenes';
import { CHARACTERS, LOCATIONS } from '@/features/world/data/world';

/** The World cut-out for a character (their happy picture), if they have a place with a scene */
function characterArt(characterId?: string) {
  const place = LOCATIONS.find((l) => l.characterId === characterId);
  return place ? SCENES[place.id]?.character : undefined;
}

/** Round head-and-shoulders picture of a World character, cropped from their cut-out */
export function ChatAvatar({ characterId, size = 44, ring }: { characterId?: string; size?: number; ring?: string }) {
  const colors = useColors();
  const art = characterArt(characterId);
  const name = characterId ? CHARACTERS[characterId]?.name : undefined;
  // the cut-outs are full figures; draw them wide enough to show the head and shoulders
  const w = size * 1.55;
  const h = art ? (w * art.source.h) / art.source.w : w;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={name ? `${name}’s picture` : 'Conversation'}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: colors.primarySoft,
        borderWidth: ring ? 2 : 0,
        borderColor: ring,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {art ? (
        <Image
          source={art.images.happy}
          style={{ position: 'absolute', width: w, height: h, left: (size - w) / 2, top: size * 0.04 }}
          contentFit="contain"
        />
      ) : (
        <Text style={{ fontSize: size * 0.5 }}>💬</Text>
      )}
    </View>
  );
}
