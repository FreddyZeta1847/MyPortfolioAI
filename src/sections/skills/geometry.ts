/**
 * geometry.ts
 *
 * Numbers and helpers of the solar-system drawing (ported from the mockup's solar-system.js): the
 * 1180×640 canvas, the sun's and the stage's centres, a point on an orbit, a percentage, and where
 * each moon sits on its ring (two arcs, right and left of the planet).
 */
export const W = 1180;
export const H = 640;
export const SUN: [number, number] = [40, 320];
export const CENTRE: [number, number] = [650, 290];

/** A point on the orbit of radius `orbit` at `deg` degrees from the sun. */
export const at = (orbit: number, deg: number): [number, number] =>
  [SUN[0] + Math.cos(deg * Math.PI / 180) * orbit, SUN[1] + Math.sin(deg * Math.PI / 180) * orbit];

export const pct = (v: number, of: number): string => (v / of * 100).toFixed(2) + '%';

export interface MoonSpot { x: number; y: number; side: 'r' | 'l' }

/** Moons sit on two arcs, right and left, so every label has room and none lands on the title. */
export function moonSpot(i: number, n: number): MoonSpot {
  const right = Math.ceil(n / 2), onRight = i < right, k = onRight ? i : i - right, m = onRight ? right : n - right;
  const spread = m > 3 ? 62 : 54;
  const deg = (onRight ? 0 : 180) + (m === 1 ? 0 : -spread + k * 2 * spread / (m - 1)) * (onRight ? 1 : -1);
  return { x: Math.cos(deg * Math.PI / 180) * 300, y: Math.sin(deg * Math.PI / 180) * 185, side: onRight ? 'r' : 'l' };
}
