/**
 * Navbar.tsx
 *
 * Placeholder of the top bar, made by the base (letter A); letter B replaces it. The root keeps
 * the class "topbar" (the galaxy flight hides it with html.viewing .topbar).
 */
import { navItems } from '../../data/navItems';
import { goToSection } from '../../lib/router';
import './Navbar.css';

export default function Navbar() {
  return (
    <header className="topbar">
      <nav className="wrap" aria-label="Main">
        <ul>
          {navItems.map((item) => (
            <li key={item.id}><a href={`#${item.id}`} onClick={(e) => { e.preventDefault(); goToSection(item.id); }}>{item.title}</a></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
