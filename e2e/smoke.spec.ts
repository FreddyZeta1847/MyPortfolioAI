/**
 * e2e/smoke.spec.ts
 *
 * Smoke test of the app shell: the home page loads on the hero with the new title, every
 * section is in the page, and the dev helper can switch to space.
 */
import { test, expect, enterSpace } from './fixtures';

test('home loads on the hero', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Federico Santini — Software engineer');
  await expect(page.locator('html')).toHaveClass(/at-hero/);
  for (const id of ['top', 'work', 'skills', 'experience', 'education', 'contact']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test('the dev helper enters space', async ({ page }) => {
  await enterSpace(page, 'work');
  await expect(page.locator('html')).not.toHaveClass(/at-hero/);
});
