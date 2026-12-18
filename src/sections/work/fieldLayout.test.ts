/**
 * fieldLayout.test.ts
 *
 * Pins the field's pure maths (sides, inline style, bounds) to the mockup's formulas.
 */
import { describe, expect, it } from 'vitest';
import { GALAXIES, bulgeSize } from '../../lib/galaxy';
import { FIELD, WIDE_H, WIDE_W, galaxySide, galaxyStyle, wideCentre } from './fieldLayout';

const pct = (v: number) => (v * 100).toFixed(2) + '%';

describe('galaxySide', () => {
  it('opens the note to the right for the left half and to the left for the right half', () => {
    expect(galaxySide({ x: 300 } as never)).toBe('right');
    expect(galaxySide({ x: 900 } as never)).toBe('left');
  });
});

describe('galaxyStyle', () => {
  it('places and sizes the first galaxy as the mockup does', () => {
    const g = GALAXIES[0];
    const s = galaxyStyle(g) as Record<string, string | number>;
    expect(s.left).toBe(pct((g.x - g.size / 2) / FIELD));
    expect(s.top).toBe(pct((g.y - g.size / 2) / FIELD));
    expect(s.width).toBe(pct(g.size / FIELD));
    expect(s['--mw']).toBe(Math.round(g.size * 0.85) + 'px');
    expect(s['--pa']).toBe(g.pa + 'deg');
    expect(s['--tilt']).toBe(g.tilt);
    expect(s['--squash']).toBe((1 + g.tilt) / 2);
    expect(s['--dir']).toBe(g.dir);
    expect(s['--bw']).toBe(bulgeSize(g.shape) + '%');
    const rad = (g.pa * Math.PI) / 180;
    const low = 0.4 * g.tilt;
    expect(s['--label']).toBe(pct(Math.hypot(0.4 * Math.sin(rad), low * Math.cos(rad))));
    expect(s['--reach']).toBe(pct(Math.hypot(0.4 * Math.cos(rad), low * Math.sin(rad))));
  });

  it('keeps every galaxy inside the field', () => {
    for (const g of GALAXIES) {
      expect(g.x - g.size / 2, g.slug).toBeGreaterThanOrEqual(0);
      expect(g.x + g.size / 2, g.slug).toBeLessThanOrEqual(FIELD);
      expect(g.y - g.size / 2, g.slug).toBeGreaterThanOrEqual(0);
      expect(g.y + g.size / 2, g.slug).toBeLessThanOrEqual(FIELD);
    }
  });

  it('places each galaxy in the wide field by stretching its position, not its size', () => {
    const g = GALAXIES[0];
    const s = galaxyStyle(g) as Record<string, string>;
    expect(s['--wl']).toBe(pct((g.x * WIDE_W / FIELD - g.size / 2) / WIDE_W));
    expect(s['--wt']).toBe(pct((g.y * WIDE_H / FIELD - g.size / 2) / WIDE_H));
    expect(s['--ww']).toBe(pct(g.size / WIDE_W));
  });

  it('keeps every galaxy inside the wide field', () => {
    for (const g of GALAXIES) {
      const { x, y } = wideCentre(g);
      expect(x - g.size / 2, g.slug).toBeGreaterThanOrEqual(0);
      expect(x + g.size / 2, g.slug).toBeLessThanOrEqual(WIDE_W);
      expect(y - g.size / 2, g.slug).toBeGreaterThanOrEqual(-g.size * 0.2); // the square's empty top may stick out a little
      expect(y + g.size / 2, g.slug).toBeLessThanOrEqual(WIDE_H);
    }
  });
});
