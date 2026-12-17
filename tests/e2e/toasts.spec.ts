// spec: specs/phase3-shell.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { readGuest, seedGuestXp } from '../../src/helpers/guest-storage';

test.describe('GEN-09 XP and level toasts', () => {
  test(
    'the XP toast appears on a gain and leaves after about 4 s',
    { tag: ['@REQ-GEN-09'] },
    async ({ page, api, quiz, shell }) => {
      // 1. Install the clock, open quiz sql, start a run
      const start = new Date();
      await page.clock.install({ time: start });
      await quiz.goto('sql');
      await quiz.startRun();
      await expect(shell.toasts()).toHaveCount(0);

      // 2. Pause the clock and answer: the day's first answer grants the streak
      await page.clock.pauseAt(new Date(start.getTime() + 60_000));
      await quiz.answerCorrectly(api);
      await expect(shell.toasts('xp')).toBeVisible();
      await expect(shell.toasts('level')).toHaveCount(0);

      // 3. Run 3.5 s
      await page.clock.runFor(3500);
      await expect(shell.toasts('xp')).toBeVisible();

      // 4. Run 1 s more
      await page.clock.runFor(1000);
      await expect(shell.toasts()).toHaveCount(0);
    },
  );

  test(
    'a level-up shows a level toast',
    { tag: ['@REQ-GEN-09'] },
    async ({ page, api, dashboard, quiz, shell }) => {
      // 1. Open dash and seed the guest with 99 XP (level 2 starts at 100)
      await page.goto('dash');
      await expect(dashboard.root).toBeVisible();
      await seedGuestXp(page, 99);

      // 2. Open quiz sql (full load) and start a run
      await quiz.goto('sql');
      await expect.poll(async () => (await readGuest(page))?.stats?.totalXp).toBe(99);
      await quiz.startRun();
      await expect(shell.toasts()).toHaveCount(0);

      // 3. Answer
      await quiz.answerCorrectly(api);
      await expect(shell.toasts('level')).toBeVisible();
      await expect(shell.toasts('level')).toContainText('2');
      await expect(shell.toasts('xp')).toBeVisible();
    },
  );
});

test.describe('GEN-09 XP and level toasts on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, device: 'phone' });

  test(
    'on a phone a running quiz shows the level toast but no streak toast',
    { tag: ['@REQ-GEN-09'] },
    async ({ page, api, dashboard, quiz, shell }) => {
      // 1. Seed the guest with 99 XP, open quiz sql, start a run
      await page.goto('dash');
      await expect(dashboard.root).toBeVisible();
      await seedGuestXp(page, 99);
      await quiz.goto('sql');
      await expect.poll(async () => (await readGuest(page))?.stats?.totalXp).toBe(99);
      await quiz.startRun();

      // 2. Answer: both toasts are added in one pass, so the level toast anchors the absence
      await quiz.answerCorrectly(api);
      await expect(shell.toasts('level')).toBeVisible();
      // A toast leaves by itself after 4 s: the default wait would outlive a wrong one.
      await expect(shell.toasts('xp')).toHaveCount(0, { timeout: 1000 });
    },
  );
});
