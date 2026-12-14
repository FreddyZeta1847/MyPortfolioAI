/**
 * e2e/edge.spec.ts
 *
 * Safari on the phone colours its toolbar from the page background (theme-color on older
 * versions): both follow the colour at the bottom of the screen — warm on the dawn and at the
 * end of the contact section, night in the galaxies and on a project page.
 */
import { test, expect, enterSpace } from './fixtures';

const tint = (page: import('@playwright/test').Page) => page.evaluate(() => [
  document.querySelector('meta[name="theme-color"]')!.getAttribute('content'),
  getComputedStyle(document.body).backgroundColor,
]);

test('the toolbar colour follows the bottom of the screen', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => tint(page)).toEqual(['#ce703e', 'rgb(206, 112, 62)']);

  await enterSpace(page, 'work');
  await expect.poll(() => tint(page)).toEqual(['#060b1f', 'rgb(6, 11, 31)']);

  await page.locator('#contact').waitFor();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => tint(page)).toEqual(['#8a3619', 'rgb(138, 54, 25)']);

  await page.goto('/projects/sift');
  await expect.poll(() => tint(page)).toEqual(['#060b1f', 'rgb(6, 11, 31)']);
});
