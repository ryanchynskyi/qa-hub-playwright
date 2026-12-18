// spec: specs/phase3-account.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { withoutGoogle } from '../../src/helpers/network';

test.describe('AUTH-10 Cancelled Google sign-in', () => {
  test(
    "Cancel on the consent screen shows a closable notice in the page's language (uk)",
    { tag: ['@REQ-AUTH-10'] },
    async ({ page, auth, fakeGoogle }) => {
      // 1. Open /login, click the Google button, then Cancel on the consent screen
      await auth.goto('login');
      await expect(auth.google).toBeVisible();
      await auth.google.click();
      await fakeGoogle.cancel.click();

      await expect(page).toHaveURL(/\/login\?error=google_cancelled$/);
      await expect(auth.notice).toBeVisible();
      await expect(auth.notice).toHaveAttribute('data-key', 'google_cancelled');
      await expect(auth.notice).toContainText('Вхід через Google скасовано');
      await expect(auth.error).toHaveCount(1);
      await expect(auth.error).toHaveAttribute('data-key', 'google_cancelled');

      // 2. Close the notice
      await auth.noticeClose.click();

      await expect(auth.notice).toHaveCount(0);
      await expect(auth.error).toHaveCount(0);
      await expect(auth.submit).toBeVisible();
    },
  );

  test(
    "Cancel on the consent screen shows a closable notice in the page's language (en)",
    { tag: ['@REQ-AUTH-10'] },
    async ({ page, auth, fakeGoogle, shell }) => {
      // 3. Open en/login, click the Google button, then Cancel
      await page.goto('en/login');
      await auth.google.click();
      await fakeGoogle.cancel.click();

      await expect(page).toHaveURL(/\/en\/login\?error=google_cancelled$/);
      await shell.expectLanguage('en');
      await expect(auth.notice).toHaveAttribute('data-key', 'google_cancelled');
      await expect(auth.notice).toContainText('Google sign-in cancelled');
    },
  );
});

test.describe('AUTH-12 No Google when the provider is off', () => {
  test(
    'Without a Google provider /login and /register offer only the email form',
    { tag: ['@REQ-AUTH-12'] },
    async ({ page, auth, shell, user }) => {
      // 1. Control: /login without a mock offers Google
      await auth.goto('login');
      await expect(auth.google).toBeVisible();
      await expect(auth.or).toBeVisible();

      // 2. Turn the provider off and open /login again
      await withoutGoogle(page);
      const providers = page.waitForResponse((res) => res.url().endsWith('/auth/providers'));
      await auth.goto('login');
      await providers;

      await expect(auth.email).toBeVisible();
      await expect(auth.password).toBeVisible();
      await expect(auth.submit).toBeVisible();
      await expect(auth.google).toHaveCount(0);
      await expect(auth.or).toHaveCount(0);

      // 3. Go to the register form and back with the switch link
      await auth.switch.click();
      await expect(auth.name).toBeVisible();
      await expect(auth.submit).toBeVisible();
      await expect(auth.google).toHaveCount(0);
      await expect(auth.or).toHaveCount(0);

      await auth.switch.click();
      await expect(auth.name).toHaveCount(0);
      await expect(auth.email).toBeVisible();
      await expect(auth.google).toHaveCount(0);
      await expect(auth.or).toHaveCount(0);

      // 4. Sign in with email and password
      await auth.login(user);
      await shell.expectSignedIn(user.email);
    },
  );
});
