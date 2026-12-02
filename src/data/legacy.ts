/**
 * Saved data from before the app supported more than one language used Cantonese-specific field names
 * (hanzi / cantonese / jyutping, showJyutping). Lessons and chats left part-way through keep copies of
 * their lines, so these are renamed as the data is read: hanzi and cantonese → target, jyutping → roman.
 * Only content-shaped objects are touched, so an id that happens to be "cantonese" stays as it is.
 */
export function reviveLegacyKeys(_key: string, value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const o = value as Record<string, unknown>;
  const isLine = typeof o.jyutping === 'string';
  if (!isLine && !('hanzi' in o) && !('showJyutping' in o)) return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) {
    const to =
      k === 'jyutping' ? 'roman' : k === 'hanzi' ? 'target' : k === 'showJyutping' ? 'showRoman' : k === 'cantonese' && isLine ? 'target' : k;
    out[to] = v;
  }
  return out;
}

/** JSON.parse that also renames old field names (cheap when there are none to rename) */
export function parseSaved(raw: string): unknown {
  return /"(jyutping|hanzi|showJyutping)"/.test(raw) ? JSON.parse(raw, reviveLegacyKeys) : JSON.parse(raw);
}
