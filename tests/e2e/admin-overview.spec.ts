// spec: specs/phase3-social.md
// seed: tests/seed.spec.ts
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { attrs } from '../../src/helpers/locators';
import { recordUrls } from '../../src/helpers/network';
import { setVisibility } from '../../src/helpers/visibility';

test.describe('ADM-09: overview', () => {
  test(
    '«online now» is the first block and total = guests + users',
    { tag: ['@REQ-ADM-09'] },
    async ({ admin }) => {
      // 1. The owner opens /admin: the tab's own ping carries the session, so it counts as a user
      // (an account's ping is a user: tests/api/admin-moderation.spec.ts)
      const ping = admin.page.waitForRequest(
        (request) => request.url() === `${env.apiURL}presence` && request.method() === 'POST',
      );
      await admin.open();
      // A boolean: a failure must not print the owner's token.
      const signed = /^Bearer \S+$/.test((await ping).headers().authorization ?? '');
      expect(signed, 'the ping carries the session').toBe(true);
      await expect(admin.online).toBeVisible();
      await expect(admin.firstBlock).toHaveAttribute('data-testid', 'admin-online');

      // 2. Read the three counts at once
      const { total, guests, users } = await admin.onlineCounts();
      expect(total).toBe(guests + users);
      expect(total).toBeGreaterThanOrEqual(1);
      expect(users).toBeGreaterThanOrEqual(1);
    },
  );

  test(
    'a visible tab pings at once and each minute, a hidden one does not',
    { tag: ['@REQ-ADM-09'] },
    async ({ page, dashboard }) => {
      // 1. Guest opens the dashboard with a controlled clock
      await page.clock.install();
      const pings = recordUrls(page, '/api/presence');
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await expect.poll(() => pings.length).toBe(1);

      // 2. A minute passes
      await page.clock.runFor(60_000);
      await expect.poll(() => pings.length).toBe(2);

      // 3. Hidden for three minutes, then visible again
      await setVisibility(page, 'hidden');
      await page.clock.runFor(180_000);
      expect(pings).toHaveLength(2);
      await setVisibility(page, 'visible');
      await expect.poll(() => pings.length).toBe(3);
    },
  );

  test(
    'the activation funnel reads N · P% of the first step, with the drop above the step after the biggest one',
    { tag: ['@REQ-ADM-09'] },
    async ({ admin }) => {
      // 1. Given counts of the activation funnel
      const counts = [200, 150, 60, 50, 2];
      await admin.overrideStats({ activation: counts });
      await admin.open();
      const { steps, drop, stepAfterDrop } = admin.funnel('activation');
      await expect(steps).toHaveCount(5);
      await expect.poll(() => attrs(steps, 'data-value')).toEqual(counts.map(String));

      // 2. Each row is the count and its share of the first step
      await expect(steps).toContainText([
        '200 · 100%',
        '150 · 75%',
        '60 · 30%',
        '50 · 25%',
        '2 · 1%',
      ]);

      // 3. One drop line, above the third step
      await expect(drop).toHaveCount(1);
      await expect(drop).toContainText('−60%');
      const keys = await attrs(steps, 'data-key');
      await expect(stepAfterDrop).toHaveAttribute('data-key', keys[2]!);
    },
  );

  test(
    'attention cards lead to the Inbox with their type filter',
    { tag: ['@REQ-ADM-09'] },
    async ({ admin }) => {
      // 1. Open each card from /admin
      await admin.overrideStats({
        attention: { openBugs: 11, feedbackNoReply: 12, commentsDay: 13 },
      });
      const cards = [
        ['bugs', 'bug', '11'],
        ['feedback', 'feedback', '12'],
        ['comments', 'comment', '13'],
      ] as const;
      for (const [key, type, count] of cards) {
        await admin.open();
        await expect(admin.attention(key)).toBeVisible();
        await expect(admin.attention(key)).toHaveAttribute('data-value', count);
        await admin.attention(key).click();
        await expect(admin.page).toHaveURL(
          (url) => url.searchParams.get('tab') === 'inbox' && url.searchParams.get('type') === type,
        );
        await expect(admin.filter(type)).toHaveAttribute('data-state', 'active');
      }
    },
  );

  test(
    'the Umami link of the analytics tab opens a new tab',
    { tag: ['@REQ-ADM-09'] },
    async ({ admin }) => {
      // 1. Open the analytics tab; the link is not clicked, it leaves the machine
      await admin.open('?tab=analytics');
      await expect(admin.umamiLink).toBeVisible();

      // 2. Its attributes
      await expect(admin.umamiLink).toHaveAttribute(
        'href',
        /^https:\/\/cloud\.umami\.is\/websites\/[0-9a-f-]{36}$/,
      );
      await expect(admin.umamiLink).toHaveAttribute('target', '_blank');
      await expect(admin.umamiLink).toHaveAttribute('rel', /noopener/);
    },
  );
});
