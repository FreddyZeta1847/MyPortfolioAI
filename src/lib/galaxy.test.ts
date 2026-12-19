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
  it("lands beside the card: right of it on wide screens, above it on phones and portrait tablets", () => {
    const wide = galaxyStage(1440, 900);
    expect(wide.size).toBeCloseTo(864, 6);
    expect(wide.x).toBeCloseTo(993.6, 6);
    expect(wide.y).toBeCloseTo(450, 6);
    const phone = galaxyStage(390, 844);
    expect(phone.x).toBeCloseTo(195, 6);
    expect(phone.y).toBeCloseTo(253.2, 6);
    expect(phone.size).toBeCloseTo(460.2, 6);
    const tablet = galaxyStage(820, 1180);
    expect(tablet.x).toBeCloseTo(410, 6);
    expect(tablet.size).toBeCloseTo(731.6, 6);
  });
});
