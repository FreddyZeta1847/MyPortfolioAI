/**
 * Work.tsx
 *
 * "Selected work": a field of ten galaxies, one per project (ported from the mockup's tone-sample.html
 * and galaxies.js). Pointing at one brings out its message; a click flies into its project page
 * (flight.ts). On touch screens the first tap shows the message and the second flies. Coming back from
 * a project (history.state.galaxy) the galaxy flies home. Root id "work", as the bar and tunnel expect.
 */
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { GALAXIES } from '../../lib/galaxy';
import { getMode } from '../../lib/mode';
import { noHover } from '../../lib/motion';
import { meteors, seeded, stars } from '../../lib/sky';
import GalaxyButton from './GalaxyButton';
import { clearStaleFlight, flyBack, flyInto } from './flight';
import './Work.css';

const LEDE = 'Ten projects, ten galaxies. Point at one to hear what it is, click to fly in.';
const LEDE_TOUCH = 'Ten projects, ten galaxies. Tap one to hear what it is, tap again to fly in.';

const homeGalaxy = () => (history.state as { galaxy?: string } | null)?.galaxy;

/** Paints the galaxies one per idle slot, `first` before the rest; returns the stop function. */
function paintQueue(jobs: Map<string, () => void>, first: string | undefined, onFirst: () => void): () => void {
  const order = [...jobs.keys()].sort((a, b) => Number(b === first) - Number(a === first));
  let cancelled = false, timer = 0;
  const next = () => {
    const slug = order.shift();
    if (cancelled || !slug) return;
    jobs.get(slug)?.();
    if (slug === first) onFirst();
    timer = window.setTimeout(next, 0);
  };
  next();
  return () => { cancelled = true; window.clearTimeout(timer); };
}

/** Flies the galaxy we left back to its place, once it is painted and the page has scrolled home. */
function flyHome(slug: string | undefined): () => void {
  if (!slug) return () => {};
  const frame = requestAnimationFrame(() => {
    history.replaceState({ ...history.state, galaxy: undefined }, ''); // a reload must not repeat it
    if (getMode() !== 'space') return;
    document.querySelector(`.galaxy[data-slug="${slug}"]`)?.scrollIntoView({ block: 'center', behavior: 'instant' });
    flyBack(slug);
  });
  return () => cancelAnimationFrame(frame);
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const starsRef = useRef<SVGSVGElement>(null);
  const jobs = useRef(new Map<string, () => void>());
  const [armed, setArmed] = useState<string | null>(null);
  const [touch] = useState(noHover);
  const onPaint = useCallback((slug: string, paint: () => void) => { jobs.current.set(slug, paint); }, []);

  useEffect(() => {
    const svg = starsRef.current as SVGSVGElement;
    const draw = () => stars(svg, 520, seeded(5));
    const watch = new ResizeObserver(draw);
    watch.observe(svg);
    const stop = meteors(sectionRef.current as HTMLElement);
    return () => { watch.disconnect(); stop(); };
  }, []);

  useEffect(() => {
    clearStaleFlight();
    const slug = homeGalaxy();
    let cancelHome = () => {};
    const stop = paintQueue(jobs.current, slug, () => { cancelHome = flyHome(slug); });
    return () => { stop(); cancelHome(); };
  }, []);

  // No hover on touch screens: the first real tap shows the message, the second flies in.
  // A keyboard Enter/Space (detail 0) always flies.
  const activate = (e: MouseEvent<HTMLButtonElement>, slug: string) => {
    if (touch && armed !== slug && e.detail > 0) return setArmed(slug);
    flyInto(e.currentTarget, slug);
  };
  const clearArmed = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.galaxy')) setArmed(null); };

  return (
    <section className="work" id="work" ref={sectionRef}>
      <svg className="starfield" ref={starsRef} aria-hidden="true" />
      <div className="wrap">
        <h2>Selected <em>work</em></h2>
        <p className="lede">{touch ? LEDE_TOUCH : LEDE}</p>
        <div className="field" id="field" onClick={clearArmed}>
          {GALAXIES.map((g, i) => (
            <GalaxyButton key={g.slug} galaxy={g} flagship={i === 0} armed={armed === g.slug} onPaint={onPaint} onActivate={activate} />
          ))}
        </div>
      </div>
    </section>
  );
}
