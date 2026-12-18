// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import type { Page } from '@playwright/test';
import { expect, test } from '../../src/fixtures';
import { noon } from '../../src/helpers/data';
import { readGuest, seedGuest } from '../../src/helpers/guest-storage';
import { markLoad } from '../../src/helpers/reload';

const streak = async (page: Page) => (await readGuest(page))?.stats?.streak;

/** Amounts of the streak grants, oldest first. */
const streakGrants = async (page: Page) =>
  (await readGuest(page))?.xpLog.filter((g) => g.reason === 'streak').map((g) => g.amount);

test.describe('PROG-05 Streak', () => {
  test(
    'the first real answer of the day starts the streak once; skips and a finished run do not (DAILY-007)',
    { tag: ['@REQ-PROG-05'] },
    async ({ page, api, quiz, profile, shell }) => {
      // 1. Guest: skip all 10 questions to the results
      await page.clock.install({ time: noon('2027-03-10') });
      await quiz.goto('sql');
      await quiz.startRun();
      for (let i = 0; i < 10; i++) {
        await quiz.skipQuestion();
        await quiz.goNext();
      }
      await expect(quiz.results).toBeVisible();
      expect((await readGuest(page))!.attempts.sql).toHaveLength(1);
      expect(await streak(page)).toBe(0);
      expect(await streakGrants(page)).toEqual([]);

      // 2. The profile shows no streak
      await profile.goto();
      await expect(profile.streak).toHaveAttribute('data-value', '0');

      // 3. Answer twice: one streak grant
      await quiz.goto('sql');
      await quiz.startRun();
      await quiz.answerWrong(api);
      await expect(shell.toasts('xp')).toBeVisible();
      await quiz.goNext();
      await quiz.answerWrong(api);
      await expect.poll(() => streakGrants(page)).toEqual([10]);

      // 4. The profile shows the streak of 1
      await profile.goto();
      await expect(profile.streak).toHaveAttribute('data-value', '1');
      await expect(profile.streakBest).toHaveAttribute('data-value', '1');
    },
  );

  test(
    'answer, recall rating and article read each continue the streak on consecutive days',
    { tag: ['@REQ-PROG-05'] },
    async ({ page, api, quiz, recall, kb, profile }) => {
      // 1. Day one: a quiz answer
      await page.clock.install({ time: noon('2027-03-10') });
      await quiz.goto('sql');
      await quiz.startRun();
      await quiz.answerWrong(api);
      await expect.poll(() => streak(page)).toBe(1);

      // 2. Day two: a recall rating
      await page.clock.setSystemTime(noon('2027-03-11'));
      await recall.goto();
      await recall.startSession();
      await recall.showAnswer();
      await recall.rateCard(5);
      await expect.poll(() => streak(page)).toBe(2);

      // 3. Day three: an article read
      await page.clock.setSystemTime(noon('2027-03-12'));
      await kb.gotoTopic('sql');
      await expect.poll(() => streak(page)).toBe(3);

      // 4. The profile and the grants
      await profile.goto();
      await expect(profile.streak).toHaveAttribute('data-value', '3');
      await expect(profile.streakBest).toHaveAttribute('data-value', '3');
      expect(await streakGrants(page)).toEqual([10, 20, 30]);
    },
  );

  test(
    'the streak bonus stops growing at 7 days',
    { tag: ['@REQ-PROG-05'] },
    async ({ page, api, dashboard, quiz }) => {
      // 1. A streak of 6 up to yesterday, one answer today
      await page.clock.install({ time: noon('2027-03-10') });
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await expect.poll(async () => (await readGuest(page))?.daily?.date).toBeTruthy();
      await seedGuest(page, {
        stats: { totalXp: 0, streak: 6, longestStreak: 6, lastActiveDate: '2027-03-09' },
      });
      await quiz.goto('sql');
      await quiz.startRun();
      await quiz.answerWrong(api);
      await expect.poll(() => streak(page)).toBe(7);
      expect(await streakGrants(page)).toEqual([70]);
      // Finished, so that the next day has no resume offer.
      await quiz.finishRun();

      // 2. The next day the bonus stays 70
      await page.clock.setSystemTime(noon('2027-03-11'));
      await quiz.goto('sql');
      await quiz.startRun();
      await quiz.answerWrong(api);
      await expect.poll(() => streak(page)).toBe(8);
      expect(await streakGrants(page)).toEqual([70, 70]);
    },
  );

  test(
    'the streak lapses after a full day without activity and the longest is kept (DAILY-010)',
    { tag: ['@REQ-PROG-05'] },
    async ({ page, api, dashboard, profile, quiz }) => {
      // 1. Yesterday's activity still counts today
      await page.clock.install({ time: new Date('2027-03-10T23:55:00+02:00') });
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await expect.poll(async () => (await readGuest(page))?.daily?.date).toBeTruthy();
      await seedGuest(page, {
        stats: { totalXp: 0, streak: 3, longestStreak: 5, lastActiveDate: '2027-03-09' },
      });
      await profile.goto();
      await expect(profile.streak).toHaveAttribute('data-value', '3');

      // 2. After midnight, without a reload, the streak is gone
      const sameLoad = await markLoad(page);
      await page.clock.fastForward('06:00');
      await expect(profile.streak).toHaveAttribute('data-value', '0');
      await expect(profile.streakBest).toHaveAttribute('data-value', '5');
      expect(await sameLoad()).toBe(true);

      // 3. A new answer starts at 1, the longest stays
      await quiz.goto('sql');
      await quiz.startRun();
      await quiz.answerWrong(api);
      await profile.goto();
      await expect(profile.streak).toHaveAttribute('data-value', '1');
      await expect(profile.streakBest).toHaveAttribute('data-value', '5');
    },
  );
});
