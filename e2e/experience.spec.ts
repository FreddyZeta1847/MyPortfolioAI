/**
 * e2e/experience.spec.ts
 *
 * Tests of the Experience section (the four constellations): content from the data, hover and
 * keyboard lighting on pointer screens, lighting by scroll on touch screens, reduced motion, meteors.
 */
import { test, expect, enterSpace } from './fixtures';
import type { Page } from '@playwright/test';
import { experience } from '../src/data/experience';

const PERIODS = ['APR – MAY 2024', 'MAR – JUN 2026', 'SEP – DEC 2026', 'SEP 2026 – NOW'];

const cons = (page: Page) => page.locator('#experience .cons');
const opacityOf = (loc: ReturnType<Page['locator']>) => loc.evaluate((e) => parseFloat(getComputedStyle(e).opacity));

test('companies, roles and dates come from the data', async ({ page }) => {
  await enterSpace(page, 'experience');
  await expect(cons(page)).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    const c = cons(page).nth(i);
    await expect(c.locator('h3')).toHaveText(experience[i].company);
    await expect(c.locator('.role')).toHaveText(experience[i].role);
    await expect(c.locator('.when')).toHaveText(PERIODS[i]);
  }
  await expect(cons(page).nth(2)).toHaveClass(/now/);
  await expect(cons(page).nth(3)).toHaveClass(/now/);
  await expect(page.locator('#experience')).not.toContainText(/Liber|Clavis|Pharus|Circinus/);
});

test('on hover every constellation shows figure, description and logo', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pointer screens only');
  await enterSpace(page, 'experience');
  for (let i = 0; i < 4; i++) {
    const c = cons(page).nth(i);
    await c.scrollIntoViewIfNeeded();
    await c.hover();
    await expect(c).toHaveClass(/lit/);
    await expect.poll(() => opacityOf(c.locator('.fig'))).toBeGreaterThan(0.5);
    await expect(c.locator('.more p')).toHaveText(experience[i].description);
    await expect.poll(() => opacityOf(c.locator('.logo'))).toBe(1);
    await expect.poll(() => c.locator('.who').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41)).toBe(68);
    const dashes = c.locator('.stick');
    expect(await dashes.count()).toBeGreaterThanOrEqual(5);
    await expect.poll(() => dashes.evaluateAll((els) => els.every((e) => getComputedStyle(e).strokeDashoffset === '0px'))).toBe(true);
    await page.mouse.move(2, 2);
    await expect(c).not.toHaveClass(/lit/);
    await expect.poll(() => opacityOf(c.locator('.fig'))).toBe(0);
  }
});

test('the key sits above the expert.ai caption', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the constellations are stacked on small screens');
  await enterSpace(page, 'experience');
  const c = cons(page).nth(1);
  const svg = (await c.locator('svg').boundingBox())!;
  const cap = (await c.locator('.cap').boundingBox())!;
  expect(cap.y - (svg.y + svg.height)).toBeLessThan(40);
  const pos = await c.evaluate((e) => (e as HTMLElement).style.left);
  expect(pos).toBe('25%');
  const mine = (await c.boundingBox())!, other = (await cons(page).nth(2).boundingBox())!;
  expect(mine.x + mine.width <= other.x || other.x + other.width <= mine.x).toBe(true);
});

test('figures light up when you reach them', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch screens only');
  await enterSpace(page, 'experience');
  await expect(page.locator('#experience .lede')).toContainText('Each figure draws itself as you reach it.');
  for (let i = 0; i < 4; i++) {
    await cons(page).nth(i).evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await expect(cons(page).nth(i)).toHaveClass(/lit/);
    // on tall screens the middle band can hold two neighbours at once, so check the one before them
    if (i > 1) await expect(cons(page).nth(i - 2)).not.toHaveClass(/lit/);
  }
});

test('keyboard focus lights a constellation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pointer screens only');
  await enterSpace(page, 'experience');
  const c = cons(page).nth(0);
  await c.focus();
  await expect(c).toHaveClass(/lit/);
  await c.blur();
  await expect(c).not.toHaveClass(/lit/);
});

test('reduced motion shows everything lit at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterSpace(page, 'experience');
  for (let i = 0; i < 4; i++) {
    const c = cons(page).nth(i);
    await expect(c).toHaveClass(/lit/);
    await expect(c.locator('.more p')).toBeVisible();
    expect(await opacityOf(c.locator('.logo'))).toBe(1);
  }
  await page.waitForTimeout(6000);
  await expect(page.locator('#experience .meteor')).toHaveCount(0);
});

test('meteors now and then', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await enterSpace(page, 'experience');
  await expect(page.locator('#experience .meteor').first()).toBeAttached({ timeout: 12000 });
});
