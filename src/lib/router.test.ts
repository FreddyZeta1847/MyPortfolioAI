/**
 * router.test.ts
 *
 * Reading a project slug from the address: plain, encoded, not a project, and a broken escape
 * (which must not throw: the page would go blank instead of showing "Project not found").
 */
import { describe, expect, it } from 'vitest';
import { projectSlugOf } from './router';

describe('projectSlugOf', () => {
  it('reads the slug of a project address', () => {
    expect(projectSlugOf('/projects/jarvis')).toBe('jarvis');
    expect(projectSlugOf('/projects/jarvis/')).toBe('jarvis');
    expect(projectSlugOf('/projects/a%20b')).toBe('a b');
  });
  it('gives null for any other address', () => {
    expect(projectSlugOf('/')).toBeNull();
    expect(projectSlugOf('/projects/')).toBeNull();
  });
  it('keeps a broken escape as an unknown slug instead of throwing', () => {
    expect(projectSlugOf('/projects/%E0%A4%A')).toBe('%E0%A4%A');
  });
});
