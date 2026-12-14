/**
 * Experience.tsx
 *
 * The Experience section: each job is a constellation in a star-atlas field. A still star field and
 * now-and-then shooting stars sit behind; the lede changes on touch screens, where figures draw
 * themselves as you reach them. The root keeps the id "experience" that the bar and the tunnel scroll to.
 */
import { useEffect, useRef } from 'react';
import { experience } from '../../data/experience';
import { noHover } from '../../lib/motion';
import { meteors, starsFollowingSize } from '../../lib/sky';
import Constellation from './Constellation';
import './Experience.css';

const HOURS = ['14h', '13h', '12h', '11h'];
const DECLINATIONS = ['+40°', '+30°', '+20°'];

const LEDE_TOUCH = 'Four roles, four constellations. Each figure draws itself as you reach it.';
const LEDE_POINTER = 'Four roles, four constellations. Point at one and its figure appears.';

function Ticks() {
  return (
    <>
      {HOURS.map((t, i) => (
        <span key={t} className="measure tick" aria-hidden="true" style={{ left: `calc(${(i + 1) * 20}% + 5px)`, top: '4px' }}>{t}</span>
      ))}
      {DECLINATIONS.map((t, i) => (
        <span key={t} className="measure tick" aria-hidden="true" style={{ left: '5px', top: `${(i + 1) * 200 + 4}px` }}>{t}</span>
      ))}
    </>
  );
}

export default function Experience() {
  const section = useRef<HTMLElement>(null);
  const field = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = field.current;
    return svg ? starsFollowingSize(svg, 210, 11) : undefined;
  }, []);
  useEffect(() => meteors(section.current!), []);

  return (
    <section ref={section} className="sky" id="experience">
      <svg ref={field} className="starfield" aria-hidden="true" />
      <div className="wrap">
        <h2>Experience, <em>charted</em></h2>
        <p className="lede">{noHover() ? LEDE_TOUCH : LEDE_POINTER}</p>
        <div className="cons-field">
          {experience.map((job) => <Constellation key={job.company} job={job} />)}
          <Ticks />
        </div>
      </div>
    </section>
  );
}
