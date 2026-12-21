/**
 * hop.ts
 *
 * The trip from one project page to another ("Next", or the browser's Back between two projects),
 * with the browser's own View Transitions: it photographs the old page, `show` draws the new one
 * and the CSS in project.css ("hop") moves both. While it lasts <html> carries data-hop ("next" or
 * "back"). Browsers without it, and reduced motion, just change page.
 */
import { flushSync } from 'react-dom';
import { reduceMotion } from './motion';

/** The length of a hop: the same number as --hop-ms in project.css. */
export const HOP_MS = 1100;

let current: ViewTransition | null = null;

export function hop(direction: 'next' | 'back', show: () => void): void {
  if (reduceMotion() || !document.startViewTransition) return show();
  const root = document.documentElement;
  root.dataset.hop = direction;
  const transition = document.startViewTransition(() => flushSync(show));
  current = transition;
  transition.ready.catch(() => {}); // skipped by a newer hop or a hidden tab: the page has changed anyway
  const end = () => { if (current === transition) delete root.dataset.hop; };
  void transition.finished.then(end, end);
}

/** 1 while hopping to the next project, -1 while going back, 0 otherwise. */
export function hopping(): number {
  const direction = document.documentElement.dataset.hop;
  return direction ? (direction === 'next' ? 1 : -1) : 0;
}
