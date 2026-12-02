import { Href, useRouter } from 'expo-router';
import { useCallback } from 'react';

/** The Learn tab, where the app opens. Typed routes list it as /index, but / is its real address. */
export const LEARN = '/' as Href;

/**
 * Go back if there is a previous screen; otherwise go to Learn.
 * Plain router.back() does nothing when a screen was opened directly
 * (a web URL, a page refresh, or an app reload while on that screen).
 */
export function useGoBack() {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(LEARN);
  }, [router]);
}
