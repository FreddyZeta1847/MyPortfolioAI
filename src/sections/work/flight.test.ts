/**
 * flight.test.ts
 *
 * Pins stageTransform (the move from a galaxy's place to the project page's stage) to the
 * numbers of galaxyStage, and checks it is computed from the window it is given, never cached.
 */
import { describe, expect, it } from 'vitest';
import { galaxyStage } from '../../lib/galaxy';
import { stageTransform } from './flight';

const box = { left: 100, top: 50, width: 200, height: 200 };

describe('stageTransform', () => {
  it('moves the galaxy centre to the desktop stage and scales it to the stage size', () => {
    const s = galaxyStage(1440, 900); // centre (993.6, 450), side 864: right of the card (galaxy.test.ts)
    expect(stageTransform(box, 1440, 900)).toBe(`translate(${s.x - 200}px, ${s.y - 150}px) scale(${s.size / 200})`);
  });

  it('uses the phone stage on a narrow window', () => {
    const s = galaxyStage(390, 844); // centre (195, 253.2), side 460.2: above the card
    expect(stageTransform(box, 390, 844)).toBe(`translate(${s.x - 200}px, ${s.y - 150}px) scale(${s.size / 200})`);
  });

  it('gives a different move for a different window', () => {
    expect(stageTransform(box, 1440, 900)).not.toBe(stageTransform(box, 1000, 700));
  });
});
