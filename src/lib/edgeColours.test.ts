/**
 * edgeColours.test.ts
 *
 * The colour of the screen's bottom edge along a section: exact on a stop, blended between two,
 * held before the first and after the last.
 */
import { describe, expect, it } from 'vitest';
import { colourAt } from './edgeColours';

const stops: [number, string][] = [[0, '#000000'], [0.5, '#ff0080'], [1, '#ffffff']];

describe('colourAt', () => {
  it('is exact on a stop', () => {
    expect(colourAt(stops, 0)).toBe('#000000');
    expect(colourAt(stops, 0.5)).toBe('#ff0080');
    expect(colourAt(stops, 1)).toBe('#ffffff');
  });
  it('blends between two stops', () => {
    expect(colourAt(stops, 0.25)).toBe('#800040');
  });
  it('holds outside the stops', () => {
    expect(colourAt(stops, -1)).toBe('#000000');
    expect(colourAt(stops, 2)).toBe('#ffffff');
    expect(colourAt([[0, '#123456']], 0.7)).toBe('#123456');
  });
});
