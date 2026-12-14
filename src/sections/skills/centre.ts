/**
 * centre.ts
 *
 * Scrolls the page so an opened planet and its moons are in view: in the middle of the screen on
 * wide layouts, near the top on phones (where the planets are a list and the moons open under the
 * planet). Smooth, or instant with reduced motion.
 */
import { reduceMotion } from '../../lib/motion';
import { CENTRE, H } from './geometry';

export interface Closing { lunar: HTMLElement; height: number }

export function centreOpened(solar: HTMLElement, planet: HTMLElement, closing: Closing | null): void {
  let by: number;
  if (matchMedia('(max-width: 760px)').matches) {
    by = planet.getBoundingClientRect().top - 96;
    // moons closing above this planet are about to pull the list up by their height
    if (closing && closing.lunar.compareDocumentPosition(planet) & Node.DOCUMENT_POSITION_FOLLOWING) by -= closing.height;
  } else {
    const box = solar.getBoundingClientRect();
    by = box.top + box.height * CENTRE[1] / H - innerHeight / 2;
  }
  if (Math.abs(by) > 24) scrollBy({ top: by, behavior: reduceMotion() ? 'auto' : 'smooth' });
}
