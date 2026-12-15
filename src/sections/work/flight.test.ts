/**
 * flight.test.ts
 *
 * Pins stageTransform (the move from a galaxy's place to the project page's stage) to the
 * numbers of galaxyStage, and checks it is computed from the window it is given, never cached.
 */
import { describe, expect, it } from 'vitest';
import { stageTransform } from './flight';

const box = { left: 100, top: 50, width: 200, height: 200 };

describe('stageTransform', () => {
  it('moves the galaxy centre to the desktop stage and scales it to the stage size', () => {
    expect(stageTransform(box, 1440, 900)).toBe('translate(664px, 246px) scale(5.85)');
  });

  it('uses the phone stage on a narrow window', () => {
    expect(stageTransform(box, 390, 844)).toBe(`translate(${195 - 200}px, ${844 * 0.34 - 150}px) scale(${663 / 200})`);
  });

  it('gives a different move for a different window', () => {
    expect(stageTransform(box, 1440, 900)).not.toBe(stageTransform(box, 1000, 700));
  });
});
