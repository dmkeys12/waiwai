import { useIsFocused } from 'expo-router';
import { ComponentProps, Ref } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { IconArt } from '@/components/IconArt';
import { BubbleIcon, PinIcon } from '@/components/LineIcons';
import { EASE_POP, useGlide } from '@/components/motion';
import { useLoop, useReducedMotion } from '@/features/world/components/anim';
import { makeStyles, useColors } from '@/state/theme';
import type { Stop } from './pathLayout';

const SIZE = 88;
const SIZE_NEXT = 104;
const BORDER = 4;
const MUTED = '#4C636A';
const LOCKED = '#DFE8E8';

/**
 * A lesson on the path: its picture in a circle, with its name beside it on the roomier side. The ring shows
 * its state: teal when done, gold for conversation challenges, pale grey-blue for the ones ahead. Left part-way, the
 * ring is the progress bar, filling clockwise. The next lesson is bigger, glows, and has the page's one button.
 */
export function LessonStop({
  stop,
  width,
  done,
  unlocked,
  next,
  session,
  unlocks,
  onPress,
}: {
  stop: Stop;
  /** The path's width */
  width: number;
  done: boolean;
  unlocked: boolean;
  next: boolean;
  /** Left part-way through: how far */
  session: { index: number; total: number } | null;
  /** What finishing it opens up in World and Chat, each shown as just an icon (screen readers hear it all) */
  unlocks: { world: string; chat: string };
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const { lesson, x, y, right } = stop;
  const sub = lesson.isReview ? 'Conversation' : `${lesson.newWords.length} new word${lesson.newWords.length === 1 ? '' : 's'}`;
  const milestone = !!lesson.isReview;
  const partway = session && !done && unlocked ? session.index / session.total : null;
  const size = next ? SIZE_NEXT : SIZE;
  // gold is only ever the next lesson or a conversation
  const gold = milestone || next;
  const ring = !unlocked ? (milestone ? '#B59A52' : '#9DB0B9') : partway !== null ? (gold ? '#DDC27C' : '#8FA9BA') : gold ? colors.gold : done ? colors.primary : '#8FA9BA';
  const opens = [unlocks.world, unlocks.chat].filter(Boolean).join(' and ');
  // not on a locked lesson, where they'd sit beside the padlock
  const icons = done || !unlocked ? 0 : (unlocks.world ? 1 : 0) + (unlocks.chat ? 1 : 0);
  const room = size / 2 + 16;
  const labelWidth = Math.min(width * 0.72 - room - 16, 210);
  const title = balance(lesson.title, labelWidth - 28 - icons * 22);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${lesson.title}, ${sub}${done ? ', done' : next ? ', next lesson' : ''}${unlocked ? '' : ', locked'}${session ? `, in progress, ${session.index} of ${session.total} done` : ''}${opens ? `, unlocks ${opens}` : ''}`}
      disabled={!unlocked}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { top: y - SIZE_NEXT / 2 }, pressed && { opacity: 0.92, transform: [{ scale: 0.97 }] }]}
    >
      <View style={{ position: 'absolute', left: x - size / 2, top: (SIZE_NEXT - size) / 2, width: size, height: size }}>
        {next && <Halo size={size} />}
        <View style={[styles.circle, { borderRadius: size / 2, borderColor: ring }, next && { backgroundColor: '#FFF8E2' }, !unlocked && { backgroundColor: '#E4ECEF' }]}>
          {lesson.icon ? (
            <IconArt id={lesson.id} emoji={lesson.icon} size={next ? 51 : 42} opacity={unlocked ? 1 : 0.5} />
          ) : (
            <Text style={styles.glyph}>{milestone ? '話' : '字'}</Text>
          )}
        </View>
        {partway !== null && <ProgressRing value={partway} size={size} color={gold ? colors.gold : colors.primary} />}
        {!unlocked ? (
          <View style={[styles.tag, styles.tagLocked]}>
            <LockIcon />
          </View>
        ) : next ? (
          // on the circle's bottom edge, so it's in the same place on either side of the path and the name stays level
          <View style={styles.startSpot}>
            <View style={styles.start}>
              <Text style={styles.startText}>{session ? 'Continue' : 'Start'}</Text>
            </View>
          </View>
        ) : (
          <DoneTick done={done} />
        )}
      </View>
      <View pointerEvents="none" style={[styles.side, right ? { right: width - x + room, alignItems: 'flex-end' } : { left: x + room, alignItems: 'flex-start' }, { maxWidth: labelWidth }]}>
        <View style={[styles.label, !unlocked && { backgroundColor: LOCKED }]}>
          <View style={{ flexShrink: 1 }}>
            <Text style={[styles.title, !unlocked && { color: '#3C5259' }]}>{title}</Text>
            {/* only the next lesson says more than its name */}
            {next && <Text style={styles.sub}>{sub}</Text>}
          </View>
          {icons > 0 && !!unlocks.world && <PinIcon color={MUTED} />}
          {icons > 0 && !!unlocks.chat && <BubbleIcon color={MUTED} />}
        </View>
      </View>
    </Pressable>
  );
}

/**
 * A name too long for one line is split in two near its middle, so its bubble fits round it (left to wrap by
 * itself, the bubble keeps its full width). The width is a rough guess, which is all it needs.
 */
function balance(title: string, room: number): string {
  if (title.length * 8.1 <= room) return title;
  const spaces = [...title].flatMap((c, i) => (c === ' ' ? [i] : []));
  if (!spaces.length) return title;
  const at = spaces.reduce((best, i) => (Math.abs(i - title.length / 2) < Math.abs(best - title.length / 2) ? i : best));
  return `${title.slice(0, at)}\n${title.slice(at + 1)}`;
}

/** The soft gold ring breathing around the next lesson */
function Halo({ size }: { size: number }) {
  const reduced = useReducedMotion();
  const focused = useIsFocused();
  const breath = useLoop(2200, !reduced && focused);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: -10,
        left: -10,
        width: size + 20,
        height: size + 20,
        borderRadius: size / 2 + 10,
        borderWidth: 5,
        borderColor: '#F7C548',
        opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.75, 0.3] }),
        transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }],
      }}
    />
  );
}

/** The ✓ on a finished lesson: it pops in when you come back to Learn after finishing it */
function DoneTick({ done }: { done: boolean }) {
  const styles = useStyles();
  const pop = useGlide(done ? 1 : 0, { focusGated: true, delay: 450, duration: 380, easing: EASE_POP });
  return (
    <Animated.View pointerEvents="none" style={[styles.tag, { opacity: pop.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ scale: pop }] }]}>
      <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
        <Path d="M5 12.5l4.5 4.5L19 7.5" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

function LockIcon() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Rect x={4.5} y={10.5} width={15} height={10} rx={2.5} fill="#FFFFFF" />
      <Path d="M8 11V7.5a4 4 0 0 1 8 0V11" stroke="#FFFFFF" strokeWidth={2.6} />
    </Svg>
  );
}

/** A circle that can be animated. Animated adds a `collapsable` prop, which would end up as a stray attribute on the page on web. */
function PlainCircle({ collapsable: _, ...props }: ComponentProps<typeof Circle> & { collapsable?: boolean; ref?: Ref<Circle> }) {
  return <Circle {...props} />;
}
const AnimatedCircle = Animated.createAnimatedComponent(PlainCircle);

/** A lesson left part-way: its ring fills clockwise from the top. It sweeps forward when you come back to Learn. */
function ProgressRing({ value, size, color }: { value: number; size: number; color: string }) {
  const r = (size - BORDER) / 2;
  const length = 2 * Math.PI * r;
  const fill = useGlide(Math.max(0.03, Math.min(1, value)), { focusGated: true, delay: 250, duration: 600 });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={BORDER}
          strokeLinecap="round"
          strokeDasharray={`${length} ${length}`}
          strokeDashoffset={fill.interpolate({ inputRange: [0, 1], outputRange: [length, 0] })}
        />
      </Svg>
    </View>
  );
}

const useStyles = makeStyles((colors) =>
  StyleSheet.create({
    row: { position: 'absolute', left: 0, right: 0, height: SIZE_NEXT },
    circle: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: BORDER,
      backgroundColor: '#F1F6F3',
      // a thin white edge outside the ring, so it stands out on any sky, and a soft shadow under it
      boxShadow: '0px 0px 0px 2.5px rgba(255, 255, 255, 0.92), 0px 6px 14px rgba(6, 28, 34, 0.42)',
    },
    glyph: { fontSize: 36, lineHeight: 44, color: MUTED, fontWeight: '900' },
    tag: {
      position: 'absolute',
      right: -6,
      bottom: -4,
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 3,
      borderColor: '#FFFFFF',
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tagLocked: { backgroundColor: '#33494F', borderColor: '#A9BAC1' },
    side: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' },
    label: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      backgroundColor: colors.bg,
      borderRadius: 14,
      paddingVertical: 7,
      paddingHorizontal: 13,
      boxShadow: '0px 4px 12px rgba(4, 20, 28, 0.38)',
    },
    title: { fontSize: 16, lineHeight: 20, fontWeight: '700', color: colors.text },
    sub: { fontSize: 13, lineHeight: 17, color: MUTED },
    startSpot: { position: 'absolute', left: -20, right: -20, bottom: -16, alignItems: 'center' },
    start: { backgroundColor: '#F7C548', borderRadius: 16, borderWidth: 3, borderColor: '#FFFFFF', paddingVertical: 4, paddingHorizontal: 15 },
    startText: { fontSize: 15, lineHeight: 19, fontWeight: '800', color: '#3B2A00' },
  }),
);
