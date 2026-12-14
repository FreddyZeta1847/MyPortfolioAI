/**
 * useNavAway.ts
 *
 * Hides the top bar while the visitor scrolls down in space: puts the class `nav-away` on <html>
 * when scrolling down past 80 px, and takes it off 260 ms after the scrolling stops or as soon
 * as it goes up. Does nothing on the hero page.
 */
import { useEffect } from 'react';
import { getMode } from '../../lib/mode';

export function useNavAway(): void {
  useEffect(() => {
    const root = document.documentElement;
    let lastY = window.scrollY;
    let idle = 0;
    const onScroll = () => {
      if (getMode() !== 'space') return;
      const y = window.scrollY;
      root.classList.toggle('nav-away', y > lastY && y > 80);
      lastY = y;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => root.classList.remove('nav-away'), 260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idle);
      root.classList.remove('nav-away');
    };
  }, []);
}
