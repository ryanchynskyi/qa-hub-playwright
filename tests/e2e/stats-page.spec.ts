// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { noon } from '../../src/helpers/data';
import { seedGuest } from '../../src/helpers/guest-storage';
import { StatsPage } from '../../src/pages/stats-page';

test.describe('PROG-09 The /stats page and the XP chart', () => {
  test(
    'an empty guest sees dashes and a link to the quiz (XP-010)',
    { tag: ['@REQ-PROG-09'] },
    async ({ page, stats }) => {
      // 1. Fresh guest on /stats
      await stats.goto();
      await expect(stats.root).toHaveAttribute('data-state', 'empty');
      await expect(stats.xp).toHaveAttribute('data-value', '0');
      await expect(stats.accuracy).toHaveAttribute('data-value', '');
      await expect(stats.accuracy).toHaveText('—');
      await expect(stats.levelLeft).toHaveAttribute('data-value', '100');

      // 2. The empty block links to the quiz
      await expect(stats.emptyQuiz).toBeVisible();
      await stats.emptyQuiz.click();
      await expect(page).toHaveURL(/\/quiz$/);
    },
  );

  test(
    'the three tabs live in ?tab= and replace the history entry',
    { tag: ['@REQ-PROG-09'] },
    async ({ page, dashboard, shell, stats }) => {
      // 1. From the home open stats, then the topics tab
      await dashboard.goto();
      await shell.open('stats');
      await stats.tab('topics').click();
      await expect(page).toHaveURL(/\/stats\?tab=topics$/);
      await expect(stats.root).toHaveAttribute('data-tab', 'topics');
      await expect(stats.tab('topics')).toHaveAttribute('aria-selected', 'true');
      await expect(stats.topics).toBeVisible();
      await expect(stats.tiles).toHaveCount(0);

      // 2. A reload keeps the tab
      await page.reload();
      await expect(stats.root).toHaveAttribute('data-tab', 'topics');

      // 3. Achievements, then the overview without the parameter
      await stats.tab('ach').click();
      await expect(page).toHaveURL(/\/stats\?tab=ach$/);
      await expect(stats.achievements).toBeVisible();
      await stats.tab('overview').click();
      await expect(page).toHaveURL(/\/stats$/);
      await expect(stats.tiles).toBeVisible();

      // 4. Back leaves the page: the tabs added no history entries
      await page.goBack();
      await expect(page).toHaveURL(/\/dash$/);
    },
  );

  test(
    'tiles, week chart, study time and its delta (XP-010, XP-012)',
    { tag: ['@REQ-PROG-09'] },
    async ({ page, dashboard, stats }) => {
      // 1. Guest on Wednesday 2027-03-10 with two weeks of tallies and an article read on Tuesday
      await page.clock.install({ time: noon('2027-03-10') });
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await seedGuest(page, {
        stats: { totalXp: 500, streak: 3, longestStreak: 9, lastActiveDate: '2027-03-09' },
        tallies: {
          sql: { n: 87, y: 51, weeks: { '2027-03-08': [30, 21], '2027-03-01': [57, 30] } },
        },
        articlesRead: { 'pw-article': noon('2027-03-09') },
        xpLog: [
          { reason: 'recall', amount: 999, at: noon('2027-03-07') },
          { reason: 'recall', amount: 120, at: noon('2027-03-08') },
          { reason: 'recall', amount: 30, at: noon('2027-03-10') },
        ],
      });
      await stats.goto();
      await expect(stats.root).toHaveAttribute('data-state', 'guest');
      await expect(stats.xp).toHaveAttribute('data-value', '500');
      await expect(stats.accuracy).toHaveAttribute('data-value', '59');
      await expect(stats.streakBest).toHaveAttribute('data-value', '9');
      await expect(stats.streak).toHaveAttribute('data-value', '3');

      // 2. Monday to Sunday of this week
      const week = [
        ['2027-03-08', '120', 'past'],
        ['2027-03-09', '0', 'past'],
        ['2027-03-10', '30', 'today'],
        ['2027-03-11', '0', 'future'],
        ['2027-03-12', '0', 'future'],
        ['2027-03-13', '0', 'future'],
        ['2027-03-14', '0', 'future'],
      ] as const;
      await expect(stats.weekDays).toHaveCount(week.length);
      for (const [i, [date, xp, state]] of week.entries()) {
        await expect(stats.weekDays.nth(i)).toHaveAttribute('data-key', date);
        await expect(stats.weekDays.nth(i)).toHaveAttribute('data-value', xp);
        await expect(stats.weekDays.nth(i)).toHaveAttribute('data-state', state);
      }
      await expect(stats.weekDay('2027-03-08')).toHaveAttribute('aria-label', 'пн: 120 XP');
      await expect(stats.weekDay('2027-03-08')).toHaveAttribute('title', 'пн: 120 XP');

      // 3. 30 answers of 40 s and an article of 3 min this week against 57 answers last week
      await expect(stats.time).toHaveAttribute('data-value', '1380');
      await expect(stats.time).toHaveText('≈ 23 хв');
      await expect(stats.timeDelta).toHaveAttribute('data-value', '-15');
      await expect(stats.timeDelta).toHaveText('▼ 15 хв від минулого тижня');

      // 4. Above an hour the minutes are rounded to 5
      await seedGuest(page, {
        tallies: { sql: { n: 100, y: 60, weeks: { '2027-03-08': [100, 60] } } },
        articlesRead: {},
      });
      await page.reload();
      await expect(stats.time).toHaveAttribute('data-value', '4000');
      await expect(stats.time).toHaveText('≈ 1 год 5 хв');
    },
  );

  test(
    'way in from the rail and the profile; the profile has no achievements (XP-011)',
    { tag: ['@REQ-PROG-09'] },
    async ({ page, dashboard, shell, profile, stats }) => {
      // 1. The rail has stats below the home
      await dashboard.goto();
      await expect(shell.link('stats')).toBeVisible();
      const home = await shell.link('dash').boundingBox();
      const link = await shell.link('stats').boundingBox();
      expect(link!.y).toBeGreaterThan(home!.y);

      // 2. The rail link opens /stats
      await shell.link('stats').click();
      await expect(page).toHaveURL(/\/stats$/);
      await expect(stats.tiles).toBeVisible();
      await expect(stats.back, 'the back arrow is for phones').toBeHidden();
      await expect(shell.breadcrumb).toHaveCount(0);

      // 3. The profile links to stats and has no achievements of its own
      await profile.goto();
      await expect(profile.statsLink).toBeVisible();
      await expect(stats.achievements).toHaveCount(0);

      // 4. The profile link opens /stats
      await profile.statsLink.click();
      await expect(page).toHaveURL(/\/stats$/);
    },
  );

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, device: 'phone' });

    test(
      'the Ще sheet leads to stats and the back arrow goes back',
      { tag: ['@REQ-PROG-09'] },
      async ({ page, context, profile, shell, stats }) => {
        // 1. In the sheet stats is right after courses
        await profile.goto();
        await shell.openMoreSheet();
        await expect(shell.link('stats')).toBeVisible();
        await expect(shell.sheetLinks.nth(0)).toHaveAttribute('data-testid', 'nav-courses');
        await expect(shell.sheetLinks.nth(1)).toHaveAttribute('data-testid', 'nav-stats');

        // 2. Open stats
        await shell.link('stats').click();
        await expect(page).toHaveURL(/\/stats$/);
        await expect(stats.back).toBeVisible();

        // 3. Back returns to the profile, not to the home
        await stats.back.click();
        await expect(page).toHaveURL(/\/profile$/);

        // 4. Opened directly in a fresh tab, back leads to the home
        const tab = await context.newPage();
        const direct = new StatsPage(tab);
        await direct.goto();
        await direct.back.click();
        await expect(tab).toHaveURL(/\/dash$/);
      },
    );
  });
});
