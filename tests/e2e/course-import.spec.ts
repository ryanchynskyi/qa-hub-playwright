// spec: specs/phase3-courses.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { readGuest } from '../../src/helpers/guest-storage';
import { articleStep } from '../../src/pages/course-step-page';

test.describe('CRS-09 Guest course progress after sign-in', () => {
  test(
    "a guest's course article appears in the account after «Перенести»",
    { tag: '@REQ-CRS-09' },
    async ({ page, coursePage, courseStep, importBanner, auth, shell, api, user }) => {
      const articleId = (await api.chapter('api-cs')).articles[0]!.id;
      const chip = coursePage.step('api-cs', articleStep(articleId));

      // 1. Guest reads the article of the course
      await courseStep.gotoArticle('api-cs', 1, 'api');
      await expect(courseStep.article).toBeVisible();
      await expect
        .poll(async () => (await readGuest(page))?.courses.api?.articlesRead)
        .toHaveProperty([articleId]);
      await coursePage.goto('api');
      await expect(chip).toHaveAttribute('data-state', 'done');

      // 2. Signed in, the account does not have it yet. Through the form: after a guest's visit the app
      // no longer looks for a session made by the API.
      await auth.goto('login');
      await auth.login(user);
      await shell.expectSignedIn(user.email);
      await coursePage.goto('api');
      await expect(importBanner.move).toBeVisible();
      await expect(chip).toHaveAttribute('data-state', 'current');

      // 3. «Перенести» moves it into the account
      await importBanner.move.click();
      await expect(importBanner.done).toBeVisible();
      await expect(chip).toHaveAttribute('data-state', 'done');
      await expect
        .poll(async () => (await api.progress(user.token)).courses.api?.articlesRead)
        .toHaveProperty([articleId]);
    },
  );
});
