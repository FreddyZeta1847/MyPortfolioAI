/**
 * useLit.ts
 *
 * Tells a constellation when to be "lit" (joined stars, figure, description, logo): at once with
 * reduced motion; when it crosses the middle of the screen on touch screens; on pointer enter or
 * focus (until pointer leave or blur) everywhere else.
 */
import { useEffect, useState, type RefObject } from 'react';
import { noHover, reduceMotion } from '../../lib/motion';

function watchScroll(el: HTMLElement, set: (v: boolean) => void): () => void {
  const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: '-30% 0px -30% 0px' });
  io.observe(el);
  return () => io.disconnect();
}

function watchPointer(el: HTMLElement, set: (v: boolean) => void): () => void {
  const on = () => set(true);
  const off = () => { if (!el.matches(':hover, :focus')) set(false); };
  const events: [string, () => void][] = [['pointerenter', on], ['focus', on], ['pointerleave', off], ['blur', off]];
  for (const [name, fn] of events) el.addEventListener(name, fn);
  return () => { for (const [name, fn] of events) el.removeEventListener(name, fn); };
}

export function useLit(ref: RefObject<HTMLElement>): boolean {
  const [lit, setLit] = useState(reduceMotion);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion()) return;
    return noHover() ? watchScroll(el, setLit) : watchPointer(el, setLit);
  }, [ref]);
  return lit;
}
