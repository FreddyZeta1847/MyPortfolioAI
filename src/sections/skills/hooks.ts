/**
 * hooks.ts
 *
 * Two small hooks of the Skills section: useOnScreen() tells whether an element is in view (motion
 * runs only then); useFit() keeps the CSS variable --k at the element's width / the drawing's
 * width, so every size in the solar system follows the container (resize, rotation, layout change).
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

export function useFit(ref: RefObject<HTMLElement>, width: number): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => el.style.setProperty('--k', (el.clientWidth / width).toFixed(3));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, width]);
}
