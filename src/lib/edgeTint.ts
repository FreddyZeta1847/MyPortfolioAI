/**
 * edgeTint.ts
 *
 * Safari 26 on the phone colours its top and bottom toolbars from a solid fixed element touching
 * each edge (the film grain, a full-screen overlay, would freeze them; without one it uses the body
 * background, which stays night). startEdgeTint() adds a thin strip at each edge (shown only on iOS,
 * under the toolbars) and keeps each equal to the page's colour at its edge: the dawn's on the hero,
 * in space the colour of the section there, blended along it. theme-color follows the top, for
 * older browsers. The colours are in edgeColours.ts.
 */
import { getMode, onModeChange } from './mode';
import { colourAt, DAWN, NIGHT, SECTIONS } from './edgeColours';

type Edge = 'top' | 'bottom';

function edgeColour(edge: Edge): string {
  if (getMode() === 'hero' && document.getElementById('top')) return DAWN[edge]; // a project page has no dawn
  const y = edge === 'top' ? 0 : window.innerHeight - 1; // the first or last row of pixels
  for (const [id, stops] of Object.entries(SECTIONS)) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (r && r.top <= y && r.bottom > y) return colourAt(stops, (y - r.top) / r.height);
  }
  return NIGHT; // a project page, or between sections
}

/** Follows scroll, resize and mode changes, once per frame; returns a stop function. */
export function startEdgeTint(): () => void {
  const meta = document.querySelector('meta[name="theme-color"]');
  const strips = (['top', 'bottom'] as const).map((edge) => {
    const strip = document.createElement('div');
    strip.className = `edge-tint ${edge}`;
    strip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(strip);
    return { edge, strip };
  });
  let frame = 0;
  const apply = () => {
    frame = 0;
    for (const { edge, strip } of strips) strip.style.backgroundColor = edgeColour(edge);
    meta?.setAttribute('content', edgeColour('top'));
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
    strips.forEach(({ strip }) => strip.remove());
  };
}
