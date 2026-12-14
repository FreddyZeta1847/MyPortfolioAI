/**
 * App.tsx
 *
 * Root of the portfolio: the film grain and either the home page at "/" (top bar, the hero, then
 * the sections in space) or one project's page at "/projects/<slug>" (no top bar: the page has its
 * own back button). Coming back home from a project lands in space, at the section asked for
 * (default: the work), without the hero tunnel. The phone browser's toolbar takes the colour of the
 * bottom of the screen (edgeTint).
 */
import { lazy, Suspense, useEffect, useRef } from 'react';
import Navbar from './sections/hero/Navbar';
import Hero from './sections/hero/Hero';
import { setMode } from './lib/mode';
import { startEdgeTint } from './lib/edgeTint';
import { projectSlugOf, scrollToPendingSection, usePathname } from './lib/router';

// Lazy chunks, but all requested on the first render: the tunnel must find every section id.
const Work = lazy(() => import('./sections/work/Work'));
const Skills = lazy(() => import('./sections/skills/Skills'));
const Experience = lazy(() => import('./sections/experience/Experience'));
const Education = lazy(() => import('./sections/education/Education'));
const Contact = lazy(() => import('./sections/contact/Contact'));
const ProjectPage = lazy(() => import('./sections/project/ProjectPage'));

/** Mode and scroll after a route change (the first render keeps the browser's own). */
function useRouteChange(path: string) {
  const previous = useRef<string | null>(null);
  useEffect(() => {
    const from = previous.current;
    previous.current = path;
    if (from === null || from === path) return;
    if (projectSlugOf(path)) {
      window.scrollTo({ top: 0, behavior: 'instant' }); // html has smooth scrolling: jump, don't glide
      return;
    }
    setMode('space');
    scrollToPendingSection(projectSlugOf(from) ? 'work' : null);
  }, [path]);
}

function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Suspense fallback={null}>
          <Work />
          <Skills />
          <Experience />
          <Education />
          <Contact />
        </Suspense>
      </main>
    </>
  );
}

export default function App() {
  const path = usePathname();
  const slug = projectSlugOf(path);
  useRouteChange(path);
  useEffect(startEdgeTint, []);
  useEffect(() => { window.dispatchEvent(new Event('scroll')); }, [path]); // the edge's section changed with the page

  return (
    <>
      <div className="grain" aria-hidden="true" />
      {slug ? (
        <Suspense fallback={null}>
          <ProjectPage slug={slug} />
        </Suspense>
      ) : (
        <Home />
      )}
    </>
  );
}
