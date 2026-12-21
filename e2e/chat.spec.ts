/**
 * e2e/chat.spec.ts
 *
 * Talking to Pod, with the endpoint answered by the test: ready questions, a real question, refusals,
 * links that bring to a project, the keyboard, and the page at /privacy.
 */
import type { Page } from '@playwright/test';
import { test, expect, enterSpace } from './fixtures';

test.use({ pod: true });

const chat = (page: Page) => page.locator('.pod-chat');
const field = (page: Page) => chat(page).getByRole('textbox', { name: 'Your question' });
const isPhone = () => test.info().project.name === 'phone';

async function open(page: Page) {
  await page.locator('.pod-speech').waitFor({ timeout: 12_000 }).catch(() => {}); // he has landed
  await page.locator('.pod-button').click();
  await expect(chat(page)).toBeVisible();
}

/** The endpoint's stand-in: remembers what it was sent. */
async function serve(page: Page, text: string, status = 200, delay = 0) {
  const asked: { messages: { role: string; content: string }[] }[] = [];
  await page.route('**/api/ask', async (r) => {
    asked.push(r.request().postDataJSON());
    if (delay) await new Promise((done) => setTimeout(done, delay));
    await r.fulfill({ status, body: text, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  });
  return asked;
}

test('the chat says it is an AI, inside the window, with Pod on its edge', async ({ page }) => {
  await enterSpace(page);
  await open(page);
  await expect(chat(page)).toContainText("Hi, I'm Pod, an AI assistant");
  await expect(chat(page)).toContainText("can be wrong. Please don't share personal or confidential details. This site doesn't save your chat.");
  if (!isPhone()) await expect(field(page)).toBeFocused();
  await page.waitForTimeout(1800);
  const [panel, pod] = await page.evaluate(() => ['.pod-chat', '.pod-stand'].map((s) => document.querySelector(s)!.getBoundingClientRect().toJSON()));
  const size = page.viewportSize()!;
  expect(panel.left).toBeGreaterThanOrEqual(0);
  expect(panel.right).toBeLessThanOrEqual(size.width);
  expect(panel.bottom).toBeLessThanOrEqual(size.height);
  expect(Math.abs(pod.bottom - panel.top)).toBeLessThanOrEqual(6);
  expect(pod.top).toBeGreaterThanOrEqual(0);
});

test('a ready question is answered without the endpoint, and its link opens the project', async ({ page }) => {
  const asked = await serve(page, 'never');
  await enterSpace(page);
  await open(page);
  await chat(page).getByRole('button', { name: 'What has Federico built with AI agents?' }).click();
  await expect(chat(page).locator('.pod-answer')).toContainText('Jarvis is a voice assistant');
  await chat(page).getByRole('link', { name: 'See Jarvis' }).click();
  await expect(page.locator('h1')).toHaveText('Jarvis');
  expect(asked).toHaveLength(0);
  if (isPhone()) return expect(chat(page)).toBeHidden(); // the sheet would cover the page
  await expect(chat(page).locator('.pod-question')).toHaveCount(1); // the conversation follows the visitor
  await page.keyboard.press('Escape'); // first the chat, then the page
  await expect(chat(page)).toBeHidden();
  await expect(page.locator('h1')).toHaveText('Jarvis');
  await page.keyboard.press('Escape');
  await expect(page.locator('#work')).toBeVisible();
});

test('a question goes to the endpoint once, with what was said before, and the answer is only text', async ({ page }) => {
  const asked = await serve(page, '<img src=x onerror=alert(1)> It runs on Azure. [[skills]] [[https://evil.example]]', 200, 600);
  await enterSpace(page);
  await open(page);
  await field(page).fill('Where does it run?');
  await page.keyboard.press('Enter');
  await expect(chat(page).locator('.pod-wait')).toBeVisible();
  await field(page).fill('Again?');
  await page.keyboard.press('Enter'); // still thinking: nothing is sent, nothing is lost
  await expect(field(page)).toHaveValue('Again?');
  await expect(chat(page).locator('.pod-answer p')).toHaveText('<img src=x onerror=alert(1)> It runs on Azure.');
  await expect(chat(page).locator('.pod-answer img')).toHaveCount(0);
  await expect(chat(page).locator('.pod-answer a')).toHaveCount(1);
  await field(page).press('Enter');
  await expect(chat(page).locator('.pod-answer')).toHaveCount(2);
  expect(asked.map((a) => a.messages.length)).toEqual([1, 3]);
  await chat(page).getByRole('link', { name: 'See the skills' }).last().click();
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('skills')!.getBoundingClientRect().top))).toBeLessThan(120);
});

for (const [code, status, line] of [['asleep_day', 503, 'asleep until tomorrow'], ['visitor_limit', 429, 'daily limit'], ['off', 503, 'switched off'], ['<html>oops', 500, "couldn't reach my brain"]] as const) {
  test(`a refusal is explained: ${code}`, async ({ page, consoleErrors }) => {
    const asked = await serve(page, code, status);
    await enterSpace(page);
    await open(page);
    await field(page).fill('Hello?');
    await page.keyboard.press('Enter');
    await expect(chat(page).locator('.pod-answer')).toContainText(line);
    await field(page).fill('Now?');
    await page.keyboard.press('Enter');
    await expect(chat(page).locator('.pod-answer')).toHaveCount(2);
    expect(asked[1].messages).toHaveLength(1); // refusals are not part of the conversation
    consoleErrors.length = 0; // Chrome logs every refused request
  });
}

test('without network he says so', async ({ page, consoleErrors }) => {
  await page.route('**/api/ask', (r) => r.abort());
  await enterSpace(page);
  await open(page);
  await field(page).fill('Hello?');
  await page.keyboard.press('Enter');
  await expect(chat(page).locator('.pod-answer')).toContainText("couldn't reach my brain");
  consoleErrors.length = 0;
});

test('the conversation is still there after a trip back to the hero', async ({ page }) => {
  await serve(page, 'It runs on Azure.');
  await enterSpace(page);
  await open(page);
  await field(page).fill('Where does it run?');
  await page.keyboard.press('Enter');
  await expect(chat(page).locator('.pod-answer')).toHaveCount(1);
  await page.evaluate(() => (window as unknown as { __setMode: (m: string) => void }).__setMode('hero'));
  await expect(page.locator('.pod-layer')).toHaveCount(0);
  await page.evaluate(() => (window as unknown as { __setMode: (m: string) => void }).__setMode('space'));
  await page.waitForTimeout(2500);
  await page.locator('.pod-button').dispatchEvent('click');
  await expect(chat(page).locator('.pod-answer')).toHaveCount(1);
});

test('an open planet stays open while one talks to Pod', async ({ page }) => {
  await enterSpace(page, 'skills');
  await page.locator('.planet').first().click();
  await expect(page.locator('.planet.open')).toHaveCount(1);
  await page.locator('.pod-button').waitFor();
  await page.waitForTimeout(2500);
  await page.locator('.pod-button').dispatchEvent('click');
  await expect(chat(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(chat(page)).toBeHidden();
  await expect(page.locator('.planet.open')).toHaveCount(1);
});

test('"How it works" above the chat takes its own Esc', async ({ page }) => {
  test.skip(isPhone(), 'the sheet covers the button');
  await page.goto('/projects/jarvis');
  await open(page);
  await page.locator('.card .more').click();
  await expect(page.locator('dialog.how')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.how')).toBeHidden();
  await expect(chat(page)).toBeVisible();
});

test('the privacy page opens from the footer and from its address, and leads back', async ({ page }) => {
  await enterSpace(page, 'contact');
  await page.locator('.core footer a').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  await expect(page).toHaveTitle(/^Privacy/);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goto('/privacy');
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('link', { name: 'Back to the site' }).click();
  await expect(page.locator('#contact h2')).toBeInViewport();
});
