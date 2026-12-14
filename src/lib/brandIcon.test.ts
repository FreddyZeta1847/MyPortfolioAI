/**
 * brandIcon.test.ts
 *
 * Logos are found by slug or display name, and anything unknown falls back to initials.
 */
import { describe, expect, it } from 'vitest';
import { iconFor, initials } from './BrandIcon';

describe('brand icons', () => {
  it('finds a logo by name or slug', () => {
    expect(iconFor('React')?.path).toBe(iconFor('react')?.path);
    expect(iconFor('Claude Code')?.title).toBe('Claude');
  });
  it('gives initials for unknown tools', () => {
    expect(iconFor('Unknown tool')).toBeNull();
    expect(iconFor('Azure OpenAI')).toBeNull();
    expect(initials('Azure OpenAI')).toBe('AO');
  });
});
