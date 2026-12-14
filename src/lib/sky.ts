/**
 * sky.ts
 *
 * Still star fields and shooting stars, shared by the sky sections (ported from the mockup).
 * stars() clears the svg and draws `count` stars over its width and `depth` px down, one svg unit per
 * CSS pixel. starsFollowingSize() keeps that 1:1 on every size change and draws half a section of
 * extra room below, so a section that grows a little (a planet opening) shows the same stars; it
 * redraws only for a new width or a section grown past the room, once the size settles.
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

export function stars(svg: SVGSVGElement, count: number, rand: () => number = Math.random, depth = svg.clientHeight): void {
  const w = svg.clientWidth, h = depth;
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${w} ${svg.clientHeight}`);
  for (let i = 0; i < count; i++) {
    const r = rand() < .93 ? rand() * .7 + .25 : rand() * 1.1 + .8;
    const c = document.createElementNS(NS, 'circle');
    const attrs = { cx: rand() * w, cy: rand() * h, r, fill: '#f6efe4', opacity: (rand() * .6 + .2).toFixed(2) };
    for (const [k, v] of Object.entries(attrs)) c.setAttribute(k, String(v));
    svg.appendChild(c);
  }
}

const SETTLE_MS = 300; // a section grown past its room redraws once it stops, not on every frame
const ROOM = 1.5; // stars drawn down to 1.5× the section: same density, space to grow
export function starsFollowingSize(svg: SVGSVGElement, count: number, seed: number): () => void {
  let width = -1, depth = 0, timer = 0;
  const draw = () => {
    width = svg.clientWidth;
    depth = svg.clientHeight * ROOM;
    stars(svg, Math.round(count * ROOM), seeded(seed), depth);
  };
  const watch = new ResizeObserver(() => {
    svg.setAttribute('viewBox', `0 0 ${svg.clientWidth} ${svg.clientHeight}`); // 1:1, the stars never stretch
    if (svg.clientWidth === width && svg.clientHeight <= depth) return; // e.g. a planet opening: the stars stay put
    window.clearTimeout(timer);
    if (width < 0) draw();
    else timer = window.setTimeout(draw, SETTLE_MS);
  });
  watch.observe(svg);
  return () => { watch.disconnect(); window.clearTimeout(timer); };
}

/** A meteor is worth drawing only where the visitor can see it. */
function inView(section: HTMLElement): boolean {
  const r = section.getBoundingClientRect();
  return getMode() === 'space' && r.bottom > 0 && r.top < window.innerHeight;
}

/** The visible band of the section, in its own coordinates. */
function visibleBand(section: HTMLElement): [number, number] {
  const r = section.getBoundingClientRect();
  return [Math.max(0, -r.top), Math.min(section.clientHeight, window.innerHeight - r.top)];
}

function fireMeteor(section: HTMLElement): void {
  const m = document.createElement('div'), w = section.clientWidth, [from, to] = visibleBand(section);
  const ang = 18 + Math.random() * 16, len = 380 + Math.random() * 260;
  m.className = 'meteor';
  m.style.left = w * (.1 + Math.random() * .7) + 'px';
  m.style.top = from + (to - from) * (.05 + Math.random() * .45) + 'px'; // the upper half of what is on screen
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
