/**
 * Hero.tsx
 *
 * The hero (section id "top"): the grainy dawn, the title, the description, "Explore my universe"
 * and "Download CV". It is its own page; the tunnel (tunnel.ts) takes the visitor from here into
 * space. Also renders the tunnel's canvas (#warp) and the black veil (#veil), which only the home
 * page needs, and the dawn's warm strip for iOS Safari's bottom toolbar (Hero.css). Stars follow
 * the pointer through heroSky.ts and are repainted whenever the dawn changes size, also when it
 * comes back from display:none (home entered in space, then back to the hero). On page load the
 * words come in one after the other (html.intro, set in index.html), after the dawn intro when it
 * plays (html.loading): runIntro() lets it give way and then drops the classes.
 */
import { useEffect, useMemo, useRef } from 'react';
import type { CSSProperties } from 'react';
import { paintHeroStars, startSky } from './heroSky';
import { goFromHero } from './tunnel';
import './Hero.css';

const DEPTHS = [2, 4, 8] as const;
const STREAKS = 26;
// the dawn intro plays at least this long from the start of the page load (index.html)
const DAWN_MS = 1300;
// from then, the intro's fade and the words' entrance (Hero.css) are over within this time
const ENTRANCE_MS = 2200;

/** Lets the dawn intro give way once the hero is mounted and the dawn has played (html.ready),
 *  then drops the page-load classes, so coming back from space does not replay the entrance. */
function runIntro(): () => void {
  const root = document.documentElement.classList;
  const wait = root.contains('loading') ? Math.max(0, DAWN_MS - performance.now()) : 0;
  const ready = window.setTimeout(() => root.add('ready'), wait);
  const end = window.setTimeout(() => root.remove('intro', 'loading', 'ready'), wait + ENTRANCE_MS);
  return () => { window.clearTimeout(ready); window.clearTimeout(end); };
}

/** Streaks of the button: angles and delays scattered so the loop never looks in step. */
const makeStreaks = () => Array.from({ length: STREAKS }, (_, i) => ({
  '--a': `${(i / STREAKS) * 360 + Math.random() * 14}deg`,
  '--d': `${(-Math.random() * 1.15).toFixed(2)}s`,
}) as CSSProperties);

export default function Hero() {
  const dawn = useRef<HTMLDivElement>(null);
  const streaks = useMemo(makeStreaks, []);
  const layers = useRef<(SVGSVGElement | null)[]>([]);

  useEffect(runIntro, []);

  useEffect(() => {
    const svgs = layers.current.filter((l): l is SVGSVGElement => l !== null);
    const paint = () => svgs.forEach((svg, i) => paintHeroStars(svg, i as 0 | 1 | 2));
    paint(); // now: the observer's first call comes a frame later
    const watch = new ResizeObserver(paint);
    svgs.forEach((svg) => watch.observe(svg));
    const stop = startSky(svgs, dawn.current!);
    return () => {
      watch.disconnect();
      stop();
    };
  }, []);

  return (
    <>
      <canvas id="warp" aria-hidden="true" />
      <div id="veil" aria-hidden="true" />
      <div className="dawn-edge" aria-hidden="true" />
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
            <button className="pill solid launch" type="button" onClick={() => goFromHero('work')}>
              <span className="fx" aria-hidden="true">{streaks.map((style, i) => <i key={i} style={style} />)}</span>Explore my universe
            </button>
            <a className="text" href="/CV.pdf" download>Download CV</a>
          </div>
        </div>
      </header>
    </>
  );
}
