/**
 * Chapters.tsx
 *
 * The blocks of a project page, one small component each, with the mockup's markup: the first
 * screen, the four chapters (why, how, numbers, under the hood) and the link to the next project.
 */
import { BrandIcon } from '../../lib/BrandIcon';
import { followLink } from '../../lib/router';
import { useVersion } from '../../hooks/useVersion';
import { projects } from '../../data/projects';
import type { Project } from '../../types';
import { SCENES } from './scenes';
import { useSceneZoom } from './sceneZoom';
import type { CSSProperties } from 'react';

const GITHUB_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export function FirstScreen({ project: p }: { project: Project }) {
  const version = useVersion(p);
  return (
    <div className="wrap hero-copy">
      <p className="meta measure"><span>{p.kind}</span><span>{p.status}</span>{version && <span className="v">v{version}</span>}</p>
      <h1>{p.title}</h1>
      <p className="hook">{p.hook}</p>
      <a className="go" href={p.githubUrl} target="_blank" rel="noopener">{GITHUB_ICON}View on GitHub</a>
      <a className="cue measure" href="#page" onClick={(e) => { e.preventDefault(); document.getElementById('page')?.scrollIntoView({ behavior: 'smooth' }); }}>
        Scroll for the details<span aria-hidden="true">↓</span>
      </a>
    </div>
  );
}

export function Why({ project: p }: { project: Project }) {
  return (
    <section className="chapter"><h2>Why it <em>exists</em></h2>
      <div><p className="claim">{p.problem}</p><p className="answer">{p.how}</p></div></section>
  );
}

export function How({ project: p }: { project: Project }) {
  const { ref, zoom } = useSceneZoom();
  const Scene = SCENES[p.slug];
  return (
    <section className="chapter"><h2>How it <em>works</em></h2>
      <div>
        <div className="scene" ref={ref} style={{ '--z': zoom } as CSSProperties}>{Scene && <Scene />}</div>
        <ol className="steps">{p.steps.map((s) => <li key={s.title}><b>{s.title}</b><p>{s.text}</p></li>)}</ol>
      </div></section>
  );
}

export function Numbers({ project: p }: { project: Project }) {
  return (
    <section className="chapter"><h2>In <em>numbers</em></h2>
      <div className="facts">{p.facts.map((f) => <div key={f.label}><b>{f.value}</b><span>{f.label}</span></div>)}</div></section>
  );
}

export function Hood({ project: p }: { project: Project }) {
  return (
    <section className="chapter"><h2>Under the <em>hood</em></h2>
      <dl className="sheet">
        <div><dt className="measure">Design choices</dt><dd><ul className="choices">{p.methods.map((m) => <li key={m}>{m}</li>)}</ul></dd></div>
        <div><dt className="measure">Stack</dt><dd><ul className="stack">{p.technologies.map((t) => <li key={t}><BrandIcon name={t} size={16} />{t}</li>)}</ul></dd></div>
        {p.install && <div><dt className="measure">Install</dt><dd><div className="install"><span>$</span>{p.install}</div></dd></div>}
        <div><dt className="measure">Source</dt><dd><a className="source" href={p.githubUrl} target="_blank" rel="noopener">{p.githubUrl.replace('https://', '')}</a></dd></div>
      </dl></section>
  );
}

export function Next({ project: p }: { project: Project }) {
  const next = projects[(projects.findIndex((x) => x.slug === p.slug) + 1) % projects.length];
  return (
    <a className="next" href={`/projects/${next.slug}`} onClick={(e) => followLink(e, `/projects/${next.slug}`)}>
      <span className="measure">Next project</span>
      <b>{next.title} <i aria-hidden="true">→</i></b>
      <span>{next.hook}</span>
    </a>
  );
}
