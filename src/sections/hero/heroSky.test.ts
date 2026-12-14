/**
 * heroSky.test.ts
 *
 * Unit tests of the hero sky's pure helpers: the eased pointer follow and the parallax offsets.
 */
import { describe, expect, it, vi } from 'vitest';
import { easeToward, heroStarSpecs, parallax } from './heroSky';

// lib/mode touches `window` when imported, and these tests run in node
vi.mock('../../lib/mode', () => ({ getMode: () => 'hero' }));

describe('easeToward', () => {
  it('moves 3.5% of the way', () => {
    expect(easeToward(0, 1)).toBeCloseTo(0.035, 10);
  });

  it('never overshoots and gets close after 200 frames', () => {
    let cur = 0;
    for (let i = 0; i < 200; i++) {
      cur = easeToward(cur, 1);
      expect(cur).toBeLessThan(1);
    }
    expect(cur).toBeGreaterThan(0.99);
  });
});

describe('parallax', () => {
  it('moves against the pointer, half as much vertically', () => {
    expect(parallax({ x: 1, y: 1 }, 8)).toEqual({ x: -8, y: -4 });
  });

  it('gives no negative zero at rest', () => {
    const out = parallax({ x: 0, y: 0 }, 2);
    expect(Object.is(out.x, 0)).toBe(true);
    expect(Object.is(out.y, 0)).toBe(true);
  });
});

describe('heroStarSpecs', () => {
  it('draws 110, 45 and 14 stars on the three depths, the same every time', () => {
    const sizes = [0, 1, 2].map((i) => heroStarSpecs(i as 0 | 1 | 2, 1000, 800).length);
    expect(sizes).toEqual([110, 45, 14]);
    expect(heroStarSpecs(0, 1000, 800)).toEqual(heroStarSpecs(0, 1000, 800));
  });

  it('keeps the stars in the top 62% of the sky', () => {
    expect(heroStarSpecs(0, 1000, 800).every((s) => s.cy <= 800 * 0.62)).toBe(true);
  });
});
