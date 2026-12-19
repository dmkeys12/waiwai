import { Pressable, Text, View } from 'react-native';
import { TILE, TileId } from './tiles';

/** Where the dots or sticks go on each number's tile: counts per row, top to bottom */
const ROWS: Record<number, number[]> = { 1: [1], 2: [1, 1], 3: [1, 1, 1], 4: [2, 2], 5: [2, 1, 2], 6: [2, 2, 2], 7: [3, 2, 2], 8: [3, 2, 3], 9: [3, 3, 3] };
const DOT_COLOURS = ['#1F6FB2', '#2E8B57', '#C8333A'];
const NAVY = '#1C2B4A';
const RED = '#C8333A';
const GREEN = '#1E7A46';

/**
 * A mahjong tile, drawn (not an emoji, which few phones show): ivory face, green back.
 * Width sets the size; it's 4:3 tall.
 */
export function Tile({
  id,
  width,
  down,
  lifted,
  dim,
  onPress,
  label,
}: {
  id?: TileId;
  width: number;
  /** face down (green back) */
  down?: boolean;
  /** raised: chosen to throw out */
  lifted?: boolean;
  /** greyed out */
  dim?: boolean;
  onPress?: () => void;
  label?: string;
}) {
  const h = Math.round(width * 1.34);
  const r = Math.max(2, width * 0.12);
  const t = id ? TILE[id] : undefined;
  const said = label ?? (down || !t ? 'face-down tile' : `${t.english}, ${t.target}`);
  const body = (
    <View
      accessibilityLabel={onPress ? undefined : said}
      style={{
        width,
        height: h,
        borderRadius: r,
        backgroundColor: down ? '#2F8F5B' : '#FBF6E9',
        borderWidth: 1,
        borderColor: down ? '#1F6B42' : '#D9CFB4',
        borderBottomWidth: Math.max(2, width * 0.08),
        borderBottomColor: down ? '#1F6B42' : '#3E9E6A',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: dim ? 0.45 : 1,
        transform: lifted ? [{ translateY: -width * 0.35 }] : undefined,
      }}
    >
      {!down && t && <Face id={t.id} w={width} h={h} />}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={said} hitSlop={2}>
      {body}
    </Pressable>
  );
}

function Face({ id, w, h }: { id: TileId; w: number; h: number }) {
  const t = TILE[id];
  const inner = { w: w * 0.84, h: h * 0.78 };
  if (t.suit === 'm') {
    return (
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: w * 0.46, lineHeight: w * 0.54, color: NAVY, fontWeight: '700' }}>{t.target[0]}</Text>
        <Text style={{ fontSize: w * 0.46, lineHeight: w * 0.54, color: RED, fontWeight: '700' }}>萬</Text>
      </View>
    );
  }
  if (t.suit === 'p' || t.suit === 's') {
    const rows = ROWS[t.n!];
    const most = Math.max(...rows);
    const size = Math.min(inner.w / most, inner.h / rows.length) * 0.78;
    // one dot is one big flower-like circle; one bamboo is a single tall red-and-green stick
    if (t.n === 1) {
      return t.suit === 'p' ? (
        <View style={{ width: inner.w * 0.8, height: inner.w * 0.8, borderRadius: inner.w, borderWidth: w * 0.07, borderColor: DOT_COLOURS[0], alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: inner.w * 0.32, height: inner.w * 0.32, borderRadius: inner.w, backgroundColor: RED }} />
        </View>
      ) : (
        <View style={{ width: inner.w * 0.26, height: inner.h * 0.8, borderRadius: w, backgroundColor: GREEN, borderWidth: w * 0.04, borderColor: RED }} />
      );
    }
    let k = 0;
    return (
      <View style={{ width: inner.w, height: inner.h, justifyContent: 'space-evenly' }}>
        {rows.map((n, ri) => (
          <View key={ri} style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
            {Array.from({ length: n }, (_, i) => {
              const c = t.suit === 'p' ? DOT_COLOURS[k++ % 3] : k++ % 4 === 3 ? RED : GREEN;
              return t.suit === 'p' ? (
                <View key={i} style={{ width: size, height: size, borderRadius: size, borderWidth: Math.max(1, size * 0.22), borderColor: c, backgroundColor: '#FBF6E9' }} />
              ) : (
                <View key={i} style={{ width: size * 0.42, height: size * 0.95, borderRadius: size, backgroundColor: c }} />
              );
            })}
          </View>
        ))}
      </View>
    );
  }
  if (id === 'dW') return <View style={{ width: inner.w * 0.72, height: inner.h * 0.78, borderWidth: Math.max(1, w * 0.06), borderColor: '#1F6FB2', borderRadius: 2 }} />;
  const colour = id === 'dR' ? RED : id === 'dG' ? GREEN : NAVY;
  return <Text style={{ fontSize: w * 0.66, lineHeight: w * 0.8, color: colour, fontWeight: '800' }}>{t.face}</Text>;
}
