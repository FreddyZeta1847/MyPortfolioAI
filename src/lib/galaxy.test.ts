/**
 * galaxy.test.ts
 *
 * Every project has exactly one galaxy (and the reverse), and the stage where a galaxy lands is
 * the same maths as the mockup on a desktop and a phone screen.
 */
import { describe, expect, it } from 'vitest';
import { GALAXIES, galaxyStage } from './galaxy';
import { projects } from '../data/projects';

describe('galaxies', () => {
  it('pairs every project with one galaxy', () => {
    expect(GALAXIES.map((g) => g.slug).sort()).toEqual(projects.map((p) => p.slug).sort());
  });
  it('lands on the mockup stage', () => {
    expect(galaxyStage(1440, 900)).toEqual({ x: 864, y: 396, size: 1170 });
    const phone = galaxyStage(390, 844);
    expect(phone.x).toBe(195);
    expect(phone.y).toBeCloseTo(286.96, 2);
    expect(phone.size).toBeCloseTo(663, 2);
  });
});
