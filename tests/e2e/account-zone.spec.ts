// spec: specs/phase3-account.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';

test.describe('AUTH-15 Time zone', () => {
  // The account is registered in Europe/Kyiv, so this device's zone differs from it.
  test.use({ timezoneId: 'Asia/Tokyo' });

  test(
    'The device zone fills in, the first change saves and the zone is then locked',
    { tag: ['@REQ-AUTH-15'] },
    async ({ api, user, authedPage: _signedIn, profile }) => {
      // 1. Open the name and time zone dialog
      await profile.goto();
      await profile.openNameDialog();
      await expect(profile.zone).toBeEnabled();
      await expect(profile.zone).toHaveValue('Europe/Kyiv');
      await expect(profile.zoneDevice).toBeVisible();
      await expect(profile.zoneDevice).toContainText('Asia/Tokyo');
      await expect(profile.zoneLocked).toHaveCount(0);

      // 2. Use this device's zone
      await profile.zoneDevice.click();
      await expect(profile.zone).toHaveValue('Asia/Tokyo');
      await expect(profile.zoneDevice).toHaveCount(0);

      // 3. Save
      await profile.nameSave.click();
      await expect(profile.nameMessage).toHaveAttribute('data-state', 'ok');
      const { timeZone, timeZoneLockedUntil } = await api.account(user.token);
      expect(timeZone).toBe('Asia/Tokyo');

      // 4. Open the dialog again
      await profile.openNameDialog();
      await expect(profile.zone).toBeDisabled();
      await expect(profile.zone).toHaveValue('Asia/Tokyo');
      await expect(profile.zoneLocked).toContainText(
        new Date(timeZoneLockedUntil!).toLocaleString('uk-UA', {
          dateStyle: 'short',
          timeStyle: 'short',
          timeZone: 'Asia/Tokyo',
        }),
      );
      await expect(profile.zoneDevice).toHaveCount(0);
    },
  );
});
