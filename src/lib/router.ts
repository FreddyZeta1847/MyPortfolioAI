/**
 * router.ts
 *
 * The site's whole routing, without a library: the home page at "/" and one page per project at
 * "/projects/<slug>" (Azure serves index.html for both, see public/staticwebapp.config.json).
 *
 * - usePathname(): the current path, re-rendering on navigate() and on browser Back/Forward; from one
 *   project to another the change is animated (lib/hop.ts).
 * - navigate(path, section?, state?): pushes a history entry with `state`; `section` is the home
 *   section to scroll to once the home page is back (consumed by scrollToPendingSection).
 * - followLink(e, path): onClick for <a href>, so ctrl/cmd/middle click still opens a new tab.
 * History state used by the flight into a project: `{ fly: true }` on the project entry,
 * `{ galaxy: slug }` on the home entry it left from (the field flies that galaxy back).
 */
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { hop } from './hop';
import { scrollToElement } from './scrollTo';

const NAVIGATE_EVENT = 'locationchange';
let pendingSection: string | null = null;

export function projectSlugOf(path: string): string | null {
  const match = path.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1]; // a broken escape (%E0%A4%A) is just an unknown project
  }
}

export function navigate(path: string, section: string | null = null, state: Record<string, unknown> | null = null): void {
  pendingSection = section;
  if (path !== window.location.pathname || state) window.history.pushState(state, '', path);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

export function followLink(e: MouseEvent<HTMLAnchorElement>, path: string, section: string | null = null): void {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(path, section);
}

export function usePathname(): string {
  const [path, setPath] = useState(() => window.location.pathname);
  const shown = useRef(path);
  useEffect(() => {
    const show = () => { shown.current = window.location.pathname; setPath(shown.current); };
    const update = (e: Event) => {
      const to = window.location.pathname;
      const swiped = (e as PopStateEvent).hasUAVisualTransition; // the phone's own back swipe has already animated it
      if (swiped || to === shown.current || !projectSlugOf(to) || !projectSlugOf(shown.current)) return show();
      hop(e.type === 'popstate' ? 'back' : 'next', show);
    };
    window.addEventListener('popstate', update);
    window.addEventListener(NAVIGATE_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAVIGATE_EVENT, update);
    };
  }, []);
  return path;
}

/**
 * Called once the home page is back on screen. Sections may still be loading: retry for up to
 * ~3 s. `fallback` is used when nothing asked for a section. Does nothing when the home entry
 * remembers a galaxy: the field scrolls to that galaxy itself.
 */
export function scrollToPendingSection(fallback: string | null): void {
  const id = pendingSection ?? fallback;
  pendingSection = null;
  if (!id || (window.history.state as { galaxy?: string } | null)?.galaxy) return;
  let tries = 0;
  const timer = window.setInterval(() => {
    if (document.getElementById(id) || ++tries > 60) {
      window.clearInterval(timer);
      scrollToElement(id, 0, true);
    }
  }, 50);
}
