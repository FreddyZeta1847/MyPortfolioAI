/**
 * e2e/edge.spec.ts
 *
 * Safari 26 on the phone colours its bottom toolbar from a solid fixed strip at the bottom edge
 * (body background and theme-color on older browsers): all three follow the colour at the bottom
 * of the screen — warm on the dawn and at the end of the contact section, night in the galaxies
 * and on a project page. The strip exists only on iOS.
 */
import { test, expect, enterSpace } from './fixtures';

const tint = (page: import('@playwright/test').Page) => page.evaluate(() => [
  document.querySelector('meta[name="theme-color"]')!.getAttribute('content'),
  getComputedStyle(document.body).backgroundColor,
  getComputedStyle(document.querySelector('.edge-tint')!).backgroundColor,
]);

test('the toolbar colour follows the bottom of the screen', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => tint(page)).toEqual(['#ce703e', 'rgb(206, 112, 62)', 'rgb(206, 112, 62)']);

  await enterSpace(page, 'work');
  await expect.poll(() => tint(page)).toEqual(['#060b1f', 'rgb(6, 11, 31)', 'rgb(6, 11, 31)']);

  await page.locator('#contact').waitFor();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => tint(page)).toEqual(['#8a3619', 'rgb(138, 54, 25)', 'rgb(138, 54, 25)']);

  await page.goto('/projects/sift');
  await expect.poll(() => tint(page)).toEqual(['#060b1f', 'rgb(6, 11, 31)', 'rgb(6, 11, 31)']);
});

test('the toolbar strip is never seen outside iOS', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.edge-tint')).toBeHidden();
});
