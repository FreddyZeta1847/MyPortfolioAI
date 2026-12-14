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

test('on the hero, Tab never reaches the hidden sections', async ({ page }) => {
  test.skip(test.info().project.name === 'phone' || test.info().project.name === 'tablet', 'keyboard test');
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/at-hero/);
  await page.locator('#work button').first().waitFor({ state: 'attached' }); // sections are lazy
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => {
      const el = document.activeElement;
      return !el || el === document.body || !!el.closest('#top, .topbar');
    });
    expect(inside, `tab stop ${i + 1}`).toBe(true);
  }
});

test('leaving the page during the tunnel does not break the way into space', async ({ page }) => {
  const go = (path: string) => page.evaluate((p) => {
    window.history.pushState(null, '', p);
    window.dispatchEvent(new Event('locationchange'));
  }, path);
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore my universe' }).click();
  await page.waitForTimeout(300);
  await go('/projects/jarvis'); // the hero (and its #veil, #warp) unmount mid-tunnel
  await page.waitForTimeout(3500); // the tunnel would have ended
  await go('/');
  await page.evaluate(() => (window as unknown as { __setMode: (m: string) => void }).__setMode('hero'));
  await page.getByRole('button', { name: 'Explore my universe' }).click();
  await expect(page.locator('html')).toHaveClass(/in-space/, { timeout: 8000 });
});
