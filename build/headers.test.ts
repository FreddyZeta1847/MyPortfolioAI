/**
 * headers.test.ts
 *
 * The security headers in staticwebapp.config.json: the content policy must allow exactly the inline
 * script of index.html (by its hash) and no other origin.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const policy: string = JSON.parse(read('public/staticwebapp.config.json')).globalHeaders['Content-Security-Policy'];

it('allows the inline script of index.html, by its hash', () => {
  const scripts = [...read('index.html').replace(/\r\n/g, '\n').matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  expect(scripts).toHaveLength(1);
  expect(policy).toContain(`'sha256-${createHash('sha256').update(scripts[0]).digest('base64')}'`);
});

it('lets the page talk to this site only', () => {
  expect(policy).not.toMatch(/https?:|\*/);
  expect(policy).toContain("connect-src 'self'");
});
