/**
 * motion.ts
 *
 * Reduced-motion and touch checks used by every section: reduceMotion() and noHover() read the
 * media queries once per call; useReducedMotion() follows changes while a component is mounted.
 */
import { useEffect, useState } from 'react';

const REDUCE = '(prefers-reduced-motion: reduce)';

export const reduceMotion = (): boolean => matchMedia(REDUCE).matches;

/** Touch screens without hover (phones, tablets): hover effects need a tap equivalent. */
export const noHover = (): boolean => matchMedia('(hover: none)').matches;

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(reduceMotion);
  useEffect(() => {
    const query = matchMedia(REDUCE);
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}
