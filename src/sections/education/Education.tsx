/**
 * Education.tsx
 *
 * The "horizon": a dusk sky that runs down into a ground of contour lines, with the two schools
 * marked as crosshairs and joined by a sight line to their stars. Root id "education".
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { starsFollowingSize } from '../../lib/sky';
import { education, type School } from '../../data/education';
import { topoPaths, type TopoLine } from './topo';
import './Education.css';

interface TopoState { box: string; lines: TopoLine[] }

/** Contour lines sized to the ground; redrawn whenever the ground is resized or rotated. */
function useTopo(ref: React.RefObject<SVGSVGElement>): TopoState {
  const [topo, setTopo] = useState<TopoState>({ box: '0 0 1 1', lines: [] });
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const draw = () => {
      const w = svg.clientWidth, h = svg.clientHeight;
      if (w && h) setTopo({ box: `0 0 ${w} ${h}`, lines: topoPaths(w, h) });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [ref]);
  return topo;
}

function Crosshair({ dot }: { dot: string }) {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="11" fill="none" stroke="#f6efe4" strokeWidth="1" />
      <path d="M17 0v11M17 23v11M0 17h11M23 17h11" stroke="#f6efe4" strokeWidth="1" />
      <circle cx="17" cy="17" r="1.6" fill={dot} />
    </svg>
  );
}

function Site({ school }: { school: School }) {
  return (
    <article className="site" style={{ '--h': `${school.sightHeight}px` } as CSSProperties}>
      <i className="sight" aria-hidden="true"><span className="measure">{school.years}</span></i>
      <Crosshair dot={school.dot} />
      <div>
        <span className="measure">{school.coords}<b className="yr"> · {school.yearsShort}</b></span>
        <h3>{school.name}</h3>
        <p>{school.blurb}</p>
      </div>
    </article>
  );
}

export default function Education() {
  const starsRef = useRef<SVGSVGElement>(null);
  const topoRef = useRef<SVGSVGElement>(null);
  const topo = useTopo(topoRef);
  useEffect(() => (starsRef.current ? starsFollowingSize(starsRef.current, 150, 13) : undefined), []);

  return (
    <section className="horizon" id="education">
      <div className="sky-part">
        <svg className="starfield" ref={starsRef} aria-hidden="true" />
        <div className="wrap">
          <h2>Education, <em>between sky and ground</em></h2>
          <p className="lede">Two places on the map, a few kilometres apart, sighted against the same sky.</p>
        </div>
      </div>
      <div className="ground">
        <svg className="hills" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 90V40C200 10 380 46 560 30C760 12 980 50 1180 22C1300 8 1380 20 1440 14V90Z" fill="#8a6360" opacity=".55" />
          <path d="M0 90V56C120 34 220 62 360 46C470 34 560 12 700 34C820 52 900 60 1040 40C1160 22 1300 44 1440 30V90Z" fill="#4a2a1c" />
        </svg>
        <svg className="topo" ref={topoRef} viewBox={topo.box} preserveAspectRatio="none" aria-hidden="true">
          {topo.lines.map((l, i) => (
            <polygon key={i} points={l.points} fill="none" stroke="#f6efe4" strokeWidth={l.width} opacity={l.opacity} />
          ))}
        </svg>
        <div className="wrap sites">{education.map((s) => <Site key={s.name} school={s} />)}</div>
      </div>
    </section>
  );
}
