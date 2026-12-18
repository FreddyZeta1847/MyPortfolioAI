/**
 * NotFound.tsx
 *
 * Page shown at /projects/<unknown>: the same night sky, a clear message and a way home, marked noindex.
 */
import { useEffect } from 'react';
import { setMode } from '../../lib/mode';
import { followLink } from '../../lib/router';
import Stars from './Stars';

export default function NotFound() {
  useEffect(() => {
    const before = document.title;
    document.title = 'Project not found — Federico Santini';
    setMode('space'); // the page scrolls: the hero's overflow lock must go
    // the host answers 200 for any path: this keeps search engines from indexing a page that does not exist
    const noindex = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' });
    document.head.append(noindex);
    return () => { document.title = before; noindex.remove(); };
  }, []);
  return (
    <div className="project-page missing wrap">
      <Stars />
      <h1>Project not found</h1>
      <p>There is no project at this address. All of them are in the field of galaxies.</p>
      <a className="pill ghost" href="/" onClick={(e) => followLink(e, '/', 'work')}>Back to the home page</a>
    </div>
  );
}
