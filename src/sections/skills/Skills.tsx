/**
 * Skills.tsx
 *
 * The "solar system" section: a sun on the left edge of the screen and five planets on its orbits,
 * one per family of tools; on wide screens the orbits open so the planets reach across (spread()). Clicking a planet flies it to the stage centre and its tools come out as moons; a click
 * anywhere else or Escape closes them. On phones the planets are a list (see skills.css).
 */
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { skills } from '../../data/skills';
import { noHover, reduceMotion } from '../../lib/motion';
import { meteors, starsFollowingSize } from '../../lib/sky';
import { centreOpened, type Closing } from './centre';
import { H, spread, SUN, W } from './geometry';
import { useFit, useOnScreen } from './hooks';
import Lunar from './Lunar';
import Planet from './Planet';
import Sun from './Sun';
import './Skills.css';

/** Open planet index (null = none), with the moons that were open just before, for the phone scroll. */
function useOpenPlanet(solar: React.RefObject<HTMLDivElement>, planets: React.MutableRefObject<(HTMLButtonElement | null)[]>,
  lunars: React.MutableRefObject<(HTMLDivElement | null)[]>) {
  const [open, setOpen] = useState<number | null>(null);
  const closing = useRef<Closing | null>(null);

  useLayoutEffect(() => {
    if (open !== null && solar.current && planets.current[open]) centreOpened(solar.current, planets.current[open]!, closing.current);
  }, [open, solar, planets]);

  useEffect(() => {
    if (open === null) return;
    const close = () => setOpen(null);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const click = (e: MouseEvent) => { if (!(e.target as Element).closest('.pod-layer, .pod-chat')) close(); }; // talking to Pod leaves the planet open
    document.addEventListener('click', click);
    window.addEventListener('keydown', key);
    return () => { document.removeEventListener('click', click); window.removeEventListener('keydown', key); };
  }, [open]);

  const toggle = (i: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    const lunar = open !== null ? lunars.current[open] : null;
    closing.current = lunar ? { lunar, height: lunar.offsetHeight } : null;
    setOpen(open === i ? null : i);
  };
  return { open, toggle };
}

function useSky(section: React.RefObject<HTMLElement>, svg: React.RefObject<SVGSVGElement>) {
  useEffect(() => {
    const unwatch = svg.current ? starsFollowingSize(svg.current, 260, 7) : undefined;
    const stop = section.current ? meteors(section.current) : undefined;
    return () => { unwatch?.(); stop?.(); };
  }, [section, svg]);
}

export default function Skills() {
  const section = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null), solar = useRef<HTMLDivElement>(null);
  const planets = useRef<(HTMLButtonElement | null)[]>([]), lunars = useRef<(HTMLDivElement | null)[]>([]);
  const { open, toggle } = useOpenPlanet(solar, planets, lunars);
  const onScreen = useOnScreen(solar);
  const span = useFit(solar, W);
  const { spots, centre } = useMemo(() => spread(span, skills), [span]);
  useSky(section, svg);

  const cls = 'solar' + (open !== null ? ' has-open' : '') + (onScreen && !reduceMotion() ? ' live' : '');
  return (
    <section className="system" id="skills" ref={section}>
      <svg className="starfield" ref={svg} aria-hidden="true" />
      <div className="wrap">
        <h2>The system <em>I work in</em></h2>
        <p className="lede">Five planets, one for each family of tools. {noHover() ? 'Tap' : 'Click'} a planet to bring out its moons.</p>
      </div>
      <div className={cls} ref={solar}>
          <svg className="orbits" viewBox={`0 0 ${span.toFixed(0)} ${H}`} aria-hidden="true">
            {skills.map((g, i) => (
              <circle key={g.name} cx={SUN[0]} cy={SUN[1]} r={spots[i].orbit} fill="none" stroke="#f6efe4" strokeOpacity=".13" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            <circle className="wave" cx={SUN[0]} cy={SUN[1]} r="0" fill="none" stroke="#ffe2b0" strokeWidth="1.4" opacity="0" vectorEffect="non-scaling-stroke" />
          </svg>
          <Sun solarRef={solar} orbits={spots.map((s) => s.orbit)} />
          {skills.map((g, i) => (
            <Fragment key={g.name}>
              <Planet group={g} index={i} spot={spots[i]} centre={centre} open={open === i} onToggle={toggle(i)} btnRef={(el) => { planets.current[i] = el; }} />
              <Lunar group={g} centre={centre} open={open === i} lunarRef={(el) => { lunars.current[i] = el; }} />
            </Fragment>
          ))}
      </div>
    </section>
  );
}
