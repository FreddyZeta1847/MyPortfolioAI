/**
 * edgeTint.ts
 *
 * Safari 26 on the phone colours its bottom toolbar from a solid fixed element touching the bottom
 * edge (the film grain, a full-screen overlay, would freeze it); older browsers use the body
 * background or theme-color. startEdgeTint() adds a thin strip there (shown only on iOS, under the
 * toolbar) and keeps all three equal to the colour at the bottom edge of the screen: the
 * dawn's on the hero, in space the colour of the section under the edge, blended along it. The
 * colours are in edgeColours.ts.
 */
import { getMode, onModeChange } from './mode';
import { colourAt, DAWN, NIGHT, SECTIONS } from './edgeColours';

function edgeColour(): string {
  if (getMode() === 'hero' && document.getElementById('top')) return DAWN; // a project page has no dawn
  const y = window.innerHeight - 1; // the last row of pixels
  for (const [id, stops] of Object.entries(SECTIONS)) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (r && r.top <= y && r.bottom > y) return colourAt(stops, (y - r.top) / r.height);
  }
  return NIGHT; // a project page, or between sections
}

/** Follows scroll, resize and mode changes, once per frame; returns a stop function. */
export function startEdgeTint(): () => void {
  const meta = document.querySelector('meta[name="theme-color"]');
  const strip = document.createElement('div');
  strip.className = 'edge-tint';
  strip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(strip);
  let frame = 0;
  const apply = () => {
    frame = 0;
    const colour = edgeColour();
    meta?.setAttribute('content', colour);
    document.body.style.backgroundColor = colour;
    strip.style.backgroundColor = colour;
  };
  const later = () => { frame ||= requestAnimationFrame(apply); };
  apply();
  window.addEventListener('scroll', later, { passive: true });
  window.addEventListener('resize', later);
  const unsubscribe = onModeChange(later);
  return () => {
    window.removeEventListener('scroll', later);
    window.removeEventListener('resize', later);
    unsubscribe();
    cancelAnimationFrame(frame);
    strip.remove();
  };
}
