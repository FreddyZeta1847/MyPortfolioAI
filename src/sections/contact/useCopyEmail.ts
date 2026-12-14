/**
 * useCopyEmail.ts
 *
 * Behaviour of the "Copy email" button: copies the address, brings daybreak into the pill
 * (class "done", relabel to "Copied"), spills 40 rays and a glow out of it, and resets after
 * 2.4 s. If the browser refuses the clipboard the pill shows the address for 8 s and `refused` lets
 * the section offer a mail link meanwhile. With reduced
 * motion the label just changes. Rays are transient DOM outside React's tree.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { reduceMotion } from '../../lib/motion';
import { pillEdge } from './pillEdge';

export const EMAIL = 'santinifederico06@gmail.com';
const RESET_MS = 2400;
const SHOW_ADDRESS_MS = 8000; // long enough to read or copy it by hand

/** Thin rays leave the pill edge (short upwards, long sideways) and the section glow swells. */
export function daylight(pill: HTMLElement, core: HTMLElement): void {
  const p = pill.getBoundingClientRect(), o = core.getBoundingClientRect();
  const a = p.width / 2, b = p.height / 2, cx = p.left - o.left + a, cy = p.top - o.top + b;
  for (let i = 0; i < 40; i++) {
    const t = ((i + Math.random() * 0.8) / 40) * Math.PI * 2, c = Math.abs(Math.cos(t)), sn = Math.abs(Math.sin(t));
    const from = pillEdge(a, b, c, sn) + 4, reach = 22 + 70 * c * c * (0.6 + Math.random() * 0.4);
    const ray = document.createElement('i');
    ray.className = 'ray';
    ray.style.cssText = `left:${cx}px;top:${cy}px;width:${10 + reach * 0.35}px`;
    core.appendChild(ray);
    ray.animate([
      { transform: `rotate(${t}rad) translateX(${from}px) scaleX(.2)`, opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: `rotate(${t}rad) translateX(${from + reach}px) scaleX(1)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 500, delay: 120 + Math.random() * 160, easing: 'cubic-bezier(.16, 1, .3, 1)' }).onfinish = () => ray.remove();
  }
  core.animate([{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, offset: 0.28 }, { opacity: 0, transform: 'scale(1.14)' }],
    { duration: 2200, easing: 'cubic-bezier(.16, 1, .3, 1)', pseudoElement: '::after' });
}

/** The old word leaves upwards, the new one comes from below. */
export function relabel(label: HTMLElement, text: string): void {
  if (reduceMotion()) { label.textContent = text; return; }
  label.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90%)', opacity: 0 }], { duration: 180, easing: 'ease-in' }).onfinish = () => {
    label.textContent = text;
    label.animate([{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  };
}

export function useCopyEmail(
  pillRef: RefObject<HTMLButtonElement>,
  coreRef: RefObject<HTMLElement>,
  labelRef: RefObject<HTMLElement>,
): { copied: boolean; refused: boolean; copy(): void } {
  const [copied, setCopied] = useState(false);
  const [refused, setRefused] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(() => {
    const pill = pillRef.current, core = coreRef.current, label = labelRef.current;
    if (!pill || !core || !label) return;
    const resetLater = (ms = RESET_MS) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(reset, ms);
    };
    const copiedIt = () => {
      if (!pill.classList.contains('done')) {
        pill.style.minWidth = `${pill.offsetWidth}px`; // "Copied" is shorter: the pill keeps its size
        pill.classList.add('done');
        relabel(label, 'Copied');
        setCopied(true);
      }
      if (!reduceMotion()) daylight(pill, core);
      resetLater();
    };
    // no clipboard (permission, insecure page): the address on the pill, to copy by hand, and a mail link
    const showAddress = () => {
      relabel(label, EMAIL);
      setRefused(true);
      resetLater(SHOW_ADDRESS_MS);
    };
    const reset = () => {
      pill.classList.remove('done');
      pill.style.minWidth = ''; // back to its own width (the screen may have rotated meanwhile)
      relabel(label, 'Copy email');
      setCopied(false);
      setRefused(false);
    };
    (navigator.clipboard?.writeText(EMAIL) ?? Promise.reject(new Error('no clipboard'))).then(copiedIt, showAddress);
  }, [pillRef, coreRef, labelRef]);

  return { copied, refused, copy };
}
