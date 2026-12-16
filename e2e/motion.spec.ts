/**
 * e2e/motion.spec.ts
 *
 * The page-load motion and the galaxy's spin: the dawn intro on the first visit of a session
 * (index.html, html.loading), the hero's words coming in one after the other (html.intro), both
 * skipped for reduced motion and on project pages, and the galaxy's disc turning once on its way
 * to the project page (work/flight.ts).
 */
import type { Page } from '@playwright/test';
import { test, expect, enterSpace } from './fixtures';
import { projects } from '../src/data/projects';

const html = (page: Page) => page.locator('html');
const opacity = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => Number(getComputedStyle(el).opacity));

test('first visit: the dawn intro plays, then the words come in and the classes go', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('#dawn-intro')).toBeVisible();
  await expect(html(page)).toHaveClass(/\bintro\b/);
  await expect(html(page)).toHaveClass(/\bloading\b/);
  await expect(page.locator('#top.hero h1')).toBeAttached();
  // the title waits under the intro
  expect(await opacity(page, '#top.hero h1')).toBeLessThan(0.2);
  await expect(html(page)).not.toHaveClass(/\b(intro|loading)\b/, { timeout: 8000 });
  await expect(page.locator('#dawn-intro')).toBeHidden();
  expect(await opacity(page, '#top.hero h1')).toBe(1);
  expect(await opacity(page, '.topbar nav')).toBe(1);
});

test('a slow load: the dawn waits for the hero instead of leaving a black page', async ({ page }) => {
  await page.route('**/src/main.tsx', async (route) => {
    await new Promise((done) => setTimeout(done, 2600));
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForTimeout(2300); // a fixed-length intro would be gone by now
  await expect(page.locator('#dawn-intro')).toBeVisible();
  await expect(html(page)).not.toHaveClass(/\bready\b/);
  await expect(html(page)).not.toHaveClass(/\b(intro|loading)\b/, { timeout: 10000 });
  expect(await opacity(page, '#top.hero h1')).toBe(1);
});

test('a reload in the same session skips the dawn but keeps the entrance', async ({ page }) => {
  await page.goto('/');
  await expect(html(page)).not.toHaveClass(/\bloading\b/, { timeout: 8000 });
  await page.reload();
  await expect(html(page)).toHaveClass(/\bintro\b/);
  await expect(html(page)).not.toHaveClass(/\bloading\b/);
  await expect(page.locator('#dawn-intro')).toBeHidden();
});

test('reduced motion: no intro, the words are simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(html(page)).not.toHaveClass(/\b(intro|loading)\b/);
  expect(await opacity(page, '#top.hero h1')).toBe(1);
});

test('a project page never shows the intro', async ({ page }) => {
  await page.goto(`/projects/${projects[0].slug}`);
  await expect(page.locator('h1')).toHaveText(projects[0].title, { timeout: 20000 });
  await expect(html(page)).not.toHaveClass(/\b(intro|loading)\b/);
  await expect(page.locator('#dawn-intro')).toBeHidden();
});

test('the galaxy turns once in its own plane while it flies, and lands at rest', async ({ page, isMobile }) => {
  await enterSpace(page, 'work');
  const g = page.locator(`.galaxy[data-slug="${projects[0].slug}"]`);
  await g.scrollIntoViewIfNeeded();
  if (isMobile) await g.tap();
  await (isMobile ? g.tap() : g.click());
  const ends = await page.locator('.fly-layer .lw').evaluateAll((layers) =>
    layers.map((l) => l.getAnimations().map((a) => ((a.effect as KeyframeEffect).getKeyframes().at(-1)?.transform ?? '') as string)).flat());
  expect(ends).toHaveLength(3);
  for (const end of ends) expect(end).toMatch(/^rotate\(-?360deg\) scale\(1\)$/);
  await expect(page).toHaveURL(new RegExp(`/projects/${projects[0].slug}$`));
});
