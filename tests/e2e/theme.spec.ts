// spec: specs/phase3-shell.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { holdRequests } from '../../src/helpers/network';
import { readStorage } from '../../src/helpers/storage';

const THEME_KEY = 'qa-hub-theme-v1';

test.describe('GEN-05 Theme switch', () => {
  test(
    'the appearance panel switches the theme and stores it',
    { tag: ['@REQ-GEN-05'] },
    async ({ page, shell }) => {
      // 1. Open dash, click a11y-fab
      await page.goto('dash');
      await shell.a11yFab.click();
      await expect(shell.a11yPanel).toBeVisible();
      await expect(shell.themePicker).toHaveAttribute('data-value', 'dark');
      await shell.expectTheme('dark');

      // 2. Click a11y-option theme:light
      await shell.themeOption('light').click();
      await shell.expectTheme('light');
      await expect(shell.themePicker).toHaveAttribute('data-value', 'light');
      await expect.poll(() => readStorage(page, THEME_KEY)).toBe('light');

      // 3. Click a11y-option theme:dark
      await shell.themeOption('dark').click();
      await shell.expectTheme('dark');
      await expect.poll(() => readStorage(page, THEME_KEY)).toBe('dark');
    },
  );

  test(
    'after a reload the first painted frame already has the chosen theme',
    { tag: ['@REQ-GEN-05'] },
    async ({ page, shell }) => {
      // 1. Open dash, open the panel, choose theme:light
      await page.goto('dash');
      await shell.a11yFab.click();
      await shell.themeOption('light').click();
      await shell.expectTheme('light');

      // 2. Hold the app bundle so the app cannot run, then reload
      const release = await holdRequests(page, /\/assets\/index-[^/]+\.js/);
      await page.reload({ waitUntil: 'commit' });
      await shell.expectTheme('light');
      await expect(shell.sidebar).toHaveCount(0);

      // 3. Release the bundle
      await release();
      await expect(shell.sidebar).toBeVisible();
      await shell.expectTheme('light');
    },
  );
});
