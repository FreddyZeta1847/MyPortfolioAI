/**
 * mode.ts
 *
 * Whether the visitor is on the hero (the dawn, its own page) or in space (the sections). The
 * mode lives on <html> as the class `at-hero` or `in-space`, which the CSS of every section reads.
 * setMode() is idempotent and touches only those two classes; useMode() re-renders on change.
 * In dev builds window.__setMode lets the e2e tests skip the hero tunnel.
 */
import { useSyncExternalStore } from 'react';

export type Mode = 'hero' | 'space';

const listeners = new Set<() => void>();

export function getMode(): Mode {
  return document.documentElement.classList.contains('in-space') ? 'space' : 'hero';
}

export function setMode(mode: Mode): void {
  const root = document.documentElement.classList;
  root.toggle('at-hero', mode === 'hero');
  root.toggle('in-space', mode === 'space');
  listeners.forEach((fn) => fn());
}

/** Calls fn after every setMode(); returns the unsubscribe function. */
export function onModeChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const useMode = (): Mode => useSyncExternalStore(onModeChange, getMode);

if (import.meta.env.DEV) (window as Window & { __setMode?: typeof setMode }).__setMode = setMode;
