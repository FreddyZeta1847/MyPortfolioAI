/**
 * e2e/edge.spec.ts
 *
 * Safari 26 on the phone colours its top and bottom toolbars from solid fixed strips at the screen
 * edges (theme-color, for the top, on older browsers): each follows the colour of the page at its
 * edge — on the dawn night at the top and warm at the bottom, night in the galaxies and on a
 * project page, warm at the bottom at the end of the contact section. The strips exist only on iOS.
 */
import { test, expect, enterSpace } from './fixtures';

const tint = (page: import('@playwright/test').Page) => page.evaluate(() => [
  document.querySelector('meta[name="theme-color"]')!.getAttribute('content'),
  getComputedStyle(document.querySelector('.edge-tint.top')!).backgroundColor,
  getComputedStyle(document.querySelector('.edge-tint.bottom')!).backgroundColor,
]);

test('each toolbar colour follows its edge of the screen', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => tint(page)).toEqual(['#09122e', 'rgb(9, 18, 46)', 'rgb(206, 112, 62)']);

  await enterSpace(page, 'work');
  await expect.poll(() => tint(page)).toEqual(['#060b1f', 'rgb(6, 11, 31)', 'rgb(6, 11, 31)']);

  await page.locator('#contact').waitFor();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(async () => (await tint(page))[2]).toBe('rgb(138, 54, 25)');

  await page.goto('/projects/sift');
  await expect.poll(() => tint(page)).toEqual(['#060b1f', 'rgb(6, 11, 31)', 'rgb(6, 11, 31)']);
});

test('the page background stays night (it would tint a toolbar with no strip)', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(5, 10, 28)');
});

test('the toolbar strips are never seen outside iOS', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.edge-tint')).toHaveCount(2);
  for (const strip of await page.locator('.edge-tint').all()) await expect(strip).toBeHidden();
});
