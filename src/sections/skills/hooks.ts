/**
 * hooks.ts
 *
 * Two small hooks of the Skills section: useOnScreen() tells whether an element is in view (motion
 * runs only then); useFit() keeps the CSS variable --k at the page column's width / the drawing's
 * width, so every size in the solar system follows the column (resize, rotation, layout change),
 * and returns how many drawing units the element spans (it may be wider than the column).
 */
import { useEffect, useState, type RefObject } from 'react';

export function useOnScreen(ref: RefObject<HTMLElement>): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

const GUTTER = 48; // the page column (.wrap) is min(1180px, 100% - 3rem)

export function useFit(ref: RefObject<HTMLElement>, width: number): number {
  const [span, setSpan] = useState(width);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const k = Math.max(0.1, Math.min(width, el.clientWidth - GUTTER) / width);
      el.style.setProperty('--k', k.toFixed(3));
      setSpan(Math.max(width, el.clientWidth / k));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, width]);
  return span;
}
