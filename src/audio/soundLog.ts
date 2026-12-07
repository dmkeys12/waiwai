/**
 * What the app's players did lately (a voice line, a ping, the device voice, letting go before the mic), with
 * when. The web listener adds it to its log at the start of each go, so a tester's log shows what played just
 * before the microphone stopped hearing them.
 */
let events: { what: string; at: number }[] = [];

export function noteSound(what: string) {
  events.push({ what, at: Date.now() });
  if (events.length > 6) events = events.slice(-6);
}

/** What's happened since it was last asked, as "ping -3.2s, voice -2.8s", and starts afresh */
export function takeSoundLog(): string {
  const now = Date.now();
  const s = events.map((e) => `${e.what} -${((now - e.at) / 1000).toFixed(1)}s`).join(', ');
  events = [];
  return s;
}
