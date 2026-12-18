// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { seedGuest } from '../../src/helpers/guest-storage';
import { attrs, numberValue } from '../../src/helpers/locators';

test.describe('PROG-10 Achievements', () => {
  test(
    "counter, filter, rows and the 'almost' card (XP-005, XP-007, XP-010)",
    { tag: ['@REQ-PROG-10'] },
    async ({ page, dashboard, stats }) => {
      // 1. Guest at level 2 with a 4-day best streak and one finished run
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await seedGuest(page, {
        stats: { totalXp: 100, streak: 0, longestStreak: 4, lastActiveDate: null },
        attempts: { sql: [{ at: Date.now(), n: 5, y: 3 }] },
      });
      await stats.goto('ach');
      await expect(stats.counter).toHaveAttribute('data-value', '1');
      const total = await numberValue(stats.counter, 'data-total');
      await expect(stats.rows).toHaveCount(total);
      await expect(stats.filter('all')).toHaveAttribute('aria-pressed', 'true');
      await expect(stats.filter('all')).toContainText(String(total));
      await expect(stats.descriptions).toHaveCount(total);
      for (const description of await stats.descriptions.all()) {
        await expect(description).toHaveText(/\S/);
      }
      await expect(stats.names).toHaveCount(total);
      for (const name of await stats.names.all()) {
        await expect(name).toHaveText(/\S/);
      }
      for (const row of await stats.rows.all()) {
        const value = await numberValue(row);
        const target = Number(await row.getAttribute('data-target'));
        expect(target).toBeGreaterThan(0);
        await expect(row).toContainText(`${Math.min(value, target)}/${target}`);
      }
      await expect(stats.achievement('level-3')).toContainText('2/3');
      await expect(stats.achievementBar('level-3')).toHaveAttribute('style', /width: 67%/);

      // 2. «Майже»: at least halfway and locked
      await stats.filter('near').click();
      await expect.poll(() => attrs(stats.rows, 'data-key')).toEqual(['level-3', 'streak-7']);

      // 3. «Відкриті»
      await stats.filter('unlocked').click();
      await expect.poll(() => attrs(stats.rows, 'data-key')).toEqual(['first-run']);
      await expect(stats.achievement('first-run')).toHaveAttribute('data-state', 'unlocked');

      // 4. The «almost» card of the topics tab
      await stats.tab('topics').click();
      await expect.poll(() => attrs(stats.nearItems, 'data-key')).toEqual(['level-3', 'streak-7']);

      // 5. Its link opens all achievements
      await stats.allAchievements.click();
      await expect(page).toHaveURL(/\/stats\?tab=ach$/);
      await expect(stats.achievements).toBeVisible();
    },
  );

  test(
    'First run needs a finished run, Flawless needs 10+ without mistakes (XP-006)',
    { tag: ['@REQ-PROG-10'] },
    async ({ api, quiz, stats }) => {
      // 1. Fresh guest: both locked
      await stats.goto('ach');
      await expect(stats.achievement('first-run')).toHaveAttribute('data-state', 'locked');
      await expect(stats.achievement('flawless')).toHaveAttribute('data-state', 'locked');

      // 2. A finished run of 9 correct answers: First run, not Flawless
      await quiz.goto('sql');
      await quiz.startRun();
      await quiz.answerSeries(api, Array<boolean>(9).fill(true));
      await quiz.finishRun();
      await stats.goto('ach');
      await expect(stats.achievement('first-run')).toHaveAttribute('data-state', 'unlocked');
      await expect(stats.achievement('flawless')).toHaveAttribute('data-state', 'locked');
      await expect(stats.achievement('flawless')).toHaveAttribute('data-value', '0');
      const before = await numberValue(stats.counter);

      // 3. A run of 10 correct answers unlocks Flawless
      await quiz.goto('sql');
      await quiz.startRun();
      await quiz.answerSeries(api, Array<boolean>(10).fill(true));
      await quiz.goNext();
      await stats.goto('ach');
      await expect(stats.achievement('flawless')).toHaveAttribute('data-state', 'unlocked');
      await expect(stats.achievement('flawless')).toHaveAttribute('data-value', '1');
      expect(await numberValue(stats.counter)).toBeGreaterThan(before);
    },
  );
});
