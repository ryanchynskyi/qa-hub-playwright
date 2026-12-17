import { expect, test } from '../../src/fixtures';
import { localDate } from '../../src/helpers/data';
import { interviewOver } from '../../src/helpers/interview';
import { breakApi, recordApiRequests } from '../../src/helpers/network';
import { finishRun, importRuns, singleSectionTopics } from '../../src/helpers/runs';

// spec: specs/phase2-dashboard.md
// seed: tests/seed.spec.ts

test.describe('PLAN-14 the plan on the home', () => {
  test(
    'saving the interview shows the date row and the plan action at once, without a reload',
    { tag: ['@REQ-PLAN-14'] },
    async ({ authedPage, user, api, catalog, dashboard, interview, shell }) => {
      const { topicId, sectionId } = singleSectionTopics(catalog)[0]!;
      const today = localDate(0);

      // 1. A finished weak quiz, no interview, open /dash
      await finishRun(api, user.token, sectionId, { right: 2, wrong: 3 });
      await dashboard.goto();
      await expect(dashboard.addDate).toBeVisible();
      await expect(dashboard.dateRow).toHaveCount(0);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'weak');
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/quiz/${sectionId}?quick=1`);

      // 2. The tile leads to the form: in3, one topic, save
      await dashboard.addDateLink.click();
      await interview.chip('in3').click();
      await interview.toggleTopic(topicId);
      await interview.save.click();
      await expect(authedPage).toHaveURL(/\/plan$/);

      // 3. Home through the navigation, no reload
      await shell.open('dash');
      await expect(dashboard.root).toHaveAttribute('data-state', 'plan');
      await expect(dashboard.dateRow).toHaveAttribute('data-value', '3');
      await expect(dashboard.dayBlocks).toHaveCount(3);
      for (const [i, state] of ['today', 'ahead', 'ahead'].entries()) {
        await expect(dashboard.day(localDate(i))).toHaveAttribute('data-state', state);
      }
      await expect(dashboard.cta).toHaveAttribute('data-state', 'plan');
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/plan/day?d=${today}`);
      await expect(dashboard.addDate).toHaveCount(0);
    },
  );

  test(
    'changing the date refreshes the home: the days and the day count move',
    { tag: ['@REQ-PLAN-14'] },
    async ({ signIn, user, api, catalog, dashboard, interview, shell }) => {
      const { topicId, sectionId } = singleSectionTopics(catalog)[0]!;

      // 1. A finished quiz and an interview in 3 days; /dash by URL caches the plan
      await finishRun(api, user.token, sectionId, { right: 2, wrong: 3 });
      await interviewOver(api, user.token, catalog, topicId);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.dateRow).toHaveAttribute('data-value', '3');
      await expect(dashboard.dayBlocks).toHaveCount(3);
      await expect(dashboard.cta).toContainText(/1\D+3/);

      // 2. Profile through the navigation: the week chip in the change dialog
      await shell.open('profile');
      await interview.openChange();
      await interview.chip('week').click();
      await interview.changeSave.click();
      await expect(interview.change).toBeHidden();

      // 3. Home through the navigation
      await shell.open('dash');
      await expect(dashboard.dateRow).toHaveAttribute('data-value', '7');
      await expect(dashboard.dayBlocks).toHaveCount(7);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'plan');
      await expect(dashboard.cta).toContainText(/1\D+7/);
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/plan/day?d=${localDate(0)}`);
    },
  );

  test(
    'deleting the interview removes the date row and the plan action',
    { tag: ['@REQ-PLAN-14'] },
    async ({ signIn, user, api, catalog, dashboard, interview, shell }) => {
      const { topicId, sectionId } = singleSectionTopics(catalog)[0]!;

      // 1. A weak topic (10 answers, 2 right) and an interview, open /dash
      await importRuns(api, user.token, [{ sectionId, daysAgo: 1, n: 10, y: 2 }]);
      await interviewOver(api, user.token, catalog, topicId);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.dateRow).toBeVisible();
      await expect(dashboard.cta).toHaveAttribute('data-state', 'plan');
      await expect(dashboard.addDate).toHaveCount(0);

      // 2. Profile through the navigation: delete and confirm
      await shell.open('profile');
      await interview.deleteOpen.click();
      await interview.deleteConfirm.click();
      await expect(interview.upcoming).toHaveAttribute('data-state', 'none');

      // 3. Home through the navigation
      await shell.open('dash');
      await expect(dashboard.addDate).toBeVisible();
      await expect(dashboard.dateRow).toHaveCount(0);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'weak');
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/quiz/${sectionId}?quick=1`);
    },
  );

  test(
    'a failed first plan load shows the error, not "no interview"; retry brings the plan back',
    { tag: ['@REQ-PLAN-14'] },
    async ({ authedPage, user, api, catalog, dashboard }) => {
      const { topicId, sectionId } = singleSectionTopics(catalog)[0]!;

      // 1. The server has an interview, the plan request fails on the first load
      await finishRun(api, user.token, sectionId, { right: 2, wrong: 3 });
      await interviewOver(api, user.token, catalog, topicId);
      const restore = await breakApi(authedPage, 'me/plan', 500);
      await dashboard.goto();
      await expect(dashboard.readiness).toBeVisible();
      await expect(dashboard.planError).toBeVisible();
      await expect(dashboard.addDate).toHaveCount(0);
      await expect(dashboard.dateRow).toHaveCount(0);

      // 2. Restore the endpoint and retry
      await restore();
      await dashboard.planRetry.click();
      await expect(dashboard.dateRow).toBeVisible();
      await expect(dashboard.dateRow).toBeFocused();
      await expect(dashboard.planError).toHaveCount(0);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'plan');
    },
  );

  test(
    'a failed refresh keeps the last plan and shows no error',
    { tag: ['@REQ-PLAN-14'] },
    async ({ page, signIn, user, api, catalog, dashboard, profile, shell }) => {
      // 1. The home has loaded the plan; from now on the plan request fails
      const { topicId, sectionId } = singleSectionTopics(catalog)[0]!;
      await finishRun(api, user.token, sectionId, { right: 2, wrong: 3 });
      await interviewOver(api, user.token, catalog, topicId);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.dateRow).toBeVisible();
      await breakApi(page, 'me/plan', 500);
      const sent = recordApiRequests(page, 'me/plan');

      // 2. Away and back: the home asks again, and once more after the failure. A click back before
      // the profile has loaded would cancel the visit, and the home would never ask.
      await shell.open('profile');
      await expect(profile.card).toBeVisible();
      await shell.open('dash');
      await expect.poll(() => sent.length).toBeGreaterThanOrEqual(2);

      // 3. The next visit starts with the failure already known
      await shell.open('profile');
      await expect(profile.card).toBeVisible();
      await shell.open('dash');
      await expect(dashboard.dateRow).toBeVisible();
      await expect(dashboard.cta).toHaveAttribute('data-state', 'plan');
      await expect(dashboard.planError).toHaveCount(0);
    },
  );

  test(
    'changing the minutes on /plan resizes the plan action on the home',
    { tag: ['@REQ-PLAN-14'] },
    async ({ page, signIn, user, api, catalog, dashboard, plan, shell }) => {
      const { topicId, sectionId } = singleSectionTopics(catalog)[0]!;
      /** The action names today's questions as a number of its own. */
      const questionsToday = async () =>
        new RegExp(`(^|\\D)${(await api.plan(user.token)).days[0]!.size}(\\D|$)`);

      // 1. 15 minutes a day
      await finishRun(api, user.token, sectionId, { right: 2, wrong: 3 });
      await interviewOver(api, user.token, catalog, topicId);
      await signIn(user);
      await dashboard.goto();
      const before = await questionsToday();
      await expect(dashboard.cta).toContainText(before);

      // 2. 60 minutes on /plan, opened from the home
      await dashboard.dateRow.click();
      await expect(page).toHaveURL(/\/plan$/);
      await plan.minutesOption(60).click();
      await expect(plan.minutes).toHaveAttribute('data-value', '60');

      // 3. Home through the navigation
      await shell.open('dash');
      const after = await questionsToday();
      expect(after).not.toEqual(before);
      await expect(dashboard.cta).toContainText(after);
      await expect(dashboard.cta).not.toContainText(before);
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/plan/day?d=${localDate(0)}`);
    },
  );
});
