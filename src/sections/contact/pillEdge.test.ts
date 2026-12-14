/**
 * pillEdge.test.ts
 *
 * Checks the distance from the centre of a pill to its edge (where the daybreak rays start).
 */
import { describe, expect, it } from 'vitest';
import { pillEdge } from './pillEdge';

describe('pillEdge (half-width 100, half-height 20)', () => {
  it('straight side: straight up gives the half-height', () => {
    expect(pillEdge(100, 20, 0, 1)).toBe(20);
  });

  it('straight side at 45 degrees', () => {
    const c = Math.SQRT1_2;
    expect(pillEdge(100, 20, c, c)).toBeCloseTo(20 / c, 5);
  });

  it('round end: straight sideways gives the half-width', () => {
    expect(pillEdge(100, 20, 1, 0)).toBe(100);
  });

  it('round end at a shallow angle', () => {
    const c = 0.98, s = Math.sqrt(1 - 0.9604);
    expect(pillEdge(100, 20, c, s)).toBeCloseTo(c * 80 + Math.sqrt(400 - s * s * 6400), 5);
  });
});
