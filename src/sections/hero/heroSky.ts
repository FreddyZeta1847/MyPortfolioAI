/**
 * heroSky.ts
 *
 * The hero's sky (ported from the mockup): faint stars on three depths and the sun under the
 * horizon, both drifting toward the pointer with a little lag. paintHeroStars() draws one depth,
 * startSky() runs the follow loop. easeToward() and parallax() are the pure maths of the loop.
 * With reduced motion nothing moves: the stars stay still and the sun stays centred.
 */
import { getMode, onModeChange } from '../../lib/mode';
import { noHover, reduceMotion } from '../../lib/motion';
import { seeded } from '../../lib/sky';

const NS = 'http://www.w3.org/2000/svg';
/** [count, min radius, radius span, min opacity] per depth. */
const DEPTHS = [[110, 0.3, 0.4, 0.15], [45, 0.45, 0.5, 0.25], [14, 0.8, 0.5, 0.4]] as const;
/** The mockup drew another star field first: skipping its draws keeps the approved sky. */
const SKIPPED_DRAWS = 2100;
const DRAWS_PER_STAR = 4;

export interface StarSpec { cx: number; cy: number; r: number; opacity: string }

/** Where the stars of one depth go: the same for a given size, drawn on from the layers before it. */
export function heroStarSpecs(depthIndex: 0 | 1 | 2, w: number, h: number): StarSpec[] {
  const rand = seeded(7);
  const before = DEPTHS.slice(0, depthIndex).reduce((sum, d) => sum + d[0] * DRAWS_PER_STAR, 0);
  for (let i = 0; i < SKIPPED_DRAWS + before; i++) rand();
  const [count, rMin, rSpan, oMin] = DEPTHS[depthIndex];
  return Array.from({ length: count }, () => ({
    cx: rand() * w,
    cy: rand() * h * 0.62,
    r: rMin + rand() * rSpan,
    opacity: (oMin + rand() * 0.3).toFixed(2),
  }));
}

/** Clears the svg and draws the stars of one depth at its current size. */
export function paintHeroStars(svg: SVGSVGElement, depthIndex: 0 | 1 | 2): void {
  const w = svg.clientWidth, h = svg.clientHeight;
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  for (const s of heroStarSpecs(depthIndex, w, h)) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', String(s.cx));
    c.setAttribute('cy', String(s.cy));
    c.setAttribute('r', String(s.r));
    c.setAttribute('fill', '#f6efe4');
    c.setAttribute('opacity', s.opacity);
    svg.appendChild(c);
  }
}

/** A layer's offset: against the pointer, half as much vertically; `+ 0` turns -0 into 0. */
export function parallax(cur: { x: number; y: number }, depth: number): { x: number; y: number } {
  return { x: -cur.x * depth + 0, y: -cur.y * depth * 0.5 + 0 };
}

/** One step toward the aim: about a second of lag, no overshoot. */
export const easeToward = (cur: number, aim: number): number => cur + (aim - cur) * 0.035;

/** Starts the follow loop; returns a function that stops it. Does nothing with reduced motion.
 *  The loop sleeps while the visitor is in space and wakes when the dawn comes back. */
export function startSky(layers: SVGSVGElement[], dawn: HTMLElement): () => void {
  if (reduceMotion()) return () => {};
  const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  const drifting = noHover();
  const onMove = (e: PointerEvent) => {
    aim.x = (e.clientX / innerWidth) * 2 - 1;
    aim.y = (e.clientY / innerHeight) * 2 - 1;
  };
  let raf = 0;
  const frame = (now: number) => {
    if (getMode() !== 'hero') { raf = 0; return; } // asleep in space
    raf = requestAnimationFrame(frame);
    if (drifting) { aim.x = Math.sin(now / 9000) * 0.6; aim.y = Math.cos(now / 13000) * 0.3; }
    cur.x = easeToward(cur.x, aim.x);
    cur.y = easeToward(cur.y, aim.y);
    for (const l of layers) {
      const o = parallax(cur, Number(l.dataset.depth));
      l.style.transform = `translate(${o.x.toFixed(2)}px, ${o.y.toFixed(2)}px)`;
    }
    dawn.style.setProperty('--gx', (cur.x * innerWidth * 0.26).toFixed(1) + 'px');
    dawn.style.setProperty('--gy', (cur.y * 24).toFixed(1) + 'px'); // pointer higher → the sun rises a touch
  };
  const wake = () => { if (!raf && getMode() === 'hero') raf = requestAnimationFrame(frame); };
  addEventListener('pointermove', onMove);
  const unsubscribe = onModeChange(wake);
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    unsubscribe();
    removeEventListener('pointermove', onMove);
  };
}
