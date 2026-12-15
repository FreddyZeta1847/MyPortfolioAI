/**
 * flare.ts
 *
 * The sun's flare on click: the disc flashes, the corona stretches, and a wave runs out across the
 * orbits at a steady speed so each planet swells just as the wave reaches it. Sets
 * solar.dataset.flaring while it runs and ignores clicks meanwhile.
 */
const T = 1700, DISC = 106, BEYOND = 95; // sizes in drawing units; the wave dies BEYOND the last orbit
const SNAP = 'cubic-bezier(.16, 1, .3, 1)';

export function flare(solar: HTMLElement, orbits: number[]): void {
  if (solar.dataset.flaring) return;
  solar.dataset.flaring = 'true';
  const FAR = Math.max(...orbits) + BEYOND;
  const q = (sel: string) => solar.querySelector(sel);
  // one keyframe each: they start from, and come back to, whatever the element shows at rest
  q('.sol-flash')?.animate([{ offset: .12, opacity: .9 }], { duration: 1000, easing: 'ease-out' });
  q('.sol-rays')?.animate([{ offset: .16, scale: 1.3 }], { duration: 1600, easing: SNAP }); // `scale`, not transform: the rays keep turning
  q('.sol-disc')?.animate([{ offset: .16, scale: 1.045 }], { duration: 1100, easing: SNAP });
  q('.wave')?.animate([{ r: DISC + 'px', opacity: 0 }, { opacity: .8, offset: .1 }, { r: FAR + 'px', opacity: 0 }], { duration: T });
  solar.querySelectorAll('.globe').forEach((globe, i) => globe.animate([{ offset: .3, scale: 1.16 }],
    { duration: 800, delay: Math.max(0, T * (orbits[i] - DISC) / (FAR - DISC) - 140), easing: SNAP }));
  // shortcut: the timer is not cleared on unmount, harmless because it only touches a detached node.
  setTimeout(() => { delete solar.dataset.flaring; }, T);
}
