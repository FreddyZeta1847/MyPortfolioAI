/**
 * moons.test.ts
 *
 * Checks the moon maths of the project galaxy: known points on the tilted orbit, which side is
 * near, and that every moon of every galaxy stays inside the screen at the four test sizes.
 */
import { describe, expect, it } from 'vitest';
import { GALAXIES, galaxyStage } from '../../lib/galaxy';
import { MOON_EDGE, moonPoint, orbitRadius } from './moons';

describe('moonPoint', () => {
  it('starts on the right of a face-on orbit, on the far side', () => {
    const p = moonPoint(0, 100, 1, 0);
    expect(p.x).toBeCloseTo(100);
    expect(p.y).toBeCloseTo(0);
    expect(p.near).toBe(false);
  });
  it('squashes the orbit by the tilt; the lower half is near', () => {
    const p = moonPoint(Math.PI / 2, 100, .5, 0);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(50);
    expect(p.near).toBe(true);
  });
  it('turns the orbit by the position angle', () => {
    const p = moonPoint(0, 100, 1, 90);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(100);
  });
});

describe('orbitRadius', () => {
  it('is 40% of the galaxy box when there is room', () => {
    expect(orbitRadius(500, { x: 1000, y: 500 }, 2000, 1000)).toBe(200);
  });
  it('keeps the moons right of the card when the card sits beside the galaxy', () => {
    expect(orbitRadius(500, { x: 1000, y: 500 }, 2000, 1000, { left: 900 })).toBe(100);
  });
  it('keeps the moons above the card when the card sits under the galaxy', () => {
    expect(orbitRadius(500, { x: 1000, y: 500 }, 2000, 1000, { bottom: 560 })).toBe(60);
  });
  it('keeps every moon of every galaxy inside the screen', () => {
    for (const [vw, vh] of [[390, 844], [1366, 768], [820, 1180], [1920, 1080]]) {
      const st = galaxyStage(vw, vh), r = orbitRadius(st.size, st, vw, vh);
      for (const g of GALAXIES) {
        for (let a = 0; a < 2 * Math.PI; a += .1) {
          const p = moonPoint(a, r, g.tilt, g.pa);
          const x = st.x + p.x, y = st.y + p.y;
          expect(x, `${g.slug} at ${vw}`).toBeGreaterThanOrEqual(MOON_EDGE - 1e-6);
          expect(x, `${g.slug} at ${vw}`).toBeLessThanOrEqual(vw - MOON_EDGE + 1e-6);
          expect(y, `${g.slug} at ${vw}`).toBeGreaterThanOrEqual(MOON_EDGE - 1e-6);
          expect(y, `${g.slug} at ${vw}`).toBeLessThanOrEqual(vh - MOON_EDGE + 1e-6);
        }
      }
    }
  });
});
