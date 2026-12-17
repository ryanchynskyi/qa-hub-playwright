// spec: specs/phase3-shell.md
// seed: tests/seed.spec.ts

import type { Page } from '@playwright/test';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { breakApi, holdRequests, recordUrls } from '../../src/helpers/network';

/** Pauses the page clock, holds `path` and opens the view; returns once the request is out. */
async function openHolding(page: Page, path: string, view = 'dash') {
  const start = new Date();
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  const asked = recordUrls(page, path);
  const release = await holdRequests(page, `${env.apiURL}${path}`);
  await page.goto(view);
  await expect.poll(() => asked.length).toBe(1);
  return { asked, release };
}

test.describe('GEN-08 Cold start and load errors', () => {
  test(
    'cold-start appears after 2 s and goes away with the answer',
    { tag: ['@REQ-GEN-08'] },
    async ({ page, boot, dashboard }) => {
      // 1. Pause the clock, hold auth/refresh, open dash: the request is pending
      const { release } = await openHolding(page, 'auth/refresh');

      // 2. Run 1.9 s
      await page.clock.runFor(1900);
      await expect(boot.coldStart).toHaveCount(0);

      // 3. Run 0.6 s more
      await page.clock.runFor(600);
      await expect(boot.coldStart).toBeVisible();
      await expect(boot.coldStart).toHaveAttribute('data-state', 'waiting');

      // 4. Resume the clock and release the request
      await page.clock.resume();
      await release();
      await expect(dashboard.root).toBeVisible();
      await expect(boot.coldStart).toHaveCount(0);
    },
  );

  test(
    'a prerendered page also gives way to cold-start after 2 s',
    { tag: ['@REQ-GEN-08'] },
    async ({ page, boot, quiz }) => {
      const { release } = await openHolding(page, 'auth/refresh', 'quiz');
      await page.clock.runFor(1900);
      await expect(boot.coldStart).toHaveCount(0);

      await page.clock.runFor(600);
      await expect(boot.coldStart).toBeVisible();

      await page.clock.resume();
      await release();
      await expect(quiz.start).toBeVisible();
      await expect(boot.coldStart).toHaveCount(0);
    },
  );

  test(
    'after 60 s the slow state offers a retry that reloads',
    { tag: ['@REQ-GEN-08'] },
    async ({ page, boot, dashboard }) => {
      // 1. Same setup; run 2.5 s
      const { asked, release } = await openHolding(page, 'auth/refresh');
      await page.clock.runFor(2500);
      await expect(boot.coldStart).toHaveAttribute('data-state', 'waiting');
      await expect(boot.coldStartRetry).toHaveCount(0);

      // 2. Fast forward to 59 s
      await page.clock.fastForward(57_000);
      await expect(boot.coldStartElapsed).toHaveAttribute('data-value', '59');
      await expect(boot.coldStart).toHaveAttribute('data-state', 'waiting');

      // 3. Fast forward 1 s more
      await page.clock.fastForward(1000);
      await expect(boot.coldStartElapsed).toHaveAttribute('data-value', '60');
      await expect(boot.coldStart).toHaveAttribute('data-state', 'slow');
      await expect(boot.coldStartRetry).toBeVisible();

      // 4. Click retry: the page reloads and asks again
      await boot.coldStartRetry.click();
      await expect.poll(() => asked.length).toBe(2);
      await page.clock.resume();
      await release();
      await expect(dashboard.root).toBeVisible();
    },
  );

  test(
    'a failed content fetch shows load-error and retry renders the view',
    { tag: ['@REQ-GEN-08'] },
    async ({ page, boot, leaderboard }) => {
      // 1. Break the leaderboard request and open the leaderboard
      const restore = await breakApi(page, 'leaderboard*', 500);
      await page.goto('leaderboard');
      // The app retries by itself before it gives up.
      await expect(boot.loadError).toBeVisible({ timeout: 15_000 });
      await expect(boot.loadErrorDetails).toBeVisible();
      await expect(boot.loadErrorDetails).not.toHaveAttribute('open');
      await expect(boot.loadErrorRetry).toBeVisible();

      // 2. Restore the API and click retry
      await restore();
      await boot.loadErrorRetry.click();
      await expect(leaderboard.table).toBeVisible();
      await expect(boot.loadError).toHaveCount(0);
    },
  );

  test(
    'signed in, a slow progress load also shows cold-start',
    { tag: ['@REQ-GEN-08'] },
    async ({ page, user, signIn, boot, dashboard }) => {
      // 1. Sign in, pause the clock, hold me/progress, open dash: the request is pending
      await signIn(user);
      const { release } = await openHolding(page, 'me/progress');

      // 2. Run 2.5 s
      await page.clock.runFor(2500);
      await expect(boot.coldStart).toBeVisible();

      // 3. Resume the clock and release the request
      await page.clock.resume();
      await release();
      await expect(dashboard.root).toBeVisible();
      await expect(boot.coldStart).toHaveCount(0);
    },
  );

  test(
    'signed in, a failed progress load shows load-error and retry recovers',
    { tag: ['@REQ-GEN-08'] },
    async ({ page, user, signIn, boot, dashboard }) => {
      // 1. Sign in, break me/progress, open dash
      await signIn(user);
      const restore = await breakApi(page, 'me/progress', 500);
      await page.goto('dash');
      await expect(boot.loadError).toBeVisible({ timeout: 15_000 });

      // 2. Restore the API and click retry
      await restore();
      await boot.loadErrorRetry.click();
      await expect(dashboard.root).toBeVisible();
      await expect(boot.loadError).toHaveCount(0);
    },
  );
});
