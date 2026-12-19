/**
 * e2e/project.spec.ts
 *
 * Tests of the project pages (/projects/<slug>), each one card on one screen: every address opens
 * by URL, unknown names say so, the card fits the screen at every size, "Next" cycles through the
 * ten, the back button and Esc, the "How it works" panel, the version fallback, the galaxy staying on stage after a resize,
 * the technology moons, reduced motion and the GitHub links.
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
    for (const loc of [page.locator('.card .hook'), page.locator('.card .go')]) await expect(loc).toBeVisible();
    await expect(page.locator('.card .facts b')).toHaveCount(3);
    await expect(page.getByRole('heading', { name: 'Why it exists' })).toHaveCount(0);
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
    await page.locator('.next').click();
    await expect(page).toHaveURL(new RegExp(`/projects/${slugs[(i + 1) % slugs.length]}$`));
    titles.push((await page.locator('h1').textContent()) ?? '');
  }
  expect(titles).toEqual([...projects.slice(1), projects[0]].map((p) => p.title));
  expect(await page.evaluate(() => (window as unknown as { __mark?: number }).__mark)).toBe(1);
});

const hopState = (page: import('@playwright/test').Page) => page.evaluate(() => {
  const turn = document.querySelector('#project-gal canvas')?.getAnimations().find((a) => !(a instanceof CSSAnimation));
  return { hop: document.documentElement.dataset.hop ?? null, from: (turn?.effect as KeyframeEffect | undefined)?.getKeyframes()[0].transform ?? null };
});

test('from project to project the disc turns in, and the other way round going back', async ({ page }) => {
  await page.goto('/projects/blueprint');
  await expect(page.locator('#project-gal canvas')).toHaveCount(1);
  await page.locator('.next').click();
  await expect.poll(() => hopState(page)).toEqual({ hop: 'next', from: 'rotate(-360deg)' });
  await expect.poll(() => hopState(page)).toEqual({ hop: null, from: null });
  await page.goBack();
  await expect.poll(() => hopState(page)).toEqual({ hop: 'back', from: 'rotate(360deg)' });
  await expect.poll(() => hopState(page)).toEqual({ hop: null, from: null });
  await expect(page.locator('h1')).toHaveText('blueprint');
});

test('with reduced motion the next project is simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/blueprint');
  await page.locator('.next').click();
  await expect(page.locator('h1')).toHaveText(projects[1].title);
  expect(await hopState(page)).toEqual({ hop: null, from: null });
});

test('the card fits one screen at this size', async ({ page }) => {
  for (const slug of slugs) {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('h1')).toBeVisible();
    const fit = await page.evaluate(() => ({
      down: document.documentElement.scrollHeight - innerHeight,
      across: document.documentElement.scrollWidth - innerWidth,
      actions: document.querySelector('.card .actions')!.getBoundingClientRect().bottom - innerHeight,
    }));
    expect(fit.down, slug).toBeLessThanOrEqual(0);
    expect(fit.across, slug).toBeLessThanOrEqual(0);
    expect(fit.actions, slug).toBeLessThanOrEqual(0);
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

const how = (page: import('@playwright/test').Page) => page.locator('dialog.how');

test('"How it works" opens the panel; Esc closes only the panel, a second Esc goes back', async ({ page }) => {
  const p = projects.find((x) => x.slug === 'fos')!;
  await page.goto('/projects/fos');
  await page.locator('.card .more').click();
  await expect(how(page)).toBeVisible();
  await expect(how(page).locator('h2')).toHaveText('How it works');
  await expect(how(page).locator('.steps li')).toHaveCount(p.steps.length);
  await expect(how(page).locator('.stack li')).toHaveCount(p.technologies.length);
  await expect(how(page).locator('.source')).toHaveAttribute('href', p.githubUrl);
  await page.keyboard.press('Escape');
  await expect(how(page)).toBeHidden();
  await expect(page).toHaveURL(/\/projects\/fos$/);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/$/);
});

test('the panel closes with the X and with a click outside it', async ({ page }) => {
  await page.goto('/projects/jarvis');
  await page.locator('.card .more').click();
  await how(page).locator('.x').click();
  await expect(how(page)).toBeHidden();
  await page.locator('.card .more').click();
  await expect(how(page)).toBeVisible();
  await page.waitForTimeout(500); // let it slide in
  await page.mouse.click(3, 3); // the backdrop: the panel keeps 8px from every edge
  await expect(how(page)).toBeHidden();
  await expect(page).toHaveURL(/\/projects\/jarvis$/);
});

test('from the keyboard the focus goes into the panel and back to the button', async ({ page }) => {
  await page.goto('/projects/sift');
  await page.locator('.card .more').focus();
  await page.keyboard.press('Enter');
  await expect(how(page)).toBeVisible();
  expect(await how(page).evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(how(page)).toBeHidden();
  expect(await page.locator('.card .more').evaluate((b) => b === document.activeElement)).toBe(true);
});

test('a drag that starts inside the panel and ends outside keeps it open', async ({ page }) => {
  await page.goto('/projects/fos');
  await page.locator('.card .more').click();
  await expect(how(page)).toBeVisible();
  await page.waitForTimeout(500);
  const box = (await how(page).locator('h2').boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(3, 3, { steps: 5 });
  await page.mouse.up();
  await expect(how(page)).toBeVisible();
});

test('with reduced motion the panel opens without sliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/fos');
  expect(await how(page).evaluate((d) => getComputedStyle(d).transitionDuration.split(',').every((t) => parseFloat(t) === 0))).toBe(true);
});

test('the panel scrolls on its own: the page under it never moves', async ({ page }) => {
  await page.goto('/projects/fos');
  await page.locator('.card .more').click();
  await expect(how(page)).toBeVisible();
  await how(page).locator('.how-inner').hover();
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  const box = await how(page).boundingBox();
  const vh = await page.evaluate(() => innerHeight);
  expect(box!.y + box!.height).toBeLessThanOrEqual(vh);
});

test('three-letter initials fit inside their small box in the stack', async ({ page }) => {
  await page.goto('/projects/sift');
  await page.locator('.card .more').click();
  const stack = how(page).locator('.stack');
  await expect(stack).toBeVisible();
  const fits = await stack.evaluate((el) => {
    const em = document.createElement('em');
    em.textContent = 'SQL'; // a tool with no logo and a three-letter name
    el.appendChild(em);
    return em.scrollWidth <= em.clientWidth && em.clientWidth > 16;
  });
  expect(fits).toBe(true);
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
  const check = async (w: number, h: number) => {
    await page.setViewportSize({ width: w, height: h });
    // the flight from the field measures the page without its scrollbar gutter: the page must too
    const [vw, vh] = await page.evaluate(() => [document.documentElement.clientWidth, innerHeight]);
    const st = galaxyStage(vw, vh);
    await expect.poll(async () => Math.abs((await box()).width - st.size)).toBeLessThanOrEqual(1);
    const b = await box();
    expect(Math.abs(b.left - (st.x - st.size / 2))).toBeLessThanOrEqual(1);
  };
  await check(1440, 900);
  await check(900, 700);
  await expect(page.locator('#project-gal canvas')).toHaveCount(1);
  await expect(page.locator('#project-sky')).toHaveCount(1);
});

test('a square window stacks the galaxy above the card, like the styles do', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 1000 });
  await page.goto('/projects/fos');
  const gal = await page.locator('#project-gal').boundingBox();
  const card = await page.locator('.card').boundingBox();
  expect(Math.abs(gal!.x + gal!.width / 2 - 500)).toBeLessThanOrEqual(20); // centred, not on the right
  expect(card!.y).toBeGreaterThan(gal!.y + gal!.height / 2); // the card sits under the galaxy, not beside it
});

test('on a short window the card scrolls into reach', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 450 });
  for (const slug of ['fos', 'jarvis']) {
    await page.goto(`/projects/${slug}`);
    const h1 = await page.locator('.card h1').boundingBox();
    expect(h1!.y, slug).toBeGreaterThanOrEqual(0);
    await page.locator('.card .go').scrollIntoViewIfNeeded();
    await expect(page.locator('.card .go')).toBeInViewport({ ratio: 1 });
  }
});

test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/fos');
  for (const loc of [page.locator('h1'), page.locator('.hook'), page.locator('.go')]) {
    await expect(loc).toBeVisible();
    expect(await loc.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  }
  expect(await page.locator('.card > *').evaluateAll((els) => els.flatMap((e) => e.getAnimations()).length)).toBe(0);
});

const moonBoxes = (page: import('@playwright/test').Page) =>
  page.locator('#project-gal .moon').evaluateAll((els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }));

test('every technology orbits as a moon, inside the screen', async ({ page }) => {
  for (const p of projects) {
    await page.goto(`/projects/${p.slug}`);
    await expect(page.locator('#project-gal .moon')).toHaveCount(p.technologies.length);
    await page.waitForTimeout(300);
    const vw = await page.evaluate(() => innerWidth), vh = await page.evaluate(() => innerHeight);
    for (const m of await moonBoxes(page)) {
      expect(m.x, p.slug).toBeGreaterThanOrEqual(0);
      expect(m.x, p.slug).toBeLessThanOrEqual(vw);
      expect(m.y, p.slug).toBeGreaterThanOrEqual(0);
      expect(m.y, p.slug).toBeLessThanOrEqual(vh);
    }
  }
});

test('with reduced motion the moons follow a resize and stay inside the screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/projects/fos');
  await expect(page.locator('#project-gal .moon')).toHaveCount(6);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  for (const m of await moonBoxes(page)) {
    expect(m.x).toBeGreaterThanOrEqual(0);
    expect(m.x).toBeLessThanOrEqual(390);
    expect(m.y).toBeGreaterThanOrEqual(0);
    expect(m.y).toBeLessThanOrEqual(844);
  }
  const gal = (await page.locator('#project-gal').boundingBox())!;
  const far = Math.max(...(await moonBoxes(page)).map((m) => Math.hypot(m.x - gal.x - gal.width / 2, m.y - gal.y - gal.height / 2)));
  expect(far).toBeGreaterThan(110); // the orbit of the new size (about 143px), not the old one of the landscape phone (65px)
});

const textOverlap = (page: import('@playwright/test').Page) => page.evaluate(() => {
  const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const text = Array.from(document.querySelectorAll('.card :is(.meta, h1, .hook, .facts, .actions)')).map((e) => e.getBoundingClientRect());
  const moons = Array.from(document.querySelectorAll<HTMLElement>('#project-gal .moon')).filter((m) => m.offsetParent !== null)
    .flatMap((m) => [m.getBoundingClientRect(), m.querySelector('.name')!.getBoundingClientRect()]);
  return moons.some((m) => text.some((t) => hit(m, t)));
});

test('the moons never cross the card text, here and on a landscape phone', async ({ page }) => {
  for (const size of [null, { width: 844, height: 390 }]) {
    if (size) await page.setViewportSize(size);
    for (const p of projects) {
      await page.goto(`/projects/${p.slug}`);
      await expect(page.locator('#project-gal .moon')).toHaveCount(p.technologies.length);
      for (let i = 0; i < 3; i++) {
        expect(await textOverlap(page), `${p.slug} ${size ? '844x390' : 'own size'}`).toBe(false);
        await page.waitForTimeout(400);
      }
    }
  }
});

test('at 1024 wide the moons never pass under the card', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  for (const p of projects) {
    await page.goto(`/projects/${p.slug}`);
    await expect(page.locator('#project-gal .moon')).toHaveCount(p.technologies.length);
    const card = (await page.locator('.card').boundingBox())!;
    for (let i = 0; i < 3; i++) {
      const lefts = await page.locator('#project-gal .moon').evaluateAll((els) => els.map((e) => Math.min(
        e.getBoundingClientRect().left, e.querySelector('.name')!.getBoundingClientRect().left)));
      for (const l of lefts) expect(l, p.slug).toBeGreaterThan(card.x + card.width);
      await page.waitForTimeout(300);
    }
  }
});

test('the galaxy leans towards a mouse pointer, never past 18px', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse only');
  await page.goto('/projects/fos');
  await expect(page.locator('#project-gal .plane')).toHaveCount(1);
  await page.mouse.move(0, 0);
  await expect.poll(() => page.locator('#project-gal .plane').evaluate((el) => (el as HTMLElement).style.translate)).toBe('-18px -18px');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/fos');
  await page.mouse.move(0, 0);
  await page.mouse.move(5, 5);
  expect(await page.locator('#project-gal .plane').evaluate((el) => (el as HTMLElement).style.translate)).toBe('');
});

test('the moons go round, and stand still with reduced motion', async ({ page }) => {
  await page.goto('/projects/fos');
  await expect(page.locator('#project-gal .moon')).toHaveCount(6);
  const before = await moonBoxes(page);
  await page.waitForTimeout(1200);
  expect(await moonBoxes(page)).not.toEqual(before);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/fos');
  await expect(page.locator('#project-gal .moon')).toHaveCount(6);
  const still = await moonBoxes(page);
  await page.waitForTimeout(1000);
  expect(await moonBoxes(page)).toEqual(still);
  expect(await page.locator('#project-gal canvas').evaluate((el) => el.getAnimations().length)).toBe(0);
});

test('links go to the right repository', async ({ page }) => {
  for (const p of projects) {
    await page.goto(`/projects/${p.slug}`);
    const link = page.locator('.card .go');
    await expect(link, p.slug).toHaveAttribute('href', p.githubUrl);
    await expect(link, p.slug).toHaveAttribute('target', '_blank');
  }
});

test('the back and next buttons never overlap each other', async ({ page }) => {
  for (const slug of slugs) {
    await page.goto(`/projects/${slug}`);
    const back = (await page.locator('.back-btn').boundingBox())!;
    const next = (await page.locator('.next').boundingBox())!;
    expect(back.x + back.width + 8, slug).toBeLessThanOrEqual(next.x);
  }
});

test('the back and next buttons never cover the text', async ({ page }) => {
  for (const slug of slugs) {
    await page.goto(`/projects/${slug}`);
    await expect(page.locator('h1')).toBeVisible();
    const hits = await page.evaluate(() => {
      const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const meet = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return ['.back-btn', '.next'].flatMap((btn) => ['.card .meta', '.card h1', '.card .hook'].filter((t) => meet(box(btn), box(t))).map((t) => `${btn} on ${t}`));
    });
    expect(hits, slug).toEqual([]);
  }
});

test('not-found page can scroll (not locked like the hero)', async ({ page }) => {
  await page.goto('/projects/nope');
  await expect(page.getByRole('heading', { name: 'Project not found' })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/in-space/);
  await expect(page.locator('html')).not.toHaveClass(/at-hero/);
});

test('the dawn rule never hides the card, even before the page settles', async ({ page }) => {
  await page.goto('/projects/jarvis');
  await page.locator('.card').waitFor({ state: 'attached' });
  // the first frame of a direct visit still carries at-hero: force it and look
  await page.evaluate(() => document.documentElement.classList.add('at-hero'));
  expect(await page.locator('.card').evaluate((el) => getComputedStyle(el).visibility)).toBe('visible');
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
