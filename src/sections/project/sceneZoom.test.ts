/**
 * sceneZoom.test.ts
 *
 * Checks the scene zoom rule: never below 1, one and a half at most, growing with the column.
 */
import { describe, expect, it } from 'vitest';
import { sceneZoom } from './sceneZoom';

describe('sceneZoom', () => {
  it('never shrinks', () => {
    expect(sceneZoom(620)).toBe(1);
    expect(sceneZoom(400)).toBe(1);
  });
  it('grows with the column up to one and a half', () => {
    expect(sceneZoom(930)).toBe(1.5);
    expect(sceneZoom(1400)).toBe(1.5);
    expect(sceneZoom(775)).toBeCloseTo(1.25, 2);
  });
});
