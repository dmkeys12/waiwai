import { Image } from 'expo-image';
import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, ScrollViewInstance, StyleProp, StyleSheet, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { LevelCorner } from '@/components/LevelCorner';
import { ChevronDownIcon } from '@/components/LineIcons';
import { Crescent } from '@/components/learn/DaySky';
import { Birds, Cloud, ShootingStar, Stars } from '@/components/learn/SkyLife';
import { useGlide } from '@/components/motion';
import { MAX_CONTENT_WIDTH, radius } from '@/config/brand';
import { District, DistrictPlace, DISTRICTS } from '@/features/world/art/districts';
import { SIGNS } from '@/features/world/art/signs';
import { ALIVE_STREETS } from '@/features/world/data/alive';
import { forTime } from '@/features/world/data/evening';
import { MISSIONS, missionsAt } from '@/features/world/data/missions';
import { LOCATIONS } from '@/features/world/data/world';
import { chatFor, chatsWith } from '@/features/world/data/strangers';
import { useApp } from '@/state/AppState';
import { makeStyles, useColors } from '@/state/theme';
import { NATIVE, useReducedMotion } from './anim';
import { isReady, nextConversation } from './nextConversation';
import { Medal, medalsOf } from './Medal';
import { missionModesDone } from '@/data';
import { ARM, SignBoard, signSize } from './SignBoard';
import { SignPost } from './SignPost';
import { useNight } from './useNight';
import { glassFor } from './glass';
import { StreetLife } from './streetAlive';
import { useTrailing } from './useTrailing';
import { LAMP_POSTS } from '@/features/world/art/lampPosts';
import { litAt, lightAlong } from '@/features/world/art/nightLight';
import { PassersBy, type Stopped } from './PassersBy';
import { onStreet, Someone, useStreetSound } from './StreetPeople';
import { useWalk, Walker } from './Walker';
import { useWorldZoom, ZOOMS } from './useWorldZoom';

/** How wide the Neighbourhood's view is, which the others are scaled to match */
const VIEW = DISTRICTS[0].view;
/** How far behind your finger the hills and the towers run, in seconds */
const FAR_S = 0.22;
const NEAR_S = 0.06;
/** How long the street takes to settle: after a swipe, and for each turn of the mouse wheel */
const GLIDE_MS = 520;
const WHEEL_MS = 110;
/** The most of the screen's height the street's picture takes up: the rest is sky */
const STREET_HEIGHT = 0.8;
/** How much closer than `view` you stand, now you walk along it: near enough to see yourself */
const ZOOM_IN = 1.3;
/** How long day takes to fade into night */
const FADE_MS = 2800;
/** It starts and finishes gently */
const DUSK = Easing.inOut(Easing.sin);
/** How close you get to a building as you go in */
const ZOOM = 2.1;
/** Counters and stands out on the pavement: you only turn to them, and don't step up and in */
const TURN_ONLY = new Set(['beach', 'bikes', 'seafood', 'snacks', 'taxi', 'market']);

/** How far down the picture the pavement is at x, after any step down */
function feetAt(d: District, x: number) {
  if (!d.slope) return d.feet;
  const [from, to, drop] = d.slope;
  return d.feet + drop * Math.min(1, Math.max(0, (x - from) / (to - from)));
}

/** Room for the card at the bottom (who you're talking to) */
const CARD_SPACE = 98;

/** An iPhone or iPad (newer iPads call themselves a Mac, but have a touch screen), in any browser */
const APPLE_TOUCH = Platform.OS === 'web' && typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/** Where each street was scrolled to, and where you were standing on it, so going back to it finds you where you were */
const leftAt: Record<string, number> = {};
const standAt: Record<string, number> = {};
/** How tall you stand on the Neighbourhood's street, in its picture's pixels (the others are scaled to match) */
const PERSON = 122;
/** How close to the ends of a street you can walk */
const ENDS = 40;
/** The street you've just walked into from the one next door, and which side it comes in from */
let arriving: { id: string; from: 'left' | 'right' } | null = null;
/** Walking right you come in at the start of the next street; walking left, at the end of the one before */
function setOff(to: string, side: 'left' | 'right') {
  leftAt[to] = side === 'right' ? 0 : Number.MAX_SAFE_INTEGER;
  standAt[to] = side === 'right' ? 0 : Number.MAX_SAFE_INTEGER;
  arriving = { id: to, from: side };
}
/** How long walking from one street to the next takes, each way */
const WALK_MS = 340;

/** How big the lettering on a sign is: always big enough to read */
function letterSize(district: District, k: number) {
  const s = (k * district.view) / (district.closer ?? 1) / VIEW;
  return Math.min(18, Math.max(Math.min(11.5, Math.max(10.2, 29.5 * s)), 21.5 * s));
}

/**
 * One district as a street you walk along, with a sign for each place. You're on it: tap the pavement to walk there,
 * or a building to walk to its door and go in. Swiping looks along the street; walking brings it along with you.
 */
export function StreetMap({ district, onPick }: { district: District; onPick: (districtId: string) => void }) {
  const { w: W, h: H, places } = district;
  const ids = places.map((p) => p.id);
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { progress, world } = useApp();
  const reduced = useReducedMotion();
  const focused = useIsFocused();
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [menu, setMenu] = useState(false);
  // on a laptop it's a column down the middle, as wide as Learn's
  const wide = useWindowDimensions().width > MAX_CONTENT_WIDTH;
  const scroller = useRef<ScrollViewInstance>(null);
  const [x] = useState(() => new Animated.Value(0));

  // three or four places show at once. On a wide, short screen it's held back by its height, to keep plenty of sky
  const closer = district.closer ?? 1;
  // and as close as you've chosen with + and −
  const [zoomBy, zoomStep] = useWorldZoom();
  const k = Math.max(Math.min((area.width * ZOOM_IN) / district.view, (area.height * STREET_HEIGHT) / H) * closer * zoomBy, area.width / W);
  const width = W * k;
  const height = H * k;
  // the picture is shorter than a phone, so there's more road under it, and the rest is sky
  // (and always enough to keep the signs above the card at the bottom)
  const signBottom = (H - district.signs) * k - Math.max(42, (82 * k * district.view) / closer / VIEW) / 2;
  const road = Math.round(Math.max(0, Math.min(116, (area.height - height) * 0.45), CARD_SPACE - signBottom));
  const furthest = Math.max(0, width - area.width);
  const layers = district.layers;
  // a street painted once, without layers, can still have a night picture of its own
  const nightFront = layers?.night.front ?? district.night?.picture;
  const hasNight = !!nightFront;
  const [night, setNight] = useNight();
  const ground = road + (H - district.signs) * k;
  const roofs = (district.signs - district.roofs) * k;
  // on a wide, short screen they are held down, to leave the top third or so for the sky
  const squash = layers ? Math.min(1, (area.height * 0.7 - ground) / (roofs * layers.back[0].height)) : 1;
  const behind = (layers?.back ?? []).map((l, i) => {
    // just wide enough to slide all the way along, and sunk behind the street until it's the right height
    const drift = reduced ? 0 : l.drift;
    const wide = area.width + furthest * drift;
    const scale = wide / l.w;
    const bottom = ground + roofs * l.height * (i ? Math.max(squash, 0.8) : squash) - (l.h - l.peak) * scale;
    return { ...l, wide, tall: l.h * scale, bottom, slide: -furthest * drift };
  });
  const backTop = behind[0] ? area.height - behind[0].bottom - behind[0].tall : 0;
  const skyEnds = Math.max(0.01, (layers ? backTop : area.height - height - road) / Math.max(1, area.height));
  // Day and night are only drawn once they're wanted, and one fades into the other once all of it has loaded, so
  // you never see some of each. Opening it after dark, the day is never drawn at all.
  const [seen, setSeen] = useState({ day: !night || !hasNight, night: night && hasNight });
  if (hasNight && !(night ? seen.night : seen.day)) setSeen({ day: seen.day || !night, night: seen.night || night });
  const [loaded, setLoaded] = useState({ day: 0, night: 0 });
  const pictures = behind.length + 2;
  const allDay = !seen.day || loaded.day >= pictures;
  const allNight = !seen.night || loaded.night >= pictures;
  const showNight = night && hasNight ? allNight || !seen.day : seen.night && !allDay;
  const nightfall = useGlide(showNight ? 1 : 0, { duration: FADE_MS, easing: DUSK });
  const light: Light = {
    day: seen.day,
    night: seen.night,
    nightfall,
    onDay: () => setLoaded((n) => ({ ...n, day: n.day + 1 })),
    onNight: () => setLoaded((n) => ({ ...n, night: n.night + 1 })),
  };
  // how much sky there is above the furthest hills
  // the open sky: above the hills, or on a street painted once, above the painting and a little way into its own sky
  const clear = behind[0]
    ? area.height - behind[0].bottom - behind[0].tall + behind[0].peak * (behind[0].wide / behind[0].w)
    : area.height - height - road + district.roofs * k * 0.5;


  const status = (id: string) => {
    const missions = missionsAt(id);
    const done = missions.filter((m) => world.missions[m.id]).length;
    const ready = missions.filter((m) => !world.missions[m.id] && isReady(m, progress)).length;
    // the medals still to win in conversations you're ready for, and whether every medal there is won
    const won = missions.map((m) => medalsOf(missionModesDone(world.missions[m.id])));
    const open = missions.map((m, i) => (isReady(m, progress) || world.missions[m.id] ? won[i] : { silver: true, gold: true }));
    const silver = open.some((w) => !w.silver);
    const gold = open.some((w) => !w.gold);
    const allWon = missions.length > 0 && won.every((w) => w.silver && w.gold);
    return { total: missions.length, done, ready, silver, gold, allWon };
  };
  const total = places.reduce((n, p) => n + status(p.id).total, 0);
  const done = places.reduce((n, p) => n + status(p.id).done, 0);

  // it opens where your next conversation is: one you're ready for, or else the first you haven't done
  const nextUp = nextConversation(progress, world, ids);
  const nextMission = nextUp && forTime(nextUp, night);
  const next = nextMission?.locationId ?? places[0].id;

  const ready = area.height > 0;
  const at = useRef<number | null>(null);
  const name = district.id;
  const doorOf = (id: string) => {
    const p = places.find((q) => q.id === id) ?? places[0];
    return p.door ?? p.sign;
  };

  // you, on the street: where you were, or else outside your next conversation
  const person = (PERSON * district.view) / VIEW / closer;
  const [startX] = useState(() => Math.max(ENDS, Math.min(W - ENDS, standAt[district.id] ?? doorOf(next))));
  // walking brings the street along, keeping you a little behind the middle so you can see where you're going
  const cam = useRef({ at: 0, following: false });
  // walking off either end of the street takes you on to the next one
  const edge = useRef<(side: 'left' | 'right') => void>(() => {});
  const walk = useWalk({
    start: startX,
    person,
    min: ENDS,
    max: W - ENDS,
    onFrame: (atX, face, moving, dt) => {
      standAt[name] = atX;
      // near an end (a metre or so, a step or two), and walking towards it
      const near = ENDS + 0.6 * person;
      if (moving && atX <= near && face < 0) edge.current('left');
      if (moving && atX >= W - near && face > 0) edge.current('right');
      if (!moving || !area.width) {
        cam.current.following = false;
        return;
      }
      if (!cam.current.following) cam.current = { at: at.current ?? 0, following: true };
      const want = Math.max(0, Math.min(furthest, atX * k - area.width * (0.5 - face * 0.08)));
      const c = cam.current;
      c.at += (want - c.at) * (1 - Math.exp(-dt * 5));
      if (APPLE_TOUCH) {
        // Safari on an iPhone or iPad scrolls to whole pixels only, and says where it scrolled to a frame or so late:
        // the street jittered against you and the layers behind it. There the camera moves in whole pixels, and the
        // layers behind are told where it is in the same frame
        const to = Math.round(c.at);
        if (to !== Math.round(at.current ?? 0)) {
          scroller.current?.scrollTo({ x: to, animated: false });
          at.current = to;
          x.setValue(to);
        }
      } else if (Math.abs(c.at - (at.current ?? 0)) > 0.5) scroller.current?.scrollTo({ x: c.at, animated: false });
    },
  });
  const start = Math.min(furthest, Math.max(0, startX * k - area.width / 2));
  useEffect(() => {
    if (!ready || !focused) return;
    // hidden behind a place it can lose where it was scrolled to, so that's put back
    const to = Math.min(furthest, at.current ?? leftAt[name] ?? start);
    const frame = requestAnimationFrame(() => {
      scroller.current?.scrollTo({ x: to, animated: false });
      x.setValue(to);
      at.current = to;
    });
    return () => cancelAnimationFrame(frame);
    // only on opening the page or coming back to it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, focused]);

  // zooming in or out keeps you in the middle of the screen
  const zoomed = useRef(zoomBy);
  useEffect(() => {
    if (zoomed.current === zoomBy || !ready) return;
    zoomed.current = zoomBy;
    const to = Math.max(0, Math.min(furthest, (standAt[name] ?? startX) * k - area.width / 2));
    const frame = requestAnimationFrame(() => {
      scroller.current?.scrollTo({ x: to, animated: false });
      x.setValue(to);
      at.current = to;
    });
    return () => cancelAnimationFrame(frame);
  }, [zoomBy, ready, furthest, k, area.width, name, startX, x]);

  useEffect(() => {
    const id = x.addListener(({ value }) => {
      if (!focused) return;
      at.current = value;
      leftAt[name] = value;
    });
    return () => x.removeListener(id);
  }, [x, focused, name]);

  // looking along the street stops you walking
  const walking = useRef(walk);
  useEffect(() => {
    walking.current = walk;
  });

  // in a browser, swiping and dragging are done here: left to itself, the browser stops too soon after you let go.
  // The mouse wheel walks along the street too.
  useEffect(() => {
    // An iPhone or iPad scrolls sideways well by itself, and takes over any swipe that drifts up or down, which
    // stopped the street after a few millimetres: there, it's left to the phone
    if (Platform.OS !== 'web' || !ready || APPLE_TOUCH) return;
    const node = scroller.current?.getScrollableNode() as unknown as HTMLElement | undefined;
    if (!node) return;
    // sideways swipes come here; pinching and up and down stay the browser's
    const was = node.style.touchAction;
    node.style.touchAction = 'pan-y pinch-zoom';
    let from: { x: number; left: number; pointer: number } | null = null;
    let dragged = false;
    // the street glides to where the wheel or a flick sends it, instead of jumping there
    let to = 0;
    let now = 0;
    let last = 0;
    let settle = WHEEL_MS;
    let frame: number | null = null;
    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const glide = (t: number) => {
      // something else has scrolled it: leave it be
      if (Math.abs(node.scrollLeft - now) > 4) return stop();
      now += (to - now) * (1 - Math.exp(-Math.min(50, t - last) / settle));
      last = t;
      node.scrollLeft = now;
      frame = Math.abs(to - now) < 0.5 ? null : requestAnimationFrame(glide);
    };
    const send = (target: number, ms: number) => {
      settle = ms;
      to = Math.max(0, Math.min(node.scrollWidth - node.clientWidth, target));
      if (reduced) {
        node.scrollLeft = to;
      } else if (frame === null) {
        now = node.scrollLeft;
        last = performance.now();
        frame = requestAnimationFrame(glide);
      }
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      send((frame === null ? node.scrollLeft : to) + e.deltaY, WHEEL_MS);
      e.preventDefault();
    };
    let flick = { x: 0, t: 0, speed: 0 };
    const down = (e: PointerEvent) => {
      const gliding = frame !== null && Math.abs(to - now) > 12;
      stop();
      // a second finger is the start of a pinch
      if (!e.isPrimary || e.button !== 0) {
        from = null;
        return;
      }
      from = { x: e.clientX, left: node.scrollLeft, pointer: e.pointerId };
      flick = { x: e.clientX, t: performance.now(), speed: 0 };
      // touching it while it glides is to stop it, not to go inside somewhere
      dragged = gliding;
    };
    const move = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.pointer) return;
      const dx = e.clientX - from.x;
      // from where it starts to move, so it doesn't jump
      if (!dragged && Math.abs(dx) > 6) {
        dragged = true;
        walking.current.stop();
        from.x += Math.sign(dx) * 6;
      }
      if (dragged) node.scrollLeft = from.left - (e.clientX - from.x);
      const t = performance.now();
      if (t > flick.t) flick = { x: e.clientX, t, speed: flick.speed * 0.6 + ((e.clientX - flick.x) / (t - flick.t)) * 0.4 };
    };
    const up = (e: PointerEvent) => {
      if (from && e.pointerId !== from.pointer) return;
      // let go while it's moving and it carries on at that speed, slowing down gently
      if (from && dragged && !reduced && performance.now() - flick.t < 80 && Math.abs(flick.speed) > 0.04) send(node.scrollLeft - Math.max(-4, Math.min(4, flick.speed)) * GLIDE_MS, GLIDE_MS);
      from = null;
      // the click that ends a drag comes straight after this: any later one is a real tap
      setTimeout(() => {
        dragged = false;
      }, 90);
    };
    // letting go after a drag isn't a tap on the building under it
    const click = (e: MouseEvent) => {
      if (!dragged) return;
      dragged = false;
      e.stopPropagation();
      e.preventDefault();
    };
    const still = (e: Event) => e.preventDefault();
    node.addEventListener('wheel', wheel, { passive: false });
    node.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    node.addEventListener('click', click, true);
    node.addEventListener('dragstart', still);
    return () => {
      stop();
      node.removeEventListener('wheel', wheel);
      node.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      node.style.touchAction = was;
      node.removeEventListener('click', click, true);
      node.removeEventListener('dragstart', still);
    };
  }, [ready, reduced]);

  // going inside: you walk up to the building as it fades, and the room fades in
  const [zoom, setZoom] = useState({ x: 0, y: 0 });
  const [into] = useState(() => new Animated.Value(0));
  const going = useRef(false);
  const enter = (id: string, go: () => void) => {
    if (going.current) return;
    const p = places.find((q) => q.id === id);
    if (reduced || !p) return go();
    going.current = true;
    setZoom({ x: area.width / 2 - (p.sign * k - (at.current ?? 0)), y: area.height / 2 - (area.height - road - height + ((district.roofs + district.signs) / 2) * k) });
    Animated.timing(into, { toValue: 1, duration: 360, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE }).start(() => {
      going.current = false;
      go();
    });
  };
  useEffect(() => {
    // and back out again, standing at the door you went in at
    if (focused && walking.current.busy()) walking.current.stand(standAt[name] ?? startX);
    if (focused && !going.current) Animated.timing(into, { toValue: 0, duration: reduced ? 0 : 320, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }).start();
  }, [focused, into, reduced, name, startX]);
  // walking to the street next door: this one slides away, and that one comes in from the other side, at the end
  // you'd walk in at (-1 is off to the right, 1 off to the left)
  const [away] = useState(() => new Animated.Value(arriving?.id === district.id ? (arriving.from === 'right' ? -1 : 1) : 0));
  useEffect(() => {
    if (arriving?.id !== district.id) return;
    // facing along the street you've walked onto
    walking.current.stand(arriving.from === 'right' ? ENDS : W - ENDS, arriving.from === 'right' ? 1 : -1);
    arriving = null;
    Animated.timing(away, { toValue: 0, duration: reduced ? 0 : WALK_MS, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }).start();
  }, [away, district.id, reduced, W]);
  const walkTo = (to: string, side: 'left' | 'right') => {
    if (going.current) return;
    going.current = true;
    setOff(to, side);
    Animated.timing(away, { toValue: side === 'right' ? 1 : -1, duration: reduced ? 0 : WALK_MS, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE }).start(() => {
      going.current = false;
      onPick(to);
    });
  };
  // the districts either side, in the order they're numbered
  const here = DISTRICTS.indexOf(district);
  const ways = ([['left', DISTRICTS[here - 1]], ['right', DISTRICTS[here + 1]]] as const).filter((w): w is readonly ['left' | 'right', District] => !!w[1]);
  useEffect(() => {
    edge.current = (side) => {
      const way = ways.find(([s]) => s === side);
      if (!way || going.current) return;
      walk.stop();
      walkTo(way[1].id, side);
    };
  });
  // going into a building: you walk to its door and up to it first
  const viaDoor = (id: string, go: () => void) => {
    if (reduced) return enter(id, go);
    walk.door(doorOf(id), () => enter(id, go), !TURN_ONLY.has(id));
  };
  const open = (id: string) => {
    sounds.start();
    viaDoor(id, () => router.push({ pathname: '/place/[id]', params: { id } }));
  };

  // stopping someone walking by, to talk: they stop and turn to where you'll stand, you walk up beside them and turn
  // to them, and the conversation starts, on the pavement with them
  const canStop = (walker: string) => chatsWith(walker, district.id).length > 0;
  const stopToTalk = ({ walker, x: them }: Stopped) => {
    if (going.current || walk.busy()) return null;
    const chat = chatFor(walker, district.id, (id) => !!world.missions[id]);
    if (!chat) return null;
    const me = standAt[name] ?? startX;
    const side = me < them ? -1 : 1;
    const spot = Math.max(ENDS, Math.min(W - ENDS, them + side * 0.55 * person));
    sounds.start();
    walk.to(spot, () => {
      walk.stand(spot, side < 0 ? 1 : -1);
      setTimeout(() => router.push({ pathname: '/mission/[id]', params: { id: chat.id, mode: 'practice', from: 'street', walker } }), 400);
    });
    return spot;
  };

  // the people out on the street, standing by their own doors (or where their place says)
  const size = person / PERSON;
  const people = places
    .map((p) => ({ place: p, id: LOCATIONS.find((l) => l.id === p.id)?.characterId }))
    .filter((q): q is { place: DistrictPlace; id: string } => q.place.outside !== false && onStreet(q.id))
    .map(({ place: p, id }) => {
      const door = p.door ?? p.sign;
      const aside = 0.56 * person;
      const where = p.outside || {};
      const x = where.x ?? (door + aside < p.to - 10 ? door + aside : door - aside);
      return { id, x, feet: feetAt(district, x) - 22 * size + (where.down ?? 0) };
    });
  // after dark, how near a lamp or a lit window each spot along the street is
  const glow = useMemo(() => lightAlong(district, W), [district, W]);
  const stand = (q: (typeof people)[number]) => <Someone key={q.id} id={q.id} x={q.x} feet={q.feet} person={person} k={k} reduced={reduced} dusk={nightfall} lit={litAt(glow, q.x)} />;
  // the lamp posts, and how far down the street they stand
  const lamps = LAMP_POSTS[district.id];
  const lampFoot = lamps?.foot ?? 0;
  const [doors] = useState(() => places.map((p) => p.door ?? p.sign));
  // the street's own sounds, once you've touched it
  const sounds = useStreetSound(district.sound, focused);
  // on a computer: the arrow keys walk you along, and up takes you into the place you're in front of
  const keys = useRef({ open, walk, place: undefined as DistrictPlace | undefined, off: () => {} });
  useEffect(() => {
    keys.current = {
      open,
      walk,
      place: places.find((p) => walk.at >= p.from && walk.at < p.to),
      off: () => sounds.start(),
    };
  });
  useEffect(() => {
    if (Platform.OS !== 'web' || !focused) return;
    const down = (e: KeyboardEvent) => {
      const { walk: w, place, open: go } = keys.current;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        keys.current.off();
        w.hold(e.key === 'ArrowLeft' ? -1 : 1);
      }
      else if (e.key === 'ArrowUp' && place) go(place.id);
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keys.current.walk.hold(0);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [focused]);
  const tapPavement = (e: { nativeEvent: { locationX: number; pageX: number } }) => {
    // a browser says where the tap was on the page, not on the pavement: so from the street's left edge, and how far along it's scrolled
    const node = Platform.OS === 'web' ? (scroller.current?.getScrollableNode() as unknown as HTMLElement | undefined) : undefined;
    const x = node ? e.nativeEvent.pageX - node.getBoundingClientRect().left + node.scrollLeft : e.nativeEvent.locationX;
    sounds.start();
    walk.to(x / k);
  };
  const step = (by: number) => scroller.current?.scrollTo({ x: Math.min(furthest, Math.max(0, (at.current ?? 0) + by * area.width * 0.6)), animated: !reduced });
  const [onScroll] = useState(() => Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: NATIVE }));
  const skyActive = focused && !reduced;
  const living = ALIVE_STREETS[district.id];

  return (
    <View style={{ flex: 1 }}>
      <View style={[styles.header, wide && { paddingHorizontal: 0 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${district.name}, ${done} of ${total} conversations done. Choose a district`} onPress={() => setMenu(true)} style={({ pressed }) => [styles.bar, pressed && { opacity: 0.85 }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.barSmall}>District {DISTRICTS.indexOf(district) + 1} of {DISTRICTS.length} · {done}/{total} done</Text>
            <Text style={styles.barTitle} numberOfLines={1}>
              {district.name} {district.targetName}
            </Text>
          </View>
          <ChevronDownIcon size={20} color="#FFFFFF" />
        </Pressable>
        <LevelCorner showPercent={false} />
      </View>

      <View
        style={[styles.street, { backgroundColor: glassFor(colors.scheme).page }, wide && styles.column]}
        onLayout={(e) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          if (w && h) setArea({ width: w, height: h });
        }}
      >
        {ready && (
          <Animated.View style={{ flex: 1, opacity: Animated.multiply(into.interpolate({ inputRange: [0, 0.35, 1], outputRange: [1, 1, 0] }), away.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] })), transform: [{ translateX: away.interpolate({ inputRange: [-1, 0, 1], outputRange: [area.width * 0.3, 0, -area.width * 0.3] }) }, { translateX: into.interpolate({ inputRange: [0, 1], outputRange: [0, zoom.x * ZOOM] }) }, { translateY: into.interpolate({ inputRange: [0, 1], outputRange: [0, zoom.y * ZOOM] }) }, { scale: into.interpolate({ inputRange: [0, 1], outputRange: [1, ZOOM] }) }] }}>
            <Sky id="day" colors={layers ? layers.sky : [district.sky[0], district.sky[1]]} until={skyEnds} />
            {/* the night's fades in over the day's, along with the pictures */}
            {hasNight && (
              <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightfall }]}>
                <Sky id="night" colors={layers ? layers.night.sky : district.night!.sky} until={skyEnds} />
              </Animated.View>
            )}
            {behind.map((l, i) => (
              <Behind key={l.picture} layer={l} night={layers?.night.back[i]} light={light} scroll={x} furthest={furthest} active={focused && !reduced} />
            ))}
            {/* the night sky, above the hills and behind the street */}
            {seen.night && hasNight && clear > 120 && (
              <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(0, clear), overflow: 'hidden', opacity: nightfall }} aria-hidden>
                <Stars active={skyActive && night} width={area.width} height={clear * 0.92} />
                <View style={{ position: 'absolute', left: area.width * 0.2 - 55, top: clear * 0.36 - 55 }}>
                  <Crescent size={110} />
                </View>
                {!reduced && <ShootingStar active={skyActive && night} width={area.width} height={clear} />}
              </Animated.View>
            )}
            <Animated.ScrollView ref={scroller} horizontal scrollEventThrottle={1} onScroll={onScroll} onScrollBeginDrag={() => walk.stop()} showsHorizontalScrollIndicator={false} decelerationRate={0.998} style={{ flex: 1 }} contentContainerStyle={{ width: Math.floor(width), height: area.height, overflow: 'hidden' }}>
              <View style={{ position: 'absolute', left: 0, bottom: road, width, height }}>
                <Painting day={layers ? layers.front : district.picture} night={nightFront} light={light} style={StyleSheet.absoluteFill} />
                {/* more road: the picture's bottom edge, mirrored, just over the join */}
                <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: height - 1.5, width, height: road ? road + 2 : 0, overflow: 'hidden' }}>
                  <Painting day={district.picture} night={nightFront} light={light} style={{ position: 'absolute', left: 0, top: 0, width, height: height * 3, transform: [{ scaleY: -1 }] }} />
                </View>
                {/* its top edge melts into the sky above it */}
                {!layers && (
                  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: district.night ? nightfall.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : 1 }]}>
                    <StreetTop width={width} height={height} colors={[district.sky[1], district.sky[2]]} id="day" />
                  </Animated.View>
                )}
                {!layers && district.night && (
                  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: nightfall }]}>
                    <StreetTop width={width} height={height} colors={[district.night.sky[1], district.night.sky[2]]} id="night" />
                  </Animated.View>
                )}
                {living && skyActive && <StreetLife part="street" street={living} k={k} width={width} room={height + road} night={showNight} nightfall={nightfall} />}
                {/* the pavement and the road: tap to walk there */}
                <Pressable accessibilityLabel="Walk here" onPress={tapPavement} style={{ position: 'absolute', left: 0, top: district.roofs * k, width, height: height - district.roofs * k + road }} />
                {places.map((p) => (
                  <Place key={p.id} district={district} place={p} k={k} status={status(p.id)} next={p.id === next} nightfall={nightfall} onPress={() => open(p.id)} />
                ))}
                {/* everyone on the pavement, in front of the buildings and behind the signs over the road: whoever's
                    further up it than the lamp posts behind them, and whoever's nearer the road in front */}
                {people.filter((q) => q.feet < lampFoot).map(stand)}
                <PassersBy
                  W={W}
                  doors={doors}
                  feet={district.feet}
                  slope={district.slope}
                  person={person}
                  k={k}
                  active={skyActive}
                  dusk={nightfall}
                  light={glow}
                  behind={lampFoot}
                  canStop={canStop}
                  onStop={stopToTalk}
                  between={
                    <>
                      {lamps && <LampPosts day={lamps.day} night={lamps.night} nightfall={nightfall} />}
                      {people.filter((q) => q.feet >= lampFoot).map(stand)}
                    </>
                  }
                />
                <Walker walk={walk} k={k} feet={district.feet} slope={district.slope} person={person} dusk={nightfall} light={glow} />
                {/* the traffic, in front of everyone on the pavement */}
                {living && skyActive && <StreetLife part="traffic" street={living} k={k} width={width} room={height + road} night={showNight} nightfall={nightfall} />}
                {/* the way to the districts either side, hanging over the road in front of the traffic */}
                {ways.map(([side, d]) => (
                  <SignPost
                    key={side}
                    side={side}
                    english={(d.short ?? [d.name])[0]}
                    chinese={(d.short ?? [d.name, d.targetName])[1]}
                    to={d.name}
                    font={letterSize(district, k)}
                    edge={width}
                    middle={district.road * k}
                    nightfall={nightfall}
                    onPress={() => {
                      sounds.start();
                      walkTo(d.id, side);
                    }}
                  />
                ))}
              </View>
            </Animated.ScrollView>
            {/* high in the sky, staying put while the street goes by */}
            {area.height - road - height + district.roofs * k > 130 && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} aria-hidden>
              {/* the clouds stay all night, only dimmer; the birds go home */}
              <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightfall.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }) }]}>
                <Cloud active={skyActive} width={area.width} top={area.height * 0.04} size={130} ms={110000} start={0.5} />
              </Animated.View>
              {!reduced && (
                <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightfall.interpolate({ inputRange: [0, 0.6], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
                  <Birds active={skyActive && !showNight} width={area.width} top={area.height * 0.13} home />
                </Animated.View>
              )}
            </View>}
            {hasNight && <SkySwitch night={night} nightfall={nightfall} onPress={() => setNight(!night)} />}
            <Pressable accessibilityRole="button" accessibilityLabel="Zoom in" disabled={zoomBy >= ZOOMS[ZOOMS.length - 1]} onPress={() => zoomStep(1)} hitSlop={4} style={({ pressed }) => [styles.skySwitch, styles.zoom, zoomBy >= ZOOMS[ZOOMS.length - 1] && { opacity: 0.45 }, pressed && { opacity: 0.75 }]}>
              <Text style={styles.zoomText}>+</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Zoom out" disabled={zoomBy <= ZOOMS[0]} onPress={() => zoomStep(-1)} hitSlop={4} style={({ pressed }) => [styles.skySwitch, styles.zoom, { top: 64 }, zoomBy <= ZOOMS[0] && { opacity: 0.45 }, pressed && { opacity: 0.75 }]}>
              <Text style={styles.zoomText}>−</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={sounds.on ? 'Turn the street sounds off' : 'Turn the street sounds on'} onPress={sounds.toggle} hitSlop={4} style={({ pressed }) => [styles.skySwitch, hasNight && { top: 64 }, pressed && { opacity: 0.75 }]}>
              <Text style={styles.soundText}>{sounds.on ? '🔊' : '🔇'}</Text>
            </Pressable>
            {wide && furthest > 40 && (
              <>
                <Arrow side="left" label="Walk left" onPress={() => step(-1)} />
                <Arrow side="right" label="Walk right" onPress={() => step(1)} />
              </>
            )}
          </Animated.View>
        )}
      </View>

      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={styles.shade} accessibilityLabel="Close" onPress={() => setMenu(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Districts</Text>
            {DISTRICTS.map((m) => {
              const all = MISSIONS.filter((q) => m.places.some((p) => p.id === q.locationId));
              const ready = all.filter((q) => !world.missions[q.id] && isReady(q, progress)).length;
              return (
                <Pressable
                  key={m.id}
                  accessibilityRole="button"
                  onPress={() => {
                    setMenu(false);
                    onPick(m.id);
                  }}
                  style={[styles.row, m.id === district.id && { borderColor: colors.primary }]}
                >
                  <Text style={{ fontSize: 24 }}>{m.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>
                      {m.name} {m.targetName}
                    </Text>
                    <Text style={styles.rowSmall}>
                      {all.filter((q) => world.missions[q.id]).length} of {all.length} conversations done
                      {ready ? ` · ${ready} ready` : ''}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

interface Light {
  /** Whether each is drawn at all */
  day: boolean;
  night: boolean;
  /** 0 day … 1 night */
  nightfall: Animated.Value;
  onDay: () => void;
  onNight: () => void;
}

/** A picture by day, with the same picture by night fading in over it */
function Painting({ day, night, light, style }: { day: number; night?: number; light: Light; style: StyleProp<ViewStyle> }) {
  return (
    <View style={style}>
      {light.day && <Image source={day} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} onLoad={light.onDay} />}
      {light.night && night && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: light.nightfall }]}>
          <Image source={night} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} onLoad={light.onNight} />
        </Animated.View>
      )}
    </View>
  );
}

/** The lamp posts on their own, over the painting's, by day and after dark */
function LampPosts({ day, night, nightfall }: { day: number; night: number; nightfall: Animated.Value }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={day} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: nightfall }]}>
        <Image source={night} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
      </Animated.View>
    </View>
  );
}

/** The street picture's top edge, melting into the sky above it (for streets painted without layers) */
function StreetTop({ width, height, colors, id }: { width: number; height: number; colors: [string, string]; id: string }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: -1 }}>
      <Svg width={width} height={height * 0.2}>
        <Defs>
          <LinearGradient id={`street-top-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={colors[0]} stopOpacity={1} />
            <Stop offset={0.15} stopColor={colors[0]} stopOpacity={0.85} />
            <Stop offset={1} stopColor={colors[1]} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height * 0.2} fill={`url(#street-top-${id})`} />
      </Svg>
    </View>
  );
}

function Sky({ id, colors, until }: { id: string; colors: string[]; /** how far down it goes from the first colour to the second */ until: number }) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={`street-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={colors[0]} />
            <Stop offset={until} stopColor={colors[1]} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#street-sky-${id})`} />
      </Svg>
    </View>
  );
}

/** One layer of the background, gliding along behind the street: the further away, the longer it takes to settle */
function Behind({ layer: l, night, light, scroll, furthest, active }: { layer: { picture: number; wide: number; tall: number; bottom: number; slide: number; drift: number }; night?: number; light: Light; scroll: Animated.Value; furthest: number; active: boolean }) {
  const at = useTrailing(scroll, l.drift < 0.4 ? FAR_S : NEAR_S, furthest, active);
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, bottom: l.bottom, width: l.wide, height: l.tall }, web.layer, { transform: [{ translateX: at.interpolate({ inputRange: [0, Math.max(1, furthest)], outputRange: [0, l.slide], extrapolate: 'clamp' }) }] }]}>
      <Painting day={l.picture} night={night} light={light} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

/** A building you can tap, and its sign */
function Place({ district, place, k, status, next, nightfall, onPress }: { district: District; place: DistrictPlace; k: number; status: { total: number; done: number; ready: number; silver: boolean; gold: boolean; allWon: boolean }; next: boolean; nightfall: Animated.Value; onPress: () => void }) {
  const styles = useStyles();
  const [press] = useState(() => new Animated.Value(0));
  const loc = LOCATIONS.find((l) => l.id === place.id)!;
  const complete = status.total > 0 && status.done === status.total;
  const medals = [status.silver && 'silver', status.gold && 'gold'].filter(Boolean) as ('silver' | 'gold')[];
  const says = status.allWon ? 'Every medal won.' : medals.length ? `${medals.map((m) => (m === 'silver' ? 'Silver' : 'Gold')).join(' and ')} medals to win.` : complete ? 'All done.' : '';
  const to = (v: number) => Animated.timing(press, { toValue: v, duration: 110, useNativeDriver: NATIVE }).start();
  // a painted sign on the building, always big enough to read
  const art = SIGNS[place.id];
  const letters = letterSize(district, k);
  const [english, chinese] = loc.sign ?? art.says ?? [loc.name, loc.targetName];
  const size = signSize(art, english, chinese, letters);
  const { w: sw, h: sh } = size;
  // kept on the street on the smallest phones, where signs are widest for their buildings
  const bx = Math.min((place.board.x - place.from) * k + (art.arm ? sw / 2 + ARM * letters : 0), (district.w - place.from) * k - sw / 2 - 4);
  const by = (place.board.y - district.roofs) * k;
  const waiting = next && !complete;
  // only the sign takes you in: the rest of the building is street, to walk along and tap people on
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: place.from * k, top: district.roofs * k, width: (place.to - place.from) * k, height: (district.signs - district.roofs) * k }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${loc.name}. ${says} Tap to go inside.`}
        onPress={onPress}
        onPressIn={() => to(1)}
        onPressOut={() => to(0)}
        hitSlop={10}
        style={{ position: 'absolute', left: bx - sw / 2, top: by - sh / 2, width: sw, height: sh }}
      >
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: sw, height: sh, transform: [{ scale: press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.95] }) }] }}>
        <SignBoard art={art} english={english} chinese={chinese} font={letters} {...size} nightfall={nightfall} next={waiting} />
        {/* the medals waiting inside (for conversations you're ready for), or a gold star once every one is won */}
        {medals.length > 0 ? (
          <View style={[styles.medals, { top: -Math.round(letters * 1.45) }]}>
            {medals.map((m) => (
              <Medal key={m} kind={m} won size={Math.round(letters * 1.45)} />
            ))}
          </View>
        ) : (
          status.allWon && (
            <View style={[styles.count, { backgroundColor: '#E5A417', top: -18, right: -12 }]}>
              <Text style={styles.countText}>★</Text>
            </View>
          )
        )}
      </Animated.View>
      </Pressable>
      {/* a lantern's lit under it once you've had every conversation there */}
      {complete && <Lantern x={bx - sw / 2 + 4} y={by + sh / 2 + 8} size={letters > 13 ? 30 : 24} />}
    </View>
  );
}

/** A paper lantern, and the glow around it */
function Lantern({ x, y, size }: { x: number; y: number; size: number }) {
  const id = `lantern-${useId().replace(/:/g, '')}`;
  const glow = size * 4;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - glow / 2, top: y - glow / 2, width: glow, height: glow }} aria-hidden>
      <Svg width={glow} height={glow} viewBox="0 0 120 120">
        <Defs>
          <RadialGradient id={id} gradientUnits="userSpaceOnUse" cx={60} cy={60} r={60}>
            <Stop offset={0} stopColor="#FFF3C4" stopOpacity={1} />
            <Stop offset={0.3} stopColor="#FFE29A" stopOpacity={0.9} />
            <Stop offset={0.58} stopColor="#FFC766" stopOpacity={0.45} />
            <Stop offset={1} stopColor="#FFB451" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={60} cy={60} r={60} fill={`url(#${id})`} />
        <Path d="M60 38v6M60 76v12" stroke="#8C2A1C" strokeWidth={2.4} strokeLinecap="round" />
        <Rect x={52} y={43} width={16} height={5} rx={2} fill="#E5A417" />
        <Rect x={43} y={47} width={34} height={26} rx={13} fill="#F0563A" />
        <Path d="M52 47.500q-5 12.500 0 25M60 47v26M68 47.500q5 12.500 0 25" stroke="#FF9A6B" strokeWidth={1.6} fill="none" />
        <Rect x={52} y={72} width={16} height={5} rx={2} fill="#E5A417" />
      </Svg>
    </View>
  );
}

function Arrow({ side, label, onPress }: { side: 'left' | 'right'; label: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.arrow, { [side]: 16 }, pressed && { opacity: 0.8 }]}>
      <Text style={styles.arrowText}>{side === 'left' ? '‹' : '›'}</Text>
    </Pressable>
  );
}

// kept on its own layer, so the graphics card can slide it without redrawing it
const web = { layer: (Platform.OS === 'web' ? { willChange: 'transform' } : {}) as object };

/** Shows the street by day or by night. It starts off as it is outside. */
function SkySwitch({ night, nightfall, onPress }: { night: boolean; nightfall: Animated.Value; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={night ? 'See it by day' : 'See it at night'} onPress={onPress} hitSlop={4} style={({ pressed }) => [styles.skySwitch, pressed && { opacity: 0.75 }]}>
      {/* one turns into the other as the sky does */}
      <Animated.View style={{ position: 'absolute', opacity: nightfall, transform: [{ rotate: nightfall.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) }, { scale: nightfall.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={4.6} fill="#E5A417" />
          <Path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="#E5A417" strokeWidth={2} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
      <Animated.View style={{ position: 'absolute', opacity: nightfall.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: [{ rotate: nightfall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '70deg'] }) }, { scale: nightfall.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }) }] }}>
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path d="M20 14.6A8.4 8.4 0 0 1 9.4 4 8.4 8.4 0 1 0 20 14.6Z" fill="#33477A" />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 2, paddingBottom: 8 },
    bar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#0E7C74', borderRadius: radius.lg, paddingVertical: 9, paddingHorizontal: 16 },
    barSmall: { fontSize: 13, lineHeight: 17, fontWeight: '600', color: '#FFFFFF' },
    barTitle: { fontSize: 16, lineHeight: 21, fontWeight: '800', color: '#FFFFFF' },
    street: { flex: 1, overflow: 'hidden' },
    column: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    count: { position: 'absolute', right: -9, top: -12, minWidth: 21, height: 21, borderRadius: 12, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#C8551B', borderWidth: 2, borderColor: '#FDF6E9' },
    countText: { fontSize: 12, lineHeight: 16, fontWeight: '800', color: '#FFFFFF' },
    medals: { position: 'absolute', right: -12, flexDirection: 'row', gap: 1, paddingHorizontal: 4, paddingTop: 2, paddingBottom: 3, borderRadius: 999, backgroundColor: '#FDF6E9', borderWidth: 1.5, borderColor: 'rgba(14,124,116,0.3)', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
    dock: { position: 'absolute', left: 0, right: 0, bottom: 10, paddingHorizontal: 10, alignItems: 'center' },
    card: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', maxWidth: 520, paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.lg, backgroundColor: '#FFFBF3', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 4 },
    cardSmall: { fontSize: 13, lineHeight: 17, fontWeight: '600', color: '#4C636A' },
    go: { borderRadius: 999, paddingVertical: 9, paddingHorizontal: 16 },
    goText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
    soundText: { fontSize: 19 },
    zoom: { right: undefined, left: 12 },
    zoomText: { fontSize: 28, lineHeight: 30, fontWeight: '700', color: '#0E7C74' },
    talk: { flexDirection: 'column', alignItems: 'stretch', gap: 2 },
    talkTop: { flexDirection: 'row', alignItems: 'center' },
    talkLine: { fontSize: 24, lineHeight: 32, fontWeight: '700', color: '#12303A' },
    talkRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
    again: { borderRadius: 999, paddingVertical: 9, paddingHorizontal: 16, backgroundColor: '#EAF1EF' },
    againText: { fontSize: 15, fontWeight: '800', color: '#0E7C74' },
    goIn: { flex: 1, alignItems: 'center' },
    skySwitch: { position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFBF3', shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
    arrow: { position: 'absolute', top: '45%', width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFBF3', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
    arrowText: { fontSize: 30, lineHeight: 34, fontWeight: '700', color: '#0E7C74' },
    shade: { flex: 1, backgroundColor: 'rgba(8,20,26,0.5)', justifyContent: 'flex-end', alignItems: 'center' },
    sheet: { width: '100%', maxWidth: 640, backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32, gap: 10 },
    sheetTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card },
    rowTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
    rowSmall: { fontSize: 13, color: colors.muted },
  }),
);
