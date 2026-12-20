/**
 * spots.ts
 *
 * Where Pod may stand, as plain geometry (no DOM here, see page.ts for the measuring). He has few
 * places: one on each ledge (a title, a planet, a galaxy), or else the two sides of the window, or else any open
 * sky; freeSpots() keeps those where his box touches nothing one reads or clicks. nearest() and
 * another() choose among them. Coordinates are the window's; a spot is the middle of Pod's feet.
 */
export interface Box { left: number; top: number; right: number; bottom: number }
export interface Spot { x: number; y: number; ledge: boolean }
export interface Size { w: number; h: number }

const AIR = 6; // room kept around Pod
const TOUCH = -4; // on his own places his antenna may brush what is above

export const boxAt = (s: { x: number; y: number }, { w, h }: Size): Box => ({ left: s.x - w / 2, top: s.y - h, right: s.x + w / 2, bottom: s.y });

/** The shared area of two boxes, 0 when they do not touch. */
export function overlap(a: Box, b: Box): number {
  return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
}

const inside = (b: Box, view: Box): boolean => b.left >= view.left && b.right <= view.right && b.top >= view.top && b.bottom <= view.bottom;

/** How much of what is there Pod would cover at this spot, with `air` around him (negative: a light touch is fine). */
export function covered(spot: { x: number; y: number }, size: Size, busy: Box[], air = AIR): number {
  const b = boxAt(spot, size);
  const wide = { left: b.left - air, top: b.top - air, right: b.right + air, bottom: b.bottom + Math.min(air, 0) };
  return busy.reduce((sum, o) => sum + overlap(wide, o), 0);
}

export const isFree = (spot: { x: number; y: number }, size: Size, view: Box, busy: Box[], air = AIR): boolean =>
  inside(boxAt(spot, size), view) && covered(spot, size, busy, air) === 0;

const onLedge = (l: Box): Spot => ({ x: (l.left + l.right) / 2, y: l.top - 1, ledge: true });

/** Half way up the window, at its left and right edge. */
export const sideSpots = (view: Box, { w, h }: Size): Spot[] =>
  [view.left + w / 2 + AIR, view.right - w / 2 - AIR].map((x) => ({ x, y: (view.top + h + view.bottom) / 2, ledge: false }));

function openSky(view: Box, size: Size): Spot[] {
  const spots: Spot[] = [];
  const cols = Math.max(4, Math.floor((view.right - view.left) / 110)), rows = Math.max(4, Math.floor((view.bottom - view.top) / 110));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      spots.push({
        x: view.left + size.w / 2 + ((view.right - view.left - size.w) * (c + (r % 2) / 2)) / cols,
        y: view.top + size.h + ((view.bottom - view.top - size.h) * r) / (rows - 1), ledge: false,
      });
    }
  }
  return spots;
}

/** The free places of the best kind there is; on a page with no room at all, the one that covers least. */
export function freeSpots(view: Box, ledges: Box[], busy: Box[], size: Size): Spot[] {
  const sky = openSky(view, size).filter((s) => inside(boxAt(s, size), view));
  for (const kind of [ledges.map(onLedge), sideSpots(view, size), sky]) {
    const free = kind.filter((s) => isFree(s, size, view, busy, s.ledge ? TOUCH : AIR));
    if (free.length) return free;
  }
  return sky.length ? [sky.reduce((best, s) => (covered(s, size, busy) < covered(best, size, busy) ? s : best))] : [];
}

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

export const nearest = (spots: Spot[], from: { x: number; y: number }): Spot | null =>
  spots.reduce<Spot | null>((best, s) => (!best || distance(s, from) < distance(best, from) ? s : best), null);

/** Another ledge than the one he is on, if there is one. */
export function another(spots: Spot[], from: { x: number; y: number }, random: () => number): Spot | null {
  const others = spots.filter((s) => s.ledge && distance(s, from) > 120);
  return others[Math.floor(random() * others.length)] ?? null;
}
