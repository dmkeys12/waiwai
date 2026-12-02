import { Redirect } from 'expo-router';
import { LEARN } from '@/navigation';

/** Learn used to live here: old links and bookmarks still work */
export default function OldLearn() {
  return <Redirect href={LEARN} />;
}
