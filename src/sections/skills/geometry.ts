/**
 * geometry.ts
 *
 * Numbers and helpers of the solar-system drawing (ported from the mockup's solar-system.js): the
 * 1180×640 canvas, the sun's and the stage's centres, a percentage, where each moon sits on its ring
 * (two arcs, right and left of the planet), and spread(): the drawing stretched to the screen's
 * width, its orbits opened so the planets fill it.
 */
export const W = 1180;
export const H = 640;
export const SUN: [number, number] = [40, 320];
export const CENTRE: [number, number] = [650, 290];

const RIGHT = 80; // room right of the outermost planet
export const PUSH = 50; // every orbit starts this much further out, so the inner planet clears the sun's glow

export interface Spot { x: number; y: number; orbit: number }
export interface Layout { span: number; centre: [number, number]; spots: Spot[] }

/**
 * The drawing `span` units wide (at least W): every orbit starts PUSH units further out and grows by
 * the same factor so the outermost planet keeps RIGHT units from the edge; each planet keeps its height and moves right along its
 * own, larger circle. The stage centre stays 60 units right of the middle.
 */
export function spread(span: number, groups: { orbit: number; angle: number }[]): Layout {
  const grow = Math.max(1, (span - SUN[0] - RIGHT - PUSH) / (W - SUN[0] - RIGHT - PUSH));
  const spots = groups.map(({ orbit, angle }) => {
    const dy = Math.sin(angle * Math.PI / 180) * orbit, r = orbit * grow + PUSH;
    return { x: SUN[0] + Math.sqrt(r * r - dy * dy), y: SUN[1] + dy, orbit: r };
  });
  return { span, centre: [span / 2 + CENTRE[0] - W / 2, CENTRE[1]], spots };
}

export const pct = (v: number, of: number): string => (v / of * 100).toFixed(2) + '%';

export interface MoonSpot { x: number; y: number; side: 'r' | 'l' }

/** Moons sit on two arcs, right and left, so every label has room and none lands on the title. */
export function moonSpot(i: number, n: number): MoonSpot {
  const right = Math.ceil(n / 2), onRight = i < right, k = onRight ? i : i - right, m = onRight ? right : n - right;
  const spread = m > 3 ? 62 : 54;
  const deg = (onRight ? 0 : 180) + (m === 1 ? 0 : -spread + k * 2 * spread / (m - 1)) * (onRight ? 1 : -1);
  return { x: Math.cos(deg * Math.PI / 180) * 300, y: Math.sin(deg * Math.PI / 180) * 185, side: onRight ? 'r' : 'l' };
}
