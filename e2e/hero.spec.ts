/**
 * hero.spec.ts
 *
 * End-to-end tests of letter B: the hero page, the tunnel into space and back, and the top bar.
 * Run with `E2E_PORT=5181 npm run e2e -- hero` (four screen classes).
 */
import { test, expect, enterSpace } from './fixtures';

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

const html = (page: import('@playwright/test').Page) => page.locator('html');
const explore = (page: import('@playwright/test').Page) => page.getByRole('button', { name: 'Explore my universe' });

test('Explore my universe takes you into space', async ({ page }) => {
  await page.goto('/');
  await explore(page).click();
  await expect(html(page)).toHaveClass(/in-space/, { timeout: 5000 });
  await expect(html(page)).not.toHaveClass(/at-hero|leaving/);
  await expect(page.locator('.hero')).toBeHidden();
  const top = await page.locator('#work').evaluate((el) => el.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThanOrEqual(80);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test('the name brings back the hero', async ({ page }) => {
  await enterSpace(page, 'work');
  await page.evaluate(() => scrollTo(0, 1500));
  await page.getByRole('link', { name: 'Federico Santini' }).click();
  await expect(html(page)).toHaveClass(/at-hero/, { timeout: 4000 });
  await expect(html(page)).not.toHaveClass(/in-space/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('h1')).toBeVisible();
  await expect.poll(() => page.locator('#veil').evaluate((el) => getComputedStyle(el).opacity), { timeout: 4000 }).toBe('0');
});

test('tunnel takes about 2.8 s', async ({ page }) => {
  await page.goto('/');
  await explore(page).click();
  await page.waitForTimeout(1500);
  await expect(html(page)).not.toHaveClass(/in-space/);
  await page.waitForTimeout(2500);
  await expect(html(page)).toHaveClass(/in-space/);
});

test('with reduced motion the tunnel does not run', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => {
    (window as unknown as { sawLeaving: boolean }).sawLeaving = false;
    new MutationObserver(() => {
      if (document.querySelector('.hero')!.classList.contains('leaving')) (window as unknown as { sawLeaving: boolean }).sawLeaving = true;
    }).observe(document.querySelector('.hero')!, { attributes: true });
  });
  await explore(page).click();
  await expect(html(page)).toHaveClass(/in-space/, { timeout: 300 });
  expect(await page.locator('#warp').evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
  expect(await page.evaluate(() => (window as unknown as { sawLeaving: boolean }).sawLeaving)).toBe(false);
});

test('hover turns the button to night sky', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no hover on touch screens');
  await page.goto('/');
  await explore(page).hover();
  await expect.poll(() => explore(page).evaluate((el) => getComputedStyle(el, '::before').opacity)).toBe('1');
  expect(await page.locator('.launch .fx i').count()).toBe(26);
});

const SECTIONS = [['Work', 'work'], ['Skills', 'skills'], ['Experience', 'experience'], ['Education', 'education'], ['Get in touch', 'contact']] as const;

for (const [label, id] of SECTIONS) {
  test(`from the hero the bar item ${label} arrives at its section`, async ({ page, isMobile }) => {
    test.skip(isMobile && label !== 'Get in touch', 'only name and Get in touch show on small screens');
    await page.goto('/');
    await page.getByRole('navigation').getByRole('link', { name: label, exact: true }).click();
    await expect(html(page)).toHaveClass(/in-space/, { timeout: 6000 });
    await expect.poll(() => page.locator(`#${id}`).evaluate((el) => {
      const top = el.getBoundingClientRect().top;
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      return Math.abs(top) <= 80 || atEnd;
    })).toBe(true);
  });
}

test('in space the items scroll without a tunnel', async ({ page, isMobile }) => {
  test.skip(isMobile, 'items are hidden on small screens');
  await enterSpace(page, 'work');
  await page.evaluate(() => {
    const w = document.getElementById('warp')!;
    (window as unknown as { warpSeen: number }).warpSeen = 0;
    new MutationObserver(() => { (window as unknown as { warpSeen: number }).warpSeen = Math.max((window as unknown as { warpSeen: number }).warpSeen, +getComputedStyle(w).opacity); })
      .observe(w, { attributes: true });
  });
  await page.getByRole('navigation').getByRole('link', { name: 'Skills', exact: true }).click();
  await expect.poll(() => page.locator('#skills').evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(80);
  expect(await page.evaluate(() => (window as unknown as { warpSeen: number }).warpSeen)).toBe(0);
  await expect(html(page)).toHaveClass(/in-space/);
});

test('the bar hides while scrolling down and comes back', async ({ page }) => {
  await enterSpace(page, 'work');
  await page.mouse.move(100, 300);
  for (let i = 0; i < 8; i++) { // a steady scroll: the bar needs ~0.5 s to slip away
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(80);
  }
  await expect(html(page)).toHaveClass(/nav-away/);
  await expect.poll(() => page.locator('.topbar').evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
  await page.waitForTimeout(400);
  await expect(html(page)).not.toHaveClass(/nav-away/);
  await page.mouse.wheel(0, -300);
  await expect.poll(() => page.locator('.topbar').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
});

test('on small screens only name and Get in touch show', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) > 760, 'wide screens show the items');
  await page.goto('/');
  await expect(page.locator('.topbar nav ul')).toBeHidden();
  await page.getByRole('link', { name: 'Get in touch' }).click();
  await expect(html(page)).toHaveClass(/in-space/, { timeout: 6000 });
  await expect.poll(() => page.locator('#contact').evaluate((el) => Math.abs(el.getBoundingClientRect().top) <= 80 || scrollY + innerHeight >= document.documentElement.scrollHeight - 2)).toBe(true);
});

test('three flights in a row', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/');
  for (let i = 0; i < 3; i++) {
    await explore(page).click();
    await expect(html(page)).toHaveClass(/in-space/, { timeout: 6000 });
    await page.getByRole('link', { name: 'Federico Santini' }).click();
    await expect(html(page)).toHaveClass(/at-hero/, { timeout: 6000 });
    await expect(html(page)).not.toHaveClass(/leaving/, { timeout: 4000 });
    await expect.poll(() => page.locator('#veil').evaluate((el) => getComputedStyle(el).opacity), { timeout: 4000 }).toBe('0');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(html(page)).not.toHaveClass(/nav-away/);
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('reduced motion shows the whole hero at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.hero p')).toBeVisible();
  await expect(explore(page)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download CV' })).toBeVisible();
  await page.mouse.move(300, 200);
  await page.mouse.move(900, 400);
  await page.waitForTimeout(400);
  const dawn = await page.locator('.dawn').evaluate((el) => ({ t: getComputedStyle(el).transform, gx: el.style.getPropertyValue('--gx') }));
  expect(dawn).toEqual({ t: 'none', gx: '' });
});
