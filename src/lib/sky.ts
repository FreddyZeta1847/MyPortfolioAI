/**
 * sky.ts
 *
 * Still star fields and shooting stars, shared by the sky sections (ported from the mockup).
 * stars() clears the svg and draws `count` stars at its current CSS size; starsFollowingWidth() does
 * the same and redraws when the width changes (a rotated tablet), returning a stop function.
 * seeded() gives the mockup's repeatable generator. meteors() fires a shooting star now and then
 * inside a section while it is on screen in space, and returns a stop function; it does nothing
 * with reduced motion.
 */
import { getMode } from './mode';
import { reduceMotion } from './motion';

const NS = 'http://www.w3.org/2000/svg';

/** The mockup's Park–Miller generator: the same sequence for the same seed. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function stars(svg: SVGSVGElement, count: number, rand: () => number = Math.random): void {
  const w = svg.clientWidth, h = svg.clientHeight;
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  for (let i = 0; i < count; i++) {
    const r = rand() < .93 ? rand() * .7 + .25 : rand() * 1.1 + .8;
    const c = document.createElementNS(NS, 'circle');
    const attrs = { cx: rand() * w, cy: rand() * h, r, fill: '#f6efe4', opacity: (rand() * .6 + .2).toFixed(2) };
    for (const [k, v] of Object.entries(attrs)) c.setAttribute(k, String(v));
    svg.appendChild(c);
  }
}

/** Redraws only on a width change: a taller section (a planet opening) keeps its stars. */
export function starsFollowingWidth(svg: SVGSVGElement, count: number, rand?: () => () => number): () => void {
  let width = -1;
  const watch = new ResizeObserver(() => {
    if (svg.clientWidth === width) return;
    width = svg.clientWidth;
    stars(svg, count, rand?.());
  });
  watch.observe(svg);
  return () => watch.disconnect();
}

/** A meteor is worth drawing only where the visitor can see it. */
function inView(section: HTMLElement): boolean {
  const r = section.getBoundingClientRect();
  return getMode() === 'space' && r.bottom > 0 && r.top < window.innerHeight;
}

function fireMeteor(section: HTMLElement): void {
  const m = document.createElement('div'), w = section.clientWidth, h = section.clientHeight;
  const ang = 18 + Math.random() * 16, len = 380 + Math.random() * 260;
  m.className = 'meteor';
  m.style.left = w * (.1 + Math.random() * .7) + 'px';
  m.style.top = h * (.05 + Math.random() * .45) + 'px';
  section.appendChild(m);
  const dx = Math.cos(ang * Math.PI / 180) * len, dy = Math.sin(ang * Math.PI / 180) * len;
  m.animate([
    { transform: `rotate(${ang}deg) scaleX(.2)`, opacity: 0, translate: '0 0' },
    { opacity: 1, offset: .25 },
    { transform: `rotate(${ang}deg) scaleX(1)`, opacity: 0, translate: `${dx}px ${dy}px` },
  ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.3,.6,.4,1)' }).onfinish = () => m.remove();
}

export function meteors(section: HTMLElement): () => void {
  if (reduceMotion()) return () => {};
  let timer = window.setTimeout(function next() {
    if (inView(section)) fireMeteor(section);
    timer = window.setTimeout(next, 4000 + Math.random() * 7000);
  }, 1500 + Math.random() * 3000);
  return () => window.clearTimeout(timer);
}
