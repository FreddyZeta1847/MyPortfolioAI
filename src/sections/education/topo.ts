/**
 * topo.ts
 *
 * Contour lines of the ground under the Education horizon: three wobbly "hills" (11, 13 and 9
 * rings) as SVG polygon points. Pure and deterministic; the section redraws it on every resize.
 */
export interface TopoLine { points: string; width: number; opacity: number }

const STEPS = 72;

function ring(px: number, py: number, k: number, i: number): string {
  const base = i * 22;
  const pts: string[] = [];
  for (let t = 0; t <= STEPS; t++) {
    const a = (t / STEPS) * Math.PI * 2;
    const wob = 1 + 0.16 * Math.sin(a * 3 + k + i * 0.3) + 0.08 * Math.sin(a * 5 + i * 0.7);
    pts.push(`${(px + Math.cos(a) * base * 1.6 * wob).toFixed(1)},${(py + Math.sin(a) * base * wob).toFixed(1)}`);
  }
  return pts.join(' ');
}

export function topoPaths(w: number, h: number): TopoLine[] {
  const peaks: [number, number, number][] = [[w * 0.14, h * 0.8, 11], [w * 0.6, h * 0.55, 13], [w * 0.93, h * 0.25, 9]];
  return peaks.flatMap(([px, py, n], k) =>
    Array.from({ length: n }, (_, j) => {
      const i = j + 1;
      const strong = i % 5 === 0;
      return { points: ring(px, py, k, i), width: strong ? 1 : 0.6, opacity: strong ? 0.26 : 0.13 };
    }),
  );
}
