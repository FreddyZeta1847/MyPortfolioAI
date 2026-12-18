/**
 * moons.ts
 *
 * Pure maths of the technologies that orbit a project galaxy as moons: where a moon sits on the
 * galaxy's tilted, turned orbit (relative to its centre), and how wide the orbit may be so every
 * moon stays inside the screen. Used by GalaxyBackdrop; no DOM here.
 */

/** Half the widest moon name ("Google Calendar") plus a margin: the closest a moon's centre may come to a screen edge. */
export const MOON_EDGE = 52;

/** How fast the moons go round, in radians per second. */
export const MOON_SPEED = 0.06;

/** A point on the orbit: the circle squashed by the tilt, turned by the position angle. Near = the half in front of the disc. */
export function moonPoint(angle: number, r: number, tilt: number, paDeg: number): { x: number; y: number; near: boolean } {
  const pa = (paDeg * Math.PI) / 180;
  const x = Math.cos(angle) * r, y = Math.sin(angle) * r * tilt;
  return { x: x * Math.cos(pa) - y * Math.sin(pa), y: x * Math.sin(pa) + y * Math.cos(pa), near: Math.sin(angle) > 0 };
}

/**
 * 40% of the galaxy box, but never so wide that a moon leaves the screen (the orbit fits in a circle
 * of this radius), comes left of `left` (the card beside the galaxy) or below `bottom` (the card
 * under it, when stacked).
 */
export function orbitRadius(side: number, stage: { x: number; y: number }, vw: number, vh: number,
  { left = MOON_EDGE, bottom = vh - MOON_EDGE }: { left?: number; bottom?: number } = {}): number {
  return Math.max(0, Math.min(side * .4, stage.x - left, bottom - stage.y, vw - stage.x - MOON_EDGE, stage.y - MOON_EDGE));
}
