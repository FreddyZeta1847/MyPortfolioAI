/**
 * ProjectPage.tsx
 *
 * One project's page at /projects/<slug>, on one screen: the galaxy backdrop, the card and the
 * "Next" pill, and the "How it works" panel the card opens. Fixed back button (also Esc, unless the
 * panel is open: then Esc only closes the panel). An unknown slug shows the not-found page. Keyed
 * by slug, so "Next" repaints everything from scratch while the hop (lib/hop.ts) carries the visitor over.
 */
import { useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projects';
import { hopping } from '../../lib/hop';
import { setMode } from '../../lib/mode';
import type { Project } from '../../types';
import Backdrop from './GalaxyBackdrop';
import { Card, NextLink } from './Card';
import { HowDialog } from './HowDialog';
import NotFound from './NotFound';
import { useBack } from './useBack';
import './project.css';

/** Title of the tab, the Esc key and the scroll position of one project. */
function usePageBehaviour(project: Project, back: () => void) {
  useEffect(() => {
    const before = document.title;
    document.title = `${project.title} — Federico Santini`;
    setMode('space'); // the hero's overflow lock must go: a short window scrolls the card
    window.scrollTo({ top: 0, behavior: 'instant' }); // html has smooth scrolling: jump, don't glide
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (!document.querySelector('dialog[open]')) back(); // an open panel takes this Esc for itself
    };
    window.addEventListener('keydown', onKey);
    return () => { document.title = before; window.removeEventListener('keydown', onKey); };
  }, [project, back]);
}

function Page({ project }: { project: Project }) {
  const back = useBack(project.slug);
  const howRef = useRef<HTMLDialogElement>(null);
  usePageBehaviour(project, back);
  const [entry] = useState(() => {
    if (hopping()) return ' hopped';
    return (window.history.state as { fly?: boolean } | null)?.fly ? ' flown' : '';
  });
  return (
    <div className={'project-page' + entry}>
      <Backdrop project={project} />
      <button type="button" className="pill ghost back-btn" onClick={back}><span>← Back<span className="long"> to the galaxies</span></span></button>
      <NextLink project={project} />
      {/* id="page": base.css's dawn rule hides every other main's sections at the hero */}
      <main className="stage" id="page"><Card project={project} onHow={() => howRef.current?.showModal()} /></main>
      <HowDialog project={project} dialogRef={howRef} />
    </div>
  );
}

export default function ProjectPage({ slug }: { slug: string }) {
  const project = projects.find((p) => p.slug === slug);
  return project ? <Page key={slug} project={project} /> : <NotFound />;
}
