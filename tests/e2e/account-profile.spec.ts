// spec: specs/phase3-account.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { uniqueText } from '../../src/helpers/data';

test.describe('AUTH-13 Profile content', () => {
  test(
    "A guest's profile shows stats, the guest note and no settings",
    { tag: ['@REQ-AUTH-13'] },
    async ({ profile }) => {
      // 1. Open /profile as a guest
      await profile.goto();
      await expect(profile.card).toHaveAttribute('data-state', 'guest');
      await expect(profile.stats).toBeVisible();
      await expect(profile.xp).toHaveAttribute('data-value', '0');
      await expect(profile.streak).toHaveAttribute('data-value', '0');
      await expect(profile.streakBest).toHaveAttribute('data-value', '0');

      // 2. Look at the guest note
      await expect(profile.guestNote).toBeVisible();
      await expect(profile.register).toBeVisible();
      await expect(profile.register).toHaveAttribute('href', '/register?next=%2Fprofile');

      // 3. Look for account-only parts
      await expect(profile.settings).toHaveCount(0);
      await expect(profile.nameOpen).toHaveCount(0);
      await expect(profile.deleteOpen).toHaveCount(0);
      await expect(profile.created).toHaveCount(0);
    },
  );

  test(
    "An account's profile shows its name, own XP, settings, sign-in methods and creation date",
    { tag: ['@REQ-AUTH-13'] },
    async ({ api, catalog, user, authedPage, profile }) => {
      // 1. Arrange: answer one question correctly
      const [question] = await api.questions(catalog.sections[0]!.id);
      await api.checkAnswer(question!.id, await api.correctIndex(question!.id), user.token);
      const { totalXp, streak, longestStreak } = (await api.progress(user.token)).stats;
      expect(totalXp).toBeGreaterThan(0);
      expect(streak).toBe(1);

      // 2. Open the profile a day later: the account is not created "today", the streak still stands
      await authedPage.clock.setFixedTime(Date.now() + 24 * 60 * 60 * 1000);
      await profile.goto();
      await expect(profile.card).toHaveAttribute('data-state', 'user');
      await expect(profile.name).toHaveText(user.displayName);
      await expect(profile.xp).toHaveAttribute('data-value', String(totalXp));
      await expect(profile.streak).toHaveAttribute('data-value', String(streak));
      await expect(profile.streakBest).toHaveAttribute('data-value', String(longestStreak));

      // 3. Look at the settings
      await expect(profile.settings).toBeVisible();
      await expect(profile.nameOpen).toBeVisible();
      await expect(profile.deleteOpen).toBeVisible();
      await expect(profile.method('password')).toHaveAttribute('data-state', 'on');
      await expect(profile.method('google')).toHaveAttribute('data-state', 'off');

      // 4. Compare the creation date with the account's
      const { createdAt } = await api.account(user.token);
      await expect(profile.created).toContainText(
        new Date(createdAt).toLocaleDateString('uk-UA', {
          dateStyle: 'long',
          timeZone: 'Europe/Kyiv',
        }),
      );
    },
  );
});

test.describe('AUTH-14 Change the name', () => {
  test(
    'Cancel and an untouched name change nothing',
    { tag: ['@REQ-AUTH-14'] },
    async ({ api, user, authedPage: _signedIn, profile, shell }) => {
      // 1. Type another name and cancel
      await profile.goto();
      await profile.openNameDialog();
      await profile.nameInput.fill(uniqueText('name'));
      await profile.nameCancel.click();

      await expect(profile.nameDialog).toHaveCount(0);
      await expect(profile.name).toHaveText(user.displayName);
      await expect(shell.accountName).toHaveText(user.displayName);
      await expect(profile.nameMessage).toHaveCount(0);

      // 2. Open the dialog again
      await profile.openNameDialog();
      await expect(profile.nameInput).toHaveValue(user.displayName);

      // 3. Save without touching anything
      await profile.nameSave.click();

      await expect(profile.nameDialog).toHaveCount(0);
      await expect(profile.nameMessage).toHaveAttribute('data-state', 'ok');
      await expect(profile.name).toHaveText(user.displayName);
      expect((await api.account(user.token)).displayName).toBe(user.displayName);
    },
  );

  test(
    'A saved name updates the profile and the account row',
    { tag: ['@REQ-AUTH-14'] },
    async ({ authedPage, profile, shell }) => {
      const name = uniqueText('name');

      // 4. Save a new unique name
      await profile.goto();
      await profile.openNameDialog();
      await profile.nameInput.fill(name);
      await profile.nameSave.click();

      await expect(profile.nameMessage).toBeVisible();
      await expect(profile.nameMessage).toHaveAttribute('data-state', 'ok');
      await expect(profile.name).toHaveText(name);
      await expect(shell.accountName).toHaveText(name);

      // 5. Reload
      await authedPage.reload();
      await expect(profile.name).toHaveText(name);
      await expect(shell.accountName).toHaveText(name);
    },
  );
});

test.describe('AUTH-17 Leaderboard setting', () => {
  test(
    'A new account has no leaderboard switch, only the note',
    { tag: ['@REQ-AUTH-17'] },
    async ({ authedPage: _signedIn, profile }) => {
      // 1. Open the profile
      await profile.goto();
      await expect(profile.leaderboardNote).toBeVisible();
      await expect(profile.leaderboardNote).toHaveText(/\S/);

      // 2. Look for the switch
      await expect(profile.leaderboardToggle).toHaveCount(0);
    },
  );
});
