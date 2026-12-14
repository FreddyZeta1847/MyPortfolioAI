/**
 * education.test.ts
 *
 * Checks the two schools of the Education section: order, years, coordinates and the sight lines.
 */
import { describe, expect, it } from 'vitest';
import { education } from './education';

describe('education', () => {
  it('lists the two schools in order with their details', () => {
    expect(education.map((s) => [s.name, s.years, s.sightHeight, s.dot])).toEqual([
      ['ITIS P. Hensemberger', '2021 – 2025', 276, '#f6efe4'],
      ['Politecnico di Milano', '2025 – now', 446, '#f2a35f'],
    ]);
    education.forEach((s) => {
      expect(s.coords).toMatch(/° N · .*° E$/);
      expect(s.blurb.length).toBeGreaterThan(10);
    });
  });
});
