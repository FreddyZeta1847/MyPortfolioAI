/**
 * spots.ts
 *
 * Where Pod may stand, as plain geometry (no DOM here, see page.ts for the measuring). He has few
 * places, one on each ledge (a title, a planet, a galaxy); freeSpots() keeps those where his box touches
 * nothing one reads or clicks. nearest() and another() choose among them. Coordinates are the window's;
 * a spot is the middle of Pod's feet.
 */
import type { Point } from './jump';

export interface Box { left: number; top: number; right: number; bottom: number }
export interface Size { w: number; h: number }

const AIR = 6; // room kept around Pod
const TOUCH = -4; // on his own places his antenna may brush what is above

export const boxAt = (s: Point, { w, h }: Size): Box => ({ left: s.x - w / 2, top: s.y - h, right: s.x + w / 2, bottom: s.y });

/** The shared area of two boxes, 0 when they do not touch. */
export function overlap(a: Box, b: Box): number {
  return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
}

const inside = (b: Box, view: Box): boolean => b.left >= view.left && b.right <= view.right && b.top >= view.top && b.bottom <= view.bottom;

/** How much of what is there Pod would cover at this spot, with `air` around him (negative: a light touch is fine). */
export function covered(spot: Point, size: Size, busy: Box[], air = AIR): number {
  const b = boxAt(spot, size);
  const wide = { left: b.left - air, top: b.top - air, right: b.right + air, bottom: b.bottom + Math.min(air, 0) };
  return busy.reduce((sum, o) => sum + overlap(wide, o), 0);
}

export const isFree = (spot: Point, size: Size, view: Box, busy: Box[], air = AIR): boolean =>
  inside(boxAt(spot, size), view) && covered(spot, size, busy, air) === 0;

const onLedge = (l: Box): Point => ({ x: (l.left + l.right) / 2, y: l.top - 1 });

/** The places he may stand on now: none, when all are out of view or taken. */
export const freeSpots = (view: Box, ledges: Box[], busy: Box[], size: Size): Point[] =>
  ledges.map(onLedge).filter((s) => isFree(s, size, view, busy, TOUCH));

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const nearest = (spots: Point[], from: Point): Point | null =>
  spots.reduce<Point | null>((best, s) => (!best || distance(s, from) < distance(best, from) ? s : best), null);

/** Another ledge than the one he is on, if there is one. */
export function another(spots: Point[], from: Point, random: () => number): Point | null {
  const others = spots.filter((s) => distance(s, from) > 120);
  return others[Math.floor(random() * others.length)] ?? null;
}
