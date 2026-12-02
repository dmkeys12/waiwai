import { Platform } from 'react-native';
import { lang } from '@/languages';

/** Speech recognition language codes for the language being learned on this platform, best first */
export function listenLangs(): string[] {
  const l = lang().listen;
  return Platform.OS === 'ios' ? l.ios : l.other;
}
