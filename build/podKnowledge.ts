/**
 * build/podKnowledge.ts
 *
 * What Pod knows, as text. siteFacts() writes the site's own data (src/data) as a compact fact
 * sheet that goes into every prompt; chunkMarkdown() cuts the CV, the short sheet and the projects'
 * READMEs into pieces for the search. podIndex.ts (npm run pod:index) turns them into
 * api/src/knowledge.json; sourceHash() lets the tests notice when that file is out of date.
 * Pure functions: no network and no disk.
 */
import { createHash } from 'node:crypto';
import { education } from '../src/data/education.ts';
import { experience } from '../src/data/experience.ts';
import { projects } from '../src/data/projects.ts';
import { skills } from '../src/data/skills.ts';

export interface Piece { id: string; source: string; title: string; text: string }

const MAX_CHARS = 1100;
/** README headings that say nothing about what Federico built or how. */
const SKIP = /licen[sz]|contribut|project (structure|layout)|environment variables|prerequisites|requirements|install|changelog|roadmap|future|opportunit|impact|metrics|storia del repository|provarlo|files in your project|quick start|local development|one-time setup|non-docker|development|usage|getting .*log data|configuring an llm/i;

/** The site's data as short lines: always in the prompt, so the basics never depend on the search. */
export function siteFacts(): string {
  const work = projects.map((p) => [
    `### ${p.title} [[${p.slug}]]${p.flagship ? ' (main project)' : ''}`,
    `${p.kind}. Status: ${p.status}. ${p.problem} ${p.how}`,
    `Choices: ${p.methods.join('; ')}. Numbers: ${p.facts.map((f) => `${f.value} ${f.label}`).join('; ')}.`,
    `Stack: ${p.technologies.join(', ')}.`,
  ].join('\n'));
  const jobs = experience.map((j) => `- ${j.company}, ${j.role}, ${j.period}: ${j.description} (${j.competencies.join(', ')})`);
  const schools = education.map((s) => `- ${s.name}, ${s.years}: ${s.blurb}`);
  const tools = skills.map((g) => `- ${g.name}: ${g.tools.map((t) => `${t.name} (${t.where})`).join(', ')}`);
  return [
    '## Projects', ...work,
    '## Work experience [[experience]]', ...jobs,
    '## Education [[education]]', ...schools,
    '## Skills, with where each was used [[skills]]', ...tools,
  ].join('\n');
}

/** Markdown down to its words: no code blocks, images, badges, HTML or link targets. */
export function cleanMarkdown(md: string): string {
  return md
    .replace(/\r/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^```[\s\S]*?^```/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*|`/g, '')
    .replace(/^\|[\s:|-]+\|$/gm, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Paragraphs packed together up to MAX_CHARS; a longer one is cut at its lines. */
function pack(text: string): string[] {
  const out: string[] = [];
  let current = '';
  const add = (part: string, glue: string) => {
    if (current && current.length + part.length > MAX_CHARS) { out.push(current); current = ''; }
    current += (current ? glue : '') + part;
  };
  for (const paragraph of text.split('\n\n')) {
    if (paragraph.length <= MAX_CHARS) add(paragraph, '\n\n');
    else paragraph.split('\n').forEach((line) => add(line, '\n'));
  }
  if (current) out.push(current);
  return out;
}

/** One document cut at its headings. `source` is the project's slug, "cv" or "about". */
export function chunkMarkdown(source: string, name: string, md: string): Piece[] {
  const pieces: Piece[] = [];
  let section = '';
  for (const block of cleanMarkdown(md).split(/^(?=#{1,4} )/m)) {
    const heading = block.match(/^(#{1,4}) +(.*)/);
    const level = heading?.[1].length ?? 1;
    const title = heading?.[2].replace(/^[^\p{L}\d]+/u, '').trim() ?? '';
    if (level <= 2) section = title;
    if (SKIP.test(title) || SKIP.test(section)) continue;
    const body = block.replace(/^#{1,4} .*\n?/, '').trim();
    if (body.length < 40) continue;
    pack(body).forEach((text) => pieces.push({ id: `${source}-${pieces.length + 1}`, source, title: `${name}: ${title || 'overview'}`, text }));
  }
  return pieces;
}

/** Changes whenever the texts kept in this repository change (the READMEs live in their own). */
export function sourceHash(...texts: string[]): string {
  return createHash('sha256').update(texts.map((t) => t.replace(/\r/g, '')).join('\0')).digest('hex').slice(0, 16);
}
