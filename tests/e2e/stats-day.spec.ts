// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import type { Page } from '@playwright/test';
import { expect, test } from '../../src/fixtures';
import { readGuest, seedGuest } from '../../src/helpers/guest-storage';
import { markLoad } from '../../src/helpers/reload';

const dailyDate = async (page: Page) => (await readGuest(page))?.daily?.date;

const dailyTasks = async (page: Page) =>
  (await readGuest(page))?.daily?.tasks.map(({ id, type, params, target }) => ({
    id,
    type,
    params,
    target,
  }));

const firstProgress = async (page: Page) => (await readGuest(page))?.daily?.tasks[0]?.progress;

/** Marks one task as started, so that a new or regenerated set differs from this one. */
async function startFirstTask(page: Page): Promise<void> {
  const daily = (await readGuest(page))!.daily!;
  daily.tasks[0]!.progress = 1;
  await seedGuest(page, { daily });
}

test.describe("PROG-04 The user's day ends at local midnight", () => {
  test(
    'at local midnight a new task set replaces the old one without a reload (DAILY-009)',
    { tag: ['@REQ-PROG-04'] },
    async ({ page, dashboard }) => {
      // 1. Guest five minutes before midnight: today's set
      await page.clock.install({ time: new Date('2027-03-10T23:55:00+02:00') });
      await dashboard.goto();
      await expect.poll(() => dailyDate(page)).toBe('2027-03-10');

      // 2. Start a task, reload
      await startFirstTask(page);
      await page.reload();
      await expect(dashboard.root).toBeVisible();
      await expect.poll(() => firstProgress(page)).toBe(1);

      // 3. Cross midnight without a reload: nothing of the old set is left
      const sameLoad = await markLoad(page);
      await page.clock.fastForward('06:00');
      await expect.poll(() => dailyDate(page)).toBe('2027-03-11');
      const tasks = (await readGuest(page))!.daily!.tasks;
      expect(tasks.map((t) => [t.id.startsWith('2027-03-11:'), t.progress])).toEqual([
        [true, 0],
        [true, 0],
        [true, 0],
      ]);
      expect(await sameLoad()).toBe(true);
    },
  );

  test(
    'the same day keeps the same set after a reload (DAILY-008)',
    { tag: ['@REQ-PROG-04'] },
    async ({ page, dashboard }) => {
      // 1. Guest at noon: a set of 3 tasks, one started
      await page.clock.install({ time: new Date('2027-03-10T12:00:00+02:00') });
      await dashboard.goto();
      await expect.poll(() => dailyDate(page)).toBe('2027-03-10');
      const first = await dailyTasks(page);
      await startFirstTask(page);
      const saved = (await readGuest(page))!.daily!;
      expect(saved.tasks).toHaveLength(3);

      // 2. Reload: the same set with its progress
      const catalog = page.waitForResponse((res) => res.url().endsWith('/content/catalog'));
      await page.reload();
      // A set is made once the catalog is there, and checked again every minute.
      expect((await catalog).ok()).toBe(true);
      await expect(dashboard.root).toBeVisible();
      await page.clock.fastForward('02:00');
      expect((await readGuest(page))!.daily).toEqual(saved);

      // 3. Without a saved set the same guest and date give the same tasks
      await seedGuest(page, { daily: null });
      await page.reload();
      await expect.poll(() => dailyTasks(page)).toEqual(first);
    },
  );

  const DST = [
    {
      change: 'spring',
      time: '2027-03-28T23:55:00+03:00',
      day: '2027-03-28',
      next: '2027-03-29',
    },
    {
      change: 'autumn',
      time: '2027-10-31T23:55:00+02:00',
      day: '2027-10-31',
      next: '2027-11-01',
    },
  ];

  for (const { change, time, day, next } of DST) {
    test(
      `after the ${change} DST change the day still ends at local midnight`,
      { tag: ['@REQ-PROG-04'] },
      async ({ page, dashboard }) => {
        // 1. Guest five minutes before local midnight on the day of the change
        await page.clock.install({ time: new Date(time) });
        await dashboard.goto();
        await expect.poll(() => dailyDate(page)).toBe(day);

        // 2. Six minutes later it is the next day
        await page.clock.fastForward('06:00');
        await expect.poll(() => dailyDate(page)).toBe(next);
      },
    );
  }

  test.describe('in another time zone', () => {
    test.use({ timezoneId: 'Asia/Tokyo' });

    test(
      "the day ends at the user's midnight, not Kyiv's",
      { tag: ['@REQ-PROG-04'] },
      async ({ page, dashboard }) => {
        // 1. Guest in Tokyo five minutes before midnight: in Kyiv it is 16:55 of the same day
        await page.clock.install({ time: new Date('2027-03-10T23:55:00+09:00') });
        await dashboard.goto();
        await expect.poll(() => dailyDate(page)).toBe('2027-03-10');

        // 2. Six minutes later it is the next day in Tokyo only
        await page.clock.fastForward('06:00');
        await expect.poll(() => dailyDate(page)).toBe('2027-03-11');
      },
    );
  });
});
