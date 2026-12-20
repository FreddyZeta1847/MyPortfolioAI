/**
 * jump.ts
 *
 * The numbers of one jump: jumpTime() from the distance, arcFrames() the path as Web Animations
 * keyframes (a parabola that always rises above the higher end, under a ceiling if there is one), squashFrames and turnFrames() what the
 * body does meanwhile: crouch, stretch, lean or somersault, squash on landing.
 */
export interface Point { x: number; y: number }

const STEPS = 28;
export const CROUCH = 0.16; // share of the jump spent crouching, feet still
const LAND = 0.82; // the feet touch down here; the rest is the squash

export const jumpTime = (a: Point, b: Point): number => Math.round(Math.min(1500, 720 + Math.hypot(a.x - b.x, a.y - b.y) * 0.75));

/** Pod's feet at a share of the flight (0 take-off, 1 landing); they do not go above `ceiling`. */
export function arcAt(a: Point, b: Point, t: number, ceiling = -Infinity): Point {
  const rise = Math.min(190, 46 + Math.abs(b.x - a.x) * 0.2);
  const higher = Math.min(a.y, b.y), top = Math.min(higher - 4, Math.max(higher - rise, ceiling));
  // the parabola through both ends with its top at `top`: up fast, down fast, slow at the top
  const up = Math.sqrt(a.y - top), down = Math.sqrt(b.y - top);
  const s = t * (up + down) - up;
  return { x: a.x + (b.x - a.x) * t, y: top + s * s };
}

const place = (p: Point) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;

export function arcFrames(a: Point, b: Point, ceiling?: number): Keyframe[] {
  const flight = Array.from({ length: STEPS + 1 }, (_, i) => ({
    transform: place(arcAt(a, b, i / STEPS, ceiling)), offset: CROUCH + ((LAND - CROUCH) * i) / STEPS,
  }));
  return [{ transform: place(a), offset: 0 }, ...flight, { transform: place(b), offset: 1 }];
}

/** Scale of the body, from its feet: crouch, stretch in the air, squash on landing. */
export const squashFrames: Keyframe[] = [
  { transform: 'none', offset: 0 },
  { transform: 'scale(1.14, .78)', offset: CROUCH * 0.8 },
  { transform: 'scale(.9, 1.13)', offset: 0.28 },
  { transform: 'none', offset: 0.6 },
  { transform: 'scale(.94, 1.08)', offset: LAND },
  { transform: 'scale(1.16, .78)', offset: 0.88 },
  { transform: 'scale(.97, 1.05)', offset: 0.94 },
  { transform: 'none', offset: 1 },
];

/** Turn of the body, around its middle: it leans into the jump, or does a whole somersault. */
export function turnFrames(a: Point, b: Point, flip: boolean): Keyframe[] {
  const dir = b.x < a.x ? -1 : 1, end = flip ? dir * 360 : 0;
  const turn = (deg: number, offset: number) => ({ transform: `rotate(${deg}deg)`, offset });
  return [turn(0, 0), turn(0, CROUCH), ...(flip ? [turn(end, 0.78)] : [turn(dir * 16, 0.3), turn(dir * -7, 0.68)]), turn(end, LAND), turn(end, 1)];
}
