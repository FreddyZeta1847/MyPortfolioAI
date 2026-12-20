/**
 * spots.test.ts
 *
 * Pod's geometry: he has few places, never lands on something one reads or clicks, and his jump starts
 * and ends at the right place and rises above both.
 */
import { describe, expect, it } from 'vitest';
import { arcAt, arcFrames } from './jump';
import { another, boxAt, covered, freeSpots, isFree, nearest, overlap, sideSpots } from './spots';

const view = { left: 10, top: 80, right: 1270, bottom: 710 }, size = { w: 60, h: 80 };
const title = { left: 100, top: 300, right: 700, bottom: 360 };

describe('freeSpots', () => {
  it('has one place on a ledge, without covering it', () => {
    const spots = freeSpots(view, [title], [title], size);
    expect(spots).toEqual([{ x: 400, y: 299, ledge: true }]);
    expect(overlap(boxAt(spots[0], size), title)).toBe(0);
  });
  it('with something right above the title goes to the sides of the window', () => {
    const above = { left: 80, top: 240, right: 1200, bottom: 290 };
    expect(freeSpots(view, [title], [title, above], size)).toEqual(sideSpots(view, size));
  });
  it('with the sides taken too, looks for open sky', () => {
    const sides = [{ left: 0, top: 80, right: 120, bottom: 710 }, { left: 1160, top: 80, right: 1280, bottom: 710 }];
    const spots = freeSpots(view, [], sides, size);
    expect(spots.length).toBeGreaterThan(0);
    for (const s of spots) expect(isFree(s, size, view, sides)).toBe(true);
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

describe('the next place', () => {
  const spots = [{ x: 100, y: 300, ledge: true }, { x: 500, y: 300, ledge: true }, { x: 900, y: 600, ledge: false }];
  it('is the nearest one when he must leave', () => {
    expect(nearest(spots, { x: 420, y: 300 })).toBe(spots[1]);
    expect(nearest([], spots[0])).toBeNull();
  });
  it('is another of his own places when he feels like it, or none', () => {
    for (let r = 0; r < 1; r += 0.1) expect(another(spots, spots[0], () => r)).toBe(spots[1]);
    expect(another([spots[0], spots[2]], spots[0], () => 0)).toBeNull();
  });
});

describe('the jump', () => {
  it.each([[{ x: 0, y: 500 }, { x: 400, y: 200 }], [{ x: 400, y: 200 }, { x: 0, y: 500 }], [{ x: 50, y: 300 }, { x: 60, y: 300 }]])('goes from %o to %o over the top', (a, b) => {
    expect(arcAt(a, b, 0).y).toBeCloseTo(a.y);
    expect(arcAt(a, b, 1)).toEqual({ x: b.x, y: expect.closeTo(b.y) });
    const highest = Math.min(...Array.from({ length: 50 }, (_, i) => arcAt(a, b, i / 49).y));
    expect(highest).toBeLessThan(Math.min(a.y, b.y) - 40);
  });
  it('stays under a ceiling, and still reaches both ends', () => {
    const a = { x: 0, y: 500 }, b = { x: 400, y: 110 }, ys = Array.from({ length: 50 }, (_, i) => arcAt(a, b, i / 49, 88).y);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(88);
    expect(ys[0]).toBeCloseTo(500);
    expect(ys[49]).toBeCloseTo(110);
  });
  it('has keyframes in order from 0 to 1', () => {
    const offsets = arcFrames({ x: 0, y: 0 }, { x: 10, y: 10 }).map((f) => f.offset as number);
    expect(offsets[0]).toBe(0);
    expect(offsets[offsets.length - 1]).toBe(1);
    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
  });
});
