/**
 * e2e/galaxies.spec.ts
 *
 * The "Selected work" field: every galaxy opens its project's URL, the touch two-tap rule, the
 * keyboard, hover, reduced motion, Back returning to the galaxy and the flight layer following a
 * resize. Runs on the four screen projects; the project page itself is letter D's.
 */
import type { Locator, Page } from '@playwright/test';
import { test, expect, enterSpace } from './fixtures';
import { projects } from '../src/data/projects';
import { galaxyStage } from '../src/lib/galaxy';

const galaxy = (page: Page, slug: string): Locator => page.locator(`.galaxy[data-slug="${slug}"]`);

/** Opens a galaxy the way the device does: a click, or two taps (the first only shows the message). */
async function open(page: Page, slug: string, touch: boolean): Promise<void> {
  const g = galaxy(page, slug);
  await g.scrollIntoViewIfNeeded();
  if (touch) await g.tap();
  await (touch ? g.tap() : g.click());
}

test.describe('galaxies', () => {
  test('every galaxy opens its own project URL', async ({ page, isMobile }) => {
    test.setTimeout(180_000);
    for (const { slug } of projects) {
      await enterSpace(page, 'work');
      await open(page, slug, isMobile);
      await expect(page).toHaveURL(new RegExp(`/projects/${slug}$`));
      // the placeholder page never says "galaxy:ready": the timeout must still remove the flight layer
      await expect(page.locator('.fly-layer')).toHaveCount(0, { timeout: 5000 });
    }
  });

  test('a flight cancelled halfway still lands on the project', async ({ page, isMobile }) => {
    test.skip(isMobile, 'one device is enough');
    await enterSpace(page, 'work');
    await open(page, 'jarvis', false);
    await page.waitForTimeout(150);
    await page.evaluate(() => document.getAnimations().forEach((a) => {
      const target = (a.effect as KeyframeEffect | null)?.target as Element | null;
      if (target?.closest('.fly-layer')) a.cancel();
    }));
    await expect(page).toHaveURL(/\/projects\/jarvis$/);
    await expect(page.locator('.fly-layer')).toHaveCount(0, { timeout: 5000 });
  });

  test('on a touch screen the first tap shows the message and the second opens', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    await enterSpace(page, 'work');
    const g = galaxy(page, 'blueprint');
    await g.scrollIntoViewIfNeeded();
    await g.tap();
    await expect(g).toHaveClass(/\bon\b/);
    await expect(g.locator('.note')).toHaveCSS('opacity', '1');
    await expect(page).toHaveURL(/\/$/);
    await g.tap();
    await expect(page).toHaveURL(/\/projects\/blueprint$/);
  });

  test('with the keyboard, Enter opens the focused galaxy', async ({ page }) => {
    await enterSpace(page, 'work');
    const g = galaxy(page, 'blueprint');
    await g.focus();
    await expect(g.locator('.note')).toHaveCSS('opacity', '1');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/projects\/blueprint$/);
  });

  test('hover shows the message and dims the others', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover screens only');
    await enterSpace(page, 'work');
    const g = galaxy(page, 'blueprint');
    await g.scrollIntoViewIfNeeded();
    await g.hover();
    await expect(g.locator('.note')).toHaveCSS('opacity', '1');
    await expect(galaxy(page, 'jarvis')).toHaveCSS('opacity', '0.36');
  });

  test('the field has ten galaxies and no horizontal scroll', async ({ page }) => {
    await enterSpace(page, 'work');
    await expect(page.locator('.galaxy')).toHaveCount(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test('an open note never covers another galaxy\'s label', async ({ page, isMobile }) => {
    test.setTimeout(120_000);
    await enterSpace(page, 'work');
    for (const { slug } of projects) {
      const g = galaxy(page, slug);
      await g.scrollIntoViewIfNeeded();
      await (isMobile ? g.tap() : g.hover());
      await expect(g.locator('.note')).toHaveCSS('opacity', '1');
      await page.waitForTimeout(1200); // the note slides out for 0.9 s
      const clashes = await page.evaluate((own) => {
        const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const note = document.querySelector(`.galaxy[data-slug="${own}"] .note`)!.getBoundingClientRect();
        return Array.from(document.querySelectorAll<HTMLElement>(".galaxy"))
          .filter((el) => el.dataset.slug !== own && hit(note, el.querySelector('.name')!.getBoundingClientRect()))
          .map((el) => el.dataset.slug);
      }, slug);
      expect(clashes, `note of ${slug}`).toEqual([]);
    }
  });

  test('the flight home starts where the page left the disc: its angle and its lean', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the lean follows a mouse');
    await enterSpace(page, 'work');
    await open(page, 'gameclaude', false);
    await expect(page).toHaveURL(/\/projects\/gameclaude$/);
    await expect(page.locator('#project-gal canvas')).toHaveCount(1);
    // a quarter turn of the 300 s spin, and the disc leaning towards the top-left corner
    await page.evaluate(() => { document.querySelector('#project-gal canvas')!.getAnimations()[0].currentTime = 75_000; });
    await page.mouse.move(0, 0);
    await expect.poll(() => page.locator('#project-gal .plane').evaluate((el) => (el as HTMLElement).style.translate)).toBe('-18px -18px');
    await page.evaluate(() => {
      new MutationObserver((_, obs) => {
        const layer = document.querySelector('.fly-layer');
        if (!layer) return;
        obs.disconnect();
        const frames = (el: Element | null) => ((el?.getAnimations()[0]?.effect as KeyframeEffect | undefined)?.getKeyframes() ?? []).map((k) => String(k.transform));
        const disc = frames(layer.querySelector('.lw'));
        const dir = Number(getComputedStyle(layer.querySelector('.galaxy')!).getPropertyValue('--dir')) || 1;
        (window as unknown as { __fly: unknown }).__fly = { layer: frames(layer)[0], disc: disc[0], end: disc[1], dir };
      }).observe(document.body, { childList: true });
    });
    await page.goBack();
    const fly = await expect.poll(() => page.evaluate(() => (window as unknown as { __fly?: { layer: string; disc: string } }).__fly ?? null)).not.toBeNull()
      .then(() => page.evaluate(() => (window as unknown as { __fly: { layer: string; disc: string; end: string; dir: number } }).__fly));
    expect(fly.layer).toMatch(/^translate\(-18px, -18px\)/);
    const deg = Number(/rotate\((-?[\d.]+)deg\)/.exec(fly.disc)?.[1]);
    expect(deg).toBeGreaterThan(85);
    expect(deg).toBeLessThan(95);
    expect(fly.end, 'a whole turn, the other way round from the flight in').toBe(`rotate(${fly.dir * -360}deg)`);
  });

  test('after a Next, Back flies the galaxy on screen home', async ({ page, isMobile }) => {
    await enterSpace(page, 'work');
    await open(page, 'blueprint', isMobile);
    await expect(page).toHaveURL(/\/projects\/blueprint$/);
    await page.locator('.next').click();
    const slug = projects[projects.findIndex((p) => p.slug === 'blueprint') + 1].slug;
    await expect(page).toHaveURL(new RegExp(`/projects/${slug}$`));
    await page.locator('.back-btn').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.fly-layer')).toHaveCount(1);
    await expect(page.locator('.fly-layer')).toHaveCount(0, { timeout: 4000 });
    await expect(galaxy(page, slug)).toBeInViewport();
    await expect(galaxy(page, slug)).toBeVisible();
  });

  test('back returns to the galaxy', async ({ page, isMobile }) => {
    await enterSpace(page, 'work');
    await open(page, 'gameclaude', isMobile);
    await expect(page).toHaveURL(/\/projects\/gameclaude$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveClass(/in-space/);
    await expect(page.locator('html')).not.toHaveClass(/at-hero/);
    await expect(page.locator('#top')).not.toBeInViewport();
    await expect(galaxy(page, 'gameclaude')).toBeInViewport();
    await expect(page.locator('.fly-layer')).toHaveCount(0, { timeout: 2000 });
    await expect(galaxy(page, 'gameclaude')).toBeVisible();
  });

  test('resize keeps the galaxy on stage', async ({ page, isMobile }) => {
    await page.addInitScript(() => window.addEventListener('galaxy:ready', (e) => e.stopImmediatePropagation(), true));
    await enterSpace(page, 'work');
    await open(page, 'blueprint', isMobile);
    await expect(page).toHaveURL(/\/projects\/blueprint$/);
    const layer = page.locator('.fly-layer');
    const centred = async () => layer.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width, vw: document.documentElement.clientWidth, vh: innerHeight };
    });
    const check = () => expect.poll(async () => {
      const m = await centred();
      const st = galaxyStage(m.vw, m.vh);
      return Math.max(Math.abs(m.x - st.x), Math.abs(m.y - st.y), Math.abs(m.size - st.size));
    }).toBeLessThan(2);
    await check();
    await page.setViewportSize({ width: 1000, height: 700 });
    await check();
  });
});

test.describe('galaxies with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('opens at once, without a flight layer', async ({ page, isMobile }) => {
    await enterSpace(page, 'work');
    const started = Date.now();
    await open(page, 'blueprint', isMobile);
    await expect(page).toHaveURL(/\/projects\/blueprint$/, { timeout: 500 });
    expect(Date.now() - started).toBeLessThan(1350);
    expect(await page.evaluate(() => document.querySelector('.fly-layer'))).toBeNull();
  });

  test('every galaxy and its name are visible at once', async ({ page }) => {
    await enterSpace(page, 'work');
    await expect(page.locator('.galaxy .name').first()).toBeVisible();
    await expect(page.locator('.galaxy')).toHaveCount(10);
  });
});

test('on a big monitor the field runs edge to edge and all ten galaxies fit one screen', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'only the 1920px screen is wide enough');
  await enterSpace(page, 'work');
  const box = await page.locator('#field').boundingBox();
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  // 100vw counts the scrollbar, the page does not: up to its width of slack on either side
  expect(box!.x).toBeLessThanOrEqual(0);
  expect(box!.x + box!.width).toBeGreaterThanOrEqual(width - 20);
  const rects = await page.locator('.galaxy').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
  expect(rects).toHaveLength(10);
  const top = Math.min(...rects.map((r) => r.top)), bottom = Math.max(...rects.map((r) => r.bottom));
  expect(bottom - top).toBeLessThan(1080);
  for (const r of rects) { expect(r.left).toBeGreaterThanOrEqual(0); expect(r.right).toBeLessThanOrEqual(width); }
});

test('a laptop keeps the field in the column', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'the column layout is what laptops get');
  await enterSpace(page, 'work');
  const box = await page.locator('#field').boundingBox();
  expect(box!.x).toBeGreaterThan(0);
  expect(Math.round(box!.width)).toBe(Math.round(box!.height));
});
