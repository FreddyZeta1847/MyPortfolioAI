/**
 * versions.test.ts
 *
 * Versions read at build time: a good answer is used, anything else leaves the known one.
 */
import { expect, it, vi } from 'vitest';
import { projects } from '../src/data/projects';
import { readVersions } from './versions';

const released = projects.filter((p) => p.version);

it('reads the version of the released projects only', async () => {
  const get = vi.fn(async () => Response.json({ version: '9.9.9' }));
  expect(await readVersions(projects, get as typeof fetch)).toEqual(Object.fromEntries(released.map((p) => [p.slug, '9.9.9'])));
  expect(get).toHaveBeenCalledTimes(released.length);
});

it.each([
  ['an error', async () => new Response('', { status: 500 })], ['no network', async () => { throw new Error('offline'); }],
  ['no JSON', async () => new Response('<html>')], ['a strange version', async () => Response.json({ version: '<b>1</b>' })],
])('leaves the known version on %s', async (_name, get) => {
  expect(await readVersions(projects, get as typeof fetch)).toEqual({});
});
