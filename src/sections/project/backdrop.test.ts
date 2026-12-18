/**
 * backdrop.test.ts
 *
 * Checks the arithmetic of the project page backdrop: galaxy box, bitmap size and star count.
 */
import { describe, expect, it } from 'vitest';
import { bitmapSize, galaxyBox, starCount } from './backdrop';

describe('backdrop', () => {
  it('galaxyBox centres the stage', () => {
    expect(galaxyBox({ x: 864, y: 396, size: 1170 })).toEqual({ left: 279, top: -189, width: 1170, height: 1170 });
  });
  it('bitmapSize is 1.4x the side, capped at 1600', () => {
    expect(bitmapSize(1170)).toBe(1600);
    expect(bitmapSize(663)).toBe(928);
  });
  it('starCount stays between 3500 and 10000', () => {
    expect(starCount(1170)).toBeLessThanOrEqual(10000);
    expect(starCount(663)).toBeGreaterThanOrEqual(3500);
  });
});
