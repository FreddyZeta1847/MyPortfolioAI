/**
 * Stars.tsx
 *
 * The fixed field of stars behind a project page (and the not-found page). Seeded and redrawn once the
 * size settles, so a phone hiding its address bar stretches the same stars instead of new ones.
 */
import { useEffect, useRef } from 'react';
import { starsFollowingSize } from '../../lib/sky';

export default function Stars() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => starsFollowingSize(ref.current!, 320, 3), []);
  return <svg id="project-sky" ref={ref} aria-hidden="true" />;
}
