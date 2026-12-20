/**
 * podIndex.test.ts
 *
 * Pod's archive: up to date with the texts in this repository, without private details or keys, and
 * the search finds the right piece for real questions (by words; the meaning needs Azure).
 */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import knowledge from '../api/src/knowledge.json';
import { search } from '../api/src/search';
import { packVector, similarity, unpackVector } from '../api/src/vector';
import { chunkMarkdown, siteFacts, sourceHash } from './podKnowledge';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

it('is up to date (if this fails: node scripts/pod-env.mjs npm run pod:index)', () => {
  expect(knowledge.hash).toBe(sourceHash(siteFacts(), read('api/knowledge/cv.md'), read('api/knowledge/about.md')));
});

it('holds no email, phone number, key or comment', () => {
  const all = knowledge.facts + knowledge.pieces.map((p) => p.title + p.text).join('\n');
  expect(all).not.toMatch(/[\w.]+@[\w-]+\.\w{2,}/);
  expect(all).not.toMatch(/\+39|\b3\d{2}[ .]?\d{3}[ .]?\d{4}\b/);
  expect(all).not.toMatch(/sk-[\w]{10}|ghp_|AccountKey=|<!--/);
});

it.each([
  ['How does fOS use Litestream?', 'fos'], ['sign language letters MediaPipe classifier', 'asl-live'], ['Which grade did he get in high school?', 'cv'],
  ['Does az-mod read secrets or environment variables?', 'az-mod'], ['Raddoppia and Campo minato', 'gameclaude'],
])('finds the piece for «%s»', (question, source) => {
  expect(search(question, null, knowledge.pieces, 5).map((p) => p.source)).toContain(source);
});

it('finds nothing for words that are nowhere', () => {
  expect(search('zzz qqq', null, knowledge.pieces)).toEqual([]);
});

it('cuts at headings, without code, badges and installation', () => {
  const md = '# Tool\n![b](x)\nIt does **one** thing and it does it really well, every day.\n## Install\n```\nnpm i\n```\nRun the command above and wait for it to finish.\n## How it works\nIt reads [the log](http://x) and keeps the numbers in a small database.';
  expect(chunkMarkdown('tool', 'Tool', md).map((p) => [p.title, p.text])).toEqual([
    ['Tool: Tool', 'It does one thing and it does it really well, every day.'],
    ['Tool: How it works', 'It reads the log and keeps the numbers in a small database.'],
  ]);
});

it('keeps an embedding close to itself after packing', () => {
  const v = [0.1, -0.4, 0.25, 0.02];
  expect(similarity(v, unpackVector(packVector(v)))).toBeGreaterThan(0.999);
});
