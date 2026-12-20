/**
 * contact.spec.ts
 *
 * End-to-end checks of the Education horizon, the "Copy email" daybreak button, the three reach
 * links and the footer, on the four screen classes.
 */
import { test, expect, enterSpace } from './fixtures';

const EMAIL = 'santinifederico06@gmail.com';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.beforeEach(async ({ page }) => { await enterSpace(page, 'contact'); });

test('copy email copies the address and returns', async ({ page }) => {
  await page.locator('#copy').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(page.locator('#copy .lbl')).toHaveText('Copied');
  await expect(page.locator('#copy .lbl')).toHaveText('Copy email', { timeout: 4500 });
});

test('the pill lets go of its fixed width once it is back', async ({ page }) => {
  await page.locator('#copy').click();
  await expect(page.locator('#copy .lbl')).toHaveText('Copied');
  await expect(page.locator('#copy .lbl')).toHaveText('Copy email', { timeout: 4500 });
  expect(await page.locator('#copy').evaluate((el) => (el as HTMLElement).style.minWidth)).toBe('');
});

test('when the clipboard refuses, the pill shows the address instead of Copied', async ({ page }) => {
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
  });
  await page.locator('#copy').click();
  await expect(page.locator('#copy .lbl')).toHaveText(EMAIL);
});

test('after a refused copy, the address is a mail link and the pill comes back', async ({ page }) => {
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
  });
  await page.locator('#copy').click();
  await expect(page.locator('#contact a[href="mailto:' + EMAIL + '"]')).toBeVisible();
  await expect(page.locator('#copy .lbl')).toHaveText('Copy email', { timeout: 8000 });
});

test('label stays centred while Copied', async ({ page }) => {
  const pill = page.locator('#copy'), label = page.locator('#copy .lbl');
  const before = await pill.boundingBox();
  await pill.click();
  await expect(label).toHaveText('Copied');
  await page.waitForTimeout(700);
  const [p, l] = [await pill.boundingBox(), await label.boundingBox()];
  expect(p!.width).toBeCloseTo(before!.width, 0);
  expect(Math.abs(l!.x + l!.width / 2 - (p!.x + p!.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(l!.y + l!.height / 2 - (p!.y + p!.height / 2))).toBeLessThanOrEqual(1);
});

test('copy shows rays', async ({ page }) => {
  await page.locator('#copy').click();
  await expect.poll(() => page.locator('.core .ray').count()).toBeGreaterThan(0); // rays start once the copy is confirmed
});

test('reach buttons have the right links', async ({ page }, info) => {
  const links = page.locator('.reach a');
  await expect(links).toHaveCount(3);
  await expect(links.nth(0)).toHaveAttribute('href', 'https://www.linkedin.com/in/federico-santini');
  await expect(links.nth(1)).toHaveAttribute('href', 'https://github.com/FreddyZeta1847');
  await expect(links.nth(2)).toHaveAttribute('href', 'tel:+393393338159');
  await expect(links.nth(0)).toHaveAttribute('aria-label', 'LinkedIn');
  await expect(links.nth(1)).toHaveAttribute('aria-label', 'GitHub');
  await expect(links.nth(2)).toHaveAttribute('aria-label', 'Call +39 339 333 8159');
  if (info.project.name === 'phone') {
    const t = await links.first().evaluate((a) => getComputedStyle(a, '::before').transform);
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(t);
  }
});

test('footer shows the copyright and the way to the privacy page', async ({ page }) => {
  await expect(page.locator('.core footer')).toHaveText('© 2026 Federico SantiniPrivacy');
});

test('reduced motion: no rays, label swaps at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#copy').click();
  await expect(page.locator('#copy .lbl')).toHaveText('Copied', { timeout: 300 });
  expect(await page.locator('.core .ray').count()).toBe(0);
  await expect(page.locator('#copy .lbl')).toHaveText('Copy email', { timeout: 4500 });
  await page.locator('#education h2').scrollIntoViewIfNeeded();
  await expect(page.locator('#education h2')).toBeVisible();
  await expect(page.locator('#education .site')).toHaveCount(2);
});

test('education shows both schools', async ({ page }, info) => {
  const sites = page.locator('#education .site');
  await expect(sites).toHaveCount(2);
  await expect(sites.locator('h3')).toHaveText(['ITIS P. Hensemberger', 'Politecnico di Milano']);
  if (info.project.name === 'phone') {
    await expect(sites.locator('.yr').nth(0)).toBeVisible();
    await expect(sites.locator('.yr').nth(0)).toContainText('2021 – 2025');
    await expect(sites.locator('.yr').nth(1)).toContainText('2025 – now');
  }
});

test('no horizontal scroll', async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
