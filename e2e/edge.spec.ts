/**
 * e2e/edge.spec.ts
 *
 * iOS Safari 26 paints a solid band under its bottom toolbar, and stops shrinking it on scroll, when
 * a visible fixed layer as wide as the screen touches the bottom edge. In space and on project pages
 * nothing may (the site shows through the toolbar, which shrinks while scrolling); only the dawn,
 * which never scrolls, has its own warm strip there, shown on iOS only.
 */
import { test, expect, enterSpace } from './fixtures';
import type { Page } from '@playwright/test';

/** Visible fixed layers, at least 80% of the screen wide, within 3px of the bottom edge. */
const bottomLayers = (page: Page) => page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('body *'))
  .filter((el) => {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    return s.position === 'fixed' && s.display !== 'none' && s.visibility === 'visible' && +s.opacity > 0
      && r.width >= innerWidth * 0.8 && r.bottom >= innerHeight - 3 && r.top < innerHeight;
  })
  .map((el) => el.id || el.className.toString()));

test('in space no fixed layer touches the bottom edge', async ({ page }) => {
  await enterSpace(page, 'skills');
  await page.waitForTimeout(800);
  expect(await bottomLayers(page)).toEqual([]);
});

test('on a project page no fixed layer touches the bottom edge', async ({ page }) => {
  await page.goto('/projects/sift');
  // the first project page of a run is compiled by the dev server on the spot
  await expect(page.locator('h1')).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(1500);
  expect(await bottomLayers(page)).toEqual([]);
});

test('the dawn strip is never seen outside iOS', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.dawn-edge')).toHaveCount(1);
  await expect(page.locator('.dawn-edge')).toBeHidden();
});
