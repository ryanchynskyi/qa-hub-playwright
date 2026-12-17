// spec: specs/phase3-account.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';

for (const { title, page: retired, name, req } of [
  { title: "FB-14 What's New is gone", page: 'whats-new', name: "What's New", req: '@REQ-FB-14' },
  {
    title: 'FB-15 The tutorial is gone',
    page: 'tutorial',
    name: 'the tutorial',
    req: '@REQ-FB-15',
  },
] as const) {
  test.describe(title, () => {
    test(
      `The rail menu has no ${name}, and /${retired} is not found`,
      { tag: [req] },
      async ({ page, dashboard, shell, notFound }) => {
        // 1. Open the rail popover
        await dashboard.goto();
        await shell.railMore.click();
        await expect(shell.railPop).toBeVisible();
        await expect(shell.retiredEntries(retired)).toHaveCount(0);

        // 3. Open the removed address
        await page.goto(retired);
        await expect(notFound.root).toBeVisible();
        await expect(page).toHaveURL(new RegExp(`/${retired}$`));
      },
    );

    test.describe('phone', () => {
      test.use({ viewport: { width: 390, height: 844 }, device: 'phone' });

      test(`The «Ще» sheet has no ${name}`, { tag: [req] }, async ({ dashboard, shell }) => {
        // 2. Open the «Ще» sheet
        await dashboard.goto();
        await shell.openMoreSheet();
        await expect(shell.moreSheet).toBeVisible();
        await expect(shell.retiredEntries(retired)).toHaveCount(0);
      });
    });
  });
}
