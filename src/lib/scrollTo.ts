/**
 * scrollTo.ts
 *
 * Scrolls to the element with the given id. `immediate` jumps without animating — used when
 * coming back to the home page from a project page, where a long smooth scroll would feel slow.
 */
export function scrollToElement(id: string, offset = -80, immediate = false): void {
  const element = document.getElementById(id);
  if (!element) return;
  const top = element.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: immediate ? 'instant' : 'smooth' });
}
