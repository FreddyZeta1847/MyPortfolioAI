/**
 * skies.test.ts
 *
 * Checks that the four jobs and their constellation drawings agree: one sky per job, sticks that
 * point at real stars, the mockup's positions and logos, and the jobs' content.
 */
import { describe, expect, it } from 'vitest';
import { experience } from '../../data/experience';
import { skies, skyOf } from './skies';

describe('experience skies', () => {
  it('every job has a sky', () => {
    for (const job of experience) expect(skyOf(job.company)).toBeDefined();
    expect(Object.keys(skies).length).toBe(experience.length);
  });

  it('sticks point at real stars', () => {
    for (const sky of Object.values(skies)) {
      expect(sky.sticks.length).toBeGreaterThanOrEqual(5);
      for (const pair of sky.sticks) for (const i of pair) expect(i).toBeLessThan(sky.stars.length);
      const sizes = sky.stars.map((s) => s[2]);
      expect(sizes[0]).toBe(Math.max(...sizes));
    }
  });

  it('keeps the positions of the mockup', () => {
    const e = skyOf('expert.ai');
    expect([e.left, e.top, e.turn, e.box]).toEqual([25, 352, 'rotate(-16 120 100)', '0 54 240 104']);
    expect(skyOf('PORINI').left).toBe(3.5);
    expect(experience.map((j) => skyOf(j.company).top)).toEqual([30, 352, 20, 280]);
  });

  it('has crops for PORINI and expert.ai and monograms for the others', () => {
    expect('file' in experience[0].logo && 'file' in experience[1].logo).toBe(true);
    expect(experience[2].logo).toEqual({ mono: 'P' });
    expect(experience[3].logo).toEqual({ mono: 'FS' });
  });

  it('has the content of every job', () => {
    for (const j of experience) {
      for (const text of [j.company, j.role, j.period, j.description]) expect(text.length).toBeGreaterThan(0);
      expect(j.competencies.length).toBeGreaterThanOrEqual(3);
    }
    expect(experience.map((j) => !!j.current)).toEqual([false, false, true, true]);
  });
});
