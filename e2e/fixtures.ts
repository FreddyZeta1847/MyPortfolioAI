/**
 * e2e/fixtures.ts
 *
 * Shared Playwright helpers for every spec: `test` fails on any console error or page error,
 * and `enterSpace(page, section?)` opens the home page straight in space (skipping the hero
 * tunnel through the dev-only `window.__setMode`) and optionally scrolls to a section. Pod, who
 * jumps around, is hidden unless a spec asks for him with `test.use({ pod: true })`.
 */
import { test as base, expect, type Page } from '@playwright/test';

export const test = base.extend<{ consoleErrors: string[]; pod: boolean; podHidden: void }>({
  pod: [false, { option: true }],
  podHidden: [
    async ({ page, pod }, use) => {
      if (!pod) await page.addInitScript(() => { try { sessionStorage.setItem('pod-hidden', '1'); } catch { /* about:blank */ } });
      await use();
    },
    { auto: true },
  ],
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      await use(errors);
      expect(errors, 'console errors').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

declare global {
  interface Window { __setMode?: (mode: 'hero' | 'space') => void }
}

/** Opens `/` already in space; with a section id, scrolls it into view. */
export async function enterSpace(page: Page, section?: string): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => typeof window.__setMode === 'function');
  await page.evaluate(() => window.__setMode?.('space'));
  await expect(page.locator('html')).toHaveClass(/in-space/);
  if (section) await page.locator(`#${section}`).scrollIntoViewIfNeeded();
}
