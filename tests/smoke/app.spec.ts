import { expect, test } from '../../src/fixtures';

test.describe('app smoke', { tag: ['@smoke', '@prod-safe', '@responsive'] }, () => {
  test(
    'the dashboard renders at the root for a guest',
    { tag: ['@REQ-PROG-06'] },
    async ({ page, dashboard, shell }) => {
      await page.goto('./');
      await expect(dashboard.root).toBeVisible();
      await expect(dashboard.title).not.toBeEmpty();
      await expect(shell.topbar).toBeVisible();
      await shell.expectLanguage('uk');
    },
  );

  test(
    'an unknown route shows the not-found page and keeps its URL',
    { tag: ['@REQ-GEN-06'] },
    async ({ page, dashboard, notFound }) => {
      await page.goto('no-such-page');
      await expect(notFound.root).toBeVisible();
      await expect(page).toHaveURL(/\/no-such-page\/?$/);
      await expect(dashboard.root).toHaveCount(0);
      await notFound.homeLink.click();
      await expect(dashboard.root).toBeVisible();
    },
  );
});
