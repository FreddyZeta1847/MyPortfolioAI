/**
 * Stars.tsx
 *
 * The fixed field of stars behind a project page (and the not-found page), redrawn on resize.
 */
import { useEffect, useRef } from 'react';
import { stars } from '../../lib/sky';

export default function Stars() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const draw = () => ref.current && stars(ref.current, 320);
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);
  return <svg id="project-sky" ref={ref} aria-hidden="true" />;
}
