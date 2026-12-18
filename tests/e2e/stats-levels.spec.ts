// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { localDate } from '../../src/helpers/data';
import { readGuest, seedGuest } from '../../src/helpers/guest-storage';
import { xpAtLevel } from '../../src/helpers/xp';

/** A level, the XP it starts at, its rank and next rank, then the same pair one XP below it. */
const THRESHOLDS = [
  { level: 2, start: 100, rank: 'Trainee', next: 'Junior QA', below: ['Trainee', 'Junior QA'] },
  { level: 3, start: 364, rank: 'Junior QA', next: 'Middle QA', below: ['Trainee', 'Junior QA'] },
  {
    level: 7,
    start: 3707,
    rank: 'Middle QA',
    next: 'Senior QA',
    below: ['Junior QA', 'Middle QA'],
  },
  {
    level: 13,
    start: 17861,
    rank: 'Senior QA',
    next: 'Lead QA',
    below: ['Middle QA', 'Senior QA'],
  },
  {
    level: 20,
    start: 51962,
    rank: 'Lead QA',
    next: 'QA Architect',
    below: ['Senior QA', 'Lead QA'],
  },
  {
    level: 30,
    start: 140372,
    rank: 'QA Architect',
    next: '',
    below: ['Lead QA', 'QA Architect'],
  },
] as const;

const stats = (totalXp: number) => ({
  totalXp,
  streak: 2,
  longestStreak: 5,
  lastActiveDate: localDate(),
});

test.describe('PROG-01 Levels, rank names, level bar', () => {
  for (const { level, start, rank, next, below } of THRESHOLDS) {
    test(
      `profile shows level, rank, XP into level, XP left and bar at the threshold of level ${level}`,
      { tag: ['@REQ-PROG-01'] },
      async ({ page, dashboard, profile }) => {
        // 1. Guest: open dash, the guest store exists
        await dashboard.goto();
        await expect(dashboard.root).toBeVisible();
        await expect.poll(async () => (await readGuest(page))?.daily?.date).toBeTruthy();

        // 2. One XP below the threshold: still the previous level, 1 XP left
        await seedGuest(page, { stats: stats(start - 1) });
        await profile.goto();
        await expect(profile.level).toHaveAttribute('data-value', String(level - 1));
        await expect(profile.levelTitle).toHaveText(below[0]);
        await expect(profile.goal).toHaveAttribute('data-value', below[1]);
        await expect(profile.levelHint).toHaveAttribute('data-value', '1');
        await expect(profile.levelXp).toHaveAttribute(
          'data-value',
          String(start - 1 - xpAtLevel(level - 1)),
        );

        // At the threshold: the new level with nothing earned in it yet
        await seedGuest(page, { stats: stats(start) });
        await profile.goto();
        await expect(profile.level).toHaveAttribute('data-value', String(level));
        await expect(profile.levelTitle).toHaveText(rank);
        await expect(profile.goal).toHaveAttribute('data-value', next);
        await expect(profile.levelHint).toHaveAttribute(
          'data-value',
          String(xpAtLevel(level + 1) - start),
        );
        await expect(profile.levelXp).toHaveAttribute('data-value', '0');
        await expect(profile.levelProgress).toHaveAttribute('data-value', '0');
      },
    );
  }

  test(
    'profile stat tiles show the total XP, the streak and the best streak',
    { tag: ['@REQ-PROG-01'] },
    async ({ page, dashboard, profile }) => {
      const total = 1234;
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await expect.poll(async () => (await readGuest(page))?.daily?.date).toBeTruthy();
      await seedGuest(page, { stats: stats(total) });
      await profile.goto();

      // 3. Stat tiles (XP-004)
      await expect(profile.xp).toHaveAttribute('data-value', String(total));
      await expect(profile.streak).toHaveAttribute('data-value', '2');
      await expect(profile.streakBest).toHaveAttribute('data-value', '5');

      // Level 4 starts at 830 XP and takes 696: 404 into it, 58 %
      await expect(profile.level).toHaveAttribute('data-value', '4');
      await expect(profile.levelXp).toHaveAttribute('data-value', '404');
      await expect(profile.levelProgress).toHaveAttribute('data-value', '58');
    },
  );

  test(
    '/stats level path shows the bar and XP left',
    { tag: ['@REQ-PROG-01'] },
    async ({ page, dashboard, stats: statsPage }) => {
      // 1. Guest with 500 XP: 136 of the 466 XP of level 3
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await expect.poll(async () => (await readGuest(page))?.daily?.date).toBeTruthy();
      await seedGuest(page, {
        stats: { totalXp: 500, streak: 0, longestStreak: 0, lastActiveDate: null },
      });
      await statsPage.goto();
      await expect(statsPage.levelBar).toHaveAttribute('data-value', '29');
      await expect(statsPage.levelLeft).toHaveAttribute('data-value', '330');
      await expect(statsPage.levelLeft).toContainText('330');
      await expect(statsPage.levelLeft).toContainText('4');
      await expect(statsPage.levelXp).toHaveAttribute('data-value', '136');
    },
  );
});
