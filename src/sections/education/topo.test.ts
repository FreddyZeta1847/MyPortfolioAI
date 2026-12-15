/**
 * topo.test.ts
 *
 * Checks the contour lines of the Education ground: count, points, weights and determinism.
 */
import { describe, expect, it } from 'vitest';
import { topoPaths } from './topo';

describe('topoPaths', () => {
  const lines = topoPaths(1440, 900);

  it('draws 11 + 13 + 9 lines of 73 points', () => {
    expect(lines).toHaveLength(33);
    lines.forEach((l) => expect(l.points.split(' ')).toHaveLength(73));
  });

  it('makes every fifth line of a peak stronger', () => {
    expect(lines.slice(0, 11).map((l) => [l.width, l.opacity])).toEqual(
      Array.from({ length: 11 }, (_, k) => ((k + 1) % 5 === 0 ? [1, 0.26] : [0.6, 0.13])),
    );
  });

  it('is deterministic', () => {
    expect(topoPaths(1440, 900)).toEqual(lines);
  });
});
