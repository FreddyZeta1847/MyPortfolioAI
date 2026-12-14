/**
 * GalaxyBackdrop.tsx
 *
 * The fixed backdrop of a project page: field stars and the project's own galaxy, painted once
 * on a canvas and placed where the flight from the field ends. Scrolling dims it (--p); a resize
 * moves it at once and repaints sharper if the bitmap has to grow. Fires `galaxy:ready` when painted.
 */
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { GALAXIES, bulgeSize, galaxyStage, paintGalaxy } from '../../lib/galaxy';
import { bitmapSize, galaxyBox, scrollProgress, starCount } from './backdrop';
import Stars from './Stars';

type Gal = (typeof GALAXIES)[number];

function place(box: HTMLElement): number {
  const b = galaxyBox(galaxyStage(innerWidth, innerHeight));
  Object.assign(box.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  return b.width;
}

function paint(canvas: HTMLCanvasElement, g: Gal, side: number): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = canvas.height = bitmapSize(side);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  paintGalaxy([ctx, ctx, ctx], g, { stars: starCount(side) / (360 + g.size * g.size * .028), dot: 360 / side });
}

function followScroll(box: HTMLElement): () => void {
  let waiting = false;
  const onScroll = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; box.style.setProperty('--p', String(scrollProgress(scrollY, innerHeight))); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
}

export default function Backdrop({ slug }: { slug: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const g = GALAXIES.find((x) => x.slug === slug);

  useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current;
    if (!g || !box || !canvas) return;
    let painted = place(box);
    paint(canvas, g, painted);
    window.dispatchEvent(new Event('galaxy:ready'));
    let timer = 0;
    const onResize = () => {
      const side = place(box);
      window.clearTimeout(timer);
      if (bitmapSize(side) > bitmapSize(painted)) timer = window.setTimeout(() => { painted = side; paint(canvas, g, side); }, 200);
    };
    window.addEventListener('resize', onResize);
    const stopScroll = followScroll(box);
    return () => { window.removeEventListener('resize', onResize); window.clearTimeout(timer); stopScroll(); };
  }, [g]);

  const style = g && {
    '--pa': `${g.pa}deg`, '--tilt': g.tilt, '--squash': (1 + g.tilt) / 2, '--bw': `${bulgeSize(g.shape)}%`,
  } as CSSProperties;
  return (
    <>
      <Stars />
      {g && <div id="project-gal" className="gal" ref={boxRef} style={style} aria-hidden="true"><canvas ref={canvasRef} /><i className="bulge" /></div>}
    </>
  );
}
