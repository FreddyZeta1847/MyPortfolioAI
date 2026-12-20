/**
 * spots.test.ts
 *
 * Pod's geometry: he never lands on something one reads or clicks, prefers ledges, and his jump starts
 * and ends at the right place and rises above both.
 */
import { describe, expect, it } from 'vitest';
import { arcAt, arcFrames } from './jump';
import { boxAt, covered, freeSpots, isFree, overlap, pickSpot } from './spots';

const view = { left: 10, top: 80, right: 1270, bottom: 710 }, size = { w: 60, h: 80 };
const title = { left: 100, top: 300, right: 700, bottom: 360 };

describe('freeSpots', () => {
  it('stands on a title without covering it', () => {
    const spots = freeSpots(view, [title], [title], size);
    expect(spots.filter((s) => s.ledge).length).toBeGreaterThan(0);
    for (const s of spots) {
      expect(overlap(boxAt(s, size), title)).toBe(0);
      expect(isFree(s, size, view, [title])).toBe(true);
    }
  });
  it('skips a ledge with something right above it', () => {
    const above = { left: 0, top: 240, right: 1280, bottom: 290 };
    expect(freeSpots(view, [title], [title, above], size).some((s) => s.ledge)).toBe(false);
  });
  it('with no room anywhere takes the place that covers least', () => {
    const wall = { left: 0, top: 0, right: 1280, bottom: 720 }, half = { left: 0, top: 0, right: 640, bottom: 720 };
    const [spot, ...rest] = freeSpots(view, [], [wall, half], size);
    expect(rest).toEqual([]);
    expect(spot.x).toBeGreaterThan(640);
    expect(covered(spot, size, [wall])).toBeGreaterThan(0);
  });
  it('finds nothing in a window smaller than Pod', () => {
    expect(freeSpots({ left: 0, top: 0, right: 40, bottom: 40 }, [], [], size)).toEqual([]);
  });
});

describe('pickSpot', () => {
  const spots = [{ x: 100, y: 300, ledge: true }, { x: 500, y: 300, ledge: true }, { x: 900, y: 600, ledge: false }];
  it('does not go back where it has just been', () => {
    for (let r = 0; r < 1; r += 0.1) expect(pickSpot(spots, spots[0], [spots[1]], () => r)).toBe(spots[2]);
  });
  it('still picks something when everything is recent, and nothing from nothing', () => {
    expect(pickSpot(spots, spots[0], spots, () => 0.99)).not.toBeNull();
    expect(pickSpot([], spots[0], [], () => 0)).toBeNull();
  });
});

describe('the jump', () => {
  it.each([[{ x: 0, y: 500 }, { x: 400, y: 200 }], [{ x: 400, y: 200 }, { x: 0, y: 500 }], [{ x: 50, y: 300 }, { x: 60, y: 300 }]])('goes from %o to %o over the top', (a, b) => {
    expect(arcAt(a, b, 0).y).toBeCloseTo(a.y);
    expect(arcAt(a, b, 1)).toEqual({ x: b.x, y: expect.closeTo(b.y) });
    const highest = Math.min(...Array.from({ length: 50 }, (_, i) => arcAt(a, b, i / 49).y));
    expect(highest).toBeLessThan(Math.min(a.y, b.y) - 40);
  });
  it('has keyframes in order from 0 to 1', () => {
    const offsets = arcFrames({ x: 0, y: 0 }, { x: 10, y: 10 }).map((f) => f.offset as number);
    expect(offsets[0]).toBe(0);
    expect(offsets[offsets.length - 1]).toBe(1);
    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
  });
});
