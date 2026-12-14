/**
 * Hero.tsx
 *
 * The hero (section id "top"): the grainy dawn, the title, the description, "Explore my universe"
 * and "Download CV". It is its own page; the tunnel (tunnel.ts) takes the visitor from here into
 * space. Also renders the tunnel's canvas (#warp) and the black veil (#veil), which only the home
 * page needs. Stars follow the pointer through heroSky.ts.
 */
import { useEffect, useRef } from 'react';
import { paintHeroStars, startSky } from './heroSky';
import './Hero.css';

const DEPTHS = [2, 4, 8] as const;

export default function Hero() {
  const dawn = useRef<HTMLDivElement>(null);
  const layers = useRef<(SVGSVGElement | null)[]>([]);

  useEffect(() => {
    const svgs = layers.current.filter((l): l is SVGSVGElement => l !== null);
    const paint = () => svgs.forEach((svg, i) => paintHeroStars(svg, i as 0 | 1 | 2));
    paint();
    window.addEventListener('resize', paint);
    const stop = startSky(svgs, dawn.current!);
    return () => {
      window.removeEventListener('resize', paint);
      stop();
    };
  }, []);

  return (
    <>
      <canvas id="warp" aria-hidden="true" />
      <div id="veil" aria-hidden="true" />
      <header className="hero" id="top">
        <div className="dawn" aria-hidden="true" ref={dawn}>
          <div className="sunglow" />
          {DEPTHS.map((depth, i) => (
            <svg key={depth} className="sky-layer" data-depth={depth} ref={(el) => { layers.current[i] = el; }} />
          ))}
        </div>
        <div className="shade" aria-hidden="true" />
        <div className="hero-body wrap">
          <h1>Software engineer, <em>building with agents.</em></h1>
          <p>I design and ship AI and cloud applications, from the first sketch to production on Azure, with coding agents like Claude Code as part of the team. Computer Engineering at Politecnico di Milano.</p>
          <div className="actions">
            <button className="pill solid launch" type="button"><span className="fx" aria-hidden="true" />Explore my universe</button>
            <a className="text" href="/CV.pdf" download>Download CV</a>
          </div>
        </div>
      </header>
    </>
  );
}
