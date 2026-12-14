/**
 * ProjectPage.tsx
 *
 * Placeholder of one project's page at /projects/<slug>, made by the base (letter A); letter D
 * replaces it with the four-chapter page. Unknown slugs say so and link back to the work.
 */
import { projects } from '../../data/projects';
import { followLink } from '../../lib/router';
import './ProjectPage.css';

export default function ProjectPage({ slug }: { slug: string }) {
  const project = projects.find((p) => p.slug === slug);
  return (
    <main className="project-page wrap">
      <a href="/" onClick={(e) => followLink(e, '/', 'work')}>Back to the work</a>
      <h1>{project ? project.title : 'Project not found'}</h1>
    </main>
  );
}
