/**
 * pillEdge.ts
 *
 * Distance from the centre of a pill (half-width a, half-height b) to its edge along a direction
 * given by |cos| (c) and |sin| (s). Used by the Copy email button to start its rays on the edge.
 */
export function pillEdge(a: number, b: number, c: number, s: number): number {
  const flat = a - b; // the two ends are half circles of radius b
  return s > 0 && (c * b) / s <= flat ? b / s : c * flat + Math.sqrt(b * b - s * s * flat * flat);
}
