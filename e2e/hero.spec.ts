/**
 * hero.spec.ts
 *
 * End-to-end tests of letter B: the hero page, the tunnel into space and back, and the top bar.
 * Run with `E2E_PORT=5181 npm run e2e -- hero` (four screen classes).
 */
import { test, expect } from './fixtures';

test('hero is its own page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/at-hero/);
  await expect(page.locator('h1')).toHaveText('Software engineer, building with agents.');
  // the sections below exist in the page but the visitor cannot scroll to them
  await page.mouse.wheel(0, 900);
  await page.keyboard.press('End');
  await page.waitForTimeout(300);
  const sizes = await page.evaluate(() => ({
    y: scrollY,
    overflow: getComputedStyle(document.documentElement).overflow,
    inner: innerHeight,
    hero: document.querySelector('.hero')!.getBoundingClientRect().height,
  }));
  expect(sizes.y).toBe(0);
  expect(sizes.overflow).toBe('hidden');
  expect(Math.abs(sizes.hero - sizes.inner)).toBeLessThanOrEqual(1);
});

test('Download CV points at the PDF', async ({ page, request }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Download CV' });
  await expect(link).toHaveAttribute('href', '/CV.pdf');
  await expect(link).toHaveAttribute('download', '');
  expect((await request.get('/CV.pdf')).status()).toBe(200);
});

test('stars on three depths', async ({ page }) => {
  await page.goto('/');
  const layers = page.locator('.sky-layer');
  await expect(layers).toHaveCount(3);
  for (const [i, depth] of ['2', '4', '8'].entries()) {
    await expect(layers.nth(i)).toHaveAttribute('data-depth', depth);
    expect(await layers.nth(i).locator('circle').count()).toBeGreaterThan(0);
  }
});

test('no horizontal scroll', async ({ page }) => {
  await page.goto('/');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(wide).toBe(false);
});
