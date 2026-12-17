// spec: specs/phase3-shell.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';

// The menu and the donate sheet open from the keyboard: WebKit does not focus a button on a mouse
// click, so there the app has no opener to return to (specs/phase3-shell.md, Corrections).
test.describe('NFR-10 Dialogs: Escape, focus return, focus trap', () => {
  test(
    'the appearance popover closes on Escape and returns focus to the top bar button',
    { tag: ['@REQ-NFR-10'] },
    async ({ page, shell }) => {
      // 1. Open dash, click the appearance button
      await page.goto('dash');
      await shell.a11yFab.click();
      await expect(shell.a11yPanel).toBeFocused();

      // 2. Press Escape
      await page.keyboard.press('Escape');
      await expect(shell.a11yPanel).toHaveCount(0);
      await expect(shell.a11yFab).toBeFocused();
    },
  );

  test(
    'the appearance popover opened from the rail menu returns focus to the menu button',
    { tag: ['@REQ-NFR-10'] },
    async ({ page, shell }) => {
      // 3. Open the rail menu, choose appearance, press Escape
      await page.goto('dash');
      await shell.railMore.press('Enter');
      await shell.railA11y.click();
      await expect(shell.a11yPanel).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(shell.a11yPanel).toHaveCount(0);
      await expect(shell.railMore).toBeFocused();
    },
  );

  test(
    'the bug dialog is modal and keeps focus inside',
    { tag: ['@REQ-NFR-10'] },
    async ({ page, bugDialog }) => {
      // 1. Open dash, open the bug dialog
      await page.goto('dash');
      await bugDialog.open();
      await expect(bugDialog.dialog).toHaveAttribute('aria-modal', 'true');
      await expect(bugDialog.dialog).toBeFocused();

      // 2. Focus the first control, press Shift+Tab
      await bugDialog.close.focus();
      await expect(bugDialog.close).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(bugDialog.close).not.toBeFocused();
      await expect(bugDialog.focused).toHaveCount(1);

      // 3. Press Tab
      await page.keyboard.press('Tab');
      await expect(bugDialog.close).toBeFocused();
    },
  );

  test(
    'the feedback dialog traps focus, closes on Escape and returns it',
    { tag: ['@REQ-NFR-10'] },
    async ({ page, feedbackDialog }) => {
      // 1. Open dash, open the feedback dialog
      await page.goto('dash');
      await feedbackDialog.open();
      await expect(feedbackDialog.form).toHaveAttribute('aria-modal', 'true');
      await expect(feedbackDialog.form).toBeFocused();

      // 2. Focus the first control, press Shift+Tab
      await feedbackDialog.close.focus();
      await expect(feedbackDialog.close).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(feedbackDialog.close).not.toBeFocused();
      await expect(feedbackDialog.focused).toHaveCount(1);

      // 3. Press Tab
      await page.keyboard.press('Tab');
      await expect(feedbackDialog.close).toBeFocused();

      // 4. Press Escape
      await page.keyboard.press('Escape');
      await expect(feedbackDialog.form).toHaveCount(0);
      await expect(feedbackDialog.opener).toBeFocused();
    },
  );

  test(
    'the donate sheet opened by hand is modal and returns focus',
    { tag: ['@REQ-NFR-10'] },
    async ({ page, shell }) => {
      // 1. Open dash, press Enter on the rail donate button (never the outside link)
      await page.goto('dash');
      await shell.donateRail.press('Enter');
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'manual');
      await expect(shell.donateSheet).toHaveAttribute('aria-modal', 'true');
      await expect(shell.donateSheet).toBeFocused();

      // 2. Press Shift+Tab
      await page.keyboard.press('Shift+Tab');
      await expect(shell.donateGo).toBeFocused();

      // 3. Press Tab
      await page.keyboard.press('Tab');
      await expect(shell.donateClose).toBeFocused();

      // 4. Press Escape
      await page.keyboard.press('Escape');
      await expect(shell.donateSheet).toHaveCount(0);
      await expect(shell.donateRail).toBeFocused();
    },
  );

  test(
    'the rail menu traps focus, closes on Escape and returns it',
    { tag: ['@REQ-NFR-10'] },
    async ({ page, shell }) => {
      // 1. Open dash, open the rail menu
      await page.goto('dash');
      await shell.railMore.press('Enter');
      await expect(shell.railPop).toBeVisible();
      await expect(shell.railPop).toHaveAttribute('aria-modal', 'true');
      await expect(shell.railPop).toBeFocused();

      // 2. Press Shift+Tab: the last entry
      await page.keyboard.press('Shift+Tab');
      await expect(shell.railPopLast).toBeFocused();

      // 3. Press Tab: the first entry
      await page.keyboard.press('Tab');
      await expect(shell.railPopFirst).toBeFocused();

      // 4. Press Escape
      await page.keyboard.press('Escape');
      await expect(shell.railPop).toHaveCount(0);
      await expect(shell.railMore).toBeFocused();
    },
  );
});

test.describe('NFR-10 Dialogs on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, device: 'phone' });

  test(
    'the phone appearance sheet traps focus and returns it',
    { tag: ['@REQ-NFR-10'] },
    async ({ page, shell }) => {
      // 1. Open dash, click the appearance button
      await page.goto('dash');
      await shell.a11yFab.click();
      await expect(shell.a11yPanel).toBeVisible();
      await expect(shell.a11yPanel).toHaveAttribute('aria-modal', 'true');
      await expect(shell.a11yPanel).toBeFocused();

      // 2. Press Shift+Tab: the last control
      await page.keyboard.press('Shift+Tab');
      await expect(shell.a11yReset).toBeFocused();

      // 3. Press Tab: the first control
      await page.keyboard.press('Tab');
      await expect(shell.a11yClose).toBeFocused();

      // 4. Press Escape
      await page.keyboard.press('Escape');
      await expect(shell.a11yPanel).toHaveCount(0);
      await expect(shell.a11yFab).toBeFocused();
    },
  );
});
