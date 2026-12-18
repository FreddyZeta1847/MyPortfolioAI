/**
 * projects.test.ts
 *
 * The ten projects: field order, unique slugs (they are public URLs), the two new ones present,
 * and every project complete enough for its card and its "How it works" panel.
 */
import { describe, expect, it } from 'vitest';
import { projects } from './projects';

const ORDER = ['blueprint', 'jarvis', 'fos', 'sift', 'asl-live', 'az-mod', 'ai-calendar-assistant', 'escape-room', 'gameclaude', 'fcc-dashboard'];

describe('projects', () => {
  it('are the ten of the field, in its order', () => {
    expect(projects.map((p) => p.slug)).toEqual(ORDER);
  });
  it('have unique slugs', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });
  it.each(projects.map((p) => [p.slug, p] as const))('%s is complete', (_, p) => {
    expect(p.methods).toHaveLength(3);
    expect(p.steps).toHaveLength(4);
    expect(p.facts).toHaveLength(3);
    expect(p.githubUrl).toMatch(/^https:\/\/github\.com\/FreddyZeta1847\/[\w.-]+$/);
    expect('layout' in p).toBe(false);
  });
});
