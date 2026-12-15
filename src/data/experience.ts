/**
 * experience.ts
 *
 * The jobs shown by the Experience section (sections/experience), oldest first. To add a job,
 * append an entry here and its drawing in sections/experience/skies.ts (same `company`).
 *
 * logo:    a crop { file, zoom, x, y } of an image in /public/images/logos/, or a monogram { mono }.
 *          To put a real logo in place of a monogram, drop the file in that folder and change the
 *          one `logo` line to e.g. { file: 'payglobe.png', zoom: 100, x: 50, y: 50 } (tune the crop
 *          so only the symbol shows).
 * current: true for roles that are still going (the main star glows ember).
 */
import type { Job } from '../sections/experience/types';

export const experience: Job[] = [
  {
    company: 'PORINI',
    role: 'Full Stack Developer',
    period: 'Apr – May 2024',
    logo: { file: 'PORINI.jpeg', zoom: 373, x: 16.2, y: 49.8 },
    description:
      'Developed a CRUD web application operating on a SQL database containing Zanichelli books.',
    competencies: ['HTML', 'CSS', 'Team Working', 'Javascript', 'Power BI'],
  },
  {
    company: 'expert.ai',
    role: 'AI Game Developer',
    period: 'Mar – Jun 2026',
    logo: { file: 'expertAI.webp', zoom: 263, x: 50, y: 16.3 },
    description:
      'Created an escape room videogame in Godot that uses local LLMs as NPCs in the game.',
    competencies: ['LLMs', 'Ollama', 'Godot', 'Popochiu', 'Claude Code'],
  },
  {
    company: 'Payglobe',
    role: 'Web Developer',
    period: 'Sep – Dec 2026',
    logo: { mono: 'P' },
    description:
      'Redesign, SEO optimization and CMS work on the MoneyNet and Payglobe websites.',
    competencies: ['Web Design', 'SEO', 'CMS', 'Team Working'],
    current: true,
  },
  {
    company: 'Freelance',
    role: 'Web Developer',
    period: 'Sep 2026 – now',
    logo: { mono: 'FS' },
    description:
      'Design and build websites for private clients, friends and colleagues, from first sketch to deployment.',
    competencies: ['React', 'TypeScript', 'Tailwind CSS', 'Azure', 'Client Work'],
    current: true,
  },
];
