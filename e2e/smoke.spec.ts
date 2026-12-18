/**
 * e2e/smoke.spec.ts
 *
 * Smoke test of the app shell: the home page loads on the hero with the new title, every
 * section is in the page, the icons are the dawn logo (night above, dawn below), and the dev
 * helper can switch to space.
 */
import { test, expect, enterSpace } from './fixtures';

test('home loads on the hero', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/^Federico Santini/);
  await expect(page.locator('html')).toHaveClass(/at-hero/);
  for (const id of ['top', 'work', 'skills', 'experience', 'education', 'contact']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test('search engines and link previews get full addresses and the home page\'s own URL', async ({ page, request }) => {
  await page.goto('/');
  const image = 'https://federicosantini.dev/og.png';
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', image);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image);
  // project pages get their own copy of the head at build time (build/seo.ts, unit-tested there)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://federicosantini.dev/');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://federicosantini.dev/');
  const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
  expect(person).toMatchObject({ '@type': 'Person', name: 'Federico Santini' });
  expect((await request.get('/og.png')).headers()['content-type']).toBe('image/png');
});

test('the dev helper enters space', async ({ page }) => {
  await enterSpace(page, 'work');
  await expect(page.locator('html')).not.toHaveClass(/at-hero/);
});

test('on the hero, Tab never reaches the hidden sections', async ({ page }) => {
  test.skip(test.info().project.name === 'phone' || test.info().project.name === 'tablet', 'keyboard test');
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/at-hero/);
  await page.locator('#work button').first().waitFor({ state: 'attached' }); // sections are lazy
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => {
      const el = document.activeElement;
      return !el || el === document.body || !!el.closest('#top, .topbar');
    });
    expect(inside, `tab stop ${i + 1}`).toBe(true);
  }
});

test('leaving the page during the tunnel does not break the way into space', async ({ page }) => {
  const go = (path: string) => page.evaluate((p) => {
    window.history.pushState(null, '', p);
    window.dispatchEvent(new Event('locationchange'));
  }, path);
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore my universe' }).click();
  await page.waitForTimeout(300);
  await go('/projects/jarvis'); // the hero (and its #veil, #warp) unmount mid-tunnel
  await page.waitForTimeout(3500); // the tunnel would have ended
  await go('/');
  await page.evaluate(() => (window as unknown as { __setMode: (m: string) => void }).__setMode('hero'));
  await page.getByRole('button', { name: 'Explore my universe' }).click();
  await expect(page.locator('html')).toHaveClass(/in-space/, { timeout: 8000 });
});

test('star fields follow a width change (a rotated tablet)', async ({ page }) => {
  await enterSpace(page, 'experience');
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: size.height > size.width ? size.height : size.width - 300, height: size.width });
  await page.waitForTimeout(500);
  for (const id of ['work', 'skills', 'experience', 'education']) {
    const [vbWidth, width] = await page.evaluate((s) => {
      const svg = document.querySelector<SVGSVGElement>(`#${s} .starfield`)!;
      return [svg.viewBox.baseVal.width, svg.clientWidth];
    }, id);
    expect(vbWidth, id).toBe(width);
  }
});

test('no shooting stars while the visitor is on the dawn', async ({ page }) => {
  await page.goto('/');
  await page.locator('#work').waitFor({ state: 'attached' });
  const fired = await page.evaluate(() => new Promise<number>((done) => {
    let count = 0;
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => {
      if ((n as Element).classList?.contains('meteor')) count++;
    }))).observe(document.body, { childList: true, subtree: true });
    setTimeout(() => done(count), 12000);
  }));
  expect(fired).toBe(0);
});

test('a star field also follows its section growing taller', async ({ page }) => {
  await enterSpace(page, 'skills');
  await page.evaluate(() => { document.getElementById('skills')!.style.minHeight = '3000px'; });
  await page.waitForTimeout(500);
  const [vbHeight, height] = await page.evaluate(() => {
    const svg = document.querySelector<SVGSVGElement>('#skills .starfield')!;
    return [svg.viewBox.baseVal.height, svg.clientHeight];
  });
  expect(vbHeight).toBe(height);
});

test('shooting stars start inside the screen, even in a tall section', async ({ page }) => {
  test.setTimeout(60_000);
  await enterSpace(page, 'work');
  await page.evaluate(() => {
    const work = document.getElementById('work')!;
    work.style.minHeight = '5000px';
    window.scrollTo({ top: work.offsetTop + 3800, behavior: 'instant' });
  });
  const starts = await page.evaluate(() => new Promise<number[]>((done) => {
    const tops: number[] = [];
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => {
      if ((n as Element).classList?.contains('meteor')) tops.push((n as Element).getBoundingClientRect().top);
    }))).observe(document.getElementById('work')!, { childList: true });
    setTimeout(() => done(tops), 15000);
  }));
  expect(starts.length).toBeGreaterThan(0);
  const screen = await page.evaluate(() => innerHeight);
  for (const top of starts) {
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top).toBeLessThan(screen);
  }
});

test('a section that grows smoothly redraws its stars once, not every frame', async ({ page }) => {
  await enterSpace(page, 'skills');
  const redraws = await page.evaluate(() => new Promise<number>((done) => {
    const section = document.getElementById('skills')!, svg = section.querySelector('.starfield')!;
    let count = 0;
    new MutationObserver(() => count++).observe(svg, { childList: true });
    const start = section.offsetHeight, t0 = performance.now();
    const grow = (now: number) => {
      const t = Math.min((now - t0) / 800, 1);
      section.style.minHeight = start + t * 600 + 'px';
      if (t < 1) requestAnimationFrame(grow);
      else setTimeout(() => done(count), 600);
    };
    requestAnimationFrame(grow);
  }));
  expect(redraws).toBeLessThanOrEqual(2);
});

test('the dawn stops animating while the visitor is in space', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'one device is enough');
  await page.addInitScript(() => {
    const w = window as unknown as { __heroFrames: number };
    w.__heroFrames = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      if (cb.toString().includes('drifting')) w.__heroFrames++;
      return raf(cb);
    };
  });
  await enterSpace(page, 'work');
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => (window as unknown as { __heroFrames: number }).__heroFrames);
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => (window as unknown as { __heroFrames: number }).__heroFrames);
  expect(after - before).toBeLessThanOrEqual(1);
});

test('opening and closing a planet does not move the stars behind it', async ({ page }) => {
  await enterSpace(page, 'skills');
  const spots = () => page.locator('#skills .starfield circle').evaluateAll((cs) => cs.slice(0, 50).map((c) => `${c.getAttribute('cx')},${c.getAttribute('cy')}`));
  await page.waitForTimeout(500);
  const before = await spots();
  for (const i of [0, 1, 2]) {
    await page.locator('#skills .planet').nth(i).click();
    await page.waitForTimeout(700);
    expect(await spots(), `planet ${i} open`).toEqual(before);
    await page.locator('#skills h2').click();
    await page.waitForTimeout(700);
    expect(await spots(), `planet ${i} closed`).toEqual(before);
  }
});

test('every icon is the dawn logo at its declared size: night at the top, dawn at the bottom', async ({ page }) => {
  await page.goto('/');
  const icons = await page.locator('link[rel=icon], link[rel=apple-touch-icon]').evaluateAll((links) =>
    links.map((l) => ({ href: l.getAttribute('href')!, sizes: l.getAttribute('sizes') ?? '180x180' })));
  expect(icons).toHaveLength(3);
  for (const { href, sizes } of icons) {
    const look = await page.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode();
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d')!; g.drawImage(img, 0, 0);
      const at = (y: number) => Array.from(g.getImageData(Math.round(c.width * 0.2), Math.round(c.height * y), 1, 1).data);
      return { size: `${c.width}x${c.height}`, top: at(0.12), bottom: at(0.95) };
    }, href);
    expect(look.size, href).toBe(sizes);
    expect(look.top[2], href + ' top is night blue').toBeGreaterThan(look.top[0] + 20);
    expect(look.bottom[0], href + ' bottom is dawn orange').toBeGreaterThan(look.bottom[2] + 60);
  }
});
