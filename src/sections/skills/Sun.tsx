/**
 * Sun.tsx
 *
 * The sun of the solar system: glow, turning corona, disc and flash layers, plus (unless motion is
 * reduced) a transparent button over the disc that makes it flare. The SVG interiors are static
 * strings from sun.ts, written by us. `orbits` are the planets' orbit radii, for the flare's timing.
 */
import type { RefObject } from 'react';
import { reduceMotion } from '../../lib/motion';
import { flare } from './flare';
import { sunParts } from './sunMarkup';

const PARTS = sunParts();

export default function Sun({ solarRef, orbits }: { solarRef: RefObject<HTMLElement>; orbits: number[] }) {
  return (
    <div className="sol">
      <i className="sol-glow" />
      <svg className="sol-rays" viewBox="-280 -280 560 560" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PARTS.rays }} />
      <svg className="sol-disc" viewBox="-280 -280 560 560" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PARTS.disc }} />
      <i className="sol-flash" />
      {!reduceMotion() && (
        <button type="button" className="sol-hit" aria-label="Make the sun flare"
          onClick={() => solarRef.current && flare(solarRef.current, orbits)} />
      )}
    </div>
  );
}
