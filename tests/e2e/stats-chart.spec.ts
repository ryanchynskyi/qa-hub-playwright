// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { seedGuest } from '../../src/helpers/guest-storage';
import { attrs } from '../../src/helpers/locators';

const noon = (date: string) => Date.parse(`${date}T12:00:00+02:00`);

test.describe('PROG-09 The /stats page and the XP chart', () => {
  test(
    'XP chart: bars for days with XP, a tooltip and a table with the same numbers (XP-008)',
    { tag: ['@REQ-PROG-09'] },
    async ({ page, dashboard, profile }) => {
      // 1. Guest with XP today, 5 days ago and on the 31st day back
      await page.clock.install({ time: noon('2027-03-10') });
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await seedGuest(page, {
        xpLog: [
          { reason: 'recall', amount: 999, at: noon('2027-02-08') },
          { reason: 'recall', amount: 120, at: noon('2027-03-05') },
          { reason: 'recall', amount: 30, at: noon('2027-03-10') },
        ],
      });
      await profile.goto();
      await expect(profile.chart).toHaveAttribute('data-value', '150');
      await expect(profile.chart).toHaveAttribute('data-days', '30');
      await expect(profile.chart).toHaveAttribute('data-active', '2');
      const days = ['2027-03-05', '2027-03-10'];
      const xp = ['120', '30'];
      await expect.poll(() => attrs(profile.chartBars, 'data-key')).toEqual(days);
      await expect.poll(() => attrs(profile.chartBars, 'data-value')).toEqual(xp);

      // 2. The tooltip of a day
      await profile.chartDay('2027-03-05').hover();
      await expect(profile.chartTip).toHaveAttribute('data-key', '2027-03-05');
      await expect(profile.chartTip).toHaveAttribute('data-value', '120');

      // 3. The table has the same days and numbers
      await profile.chartTableToggle.click();
      await expect(profile.chartRows).toHaveCount(2);
      for (const i of [0, 1]) {
        await expect(profile.chartRows.nth(i)).toBeVisible();
      }
      await expect.poll(() => attrs(profile.chartRows, 'data-key')).toEqual(days);
      await expect.poll(() => attrs(profile.chartRows, 'data-value')).toEqual(xp);
    },
  );
});
