/**
 * e2e/pod.spec.ts
 *
 * Pod on the pages: he comes only after the hero, mostly stands still in one of a few places, never
 * covers what one reads or clicks, comes back with one jump when the page scrolls him away, keeps
 * still with reduced motion, can be hidden, and if he breaks the site goes on.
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
  test(`he stands still without covering anything: ${place}`, async ({ page }) => {
    if (place.startsWith('/')) await page.goto(place);
    else {
      await enterSpace(page);
      await page.locator(`#${place}`).waitFor();
      await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }), place);
    }
    await landed(page);
    const spots = new Set<string>();
    let covering = 0;
    for (let i = 0; i < 40; i++) { // ten seconds
      const now = await look(page);
      if (now?.inside) spots.add(`${now.x},${now.y}`);
      covering = now && now.covered > 80 ? covering + 1 : 0;
      expect(covering, `covers something for too long at ${now?.x},${now?.y}`).toBeLessThan(8); // a moment is fine: he leaves
      await page.waitForTimeout(250);
    }
    expect(spots.size).toBeLessThanOrEqual(2); // two: something appeared where he had landed
  });
}

test('now and then he jumps to another of his places', async ({ page }) => {
  test.setTimeout(70_000);
  await enterSpace(page);
  await page.locator('#skills').waitFor();
  await page.evaluate(() => document.getElementById('skills')!.scrollIntoView({ behavior: 'instant' }));
  await landed(page);
  const first = await look(page);
  await expect.poll(async () => { const now = await look(page); return !!now?.inside && Math.hypot(now.x - first!.x, now.y - first!.y) > 100; }, { timeout: 45_000, intervals: [500] }).toBe(true);
});

test('he comes back when the page scrolls him away', async ({ page }) => {
  await enterSpace(page);
  await page.locator('#contact').waitFor();
  await landed(page);
  for (const id of ['experience', 'work', 'contact']) {
    await page.evaluate((s) => document.getElementById(s)!.scrollIntoView({ behavior: 'instant' }), id);
    await landed(page);
  }
});

/** Scrolls to a section in 0.7 s and watches him for 5 s more: how far he strayed from his place on the page before taking off,
 * how long he had been out of the window by then, how far sideways he started from, and his take-offs. */
const scrollAway = (page: Page, id: string) => page.evaluate((target) => new Promise<{ strayed: number; away: number; sideways: number; takeOffs: number }>((done) => {
  const pod = document.querySelector('.pod')!, box = () => document.querySelector('.pod-stand')!.getBoundingClientRect();
  const start = performance.now(), from = scrollY, to = document.getElementById(target)!.getBoundingClientRect().top + scrollY, home = box(), homeY = home.top + scrollY;
  let strayed = 0, away = -1, sideways = 0, takeOffs = 0, goneAt = 0, wasFlying = false;
  const step = (now: number) => {
    const r = box(), flying = pod.classList.contains('flying');
    if (!takeOffs && !flying) {
      strayed = Math.max(strayed, Math.hypot(r.left - home.left, r.top + scrollY - homeY));
      goneAt = r.bottom < 0 || r.top > innerHeight ? goneAt || now : 0;
    }
    if (flying && !wasFlying && !takeOffs++) { away = goneAt ? now - goneAt : 0; sideways = Math.abs(r.left - home.left); }
    wasFlying = flying;
    if (now - start < 750) scrollTo({ top: from + (to - from) * Math.min(1, (now - start) / 700), behavior: 'instant' });
    if (now - start > 5700) done({ strayed: Math.round(strayed), away: Math.round(away), sideways: Math.round(sideways), takeOffs });
    else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), id);

test('scrolled away he goes with the page, and a second later comes back with one jump from where he was', async ({ page }) => {
  test.setTimeout(60_000);
  await enterSpace(page, 'work');
  await page.locator('#contact').waitFor();
  await landed(page);
  for (const id of ['education', 'work', 'contact']) {
    const seen = await scrollAway(page, id);
    expect(seen.strayed, id).toBeLessThan(3);
    expect(seen.away, id).toBeGreaterThan(900);
    expect(seen.away, id).toBeLessThan(2200);
    expect(seen.sideways, id).toBeLessThan(12);
    expect(seen.takeOffs, id).toBe(1);
    await landed(page);
  }
});

test('while one still sees him he does not jump, even when the edge cuts him a little', async ({ page }) => {
  await enterSpace(page, 'work');
  await page.locator('#contact').waitFor();
  await page.evaluate(() => document.getElementById('contact')!.scrollIntoView({ behavior: 'instant' }));
  await landed(page);
  const before = await look(page);
  await page.evaluate(() => { // until the bottom of the window cuts his feet
    const r = document.querySelector('.pod-stand')!.getBoundingClientRect();
    scrollBy({ top: r.bottom - innerHeight - 12, behavior: 'instant' });
  });
  await page.waitForTimeout(3500);
  const after = await look(page);
  expect(after).toMatchObject({ x: before!.x, y: before!.y, inside: false });
});

test('on the privacy page he never stays over the text', async ({ page }) => {
  await enterSpace(page, 'contact');
  await landed(page);
  await page.locator('footer a[href="/privacy"]').click();
  await page.locator('.privacy h1').waitFor();
  await page.waitForTimeout(6000);
  const now = await look(page);
  expect(now!.inside ? now!.covered : 0).toBeLessThan(80);
});

test('with none of his places in view he stays out, and comes back when there is one', async ({ page }) => {
  await enterSpace(page, 'work');
  await page.locator('#contact').waitFor();
  await landed(page);
  const hidden = await page.addStyleTag({ content: 'h1, h2, .galaxy, .planet { visibility: hidden !important; }' });
  const seen = await scrollAway(page, 'education');
  expect(seen.takeOffs).toBe(0);
  expect((await look(page))!.inside).toBe(false);
  await hidden.evaluate((el) => (el as Element).remove());
  await landed(page);
});

test('his line is never cut by the window, even when the page scrolls', async ({ page }) => {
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
