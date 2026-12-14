/**
 * brandIcon.test.ts
 *
 * Logos are found by slug or display name, and anything unknown falls back to initials.
 */
import { describe, expect, it } from 'vitest';
import { iconFor, initials } from './BrandIcon';
import { skills } from '../data/skills';

/** Tools drawn with the logo of the platform they run on, on purpose. */
const STAND_INS = new Set(['Java', 'C#']);

describe('brand icons', () => {
  it('finds a logo by name or slug', () => {
    expect(iconFor('React')?.path).toBe(iconFor('react')?.path);
    expect(iconFor('Claude Code')?.title).toBe('Claude');
  });
  it('gives initials for unknown tools', () => {
    expect(iconFor('Unknown tool')).toBeNull();
    expect(iconFor('Azure OpenAI')).toBeNull();
    expect(initials('Azure OpenAI')).toBe('AO');
    expect(initials('SQL')).toBe('SQL'); // a short acronym is shown whole
    expect(initials('Azure')).toBe('A');
  });
  it('every skill shows its own logo, not another product', () => {
    for (const tool of skills.flatMap((g) => g.tools)) {
      const icon = tool.slug ? iconFor(tool.slug) : null;
      if (!icon || STAND_INS.has(tool.name)) continue;
      const [a, b] = [icon.title.toLowerCase(), tool.name.toLowerCase()];
      expect(a.startsWith(b) || b.startsWith(a), `${tool.name} uses ${icon.title}`).toBe(true);
    }
  });
});
