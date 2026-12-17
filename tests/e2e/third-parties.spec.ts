// spec: specs/phase3-shell.md
// seed: tests/seed.spec.ts
import type { Page } from '@playwright/test';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { interceptHost, recordUrls, serveAppAt } from '../../src/helpers/network';
import { readStorage } from '../../src/helpers/storage';

const REAL_HOST = 'https://qa-hub.test/';

/**
 * The fixtures opt every test out of the analytics and Playwright sets `navigator.webdriver`: both
 * would hide the guard under test. Returns the URLs asked of Umami; nothing reaches it.
 */
async function visitAs(page: Page, { webdriver }: { webdriver: boolean }): Promise<string[]> {
  await page.addInitScript((driven) => {
    localStorage.removeItem('umami.disabled');
    Object.defineProperty(navigator, 'webdriver', { get: () => driven });
  }, webdriver);
  return interceptHost(page, 'umami.is');
}

test.describe('Umami analytics', () => {
  // The control of the two tests below: the build has the tracker, and this recorder sees it.
  test(
    'a person on a real host loads the tracker',
    { tag: ['@REQ-NFR-06'] },
    async ({ page, shell }) => {
      await serveAppAt(page, REAL_HOST);
      const tracker = await visitAs(page, { webdriver: false });
      await page.goto(`${REAL_HOST}dash`);
      await expect(shell.sidebar).toBeVisible();
      await expect.poll(() => tracker.length).toBeGreaterThan(0);
    },
  );

  const silent = [
    { name: 'WebDriver on a real host', origin: REAL_HOST, webdriver: true },
    { name: 'a person on localhost', origin: env.baseURL, webdriver: false },
  ];
  for (const { name, origin, webdriver } of silent) {
    test(
      `${name} sends nothing to Umami`,
      { tag: ['@REQ-NFR-06'] },
      async ({ page, shell, quiz }) => {
        await serveAppAt(page, REAL_HOST);
        const tracker = await visitAs(page, { webdriver });
        // The app asks for the tracker in the `load` event, which `goto` waits for.
        await page.goto(`${origin}dash`);
        await shell.open('quiz');
        await expect(quiz.start).toBeVisible();
        expect(await page.evaluate(() => navigator.webdriver)).toBe(webdriver);
        expect(await readStorage(page, 'umami.disabled')).toBeNull();
        expect(tracker).toEqual([]);
      },
    );
  }
});

test.describe('fonts', () => {
  // The app's own CSP blocks Google Fonts before the network, where no recorder would see them.
  test.use({ bypassCSP: true });

  test('no main page asks Google for a font', { tag: ['@REQ-NFR-07'] }, async ({ page, shell }) => {
    const google = [
      await interceptHost(page, 'fonts.googleapis.com'),
      await interceptHost(page, 'fonts.gstatic.com'),
    ];
    const own = recordUrls(page, '.woff2');
    const paths = ['', 'dash', 'quiz', 'recall', 'kb', 'course', 'leaderboard', 'stats', 'en/dash'];
    for (const path of paths) {
      await test.step(`/${path}`, async () => {
        await page.goto(path);
        // The views load their own CSS: leaving before one renders would cancel it.
        await expect(shell.viewTitle).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
      });
    }
    expect(own.length, 'fonts of its own').toBeGreaterThan(0);
    expect(google.flat()).toEqual([]);
  });
});
