/**
 * fieldLayout.ts
 *
 * Pure maths of the field of galaxies (port of build() in mockups/redesign/galaxies.js): which side
 * a galaxy's note opens to and the inline style (percent position, custom properties) of its button.
 */
import type { CSSProperties } from 'react';
import { bulgeSize, type Galaxy } from '../../lib/galaxy';

/** The field is a square design space of FIELD x FIELD units; positions are percentages of it. */
export const FIELD = 1180;

const pct = (v: number) => (v * 100).toFixed(2) + '%';
const rad = (d: number) => (d * Math.PI) / 180;

// Escape Room sits in the corner: a side note would cover the AI Calendar label, so its note opens under it.
const NOTE_BELOW = new Set(['escape-room']);

export const galaxySide = (g: Pick<Galaxy, 'x'> & { slug?: string }): 'left' | 'right' | 'below' =>
  g.slug && NOTE_BELOW.has(g.slug) ? 'below' : g.x < FIELD / 2 ? 'right' : 'left';

/** How far the tilted disc reaches down (for the name) and sideways (for the note), as a share of its width. */
function extents(g: Galaxy): { label: number; reach: number } {
  const a = 0.4, low = a * g.tilt, sin = Math.sin(rad(g.pa)), cos = Math.cos(rad(g.pa));
  return { label: Math.hypot(a * sin, low * cos), reach: Math.hypot(a * cos, low * sin) };
}

export function galaxyStyle(g: Galaxy): CSSProperties {
  const { label, reach } = extents(g);
  return {
    left: pct((g.x - g.size / 2) / FIELD),
    top: pct((g.y - g.size / 2) / FIELD),
    width: pct(g.size / FIELD),
    '--mw': Math.round(g.size * 0.85) + 'px',
    '--pa': g.pa + 'deg',
    '--tilt': g.tilt,
    '--squash': (1 + g.tilt) / 2,
    '--dir': g.dir,
    '--label': pct(label),
    '--reach': pct(reach),
    '--bw': bulgeSize(g.shape) + '%',
  } as CSSProperties;
}
