// spec: specs/phase2-admin-tabs.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import type { AdminTabKey } from '../../src/pages/admin-page';

const TABS: AdminTabKey[] = ['overview', 'courses', 'analytics', 'inbox', 'content', 'bans'];

test.describe('Admin tabs and period', () => {
  test(
    '?tab= opens that tab; no tab and an unknown tab open Огляд',
    { tag: ['@REQ-ADM-07'] },
    async ({ admin }) => {
      // 1. Open /admin without a query
      await admin.open();
      await expect(admin.panel).toHaveAttribute('data-key', 'overview');
      await expect(admin.tab('overview')).toHaveAttribute('data-state', 'active');
      await expect(admin.tab('overview')).toHaveAttribute('aria-current', 'page');

      // 2. Open each tab by its ?tab= value
      for (const key of TABS) {
        await admin.open(`?tab=${key}`);
        await expect(admin.panel).toHaveAttribute('data-key', key);
        await expect(admin.tab(key)).toHaveAttribute('data-state', 'active');
        await expect(admin.tabContent(key)).toBeVisible();
      }

      // 3. Open an unknown tab
      await admin.open('?tab=nope');
      await expect(admin.panel).toHaveAttribute('data-key', 'overview');
    },
  );

  test(
    'a tab click sets ?tab= and a reload keeps the tab; Огляд clears it',
    { tag: ['@REQ-ADM-07'] },
    async ({ admin }) => {
      // 1. Click the content tab
      await admin.open();
      await admin.tab('content').click();
      await expect(admin.page).toHaveURL((url) => url.searchParams.get('tab') === 'content');
      await expect(admin.panel).toHaveAttribute('data-key', 'content');

      // 2. Reload the page
      await admin.page.reload();
      await expect(admin.page).toHaveURL((url) => url.searchParams.get('tab') === 'content');
      await expect(admin.panel).toHaveAttribute('data-key', 'content');
      await expect(admin.tab('content')).toHaveAttribute('data-state', 'active');

      // 3. Click Огляд: the default is expressed by the absence of the param
      await admin.tab('overview').click();
      await expect(admin.page).toHaveURL((url) => !url.searchParams.has('tab'));
      await expect(admin.panel).toHaveAttribute('data-key', 'overview');
    },
  );

  test(
    'period buttons set ?days= and refetch the stats',
    { tag: ['@REQ-ADM-07'] },
    async ({ admin }) => {
      // 1. Open the courses tab: 30 days is the default
      await admin.open('?tab=courses');
      await expect(admin.period(30)).toHaveAttribute('data-state', 'active');
      await expect(admin.period(30)).toHaveAttribute('aria-pressed', 'true');

      // 2. Click 7 days
      const asked = admin.recordPeriods();
      await admin.period(7).click();
      await expect.poll(asked).toEqual(['7']);
      await expect(admin.page).toHaveURL(
        (url) => url.searchParams.get('days') === '7' && url.searchParams.get('tab') === 'courses',
      );
      await expect(admin.period(7)).toHaveAttribute('data-state', 'active');
      await expect(admin.period(30)).toHaveAttribute('data-state', 'idle');

      // 3. Click 90 days
      await admin.period(90).click();
      await expect.poll(asked).toEqual(['7', '90']);
      await expect(admin.page).toHaveURL((url) => url.searchParams.get('days') === '90');
      await expect(admin.period(90)).toHaveAttribute('data-state', 'active');

      // 4. Click 30 days: the default is expressed by the absence of the param
      await admin.period(30).click();
      await expect.poll(asked).toEqual(['7', '90', '30']);
      await expect(admin.page).toHaveURL(
        (url) => !url.searchParams.has('days') && url.searchParams.get('tab') === 'courses',
      );
      await expect(admin.period(30)).toHaveAttribute('data-state', 'active');
    },
  );

  test(
    '?days= opens with that period; an unsupported value falls back to 30',
    { tag: ['@REQ-ADM-07'] },
    async ({ admin }) => {
      // 1. Open with ?days=90
      const asked = admin.recordPeriods();
      await admin.open('?days=90');
      await expect.poll(asked).toEqual(['90']);
      await expect(admin.period(90)).toHaveAttribute('data-state', 'active');

      // 2. Open with ?days=14
      await admin.open('?days=14');
      await expect.poll(asked).toEqual(['90', '30']);
      await expect(admin.period(30)).toHaveAttribute('data-state', 'active');
    },
  );

  test.describe('phone', () => {
    test.use({ device: 'phone', viewport: { width: 390, height: 844 } });

    test(
      'on a phone a select replaces the period buttons',
      { tag: ['@REQ-ADM-07'] },
      async ({ admin }) => {
        // 1. Open /admin: the select is shown, the three buttons are hidden
        await admin.open();
        await expect(admin.periodSelect).toBeVisible();
        await expect(admin.periodSelect).toHaveValue('30');
        await expect(admin.periodButtons).toHaveCount(3);
        await expect(admin.periodButtons.filter({ visible: true })).toHaveCount(0);

        // 2. Select 7 days
        const asked = admin.recordPeriods();
        await admin.periodSelect.selectOption('7');
        await expect.poll(asked).toEqual(['7']);
        await expect(admin.page).toHaveURL((url) => url.searchParams.get('days') === '7');
        await expect(admin.periodSelect).toHaveValue('7');
      },
    );

    test(
      'on a phone the tabs scroll sideways inside their strip',
      { tag: ['@REQ-ADM-07'] },
      async ({ admin }) => {
        // 1. Open /admin: the strip overflows, the page does not
        await admin.open();
        await expect(admin.panel).toHaveAttribute('data-key', 'overview');
        await expect.poll(async () => (await admin.tabStrip()).overflow).toBeGreaterThan(0);
        await expect.poll(() => admin.tabStrip()).toMatchObject({ scrollLeft: 0, pageOverflow: 0 });

        // 2. Swipe the strip: it scrolls
        await admin.swipeTabs();
        await expect.poll(async () => (await admin.tabStrip()).scrollLeft).toBeGreaterThan(0);

        // 3. Click the last tab: it opens, the page still does not overflow
        await admin.tab('bans').click();
        await expect(admin.panel).toHaveAttribute('data-key', 'bans');
        await expect.poll(async () => (await admin.tabStrip()).pageOverflow).toBe(0);
      },
    );
  });
});
