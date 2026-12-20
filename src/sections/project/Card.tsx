/**
 * Card.tsx
 *
 * The one-screen card of a project page: kind, status and live version, title, one-line pitch,
 * how it is built, three numbers, the GitHub link and the "How it works" button (onHow opens the
 * dialog). NextLink is the "Next: <project>" pill at the top right.
 */
import type { CSSProperties } from 'react';
import { followLink } from '../../lib/router';
import { projects } from '../../data/projects';
import type { Project } from '../../types';

const GITHUB_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path className="tail" d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

/** A star with one moon on its orbit, like the galaxy beside the card: the moon goes round on hover. */
const ORBIT_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".5" />
    <circle cx="12" cy="12" r="3.4" fill="currentColor" />
    <circle className="sat" cx="18.4" cy="5.6" r="2.6" fill="currentColor" />
  </svg>
);

export function Card({ project: p, onHow }: { project: Project; onHow: () => void }) {
  const version = __VERSIONS__[p.slug] ?? p.version?.known; // read when the site was built (build/versions.ts)
  return (
    <section className="card" aria-labelledby="card-title" style={{ '--hop-name': `card-${p.slug}` } as CSSProperties}>
      <p className="meta measure"><span>{p.kind}</span><span className="status">{p.status}</span>{version && <span className="v">v{version}</span>}</p>
      <h1 id="card-title">{p.title}</h1>
      <p className="hook">{p.hook}</p>
      <p className="body">{p.how}</p>
      <div className="facts">{p.facts.map((f) => <div key={f.label}><b>{f.value}</b><span>{f.label}</span></div>)}</div>
      <div className="actions">
        <a className="go" href={p.githubUrl} target="_blank" rel="noopener">{GITHUB_ICON}View on GitHub</a>
        <button type="button" className="more" onClick={onHow}>{ORBIT_ICON}How it works</button>
      </div>
    </section>
  );
}

export function NextLink({ project: p }: { project: Project }) {
  const next = projects[(projects.findIndex((x) => x.slug === p.slug) + 1) % projects.length];
  return (
    <a className="pill ghost next" href={`/projects/${next.slug}`} onClick={(e) => followLink(e, `/projects/${next.slug}`)}>
      <span className="t">Next: {next.title}</span><span aria-hidden="true">→</span>
    </a>
  );
}
