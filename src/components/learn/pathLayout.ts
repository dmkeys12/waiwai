import type { Lesson, Unit } from '@/content/types';

/** Where everything on a section's lesson path goes, worked out up front so the page can scroll straight to a lesson. */

/** A unit's sign, with its guide standing up out of the top */
export const SIGN_HEIGHT = 108;
/** Room for a guide's head above the sign's panel */
export const SIGN_HEAD = 26;
/** From one lesson's middle to the next */
export const STEP = 114;

/** From a unit's sign to the middle of its first lesson */
export const FIRST_GAP = 80;

const TOP = 24;

export interface Stop {
  lesson: Lesson;
  unit: Unit;
  /** On the right of the path (its name is then on the left) */
  right: boolean;
  x: number;
  y: number;
  /** The first of its unit: no line from the one before */
  first: boolean;
}

export interface PathLayout {
  signs: { unit: Unit; y: number }[];
  stops: Stop[];
  /** Where the section's end (challenges, next section) starts */
  end: number;
}

export function pathLayout(units: Unit[], width: number): PathLayout {
  const signs: PathLayout['signs'] = [];
  const stops: Stop[] = [];
  let y = TOP;
  for (const unit of units) {
    signs.push({ unit, y });
    y += SIGN_HEIGHT + FIRST_GAP;
    unit.lessons.forEach((lesson, i) => {
      const right = i % 2 === 1;
      stops.push({ lesson, unit, right, x: width * (right ? 0.72 : 0.28), y, first: i === 0 });
      y += STEP;
    });
    y += 6;
  }
  return { signs, stops, end: y - 20 };
}

/** The curve from one lesson down to the next */
export function curve(a: Stop, b: Stop): string {
  const mid = (a.y + b.y) / 2;
  return `M${a.x} ${a.y} C${a.x} ${mid + 18} ${b.x} ${mid - 18} ${b.x} ${b.y}`;
}
