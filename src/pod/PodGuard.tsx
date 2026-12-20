/**
 * PodGuard.tsx
 *
 * Loads Pod as a chunk of its own, after the page, and keeps any fault of his away from the site: if
 * the chunk does not arrive or something in it breaks, he is simply not there.
 */
import { Component, lazy, Suspense, type ReactNode } from 'react';

const Pod = lazy(() => import('./Pod'));

class Guard extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? null : this.props.children; }
}

export const PodGuard = () => <Guard><Suspense fallback={null}><Pod /></Suspense></Guard>;
