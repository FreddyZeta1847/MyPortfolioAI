/**
 * e2e/pod.spec.ts
 *
 * Pod on the pages: he comes only after the hero, jumps by himself, never covers what one reads or
 * clicks, follows the visitor when the page scrolls, keeps still with reduced motion, can be hidden,
 * and if he breaks the site goes on.
 */
import type { Page } from '@playwright/test';
import { test, expect, enterSpace } from './fixtures';

test.use({ pod: true });

const button = (page: Page) => page.locator('.pod-button');

/** Where he is and how much text he covers; null while he jumps. */
const look = (page: Page) => page.evaluate(() => {
  const stand = document.querySelector('.pod-stand');
  if (!stand || document.querySelector('.pod.flying')) return null;
  const q = stand.getBoundingClientRect(), root = document.getElementById('root')!;
  const shared = (r: DOMRect) => Math.max(0, Math.min(q.right, r.right) - Math.max(q.left, r.left)) * Math.max(0, Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top));
  let covered = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const parent = walker.currentNode.parentElement!;
    if (!walker.currentNode.textContent!.trim() || parent.closest('.pod-layer, .pod-chat, #top') || !parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    for (const r of Array.from(range.getClientRects())) covered = Math.max(covered, shared(r));
  }
  for (const el of Array.from(root.querySelectorAll('.pill, .topbar a, .reach a, .go, .more'))) if (el.checkVisibility({ opacityProperty: true })) covered = Math.max(covered, shared(el.getBoundingClientRect()));
  const inside = q.left >= -1 && q.top >= -1 && q.right <= innerWidth + 1 && q.bottom <= innerHeight + 1;
  return { x: Math.round(q.left + scrollX), y: Math.round(q.top + scrollY), covered: Math.round(covered), inside };
});

/** Waits until he stands inside the window. */
const landed = (page: Page) => expect.poll(async () => (await look(page))?.inside ?? false, { timeout: 12_000 }).toBe(true);

test('he waits for the visitor to leave the hero, lands and says his line once', async ({ page }) => {
  await page.goto('/');
  await page.locator('#contact').waitFor({ state: 'attached' });
  await expect(page.locator('.pod-layer')).toHaveCount(0);
  await enterSpace(page, 'work');
  await expect(page.locator('.pod-speech')).toHaveText("I'm an AI. Ask me about Federico's work.", { timeout: 8000 });
  await landed(page);
  await expect(page.locator('.pod-speech')).toHaveCount(0, { timeout: 10_000 });
  await enterSpace(page, 'work'); // a reload in the same visit
  await landed(page);
  await expect(page.locator('.pod-speech')).toHaveCount(0);
});

for (const place of ['work', 'skills', 'experience', 'education', 'contact', '/projects/jarvis']) {
  test(`he jumps around without covering anything: ${place}`, async ({ page }) => {
    test.setTimeout(60_000);
    if (place.startsWith('/')) await page.goto(place);
    else {
      await enterSpace(page);
      await page.locator(`#${place}`).waitFor();
      await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }), place);
    }
    await landed(page);
    const spots = new Set<string>();
    let covering = 0;
    await expect.poll(async () => {
      const now = await look(page);
      if (now?.inside) spots.add(`${now.x},${now.y}`);
      covering = now && now.covered > 80 ? covering + 1 : 0;
      expect(covering, `covers something for too long at ${now?.x},${now?.y}`).toBeLessThan(8); // a moment is fine: he leaves
      return spots.size;
    }, { timeout: 35_000, intervals: [250] }).toBeGreaterThanOrEqual(3);
  });
}

test('he comes back when the page scrolls him away', async ({ page }) => {
  await enterSpace(page);
  await page.locator('#contact').waitFor();
  await landed(page);
  for (const id of ['experience', 'work', 'contact']) {
    await page.evaluate((s) => document.getElementById(s)!.scrollIntoView({ behavior: 'instant' }), id);
    await landed(page);
  }
});

/** Scrolls without a pause, like a steady finger, and returns the longest time he was out of the window (ms). */
const longestAbsence = (page: Page, pxPerSecond: number) => page.evaluate((speed) => new Promise<number>((done) => {
  const start = performance.now(), from = scrollY;
  let seen = start, worst = 0;
  const step = (now: number) => {
    const r = document.querySelector('.pod-stand')!.getBoundingClientRect(), middle = (r.top + r.bottom) / 2;
    if (middle > 0 && middle < innerHeight && r.right > 0 && r.left < innerWidth) seen = now;
    worst = Math.max(worst, now - seen);
    scrollTo({ top: from + ((now - start) / 1000) * speed, behavior: 'instant' });
    if (now - start > 5000 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2) done(Math.round(worst));
    else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), pxPerSecond);

test('he flies along while the page scrolls, then lands', async ({ page }) => {
  await enterSpace(page, 'work');
  await page.locator('#contact').waitFor();
  await landed(page);
  expect(await longestAbsence(page, 900)).toBeLessThan(700);
  await landed(page);
  await expect(page.locator('.pod.riding, .pod-layer.in-window')).toHaveCount(0); // back on the page
});

test('his line is never cut by the window, even when he is carried along', async ({ page }) => {
  await enterSpace(page, 'work');
  await page.locator('#contact').waitFor();
  await page.locator('.pod-speech').waitFor({ timeout: 8000 });
  const cut = await page.evaluate(() => new Promise<number>((done) => {
    const start = performance.now();
    let worst = 0;
    const step = (now: number) => {
      const words = document.querySelector('.pod-speech');
      if (!words || now - start > 7000) return done(Math.round(worst));
      const r = words.getBoundingClientRect();
      if (words.checkVisibility({ visibilityProperty: true })) worst = Math.max(worst, -r.left, r.right - innerWidth);
      if (now - start < 2500) scrollBy({ top: 12, behavior: 'instant' });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
  expect(cut).toBeLessThanOrEqual(0);
});

test('after a chat he follows the visitor again', async ({ page }) => {
  await enterSpace(page, 'work');
  await page.locator('#contact').waitFor();
  await landed(page);
  await button(page).click();
  await page.locator('.pod-x').click();
  await expect(button(page)).toBeFocused();
  await landed(page);
  await page.evaluate(() => document.getElementById('education')!.scrollIntoView({ behavior: 'instant' }));
  await landed(page);
});

test('with reduced motion he stays where he is and nothing on him moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterSpace(page);
  await page.locator('#contact').waitFor();
  await landed(page);
  const before = await look(page);
  await page.waitForTimeout(7000);
  expect(await look(page)).toEqual(before);
  const moving = await page.evaluate(() => document.querySelector('.pod-layer')!.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);
  expect(moving).toBe(0);
  await page.evaluate(() => document.getElementById('contact')!.scrollIntoView({ behavior: 'instant' }));
  await landed(page);
});

test('hiding him lasts for the visit', async ({ page }) => {
  await enterSpace(page);
  await landed(page);
  await button(page).click();
  await page.locator('.pod-chat').getByRole('button', { name: 'Hide Pod' }).click();
  await expect(page.locator('.pod-layer, .pod-chat')).toHaveCount(0);
  await enterSpace(page);
  await page.locator('#contact').waitFor();
  await page.waitForTimeout(1500);
  await expect(page.locator('.pod-layer')).toHaveCount(0);
});

test('if he does not load, the site goes on without him', async ({ page, consoleErrors }) => {
  await page.route('**/src/pod/Pod.tsx*', (r) => r.abort());
  await enterSpace(page, 'work');
  await expect(page.locator('.galaxy').first()).toBeVisible();
  await expect(page.locator('.pod-layer')).toHaveCount(0);
  consoleErrors.length = 0; // the missing file is the point of this test
});
