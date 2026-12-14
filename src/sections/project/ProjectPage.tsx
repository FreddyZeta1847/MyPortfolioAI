/**
 * ProjectPage.tsx
 *
 * One project's page at /projects/<slug>: the galaxy backdrop, the first screen, four chapters on
 * one grid and the link to the next project. Fixed back button (also Esc). An unknown slug shows
 * the not-found page. Keyed by slug, so "Next project" repaints everything from scratch.
 */
import { useEffect } from 'react';
import { projects } from '../../data/projects';
import { setMode } from '../../lib/mode';
import type { Project } from '../../types';
import Backdrop from './GalaxyBackdrop';
import { FirstScreen, Hood, How, Next, Numbers, Why } from './Chapters';
import NotFound from './NotFound';
import { useBack } from './useBack';
import './project.css';

/** Title of the tab, the Esc key and the scroll position of one project. */
function usePageBehaviour(project: Project, back: () => void) {
  useEffect(() => {
    const before = document.title;
    document.title = `${project.title} — Federico Santini`;
    setMode('space'); // the page scrolls: the hero's overflow lock must go
    window.scrollTo({ top: 0, behavior: 'instant' }); // html has smooth scrolling: jump, don't glide
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) back();
    };
    window.addEventListener('keydown', onKey);
    return () => { document.title = before; window.removeEventListener('keydown', onKey); };
  }, [project, back]);
}

function Page({ project }: { project: Project }) {
  const back = useBack();
  usePageBehaviour(project, back);
  const flown = (window.history.state as { fly?: boolean } | null)?.fly === true;
  return (
    <div className={'project-page' + (flown ? ' flown' : '')}>
      <Backdrop slug={project.slug} />
      <button type="button" className="pill ghost back-btn" onClick={back}>← Back to the galaxies</button>
      <header className="hero"><FirstScreen project={project} /></header>
      <main className="wrap" id="page">
        <Why project={project} />
        <How project={project} />
        <Numbers project={project} />
        <Hood project={project} />
        <Next project={project} />
      </main>
    </div>
  );
}

export default function ProjectPage({ slug }: { slug: string }) {
  const project = projects.find((p) => p.slug === slug);
  return project ? <Page key={slug} project={project} /> : <NotFound />;
}
