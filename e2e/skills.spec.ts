/**
 * e2e/skills.spec.ts
 *
 * End-to-end tests of the Skills section (the solar system): planets open and close with their
 * moons, the page scrolls to the opened planet, the phone list, keyboard use, bundled logos with
 * initials fallback, the sun's flare and reduced motion. Run on all four screen classes.
 */
import { test, expect, enterSpace } from './fixtures';
import type { Page } from '@playwright/test';

const COUNTS = [7, 10, 9, 10, 9];

async function openSkills(page: Page) {
  await enterSpace(page, 'skills');
  await expect(page.locator('#skills .planet')).toHaveCount(5);
}

test('every planet opens its moons and a click outside closes them', async ({ page }) => {
  await openSkills(page);
  for (let i = 0; i < 5; i++) {
    const planet = page.locator('#skills .planet').nth(i);
    await planet.click();
    await expect(planet).toHaveAttribute('aria-expanded', 'true');
    const lunar = page.locator('#skills .lunar').nth(i);
    await expect(lunar).toHaveClass(/open/);
    await expect(lunar.locator('.moon')).toHaveCount(COUNTS[i]);
    for (const b of await lunar.locator('.moon .ml b').all()) await expect(b).toBeVisible();
    await page.locator('#skills h2').click();
    await expect(planet).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#skills .lunar.open')).toHaveCount(0);
  }
});

test('opening a second planet closes the first', async ({ page }) => {
  await openSkills(page);
  const planets = page.locator('#skills .planet');
  await planets.nth(0).click();
  await planets.nth(1).focus(); // on wide screens the others are dimmed and ignore the pointer, the keyboard still works
  await page.keyboard.press('Enter');
  await expect(planets.nth(0)).toHaveAttribute('aria-expanded', 'false');
  await expect(planets.nth(1)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#skills .lunar.open')).toHaveCount(1);
});

test('the page scrolls to the opened planet', async ({ page }, info) => {
  test.skip(info.project.name === 'phone', 'phone has its own list layout');
  await openSkills(page);
  for (const i of [0, 4]) {
    for (const from of ['top', 'bottom']) {
      await page.evaluate((f) => window.scrollTo(0, f === 'top' ? 0 : document.documentElement.scrollHeight), from);
      await page.locator('#skills .solar').scrollIntoViewIfNeeded();
      const planet = page.locator('#skills .planet').nth(i);
      await planet.click({ force: true });
      await expect.poll(async () => {
        const b = (await planet.boundingBox())!;
        const vh = page.viewportSize()!.height;
        return Math.abs(b.y + b.height / 2 - vh / 2);
      }, { timeout: 4000 }).toBeLessThanOrEqual(60);
      await page.locator('#skills h2').click({ force: true });
    }
  }
});

test('on a phone the opened planet sits near the top with its moons under it', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'phone only');
  await openSkills(page);
  const planets = page.locator('#skills .planet');
  const solar = (await page.locator('#skills .solar').boundingBox())!;
  let prev = -Infinity;
  for (let i = 0; i < 5; i++) {
    const b = (await planets.nth(i).boundingBox())!;
    expect(b.y).toBeGreaterThan(prev);
    expect(Math.abs(b.width - solar.width)).toBeLessThanOrEqual(2);
    prev = b.y;
  }
  await planets.nth(2).click();
  await expect.poll(async () => (await planets.nth(2).boundingBox())!.y, { timeout: 4000 }).toBeGreaterThan(60);
  await expect.poll(async () => (await planets.nth(2).boundingBox())!.y).toBeLessThan(150);
  const planet = (await planets.nth(2).boundingBox())!;
  const moon = (await page.locator('#skills .lunar.open .moon').first().boundingBox())!;
  expect(moon.y).toBeGreaterThan(planet.y + planet.height - 1);
});

test('with the keyboard a planet opens and closes', async ({ page }) => {
  await openSkills(page);
  const first = page.locator('#skills .planet').first();
  await first.focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Space');
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await first.click();
  await expect(first).toHaveAttribute('aria-expanded', 'false');
});

test('tab goes from the sun to the first planet, moons are not focusable', async ({ page }) => {
  await openSkills(page);
  await page.getByRole('button', { name: 'Make the sun flare' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#skills .planet').first()).toBeFocused();
  expect(await page.locator('#skills .moon button, #skills .moon a, #skills .moon [tabindex]').count()).toBe(0);
});

test('logo fallback', async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  await openSkills(page);
  const moon = (planet: number, name: string) => page.locator('#skills .lunar').nth(planet).locator('.moon', { hasText: name }).locator('.mdisc');
  await page.locator('#skills .planet').nth(2).click();
  await expect(moon(2, 'Docker').locator('svg')).toHaveCount(1);
  await expect(moon(2, 'Docker').locator('img')).toHaveCount(0);
  await expect(moon(2, 'Azure').locator('em')).toHaveText('A');
  await page.locator('#skills h2').click();
  await page.locator('#skills .planet').nth(3).click();
  await expect(moon(3, 'Azure OpenAI').locator('em')).toHaveText('AO');
});

test('the sun flares on click', async ({ page }, info) => {
  test.skip(info.project.name === 'phone', 'the phone list has no orbits to show the wave');
  await openSkills(page);
  const solar = page.locator('#skills .solar');
  const count = () => page.evaluate(() => document.getAnimations().length);
  const before = await count();
  await page.getByRole('button', { name: 'Make the sun flare' }).click();
  await expect(solar).toHaveAttribute('data-flaring', 'true');
  const during = await count();
  expect(during).toBeGreaterThan(before);
  await page.getByRole('button', { name: 'Make the sun flare' }).click({ force: true });
  expect(await count()).toBeLessThanOrEqual(during);
  await expect.poll(() => page.locator('#skills .planet .globe').first().evaluate((g) => getComputedStyle(g).scale), { timeout: 2000 }).not.toBe('none');
  await expect(solar).not.toHaveAttribute('data-flaring', 'true', { timeout: 3000 });
});

test('the sun is a real button', async ({ page }) => {
  await openSkills(page);
  const sun = page.getByRole('button', { name: 'Make the sun flare' });
  expect(await sun.evaluate((e) => e.tagName)).toBe('BUTTON');
  await sun.focus();
  await expect(sun).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#skills .solar')).toHaveAttribute('data-flaring', 'true');
});

test('reduced motion shows everything at once and scrolls instantly', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSkills(page);
  await expect(page.getByRole('button', { name: 'Make the sun flare' })).toHaveCount(0);
  expect(await page.locator('#skills .sol-rays').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  await expect(page.locator('#skills .solar')).not.toHaveClass(/live/);
  for (const p of await page.locator('#skills .planet .plabel b').all()) await expect(p).toBeVisible();
  await page.locator('#skills .planet').nth(1).click();
  await expect(page.locator('#skills .lunar.open .moon .ml b').first()).toBeVisible();
});

test('no horizontal scroll', async ({ page }) => {
  await openSkills(page);
  await page.locator('#skills .planet').nth(4).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('on a wide screen the system spans the screen: sun on the left edge, last planet near the right', async ({ page }) => {
  test.skip(page.viewportSize()!.width <= 760, 'the phone shows a list');
  await openSkills(page);
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  const sun = (await page.locator('#skills .sol-hit').boundingBox())!;
  expect(sun.x + sun.width / 2).toBeLessThan(80);
  const boxes = await Promise.all((await page.locator('#skills .planet .globe').all()).map(async (g) => (await g.boundingBox())!));
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  expect(right).toBeLessThanOrEqual(width);
  expect(width - right).toBeLessThan(250);
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].x, `planet ${i} after planet ${i - 1}`).toBeGreaterThan(boxes[i - 1].x + boxes[i - 1].width);
});
