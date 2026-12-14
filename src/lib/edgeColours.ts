/**
 * edgeColours.ts
 *
 * The colour of the screen's bottom edge: the dawn's, and for each space section a list of stops
 * sampled from the rendered sections at 390×844 (median of the edge, left and right). colourAt()
 * blends between the two stops around a point of the section.
 */
export type Stops = [number, string][];

export const DAWN = '#ce703e';
export const NIGHT = '#060b1f';
/** Section id → [how far down the section the screen's bottom edge is, colour there]. */
export const SECTIONS: Record<string, Stops> = {
  work: [[0, NIGHT]],
  skills: [[0, NIGHT], [1, '#081130']],
  experience: [[0, '#081130'], [1, '#0d1a44']],
  education: [[0, '#0d1a44'], [0.25, '#314584'], [0.333, '#4b5d9c'], [0.417, '#99787d'], [0.5, '#4c2d1f'], [0.75, '#341e17'], [1, '#3e1d12']],
  contact: [[0, '#3e1d12'], [0.333, '#3e1d12'], [0.667, '#5c2313'], [1, '#8a3619']],
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/** The colour at fraction f of a section, blended between the two stops around it. */
export function colourAt(stops: Stops, f: number): string {
  const after = stops.findIndex(([at]) => at >= f);
  if (after <= 0) return after === 0 ? stops[0][1] : stops[stops.length - 1][1];
  const [a, ca] = stops[after - 1], [b, cb] = stops[after];
  const t = (f - a) / (b - a), from = rgb(ca), to = rgb(cb);
  return hex(from.map((v, i) => v + (to[i] - v) * t));
}
