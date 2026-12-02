import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

/** Dark outside, going by the phone's own clock: about sunset to sunrise in Hong Kong */
const darkOutside = () => {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h >= 18.5 || h < 6.25;
};

/** What's been chosen with the switch, until the app is next opened. Nothing chosen: as it is outside. */
let chosen: boolean | null = null;

/** Whether World is shown at night, and a way to switch it */
export function useNight(): [boolean, (night: boolean) => void] {
  const focused = useIsFocused();
  const [night, setNight] = useState(() => chosen ?? darkOutside());
  // it may have got dark since you were last here
  useEffect(() => {
    if (!focused) return;
    const look = () => setNight(chosen ?? darkOutside());
    const first = setTimeout(look, 0);
    const timer = setInterval(look, 60000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [focused]);
  return [
    night,
    (to) => {
      chosen = to;
      setNight(to);
    },
  ];
}
