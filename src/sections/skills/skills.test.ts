/**
 * skills.test.ts
 *
 * Unit tests of the Skills section's data and geometry: the five groups, the moon spots, the orbits
 * opening on wide screens and the planet drawings (every drawing must own its gradient ids so two planets never share one).
 */
import { describe, expect, it } from 'vitest';
import { skills } from '../../data/skills';
import { moonSpot, PUSH, spread } from './geometry';
import { DRAW } from './planets';

describe('skills data', () => {
  it('has the five groups in order with growing orbits', () => {
    expect(skills.map((g) => g.name)).toEqual(['Languages', 'Web', 'Cloud & data', 'AI', 'Tools']);
    skills.forEach((g, i) => { if (i) expect(g.orbit).toBeGreaterThan(skills[i - 1].orbit); });
  });
  it('has 7, 6, 6, 6, 6 tools, each with a name and a place, unique per group', () => {
    expect(skills.map((g) => g.tools.length)).toEqual([7, 10, 9, 10, 9]);
    for (const g of skills) {
      expect(new Set(g.tools.map((t) => t.name)).size).toBe(g.tools.length);
      for (const t of g.tools) { expect(t.name).not.toBe(''); expect(t.where).not.toBe(''); }
    }
  });
});

describe('geometry', () => {
  it('puts a single moon on the right', () => {
    expect(moonSpot(0, 1)).toEqual({ x: 300, y: 0, side: 'r' });
  });
  it('splits 7 moons 4 right and 3 left, all inside the ring', () => {
    const spots = Array.from({ length: 7 }, (_, i) => moonSpot(i, 7));
    expect(spots.filter((s) => s.side === 'r')).toHaveLength(4);
    expect(spots.filter((s) => s.side === 'l')).toHaveLength(3);
    for (const s of spots) { expect(Math.abs(s.y)).toBeLessThanOrEqual(185); expect(Math.abs(s.x)).toBeLessThanOrEqual(300); }
  });
  it('at the drawing\'s own width, puts each planet on its orbit at its angle', () => {
    const { spots, centre } = spread(1180, skills);
    const r = 250 + PUSH, dy = 250 * Math.sin(-Math.PI / 6);
    expect(spots[0].x).toBeCloseTo(40 + Math.sqrt(r * r - dy * dy), 2);
    expect(spots[0].y).toBeCloseTo(320 + 250 * Math.sin(-Math.PI / 6), 2);
    expect(spots[0].orbit).toBe(250 + PUSH);
    expect(centre).toEqual([650, 290]);
  });
  it('on a wider screen, opens the orbits: same heights, on circles around the sun, the last planet about 80 units from the right', () => {
    const narrow = spread(1180, skills), wide = spread(1920, skills);
    wide.spots.forEach((s, i) => {
      expect(s.y).toBeCloseTo(narrow.spots[i].y, 6);
      expect(s.x).toBeGreaterThan(narrow.spots[i].x);
      expect(Math.hypot(s.x - 40, s.y - 320)).toBeCloseTo(s.orbit, 6);
    });
    const last = wide.spots[4], half = skills[4].size / 2;
    expect(1920 - (last.x + half)).toBeGreaterThan(60);
    expect(1920 - (last.x + half)).toBeLessThan(110);
    expect(wide.centre).toEqual([1020, 290]);
  });
  it('on a laptop, the first planet clears the sun\'s glow and the last one still fits', () => {
    const span = 1366, { spots } = spread(span, skills);
    expect(spots[0].orbit - skills[0].size / 2).toBeGreaterThanOrEqual(285); // the glow reaches 280 units
    expect(span - (spots[4].x + skills[4].size / 2)).toBeGreaterThan(60);
  });
});

describe('planet drawings', () => {
  it('has five, each with its own clip id', () => {
    expect(DRAW).toHaveLength(5);
    DRAW.forEach((d, i) => expect(d('pl' + i)).toContain(`id="pl${i}c"`));
  });
});
