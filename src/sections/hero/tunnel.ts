/**
 * tunnel.ts
 *
 * The trip between the hero and space: goFromHero(id) plays the tunnel and lands on a section,
 * returnToHero() plays it backwards. Mode changes go through src/lib/mode; the classes `leaving`
 * and `no-anim` (on <html> and #top) only drive the hero's transitions. With reduced motion the
 * switch is instant and the hero words are never hidden half-way.
 */
import { getMode, setMode } from '../../lib/mode';
import { reduceMotion } from '../../lib/motion';
import { fadeVeil, warpBack, warpOut } from './warp';

let warping = false;
const root = document.documentElement;
const hero = (): HTMLElement | null => document.getElementById('top');

export const isWarping = (): boolean => warping;

/** Sections load lazily: wait up to 3 s for the target, then give up quietly. */
function whenThere(id: string, run: (el: HTMLElement) => void): void {
  let tries = 0;
  const timer = window.setInterval(() => {
    const el = document.getElementById(id);
    if (el || ++tries > 60) {
      window.clearInterval(timer);
      if (el) run(el);
    }
  }, 50);
}

function jumpTo(el: HTMLElement): void {
  root.style.scrollBehavior = 'auto';
  el.scrollIntoView();
  root.style.scrollBehavior = '';
}

function enterSpace(id: string): void {
  setMode('space');
  root.classList.remove('leaving');
  const top = hero();
  top?.classList.add('no-anim'); // reset quietly: the hero is hidden now
  top?.classList.remove('leaving');
  whenThere(id, jumpTo);
  requestAnimationFrame(() => top?.classList.remove('no-anim'));
  warping = false;
}

/** Back home: start the hero in its "left" state (zoomed, dark, words gone) and let it arrive. */
function enterHero(): void {
  const top = hero();
  if (!top) { warping = false; return; }
  top.classList.add('no-anim', 'leaving');
  setMode('hero');
  root.classList.add('leaving');
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  root.style.scrollBehavior = '';
  void top.offsetWidth; // commit the start state before transitions come back
  top.classList.remove('no-anim');
  requestAnimationFrame(() => {
    top.classList.remove('leaving');
    fadeVeil(0, 900);
    window.setTimeout(() => { root.classList.remove('leaving'); warping = false; }, 1400);
  });
}

/** Hero → tunnel → space, scrolled to the section `id`. Ignored while a trip is running. */
export function goFromHero(id: string): void {
  if (warping || getMode() !== 'hero') return;
  warping = true;
  if (!reduceMotion()) {
    root.classList.add('leaving');
    hero()?.classList.add('leaving');
  }
  warpOut(() => enterSpace(id));
}

/** Space → reverse tunnel → hero. Ignored in the hero or while a trip is running. */
export function returnToHero(): void {
  if (warping || getMode() !== 'space') return;
  warping = true;
  root.classList.add('leaving');
  warpBack(enterHero);
}
