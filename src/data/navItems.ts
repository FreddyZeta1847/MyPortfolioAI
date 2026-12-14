/**
 * navItems.ts
 *
 * The top bar's links, in page order: each id is a section root id. The bar's «Get in touch»
 * button leads to `contact`, which is not listed here.
 */
import type { NavItem } from '../types';

export const navItems: NavItem[] = [
  { id: 'work', title: 'Work' },
  { id: 'skills', title: 'Skills' },
  { id: 'experience', title: 'Experience' },
  { id: 'education', title: 'Education' },
];
