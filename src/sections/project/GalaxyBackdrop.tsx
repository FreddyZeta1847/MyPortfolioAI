/**
 * GalaxyBackdrop.tsx
 *
 * The fixed backdrop of a project page: field stars and the project's own galaxy, painted once
 * on a canvas and placed where the flight from the field ends. The disc turns slowly (CSS), leans a
 * little towards the mouse, and the project's technologies orbit it as moons (one rAF loop; far
 * moons smaller and dimmer). Reduced motion: everything still. A resize moves it at once and
 * repaints sharper if the bitmap has to grow. Fires `galaxy:ready` when painted.
 */
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { GALAXIES, bulgeSize, galaxyStage, paintGalaxy } from '../../lib/galaxy';
import { BrandIcon } from '../../lib/BrandIcon';
import { reduceMotion } from '../../lib/motion';
import type { Project } from '../../types';
import { bitmapSize, galaxyBox, starCount } from './backdrop';
import { MOON_SPEED, moonPoint, orbitRadius } from './moons';
import Stars from './Stars';

type Gal = (typeof GALAXIES)[number];

function place(box: HTMLElement): number {
  const b = galaxyBox(galaxyStage(innerWidth, innerHeight));
  Object.assign(box.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  return b.width;
}

/** Puts every moon at its place on the orbit at time t (seconds): spaced evenly, far ones behind the disc. */
function drawMoons(moons: HTMLElement[], g: Gal, r: number, t: number): void {
  moons.forEach((m, i) => {
    const p = moonPoint(t * MOON_SPEED + (i * 2 * Math.PI) / moons.length, r, g.tilt, g.pa);
    m.style.transform = `translate(-50%, -50%) translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.near ? 1 : .82})`;
    m.classList.toggle('far', !p.near);
  });
}

/** Moves the moons every frame until the returned stop is called; with reduced motion, draws them once. */
function orbit(box: HTMLElement, g: Gal, radius: () => number): () => void {
  const moons = Array.from(box.querySelectorAll<HTMLElement>('.moon'));
  if (reduceMotion()) { drawMoons(moons, g, radius(), 0); return () => {}; }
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
    let painted = place(box);
    paint(canvas, g, painted);
    window.dispatchEvent(new Event('galaxy:ready'));
    const radius = () => orbitRadius(box.offsetWidth, galaxyStage(innerWidth, innerHeight), innerWidth, innerHeight);
    const stopOrbit = orbit(box, g, radius);
    const stopMouse = followMouse(box.querySelector<HTMLElement>('.plane')!);
    let timer = 0;
    const onResize = () => {
      const side = place(box);
      window.clearTimeout(timer);
      if (bitmapSize(side) > bitmapSize(painted)) timer = window.setTimeout(() => { painted = side; paint(canvas, g, side); }, 200);
    };
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); window.clearTimeout(timer); stopOrbit(); stopMouse(); };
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
