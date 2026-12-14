/**
 * skills.test.ts
 *
 * Unit tests of the Skills section's data and geometry: the five groups, the moon spots and the
 * planet drawings (every drawing must own its gradient ids so two planets never share one).
 */
import { describe, expect, it } from 'vitest';
import { skills } from '../../data/skills';
import { at, moonSpot } from './geometry';
import { DRAW } from './planets';

describe('skills data', () => {
  it('has the five groups in order with growing orbits', () => {
    expect(skills.map((g) => g.name)).toEqual(['Languages', 'Web', 'Cloud & data', 'AI', 'Tools']);
    skills.forEach((g, i) => { if (i) expect(g.orbit).toBeGreaterThan(skills[i - 1].orbit); });
  });
  it('has 7, 6, 6, 6, 6 tools, each with a name and a place, unique per group', () => {
    expect(skills.map((g) => g.tools.length)).toEqual([7, 6, 6, 6, 6]);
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
  it('places a point on an orbit around the sun', () => {
    const [x, y] = at(250, -30);
    expect(x).toBeCloseTo(40 + 250 * Math.cos(-Math.PI / 6), 2);
    expect(y).toBeCloseTo(320 + 250 * Math.sin(-Math.PI / 6), 2);
  });
});

describe('planet drawings', () => {
  it('has five, each with its own clip id', () => {
    expect(DRAW).toHaveLength(5);
    DRAW.forEach((d, i) => expect(d('pl' + i)).toContain(`id="pl${i}c"`));
  });
});
