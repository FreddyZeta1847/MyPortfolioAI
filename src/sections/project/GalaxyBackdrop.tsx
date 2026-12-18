/**
 * GalaxyBackdrop.tsx
 *
 * The fixed backdrop of a project page: field stars and the project's own galaxy, painted once
 * on a canvas and placed where the flight from the field ends. The disc turns slowly (CSS), leans a
 * little towards the mouse, and the project's technologies orbit it as moons (one rAF loop; far
 * moons smaller and dimmer, never under the card). Reduced motion: everything still. On leaving,
 * the disc's angle goes to the flight home. A resize moves it at once and
 * repaints sharper if the bitmap has to grow. Fires `galaxy:ready` when painted.
 */
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { GALAXIES, STACKED_QUERY, bulgeSize, paintGalaxy, stageNow } from '../../lib/galaxy';
import { BrandIcon } from '../../lib/BrandIcon';
import { reduceMotion } from '../../lib/motion';
import type { Project } from '../../types';
import { bitmapSize, galaxyBox, starCount } from './backdrop';
import { rememberSpin } from '../work/flight';
import { MOON_EDGE, MOON_SPEED, moonPoint, orbitRadius } from './moons';
import Stars from './Stars';

type Gal = (typeof GALAXIES)[number];

type Stage = ReturnType<typeof stageNow>;

/** Puts the galaxy box on this window's stage (where the flight lands) and returns the stage. */
function place(box: HTMLElement): Stage {
  const st = stageNow(), b = galaxyBox(st);
  Object.assign(box.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  return st;
}

/** How wide the moons may orbit: inside the screen and, when the card sits beside the galaxy, right of it. */
function radiusFor(st: Stage): number {
  const card = matchMedia(STACKED_QUERY).matches ? null : document.querySelector('.project-page .card');
  const left = card ? card.getBoundingClientRect().right + MOON_EDGE : MOON_EDGE;
  return orbitRadius(st.size, st, document.documentElement.clientWidth, innerHeight, left);
}

/** Puts every moon at its place on the orbit at time t (seconds): spaced evenly, far ones behind the disc. */
function drawMoons(moons: HTMLElement[], g: Gal, r: number, t: number): void {
  moons.forEach((m, i) => {
    const p = moonPoint(t * MOON_SPEED + (i * 2 * Math.PI) / moons.length, r, g.tilt, g.pa);
    m.style.transform = `translate(-50%, -50%) translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.near ? 1 : .82})`;
    m.classList.toggle('far', !p.near);
  });
}

/** Moves the moons every frame until the returned stop is called. */
function orbit(moons: HTMLElement[], g: Gal, radius: () => number): () => void {
  let frame = 0;
  const start = performance.now();
  const tick = (now: number) => { drawMoons(moons, g, radius(), (now - start) / 1000); frame = requestAnimationFrame(tick); };
  tick(start);
  return () => cancelAnimationFrame(frame);
}

/** The disc leans up to 18px towards a mouse pointer (not a finger). */
function followMouse(plane: HTMLElement): () => void {
  if (reduceMotion()) return () => {};
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    plane.style.translate = `${((e.clientX / innerWidth - .5) * 36).toFixed(1)}px ${((e.clientY / innerHeight - .5) * 36).toFixed(1)}px`;
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return () => window.removeEventListener('pointermove', onMove);
}

/** How far the disc has turned (CSS gal-spin), in degrees; 0 with reduced motion. */
const spinOf = (canvas: HTMLCanvasElement): number => (canvas.getAnimations()[0]?.effect?.getComputedTiming().progress ?? 0) * 360;

function paint(canvas: HTMLCanvasElement, g: Gal, side: number): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = canvas.height = bitmapSize(side);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  paintGalaxy([ctx, ctx, ctx], g, { stars: starCount(side) / (360 + g.size * g.size * .028), dot: 360 / side });
}

export default function Backdrop({ project }: { project: Project }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const g = GALAXIES.find((x) => x.slug === project.slug);

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!g || !box || !canvas) return;
    let st = place(box), painted = st.size;
    paint(canvas, g, painted);
    window.dispatchEvent(new Event('galaxy:ready'));
    const moons = Array.from(box.querySelectorAll<HTMLElement>('.moon'));
    let r = radiusFor(st); // measured on resize only, never in the frame loop
    const still = reduceMotion();
    const stopOrbit = still ? () => {} : orbit(moons, g, () => r);
    if (still) drawMoons(moons, g, r, 0);
    const stopMouse = followMouse(box.querySelector<HTMLElement>('.plane')!);
    let timer = 0;
    const onResize = () => {
      st = place(box);
      r = radiusFor(st);
      if (still) drawMoons(moons, g, r, 0);
      window.clearTimeout(timer);
      if (bitmapSize(st.size) > bitmapSize(painted)) timer = window.setTimeout(() => { painted = st.size; paint(canvas, g, painted); }, 200);
    };
    window.addEventListener('resize', onResize);
    return () => {
      rememberSpin(spinOf(canvas)); // the flight home starts from the angle the disc reached
      window.removeEventListener('resize', onResize); window.clearTimeout(timer); stopOrbit(); stopMouse();
    };
  }, [g]);

  const style = g && {
    '--pa': `${g.pa}deg`, '--tilt': g.tilt, '--squash': (1 + g.tilt) / 2, '--bw': `${bulgeSize(g.shape)}%`,
  } as CSSProperties;
  return (
    <>
      <Stars />
      {g && (
        <div id="project-gal" className="gal" ref={boxRef} style={style} aria-hidden="true">
          <div className="plane"><canvas ref={canvasRef} /><i className="bulge" /></div>
          {project.technologies.map((t) => <span className="moon" key={t}><BrandIcon name={t} size={19} /><span className="name">{t}</span></span>)}
        </div>
      )}
    </>
  );
}
