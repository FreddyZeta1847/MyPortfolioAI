/**
 * Navbar.tsx
 *
 * The fixed top bar: the name (back to the hero), the section links and "Get in touch". From the
 * hero a link plays the tunnel and lands on its section; in space it scrolls there; on a project
 * page it goes home to that section. The root keeps the class "topbar" (the galaxy flight hides
 * it with html.viewing .topbar). Links keep a real href for open-in-new-tab.
 */
import type { MouseEvent } from 'react';
import { navItems } from '../../data/navItems';
import { getMode } from '../../lib/mode';
import { reduceMotion } from '../../lib/motion';
import { navigate, projectSlugOf, usePathname } from '../../lib/router';
import { goFromHero, returnToHero } from './tunnel';
import { useNavAway } from './useNavAway';
import './Navbar.css';

/** Plain left clicks only: ctrl/cmd/middle click still opens a new tab. */
const isPlainClick = (e: MouseEvent): boolean => e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export default function Navbar() {
  useNavAway();
  const onProject = projectSlugOf(usePathname()) !== null;

  const goHome = (e: MouseEvent) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    if (onProject) navigate('/', 'work');
    else returnToHero(); // does nothing in the hero
  };

  const goTo = (id: string) => (e: MouseEvent) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    if (onProject) navigate('/', id);
    else if (getMode() === 'hero') goFromHero(id);
    else document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });
  };

  return (
    <div className="topbar">
      <div className="wrap">
        <nav aria-label="Main">
          <a className="mark" href="/" onClick={goHome}>Federico Santini</a>
          <ul>
            {navItems.map((item) => (
              <li key={item.id}><a href={`#${item.id}`} onClick={goTo(item.id)}>{item.title}</a></li>
            ))}
          </ul>
          <a className="pill ghost" href="#contact" onClick={goTo('contact')}>Get in touch</a>
        </nav>
      </div>
    </div>
  );
}
