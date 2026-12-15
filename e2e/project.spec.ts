/**
 * e2e/project.spec.ts
 *
 * Tests of the project pages (/projects/<slug>): every address opens by URL, unknown names say so,
 * "Next project" cycles through the ten, nothing sticks out at 390 px, the back button and Esc,
 * the version fallback, the galaxy staying on stage after a resize, reduced motion, moving scenes
 * and the GitHub links.
 */
import { test, expect as baseExpect } from './fixtures';
import { projects } from '../src/data/projects';
import { galaxyStage } from '../src/lib/galaxy';

// the dev server compiles the page on first visit
const expect = baseExpect.configure({ timeout: 20000 });

test.setTimeout(120000);

const slugs = projects.map((p) => p.slug);

test('opens by URL', async ({ page }) => {
  for (const p of projects) {
    await page.addInitScript(() => {
      (window as unknown as { __ready: boolean }).__ready = false;
      window.addEventListener('galaxy:ready', () => { (window as unknown as { __ready: boolean }).__ready = true; });
    });
    await page.goto(`/projects/${p.slug}`);
    await expect(page.locator('h1')).toHaveText(p.title);
    await page.waitForFunction(() => (window as unknown as { __ready: boolean }).__ready);
    for (const h2 of ['Why it exists', 'How it works', 'In numbers', 'Under the hood']) {
      await page.getByRole('heading', { name: h2 }).scrollIntoViewIfNeeded();
      await expect(page.getByRole('heading', { name: h2 })).toBeVisible();
    }
    await expect(page.locator('html')).not.toHaveClass(/at-hero/);
  }
});

test('opens even when a blocker drops files named like trackers', async ({ page }) => {
  // Firefox's tracking protection and adblockers refuse any URL with "fingerprint" in it
  await page.route(/fingerprint/i, (route) => route.abort('blockedbyclient'));
  await page.goto(`/projects/${slugs[0]}`);
  await expect(page.locator('h1')).toHaveText(projects[0].title);
});

test('unknown slug', async ({ page }) => {
  await page.goto('/projects/nope');
  await expect(page.getByRole('heading', { name: 'Project not found' })).toBeVisible();
  const link = page.getByRole('link', { name: 'Back to the home page' });
  await expect(link).toHaveAttribute('href', '/');
  await link.click();
  expect(new URL(page.url()).pathname).toBe('/');
});

test('next project cycles through all ten', async ({ page }) => {
  await page.goto('/projects/blueprint');
  await page.evaluate(() => { (window as unknown as { __mark: number }).__mark = 1; });
  const titles: string[] = [];
  for (let i = 0; i < projects.length; i++) {
    await page.locator('.next').scrollIntoViewIfNeeded();
    await page.locator('.next').click();
    await expect(page).toHaveURL(new RegExp(`/projects/${slugs[(i + 1) % slugs.length]}$`));
    titles.push((await page.locator('h1').textContent()) ?? '');
  }
  expect(titles).toEqual([...projects.slice(1), projects[0]].map((p) => p.title));
  expect(await page.evaluate(() => (window as unknown as { __mark?: number }).__mark)).toBe(1);
});

test('no text outside the edges at 390', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const slug of slugs) {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('h1')).toBeVisible();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(over, slug).toBeLessThanOrEqual(0);
  }
});

test('back button with fly', async ({ page }) => {
  await page.goto('/');
  await page.goto('/projects/sift');
  await page.evaluate(() => history.replaceState({ fly: true }, ''));
  const length = await page.evaluate(() => history.length);
  await page.getByRole('button', { name: /Back to the galaxies/ }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(await page.evaluate(() => history.length)).toBe(length);
});

test('back button without fly', async ({ page }) => {
  await page.goto('/projects/sift');
  await page.getByRole('button', { name: /Back to the galaxies/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveClass(/in-space/);
  await expect(page.locator('#work')).toBeInViewport();
});

test('Esc goes back', async ({ page }) => {
  await page.goto('/projects/sift');
  await expect(page.locator('h1')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveClass(/in-space/);
});

test('version fallback', async ({ page }) => {
  await page.route('**/raw.githubusercontent.com/**', (r) => r.fulfill({ json: {}, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/projects/blueprint');
  await expect(page.locator('.meta .v')).toHaveText(`v${projects.find((p) => p.slug === 'blueprint')!.version!.known}`);
  await page.goto('/projects/jarvis');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.meta .v')).toHaveCount(0);
});

test('live version shows', async ({ page }) => {
  await page.route('**/raw.githubusercontent.com/**', (r) => r.fulfill({ json: { version: '9.9.9' }, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/projects/blueprint');
  await expect(page.locator('.meta .v')).toHaveText('v9.9.9');
});

test('resize keeps the galaxy on stage', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/jarvis');
  const box = () => page.locator('#project-gal').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width };
  });
  const check = async (vw: number, vh: number) => {
    const st = galaxyStage(vw, vh);
    await expect.poll(async () => Math.abs((await box()).width - st.size)).toBeLessThanOrEqual(1);
    const b = await box();
    expect(Math.abs(b.left - (st.x - st.size / 2))).toBeLessThanOrEqual(1);
  };
  await check(1440, 900);
  await page.setViewportSize({ width: 900, height: 700 });
  await check(900, 700);
  await expect(page.locator('#project-gal canvas')).toHaveCount(1);
  await expect(page.locator('#project-sky')).toHaveCount(1);
});

test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/fos');
  for (const loc of [page.locator('h1'), page.locator('.hook'), page.locator('.go'), page.locator('.cue')]) {
    await expect(loc).toBeVisible();
    expect(await loc.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  }
  for (const h2 of ['Why it exists', 'How it works', 'In numbers', 'Under the hood']) {
    await page.getByRole('heading', { name: h2 }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { name: h2 })).toBeVisible();
  }
  await page.locator('.scene').scrollIntoViewIfNeeded();
  await expect(page.locator('.fx-scene')).not.toHaveClass(/playing/);
  expect(await page.locator('.hero-copy > *').evaluateAll((els) => els.flatMap((e) => e.getAnimations()).length)).toBe(0);
});

test('scenes move', async ({ page }) => {
  test.setTimeout(180000);
  for (const slug of slugs) {
    await page.goto(`/projects/${slug}`);
    await page.locator('.scene').scrollIntoViewIfNeeded();
    const snap = () => page.locator('.scene').evaluate((el) =>
      el.innerHTML + Array.from(el.querySelectorAll('*')).slice(0, 150).map((e) => { const c = getComputedStyle(e); return c.opacity + c.backgroundColor + c.color; }).join('|'));
    const seen = new Set<string>();
    for (let i = 0; i < 8 && seen.size < 2; i++) {
      seen.add(await snap());
      await page.waitForTimeout(900);
    }
    expect(seen.size, slug).toBeGreaterThan(1);
  }
});

test('links go to the right repository', async ({ page }) => {
  for (const p of projects) {
    await page.goto(`/projects/${p.slug}`);
    for (const sel of ['.go', '.source']) {
      const link = page.locator(sel);
      await expect(link, p.slug).toHaveAttribute('href', p.githubUrl);
      await expect(link, p.slug).toHaveAttribute('target', '_blank');
    }
  }
});

test('text never shows under the back button on narrow screens', async ({ page }) => {
  const width = page.viewportSize()!.width;
  test.skip(width > 860, 'two columns: the button sits above the empty title column');
  await page.goto('/projects/blueprint');
  await page.getByRole('heading', { name: 'How it works' }).scrollIntoViewIfNeeded();
  // a fixed fade behind the button covers whatever scrolls under it
  const fade = await page.locator('.project-page').evaluate((el) => {
    const s = getComputedStyle(el, '::before');
    return { position: s.position, height: parseFloat(s.height), z: Number(s.zIndex) };
  });
  expect(fade.position).toBe('fixed');
  expect(fade.height).toBeGreaterThanOrEqual(80);
  expect(fade.z).toBeGreaterThanOrEqual(2);
});

test('not-found page can scroll (not locked like the hero)', async ({ page }) => {
  await page.goto('/projects/nope');
  await expect(page.getByRole('heading', { name: 'Project not found' })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/in-space/);
  await expect(page.locator('html')).not.toHaveClass(/at-hero/);
});

test('next project starts at the top at once, not with a smooth scroll', async ({ page }) => {
  await page.goto('/projects/blueprint');
  await page.locator('.next').scrollIntoViewIfNeeded();
  await page.locator('.next').click();
  await expect(page).toHaveURL(/\/projects\/jarvis$/);
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Jarvis');
  // a smooth scroll would still be far from the top right after the page change
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('the dawn rule never hides a project chapter, even before the page settles', async ({ page }) => {
  await page.goto('/projects/jarvis');
  await page.locator('.chapter').first().waitFor({ state: 'attached' });
  // the first frame of a direct visit still carries at-hero: force it and look
  await page.evaluate(() => document.documentElement.classList.add('at-hero'));
  expect(await page.locator('.chapter').first().evaluate((el) => getComputedStyle(el).visibility)).toBe('visible');
});

test('three-letter initials fit inside their small box in the stack', async ({ page }) => {
  await page.goto('/projects/sift');
  const stack = page.locator('.stack').first();
  await stack.waitFor();
  const fits = await stack.evaluate((el) => {
    const em = document.createElement('em');
    em.textContent = 'SQL'; // a tool with no logo and a three-letter name
    el.appendChild(em);
    return em.scrollWidth <= em.clientWidth && em.clientWidth > 16;
  });
  expect(fits).toBe(true);
});

test('back home from a project, the dawn still has its stars', async ({ page }) => {
  await page.goto('/projects/sift');
  await page.getByRole('button', { name: /Back to the galaxies/ }).click();
  await expect(page.locator('html')).toHaveClass(/in-space/);
  await page.locator('.topbar .mark').click();
  await expect(page.locator('html')).toHaveClass(/at-hero/, { timeout: 10000 });
  await expect.poll(() => page.locator('.hero .sky-layer').first().getAttribute('viewBox')).not.toMatch(/^0 0 0 /);
});

test('the project sky keeps the same stars when the window changes size', async ({ page }) => {
  await page.goto('/projects/sift');
  const sky = page.locator('#project-sky');
  await expect(sky.locator('circle').first()).toBeAttached();
  const before = await sky.locator('circle').first().getAttribute('r');
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: size.width, height: size.height - 60 }); // a phone's address bar hiding
  await page.waitForTimeout(600);
  expect(await sky.locator('circle').first().getAttribute('r')).toBe(before);
});
