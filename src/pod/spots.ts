/**
 * spots.ts
 *
 * Where Pod may stand, as plain geometry (no DOM here, see page.ts for the measuring): freeSpots()
 * tries the top edge of every ledge (a title, a pill, a planet) and a loose grid of open sky, and keeps
 * the places where Pod's box touches nothing one reads or clicks; pickSpot() chooses the next one,
 * not too near, not too far, not where it has just been. Coordinates are the window's; a spot is the
 * middle of Pod's feet.
 */
export interface Box { left: number; top: number; right: number; bottom: number }
export interface Spot { x: number; y: number; ledge: boolean }
export interface Size { w: number; h: number }

const AIR = 6; // room kept around Pod
const LEDGE_CHANCE = 0.6;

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

export const isFree = (spot: { x: number; y: number }, size: Size, view: Box, busy: Box[]): boolean =>
  inside(boxAt(spot, size), view) && covered(spot, size, busy) === 0;

function candidates(view: Box, ledges: Box[], size: Size): Spot[] {
  const spots: Spot[] = [];
  for (const l of ledges) {
    const span = l.right - l.left;
    for (const at of span > size.w * 2 ? [0.08, 0.35, 0.65, 0.92] : [0.5]) spots.push({ x: l.left + span * at, y: l.top - 1, ledge: true });
  }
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

/** Every free spot; on a page with no room at all, the one that covers least. */
export function freeSpots(view: Box, ledges: Box[], busy: Box[], size: Size): Spot[] {
  const all = candidates(view, ledges, size).filter((s) => inside(boxAt(s, size), view));
  const free = all.filter((s) => covered(s, size, busy) === 0);
  if (free.length || !all.length) return free;
  return [all.reduce((best, s) => (covered(s, size, busy) < covered(best, size, busy) ? s : best))];
}

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** The next spot: more often a ledge than open sky, sooner a near one; `recent` places are left alone if possible. */
export function pickSpot(spots: Spot[], from: { x: number; y: number }, recent: { x: number; y: number }[], random: () => number): Spot | null {
  const fresh = spots.filter((s) => distance(s, from) > 120 && recent.every((r) => distance(s, r) > 90));
  const all = fresh.length ? fresh : spots;
  const ledges = all.filter((s) => s.ledge);
  const pool = ledges.length && random() < LEDGE_CHANCE ? ledges : all;
  const weights = pool.map((s) => (distance(s, from) < 620 ? 2 : 1));
  let left = random() * weights.reduce((a, b) => a + b, 0);
  return pool.find((_s, i) => (left -= weights[i]) < 0) ?? pool[pool.length - 1] ?? null;
}
