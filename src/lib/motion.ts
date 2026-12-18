/**
 * motion.ts
 *
 * Reduced-motion and touch checks used by every section: reduceMotion() and noHover() read the
 * media queries once per call.
 */

const REDUCE = '(prefers-reduced-motion: reduce)';

export const reduceMotion = (): boolean => matchMedia(REDUCE).matches;

/** Touch screens without hover (phones, tablets): hover effects need a tap equivalent. */
export const noHover = (): boolean => matchMedia('(hover: none)').matches;
