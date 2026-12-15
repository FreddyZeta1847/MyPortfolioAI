/**
 * Constellation.tsx
 *
 * One job drawn as a constellation (ported from the mockup's sky()): its stars and the sticks
 * joining them, a pale-blue figure that fades in when lit, and a caption with the company mark,
 * name, role, dates and, once lit, the description and skills.
 */
import { useRef, type CSSProperties } from 'react';
import { skyOf } from './skies';
import { useLit } from './useLit';
import type { Job, Logo as LogoData, Sky } from './types';

const num = (n: number) => n.toFixed(1);

function Star({ star: [x, y, r], i }: { star: Sky['stars'][number]; i: number }) {
  const style = { '--td': `${num(-i * 0.9)}s` } as CSSProperties;
  return (
    <>
      {i === 0 && <path className="flare" d={`M${x - 11} ${y}H${x + 11}M${x} ${y - 16}V${y + 16}`} />}
      <circle className="halo" cx={x} cy={y} r={num(r * 3)} />
      <circle className={'star' + (i === 0 ? ' main' : '') + (i % 3 === 1 ? ' tw' : '')} style={style} cx={x} cy={y} r={num(r * 1.2)} />
    </>
  );
}

function Drawing({ sky }: { sky: Sky }) {
  return (
    <svg viewBox={sky.box ?? '0 0 240 200'} aria-hidden="true">
      <g transform={sky.turn}>
        <g className="fig" dangerouslySetInnerHTML={{ __html: sky.fig }} />
        {sky.sticks.map(([a, b], i) => (
          <path key={i} className="stick" pathLength={1} style={{ '--i': i } as CSSProperties}
            d={`M${sky.stars[a][0]} ${sky.stars[a][1]}L${sky.stars[b][0]} ${sky.stars[b][1]}`} />
        ))}
        {sky.stars.map((star, i) => <Star key={i} star={star} i={i} />)}
      </g>
    </svg>
  );
}

function Logo({ logo }: { logo: LogoData }) {
  if ('mono' in logo) return <span className="logo" aria-hidden="true"><b>{logo.mono}</b></span>;
  const style = {
    backgroundImage: `url(/images/logos/${logo.file})`,
    backgroundSize: `${logo.zoom}%`,
    backgroundPosition: `${logo.x}% ${logo.y}%`,
  };
  return <span className="logo" aria-hidden="true" style={style} />;
}

export default function Constellation({ job }: { job: Job }) {
  const ref = useRef<HTMLElement>(null);
  const lit = useLit(ref);
  const sky = skyOf(job.company);
  const className = 'cons' + (job.current ? ' now' : '') + (lit ? ' lit' : '');
  return (
    <article ref={ref} className={className} tabIndex={0} style={{ left: `${sky.left}%`, top: `${sky.top}px` }}>
      <Drawing sky={sky} />
      <div className="cap">
        <div className="head">
          <Logo logo={job.logo} />
          <div className="who">
            <h3>{job.company}</h3>
            <p className="role">{job.role}</p>
            <span className="measure when">{job.period.toUpperCase()}</span>
          </div>
        </div>
        <div className="more">
          <div>
            <p>{job.description}</p>
            <span className="measure">{job.competencies.join(' · ')}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
