/**
 * build/podIndex.ts
 *
 * Writes api/src/knowledge.json, the archive Pod searches: the site's facts, plus pieces of the CV
 * sheet, the short sheet about Federico and the README of every project, each with its embedding
 * (256 numbers, one byte each). Run it after changing src/data or api/knowledge, or when a README has
 * changed: `npm run pod:index`. It needs the Azure resource in the environment: AZURE_OPENAI_ENDPOINT,
 * AZURE_OPENAI_KEY, POD_EMBED_DEPLOYMENT (scripts/pod-env.mjs reads them with the Azure CLI).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { projects } from '../src/data/projects.ts';
import { embed } from '../api/src/azure.ts';
import { packVector } from '../api/src/vector.ts';
import { chunkMarkdown, siteFacts, sourceHash, type Piece } from './podKnowledge.ts';

const root = new URL('../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');

async function readme(repo: string): Promise<string> {
  const res = await fetch(`https://raw.githubusercontent.com/${repo}/HEAD/README.md`);
  if (!res.ok) throw new Error(`README of ${repo}: ${res.status}`);
  return res.text();
}

async function collect(): Promise<Piece[]> {
  const own = [chunkMarkdown('cv', 'CV', read('api/knowledge/cv.md')), chunkMarkdown('about', 'About', read('api/knowledge/about.md'))];
  const theirs = projects.map(async (p) => chunkMarkdown(p.slug, p.title, await readme(p.githubUrl.replace('https://github.com/', ''))));
  return [...own, ...(await Promise.all(theirs))].flat();
}

const pieces = await collect();
const vectors = await embed(pieces.map((p) => `${p.title}\n${p.text}`));
const facts = siteFacts();
const knowledge = {
  hash: sourceHash(facts, read('api/knowledge/cv.md'), read('api/knowledge/about.md')),
  facts,
  pieces: pieces.map((p, i) => ({ ...p, v: packVector(vectors[i]) })),
};
writeFileSync(new URL('api/src/knowledge.json', root), JSON.stringify(knowledge, null, 1) + '\n');
console.log(`${pieces.length} pieces, ${facts.length} characters of facts`);
